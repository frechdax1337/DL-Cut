const { spawn } = require('child_process'),
  assert = require('node:assert/strict')
const video = process.argv.includes('--video')
let completed = false
let p = spawn('cmd.exe', ['/d', '/c', 'host\\start.cmd'], {
  stdio: ['pipe', 'pipe', 'inherit'],
})
function post(x) {
  let b = Buffer.from(JSON.stringify(x)),
    h = Buffer.alloc(4)
  h.writeUInt32LE(b.length)
  p.stdin.write(Buffer.concat([h, b]))
}
let buf = Buffer.alloc(0),
  chunks = []
p.stdout.on('data', (d) => {
  buf = Buffer.concat([buf, d])
  while (buf.length >= 4 && buf.length >= 4 + buf.readUInt32LE()) {
    let n = buf.readUInt32LE() + 4,
      m = JSON.parse(buf.subarray(4, n))
    buf = buf.subarray(n)
    if (m.type === 'data' && (!video || !chunks.length))
      chunks.push(Buffer.from(m.value, 'base64'))
    if (m.type === 'error') {
      console.log(m)
      p.stdin.end()
      process.exitCode = 1
    }
    if (m.type === 'done') {
      console.log(m)
      const data = Buffer.concat(chunks)
      assert.ok(data.length > 1000)
      if (video) {
        assert.equal(m.ext, 'mp4')
        assert.equal(data.toString('ascii', 4, 8), 'ftyp')
      }
      if (m.ext === 'flac') assert.equal(data.toString('ascii', 0, 4), 'fLaC')
      if (m.ext === 'mp3') assert.equal(data.toString('ascii', 0, 3), 'ID3')
      chunks = []
      if (m.kind === 'preview')
        post({ start: 3.25, end: 5.75, format: video ? 'mp4' : 'flac' })
      else if (m.ext === 'flac') post({ start: 3.25, end: 5.75, format: 'mp3' })
      else {
        completed = true
        p.stdin.end()
      }
    }
  }
})
post({ id: 'aqz-KE-bpKQ', mode: video ? 'video' : 'audio' })

p.on('close', (code) => {
  if (code !== 0 || !completed) process.exitCode = 1
})
