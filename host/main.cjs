const fs = require('node:fs'),
  path = require('node:path'),
  os = require('node:os')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const { ffmpeg } = require('./config.json')
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dlcut-'))
let child,
  source,
  busy = false,
  closed = false
function send(message) {
  const body = Buffer.from(JSON.stringify(message)),
    head = Buffer.alloc(4)
  head.writeUInt32LE(body.length)
  return process.stdout.write(Buffer.concat([head, body]))
}
function run(program, args, onData) {
  return new Promise((resolve, reject) => {
    child = spawn(program, args, {
      cwd: dir,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    let error = ''
    child.stderr.on('data', (d) => (error = (error + d).slice(-1800)))
    child.stdout.on('data', onData || (() => {}))
    child.on('error', reject)
    child.on('close', (code) => {
      child = null
      if (closed) return cleanup()
      if (code) reject(Error(error.trim() || 'Verarbeitung fehlgeschlagen'))
      else resolve()
    })
  })
}
async function transfer(file, kind) {
  const ext = path.extname(file).slice(1)
  send({ type: 'begin', kind, ext })
  for await (const data of fs.createReadStream(file, {
    highWaterMark: 384 * 1024,
  })) {
    if (!send({ type: 'data', value: data.toString('base64') }))
      await once(process.stdout, 'drain')
  }
  send({ type: 'done', kind, ext })
}
async function handle({ id, start, end, format }) {
  if (typeof id === 'string' && !source && /^[\w-]{11}$/.test(id)) {
    await run(
      path.join(__dirname, 'yt-dlp.exe'),
      [
        '--ignore-config',
        '--no-playlist',
        '--no-cache-dir',
        '--js-runtimes',
        'node:' + process.execPath,
        '--ffmpeg-location',
        ffmpeg,
        '--no-warnings',
        '--newline',
        '--progress-template',
        'download:%(progress._percent_str)s',
        '--match-filter',
        '!is_live',
        '-f',
        'bestaudio[ext~="^(webm|m4a)$"]',
        '-o',
        'audio.%(ext)s',
        'https://www.youtube.com/watch?v=' + id,
      ],
      (d) => {
        const pct = String(d).match(/([\d.]+)%/)
        if (pct) send({ type: 'progress', value: pct[1] })
      },
    )
    const file = fs.readdirSync(dir).find((x) => /^audio\.(webm|m4a)$/.test(x))
    if (!file)
      throw Error(
        'Keine Audiospur gefunden. Livestreams werden nicht unterstützt.',
      )
    source = path.join(dir, file)
    await transfer(source, 'preview')
  } else if (
    source &&
    Number.isFinite(start) &&
    Number.isFinite(end) &&
    start >= 0 &&
    end > start &&
    end <= 86400 &&
    ['flac', 'mp3'].includes(format)
  ) {
    const out = path.join(dir, 'clip.' + format)
    await run(ffmpeg, [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-ss',
      String(start),
      '-i',
      source,
      '-t',
      String(end - start),
      '-map',
      '0:a:0',
      '-vn',
      ...(format === 'flac'
        ? ['-c:a', 'flac', '-sample_fmt', 's32', '-compression_level', '3']
        : ['-c:a', 'libmp3lame', '-b:a', '320k']),
      out,
    ])
    await transfer(out, 'export')
    fs.unlinkSync(out)
  } else throw Error('Ungültiger Auftrag oder Zeitbereich über 24 Stunden.')
}
let buffer = Buffer.alloc(0)
process.stdin.on('data', (data) => {
  buffer = Buffer.concat([buffer, data])
  while (buffer.length >= 4) {
    const len = buffer.readUInt32LE()
    if (len > 4096) return stop()
    if (buffer.length < 4 + len) return
    let msg
    try {
      msg = JSON.parse(buffer.subarray(4, 4 + len))
    } catch {
      return stop()
    }
    buffer = buffer.subarray(4 + len)
    if (busy) {
      send({ type: 'error', value: 'Bitte laufenden Vorgang abwarten.' })
      continue
    }
    busy = true
    handle(msg)
      .catch((e) => send({ type: 'error', value: e.message }))
      .finally(() => (busy = false))
  }
})
function cleanup() {
  fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 })
  process.exit()
}
function stop() {
  closed = true
  if (child) child.kill()
  else cleanup()
}
process.stdin.on('end', stop)
process.stdout.on('error', stop)
