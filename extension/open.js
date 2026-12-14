chrome.action.onClicked.addListener((tab) => {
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
  chrome.windows.create({
    type: 'popup',
    width: 640,
    height: 580,
    url: chrome.runtime.getURL('editor.html') + '?' + params,
  })
})
