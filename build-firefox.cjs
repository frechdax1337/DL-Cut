const fs = require('node:fs')
const path = require('node:path')
const source = path.join(__dirname, 'extension')
const target = path.join(__dirname, 'firefox')
const manifest = require('./extension/manifest.json')
delete manifest.key
manifest.background = { scripts: ['open.js'] }
manifest.browser_specific_settings = {
  gecko: {
    id: 'dl-cut@frechdax1337.github.io',
    strict_min_version: '142.0',
    data_collection_permissions: { required: ['none'] },
  },
}
fs.mkdirSync(target, { recursive: true })
for (const name of [
  'editor.html',
  'editor.js',
  'open.js',
  'style.css',
  ...Object.values(manifest.icons),
]) {
  fs.copyFileSync(path.join(source, name), path.join(target, name))
}
fs.writeFileSync(
  path.join(target, 'manifest.json'),
  JSON.stringify(manifest, null, 2) + '\n',
)
