const api = globalThis.browser ?? chrome
api.action.onClicked.addListener((tab) => {
  const u = new URL(tab.url || 'about:blank')
  const id = /(^|\.)youtube\.com$/.test(u.hostname)
    ? u.searchParams.get('v') ||
      u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/)?.[1]
    : u.hostname === 'youtu.be'
      ? u.pathname.slice(1)
      : ''
  const params = new URLSearchParams({
    id: id || '',
    title: (tab.title || 'Audio').replace(/ - YouTube$/, ''),
  })
  api.windows.create({
    type: 'popup',
    width: 720,
    height: 688,
    url: api.runtime.getURL('editor.html') + '?' + params,
  })
})
