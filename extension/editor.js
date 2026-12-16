const api = globalThis.browser ?? chrome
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
async function switchMode(mode) {
  if ((mode === 'video') === video) return
  params.set('mode', mode)
  if (duration && (a > 0 || b < duration)) {
    params.set('from', a)
    params.set('to', b)
  } else {
    params.delete('from')
    params.delete('to')
  }
  try {
    const win = await api.windows.getCurrent()
    if (win.type === 'popup' && win.state === 'normal')
      await api.windows.update(win.id, {
        height: Math.min(screen.availHeight, mode === 'video' ? 960 : 688),
      })
  } catch {
    /* Resizing is optional on window managers that restrict popups. */
  }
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
function statusText(s, kind = 'info') {
  $('status').dataset.kind = kind
  $('status').textContent = s
}
function lock(active) {
  for (const key of ['audioMode', 'videoMode', 'cut', 'format', 'original'])
    $(key).disabled = active
}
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
  if (
    s.includes(':') &&
    s
      .split(':')
      .slice(1)
      .some((part) => Number(part) >= 60)
  )
    return NaN
  return /^(\d+:){0,2}\d+(\.\d+)?$/.test(s)
    ? s.split(':').reduce((n, x) => n * 60 + Number(x), 0)
    : NaN
}
function error(msg) {
  lock(false)
  $('load').hidden = true
  $('retry').hidden = false
  $('cut').disabled = true
  statusText(msg, 'error')
}
$('retry').onclick = () => location.reload()
$('title').textContent = title
if (!/^[\w-]{11}$/.test(id)) {
  $('title').textContent = 'Kein YouTube-Video geöffnet'
  statusText('Öffne ein YouTube-Video und klicke dort auf DL Cut.')
  $('load').hidden = true
  $('audioMode').disabled = $('videoMode').disabled = true
} else {
  port = api.runtime.connectNative('de.dlcut.audio')
  port.onDisconnect.addListener(() =>
    error(
      'Verbindung zum lokalen Helfer beendet. Install.cmd erneut starten. ' +
        (port.error?.message || api.runtime.lastError?.message || ''),
    ),
  )
  port.onMessage.addListener((m) => {
    if (m.type === 'update') {
      localStorage.updateVersion = m.version
      showUpdate()
    }
    if (m.type === 'updated') {
      statusText(
        'Aktualisiert auf ' + m.version + '. Erweiterung wird neu geladen …',
      )
      setTimeout(() => api.runtime.reload(), 1200)
    }
    if (m.type === 'error' && updating) {
      updating = false
      lock(false)
      $('updateButton').disabled = false
      return statusText('Update fehlgeschlagen. ' + m.value, 'error')
    }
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
    if (m.type === 'error') {
      if (duration) {
        lock(false)
        statusText('Export fehlgeschlagen. ' + m.value, 'error')
      } else error(m.value + ' · Prüfe das Video oder starte Update.cmd.')
    }
    if (m.type === 'transfer') {
      $('load').max = 100
      $('load').value = m.percent
      statusText(
        (m.kind === 'export' ? 'Schnitt übertragen' : 'Vorschau vorbereiten') +
          ' · ' +
          m.percent +
          ' %',
      )
    }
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
        showUpdate()
        if (Date.now() - Number(localStorage.updateCheck || 0) > 864e5) {
          localStorage.updateCheck = Date.now()
          port.postMessage({ type: 'checkUpdate' })
        }
      } else {
        save(URL.createObjectURL(blob), exportName + '.' + m.ext)
      }
    }
  })
  port.postMessage({ id, mode: video ? 'video' : 'audio' })
}
let updating = false
const isNewer = (x, y) => {
  x = x.split('.').map(Number)
  y = y.split('.').map(Number)
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]
  return false
}
function showUpdate() {
  const manifest = api.runtime.getManifest(),
    latest = localStorage.updateVersion
  if (!latest || !isNewer(latest, manifest.version)) return
  const firefox = Boolean(manifest.browser_specific_settings)
  $('update').hidden = false
  $('update').firstChild.textContent =
    'DL Cut ' +
    latest +
    ' ist verfügbar (installiert: ' +
    manifest.version +
    ').'
  $('updateButton').textContent = firefox
    ? 'Release öffnen'
    : 'Jetzt aktualisieren'
  $('updateButton').onclick = () => {
    if (firefox)
      return window.open(
        'https://github.com/frechdax1337/DL-Cut/releases/latest',
      )
    updating = true
    lock(true)
    $('updateButton').disabled = true
    port.postMessage({ type: 'applyUpdate' })
  }
}
async function save(url, name) {
  lock(true)
  let listener
  try {
    const downloadId = await api.downloads.download({
      url,
      filename: /^(con|prn|aux|nul|com[1-9]|lpt[1-9])\./i.test(name)
        ? '_' + name
        : name,
      conflictAction: 'uniquify',
    })
    statusText('Wird gespeichert …')
    await new Promise((resolve, reject) => {
      const check = (state) => {
        if (state === 'complete') resolve()
        if (state === 'interrupted') reject(Error('Download abgebrochen.'))
      }
      listener = (change) => {
        if (change.id === downloadId) check(change.state?.current)
      }
      api.downloads.onChanged.addListener(listener)
      api.downloads.search({ id: downloadId }).then((rows) => {
        if (!rows.length) reject(Error('Download wurde entfernt.'))
        else check(rows[0].state)
      }, reject)
    })
    statusText('Gespeichert · ' + name)
  } catch (e) {
    statusText(e.message, 'error')
  } finally {
    if (listener) api.downloads.onChanged.removeListener(listener)
    if (url !== original) URL.revokeObjectURL(url)
    lock(false)
  }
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
  lock(true)
  statusText('Schnitt wird als ' + format.toUpperCase() + ' exportiert …')
  port.postMessage({ start: a, end: b, format })
}
media.onerror = () =>
  error(
    'Der Browser kann diese Datei nicht abspielen. Prüfe die installierten Mediencodecs.',
  )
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
  if (from >= 0 && to - from >= 0.05 - 1e-9) {
    range(from, to)
    media.currentTime = from
  } else range(0, duration)
  $('mid').textContent = time(duration / 2).split('.')[0]
  $('total').textContent = time(duration).split('.')[0]
  $('track').setAttribute('aria-valuemax', duration)
  clock()
}
function drawPeaks(peaks) {
  const ctx = document.querySelector('canvas').getContext('2d')
  ctx.fillStyle = '#a4b7ca'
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
  $('track').setAttribute('aria-valuenow', media.currentTime.toFixed(3))
  $('clock').textContent = time(media.currentTime) + ' / ' + time(duration)
  $('cursor').style.left = (media.currentTime / duration) * 100 + '%'
}
let frame,
  loop = false
$('loop').onclick = () => {
  loop = !loop
  $('loop').setAttribute('aria-pressed', String(loop))
}
function boundary() {
  if (media.currentTime >= b && !media.paused) {
    if (loop) media.currentTime = a
    else {
      media.pause()
      media.currentTime = b
    }
  }
  clock()
}
function tick() {
  if (media.paused) return
  boundary()
  if (!media.paused) frame = requestAnimationFrame(tick)
}
media.onended = () => {
  if (loop) {
    media.currentTime = a
    media.play().catch((e) => statusText(e.message))
  }
}
media.onplay = () => {
  $('play').textContent = 'Ⅱ'
  tick()
}
media.onpause = () => {
  cancelAnimationFrame(frame)
  $('play').textContent = '▶'
  clock()
}
media.ontimeupdate = boundary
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
    if (!(x >= 0 && y - x >= 0.05 - 1e-9 && v <= duration + 0.001)) {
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
let grab = 0
track.onpointerdown = (e) => {
  if (e.button) return
  media.pause()
  const handle = e.target.closest('#left,#right')
  drag = handle ? handle.id : 'seek'
  const rect = track.getBoundingClientRect()
  // Keep the point where the handle was grabbed under the pointer instead of jumping.
  grab = handle
    ? (drag === 'left'
        ? rect.left + (a / duration) * rect.width
        : rect.left + (b / duration) * rect.width) - e.clientX
    : 0
  track.setPointerCapture(e.pointerId)
  e.preventDefault()
  move(e)
}
function move(e) {
  if (!drag) return
  const rect = track.getBoundingClientRect()
  const v = clamp(
    ((e.clientX + grab - rect.left) / rect.width) * duration,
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
track.onlostpointercapture = track.onpointercancel = () => (drag = null)

document.addEventListener('keydown', (e) => {
  if (
    $('editor').hidden ||
    e.altKey ||
    e.ctrlKey ||
    e.metaKey ||
    e.target.matches('input,select,summary')
  )
    return
  if (e.key === ' ' && e.target.matches('button:focus-visible')) return
  const action = { ' ': 'play', l: 'loop', i: 'markIn', o: 'markOut' }[
    e.key.toLowerCase()
  ]
  if (action) {
    e.preventDefault()
    if (!e.repeat) $(action).click()
  } else if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault()
    media.pause()
    media.currentTime = clamp(
      media.currentTime +
        (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 0.1 : 1),
      0,
      duration,
    )
    clock()
  }
})
