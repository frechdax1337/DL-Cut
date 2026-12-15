const $ = (id) => document.getElementById(id)
const params = new URLSearchParams(location.search),
  id = params.get('id')
const title = params.get('title') || 'Audio'
const filename =
  title
    .replace(/[^\p{L}\p{N} _-]/gu, '')
    .trim()
    .replace(/ +/g, ' ')
    .slice(0, 100)
    .trim() || 'Audio'
const video = params.get('mode') === 'video'
const media = video ? $('movie') : new Audio()
$('audioMode').setAttribute('aria-pressed', String(!video))
$('videoMode').setAttribute('aria-pressed', String(video))
function switchMode(mode) {
  if ((mode === 'video') === video) return
  params.set('mode', mode)
  if (duration && (a > 0 || b < duration)) {
    params.set('from', a)
    params.set('to', b)
  } else {
    params.delete('from')
    params.delete('to')
  }
  window.resizeTo(
    640,
    mode === 'video' ? Math.min(screen.availHeight, 870) : 590,
  )
  location.replace('?' + params)
}
$('videoMode').onclick = () => switchMode('video')
$('audioMode').onclick = () => switchMode('audio')
if (video) {
  $('movie').hidden = false
  $('movie').onclick = () => $('play').click()
  $('format').replaceChildren(new Option('MP4 · H.264 + AAC', 'mp4'))
  $('status').textContent = 'Video und Ton werden geladen …'
}
let port,
  parts = [],
  duration = 0,
  a = 0,
  b = 0,
  original,
  ext,
  drag,
  exportName
const statusText = (s) => ($('status').textContent = s)
const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
function time(v) {
  const n = Math.round(v * 1000),
    pad = (x) => String(x).padStart(2, '0')
  return (
    (n >= 3600000 ? Math.floor(n / 3600000) + ':' : '') +
    pad(Math.floor(n / 60000) % 60) +
    ':' +
    pad(Math.floor(n / 1000) % 60) +
    '.' +
    String(n % 1000).padStart(3, '0')
  )
}
function parse(s) {
  s = s.trim().replace(',', '.')
  return /^(\d+:){0,2}\d+(\.\d+)?$/.test(s)
    ? s.split(':').reduce((n, x) => n * 60 + Number(x), 0)
    : NaN
}
function error(msg) {
  $('audioMode').disabled = $('videoMode').disabled = false
  $('load').hidden = true
  $('retry').hidden = false
  $('cut').disabled = true
  statusText(msg)
}
$('retry').onclick = () => location.reload()
$('title').textContent = title
if (!/^[\w-]{11}$/.test(id)) {
  $('title').textContent = 'Kein YouTube-Video geöffnet'
  statusText('Öffne ein YouTube-Video und klicke dort auf DL Cut.')
  $('load').hidden = true
} else {
  port = chrome.runtime.connectNative('de.dlcut.audio')
  port.onDisconnect.addListener(() =>
    error(
      'Verbindung zum lokalen Helfer beendet. setup.ps1 prüfen. ' +
        (chrome.runtime.lastError?.message || ''),
    ),
  )
  port.onMessage.addListener((m) => {
    if (m.type === 'progress') {
      $('load').max = 100
      $('load').value = Number(m.value)
      statusText(
        (video ? 'Video / Ton laden · ' : 'Audiospur laden · ') +
          m.value +
          ' %',
      )
    }
    if (m.type === 'stage') statusText(m.value)
    if (m.type === 'peaks') drawPeaks(m.peaks)
    if (m.type === 'error') error(m.value)
    if (m.type === 'begin') parts = []
    if (m.type === 'data')
      parts.push(
        new Blob([
          Uint8Array.fromBase64
            ? Uint8Array.fromBase64(m.value)
            : Uint8Array.from(atob(m.value), (c) => c.charCodeAt(0)),
        ]),
      )
    if (m.type === 'done') {
      const mime = {
        mp4: 'video/mp4',
        m4a: 'audio/mp4',
        webm: 'audio/webm',
        mp3: 'audio/mpeg',
        flac: 'audio/flac',
      }
      const blob = new Blob(parts, { type: mime[m.ext] })
      parts = []
      if (m.kind === 'preview') {
        ext = m.ext
        original = URL.createObjectURL(blob)
        media.src = original
        media.preload = 'auto'
        $('badge').textContent = 'ORIGINAL · ' + ext.toUpperCase()
        $('original').textContent =
          '↓ Vollständiges Original speichern (.' + ext + ')'
      } else {
        $('audioMode').disabled =
          $('videoMode').disabled =
          $('cut').disabled =
            false
        save(URL.createObjectURL(blob), exportName + '.' + m.ext)
      }
    }
  })
  port.postMessage({ id, mode: video ? 'video' : 'audio' })
}
async function save(url, name) {
  try {
    await chrome.downloads.download({
      url,
      filename: /^(con|prn|aux|nul|com[1-9]|lpt[1-9])\./i.test(name)
        ? '_' + name
        : name,
      conflictAction: 'uniquify',
    })
    statusText('Download gestartet · ' + name)
  } catch (e) {
    statusText(e.message)
  }
  if (url !== original) setTimeout(() => URL.revokeObjectURL(url), 60000)
}
$('original').onclick = () => save(original, filename + '.' + ext)
$('cut').onclick = () => {
  const format = $('format').value
  exportName =
    filename +
    ' ' +
    time(a).replaceAll(':', '-') +
    ' bis ' +
    time(b).replaceAll(':', '-')
  $('audioMode').disabled = $('videoMode').disabled = $('cut').disabled = true
  statusText('Schnitt wird als ' + format.toUpperCase() + ' exportiert …')
  port.postMessage({ start: a, end: b, format })
}
media.onerror = () => error('Chrome konnte diese Datei nicht abspielen.')
media.onloadedmetadata = () => {
  duration = media.duration
  if (!Number.isFinite(duration) || duration < 0.05)
    return error('Ungültige Spieldauer.')
  $('load').hidden = true
  $('editor').hidden = false
  statusText('Ziehe die Griffe oder gib Start und Ende ein.')
  if (video)
    $('badge').textContent =
      media.videoWidth + ' × ' + media.videoHeight + ' · MP4'
  const from = Number(params.get('from')),
    to = Math.min(duration, Number(params.get('to')))
  if (from >= 0 && to - from >= 0.05) {
    range(from, to)
    media.currentTime = from
  } else range(0, duration)
  if (!video && duration < 1200) waveform().catch(() => {})
}
async function waveform() {
  const data = await (await fetch(original)).arrayBuffer()
  const decoded = await new OfflineAudioContext(1, 1, 8000).decodeAudioData(
    data,
  )
  const samples = decoded.getChannelData(0)
  const peaks = []
  const step = samples.length / 264
  for (let i = 0; i < 264; i++) {
    let peak = 0
    for (let j = Math.floor(i * step); j < (i + 1) * step; j += 3)
      peak = Math.max(peak, Math.abs(samples[j] || 0))
    peaks.push(peak)
  }
  drawPeaks(peaks)
}
function drawPeaks(peaks) {
  const ctx = document.querySelector('canvas').getContext('2d')
  ctx.fillStyle = '#98a6bb'
  for (let i = 0; i < peaks.length; i++) {
    const h = Math.min(80, 2 + Math.sqrt(peaks[i]) * 76)
    ctx.fillRect(i * 4, 80 - h, 2.7, h * 2)
  }
}
function range(x, y) {
  a = x
  b = y
  $('selection').style.left = (a / duration) * 100 + '%'
  $('selection').style.right = (1 - b / duration) * 100 + '%'
  $('start').value = time(a)
  $('end').value = time(b)
  $('cut').textContent = '↓ Speichern · ' + time(b - a)
  clock()
}
function clock() {
  $('clock').textContent = time(media.currentTime) + ' / ' + time(duration)
  $('cursor').style.left = (media.currentTime / duration) * 100 + '%'
}
function tick() {
  if (media.paused) return
  if (media.currentTime >= b) {
    media.pause()
    media.currentTime = b
  }
  clock()
  if (!media.paused) requestAnimationFrame(tick)
}
media.onplay = () => {
  $('play').textContent = 'Ⅱ'
  tick()
}
media.onpause = () => {
  $('play').textContent = '▶'
  clock()
}
media.ontimeupdate = clock
$('play').onclick = () => {
  if (!media.paused) return media.pause()
  if (media.currentTime < a || media.currentTime >= b - 0.01)
    media.currentTime = a
  media.play().catch((e) => statusText(e.message))
}
$('reset').onclick = () => range(0, duration)
$('markIn').onclick = () => range(Math.min(media.currentTime, b - 0.05), b)
$('markOut').onclick = () => range(a, Math.max(a + 0.05, media.currentTime))
for (const key of ['start', 'end']) {
  const input = $(key)
  input.onkeydown = (e) => {
    if (e.key === 'Enter') input.blur()
  }
  input.onchange = () => {
    const v = parse(input.value)
    const x = key === 'start' ? v : a,
      y = key === 'end' ? Math.min(duration, v) : b
    if (!(x >= 0 && y - x >= 0.05 && v <= duration + 0.001)) {
      statusText('Ungültige Zeit. Beispiel 01:23.500 oder 83,5 Sekunden.')
      return range(a, b)
    }
    statusText('Auswahl aktualisiert')
    media.pause()
    media.currentTime = x
    range(x, y)
  }
}
const track = $('track')
track.onpointerdown = (e) => {
  media.pause()
  drag = e.target.id || 'seek'
  track.setPointerCapture(e.pointerId)
  move(e)
}
function move(e) {
  if (!drag) return
  const rect = track.getBoundingClientRect()
  const v = clamp(
    ((e.clientX - rect.left) / rect.width) * duration,
    0,
    duration,
  )
  if (drag === 'left') range(Math.min(v, b - 0.05), b)
  if (drag === 'right') range(a, Math.max(v, a + 0.05))
  media.currentTime =
    drag === 'left' ? a : drag === 'right' ? Math.max(a, b - 2) : v
  clock()
}
track.onpointermove = move
track.onlostpointercapture = () => (drag = null)
