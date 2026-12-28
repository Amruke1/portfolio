(() => {
  const root = document.documentElement
  try { if (localStorage.getItem('amra-theme') === 'light') root.dataset.theme='light' } catch {}
  document.addEventListener('DOMContentLoaded',()=>{
    const control=document.querySelector('.theme')
    function refresh(){
      const light=root.dataset.theme==='light'
      control.title='Switch to '+(light?'dark':'light')+' mode'
      control.setAttribute('aria-label',control.title)
      control.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">'+(light?'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>')+'</svg>'
    }
    refresh()
    control.onclick=()=>{
      root.dataset.theme=root.dataset.theme==='light'?'dark':'light'
      try {localStorage.setItem('amra-theme',root.dataset.theme)} catch {}
      refresh()
    }
  })
})()
