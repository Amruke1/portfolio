(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  reduce.onchange = () => { if (reduce.matches) document.getAnimations().forEach(a => a.cancel()) }
  const bar = document.createElement('div')
  bar.className = 'progress'
  document.body.append(bar)
  function progress() {
    const range = document.documentElement.scrollHeight - innerHeight
    bar.style.transform = 'scaleX('+Math.min(1,scrollY/Math.max(1,range))+')'
  }
  addEventListener('scroll',progress,{passive:true})
  new ResizeObserver(progress).observe(document.body)

  function enter(el, delay = 0, from = 'translateY(22px)') {
    if (!el || reduce.matches) return
    el.animate([{opacity:0,transform:from},{opacity:1,transform:'none'}],
      {duration:630,delay,easing:'cubic-bezier(.16,.8,.24,1)',fill:'backwards'})
  }
  if (!location.hash || location.hash === '#top') {
    document.querySelectorAll('h1 span,.hero p,.hero .button').forEach((el,i)=>enter(el,i*75))
    enter(document.querySelector('.portrait'),90,'translateY(26px) scale(.96)')
  }
  const reveal = new IntersectionObserver(entries => {
    let stagger = 0
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      reveal.unobserve(entry.target)
      enter(entry.target,Math.min(180,stagger++*55))
    }
  })
  document.querySelectorAll('section:not(#tools) h2,#work article,#social .shot,#videos article,#youtube article,#experience article,.bio,#credentials li,#contact a,footer').forEach(el=>reveal.observe(el))

  if (document.querySelector('#tools')) {
    const tools = document.querySelector('#tools')
    const rows = [...tools.querySelectorAll(':scope > div')]
    const categories = {
      'Design & video':'Creative','Creative resources':'Creative',
      'AI assistants & platforms':'AI','AI images':'AI','AI video & audio':'AI',
      'Social platforms':'Marketing','Advertising & management':'Marketing',
      'Social analytics':'Marketing','Analytics & search':'Marketing',
      'Languages & markup':'Development','Development':'Development','Backend services':'Development'
    }
    const filters = document.createElement('div')
    filters.className = 'filters'
    filters.setAttribute('role','group')
    filters.setAttribute('aria-label','Filter skills')
    tools.querySelector('h2').after(filters)
    for (const name of ['All','Creative','AI','Marketing','Development','Productivity']) {
      const button = document.createElement('button')
      button.textContent = name
      button.setAttribute('aria-pressed', name === 'All')
      button.onclick = () => {
        for (const choice of filters.children) choice.setAttribute('aria-pressed',choice===button)

        for (const row of rows) {
          const category = categories[row.querySelector('h3').textContent] || 'Productivity'
          row.hidden = name !== 'All' && category !== name

        }
      }
      filters.append(button)
    }
    const featured = document.createElement('ul')
    featured.className = 'skill-picks'
    featured.setAttribute('aria-label','Featured tools')
    const toolsByName = new Map([...tools.querySelectorAll(':scope > div li')].map(item=>[item.textContent.trim(),item]))
    for(const name of ['Trello','Jira','Slack','Meta Business Suite','Google Analytics','Canva','Photoshop','After Effects','CapCut','Kling','HeyGen','OpenAI']) {
      const item = toolsByName.get(name)
      if(item) featured.append(item.cloneNode(true))
    }
    const expand = document.createElement('button')
    expand.className = 'expand-skills'
    filters.before(expand,featured)
    function setExpanded(show) {
      expand.textContent = show ? 'Show featured tools' : 'View all skills ('+toolsByName.size+')'
      expand.setAttribute('aria-expanded',String(show))
      featured.hidden = show
      filters.hidden = !show
      if(show) filters.firstChild.click()
      else rows.forEach(row=>row.hidden=true)
    }
    expand.onclick = () => setExpanded(!featured.hidden)
    setExpanded(false)
  }
  if (document.querySelector('#copy')) {
    const copy = document.querySelector('#copy')
    let resetLabel
    copy.onclick = async () => {
      const email = document.querySelector('.email a')
      try {
        await navigator.clipboard.writeText(email.textContent)
        copy.textContent = 'Copied ✓'
      } catch {
        const range = document.createRange()
        range.selectNodeContents(email)
        const selection = getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        copy.textContent = 'Email selected'
      }
      clearTimeout(resetLabel)
      resetLabel = setTimeout(()=>copy.textContent='Copy email',2400)
    }
  }
  if (document.querySelector('#development')) {
    const work = document.querySelector('#development')
    const projects = [...work.querySelectorAll('[data-category]')]
    const picker = document.createElement('div')
    picker.className = 'filters'
    picker.setAttribute('role','group')
    picker.setAttribute('aria-label','Filter projects')
    work.querySelector('summary').after(picker)
    for (const name of ['All projects','Websites','Apps','Software']) {
      const button = document.createElement('button')
      button.textContent = name
      button.setAttribute('aria-pressed',name==='All projects')
      button.onclick = () => {
        for (const choice of picker.children) choice.setAttribute('aria-pressed',choice===button)
        for (const project of projects) {
          project.hidden = name!=='All projects' && project.dataset.category!==name
          if (!project.hidden) {
            reveal.unobserve(project)
            enter(project)
          }
        }
      }
      picker.append(button)
    }
  }
  if (document.querySelector('.slice-panels')) {
    const gallery = document.createElement('dialog')
    gallery.className = 'branding'
    gallery.setAttribute('aria-label','Slice Pizza gallery')
    gallery.innerHTML = '<div></div><form method="dialog"><button type="button" aria-label="Previous image">←</button><span aria-live="polite"></span><button type="button" aria-label="Next image">→</button><button>Close ×</button></form>'
    document.body.append(gallery)
    const panels = document.querySelector('.slice-panels')
    const slides = [...panels.querySelectorAll('img'),document.querySelector('.slice-title img')]
    const names = ['Instagram grid','Left post','Middle post','Right post','Slice House logo']
    let current = 0
    function showSlide(index) {
      current = (index+names.length)%names.length
      const stage = gallery.querySelector('div')
      stage.replaceChildren(...(current ? [slides[current-1]] : slides.slice(0,3)).map(img=>img.cloneNode()))
      gallery.querySelector('span').textContent = names[current]
      enter(stage,0,'scale(.98)')
    }
    panels.onclick = () => { gallery.showModal();showSlide(0) }
    const [previous,next] = gallery.querySelectorAll('button')
    previous.onclick = () => showSlide(current-1)
    next.onclick = () => showSlide(current+1)
    gallery.onkeydown = e => {
      if (e.key==='ArrowLeft') showSlide(current-1)
      if (e.key==='ArrowRight') showSlide(current+1)
    }
    gallery.onclick = e => { if (e.target===gallery) gallery.close() }
  }
  const viewer = document.createElement('dialog')
  viewer.innerHTML = '<img alt=""><form method="dialog"><span id="image-title"></span><button>Close ×</button></form>'
  viewer.setAttribute('aria-labelledby','image-title')
  document.body.append(viewer)
  viewer.onclick = e => { if (e.target === viewer) viewer.close() }
  document.querySelectorAll('a.shot,.slice-title a,.featured h3 a').forEach(link=>{
    link.addEventListener('click',e=>{
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      const image = viewer.querySelector('img')
      image.src = link.href
      image.alt = link.querySelector('img')?.alt || 'Stihi homepage'
      viewer.querySelector('span').textContent = link.closest('.slice-title') ? 'Slice House logo' : ((link.querySelector('h3') || link).textContent.trim() || 'Stihi').replace('↗','').trim()
      viewer.showModal()
    })
  })
})()



;(() => {
  const enabled = matchMedia('(prefers-reduced-motion:no-preference)')
  const surface = document.querySelector('.hero figure')
  if (!surface) return
  const light = document.createElement('div')
  light.className = 'spotlight'
  document.body.prepend(light)
  let x=0, y=0, goalX=0, goalY=0, frame=0, last=0
  function ease(now) {
    const step = 1 - Math.exp(-Math.min(50, now-last)/115)
    last = now
    x += (goalX-x)*step
    y += (goalY-y)*step
    const done = Math.abs(goalX-x)+Math.abs(goalY-y)<.08
    if (done) { x=goalX; y=goalY }
    light.style.transform = 'translate(-50%,-50%) translate3d('+(x*innerWidth/54)+'px,'+(y*innerHeight/40)+'px,0)'
    surface.style.setProperty('--light-x', x.toFixed(2)+'px')
    surface.style.setProperty('--light-y', y.toFixed(2)+'px')
    frame = done ? 0 : requestAnimationFrame(ease)
  }
  function aim(a,b) {
    if (!enabled.matches) return
    goalX=a; goalY=b
    if (!frame) { last=performance.now(); frame=requestAnimationFrame(ease) }
  }
  addEventListener('pointermove', e => {
    if (e.pointerType==='touch' || !enabled.matches) return
    light.classList.add('active')
    aim((e.clientX/innerWidth-.5)*54,(e.clientY/innerHeight-.5)*40)
  },{passive:true})
  document.documentElement.addEventListener('pointerleave',()=>aim(0,0))
  addEventListener('blur',()=>aim(0,0))
  enabled.addEventListener('change',()=>{
    light.classList.remove('active')
    cancelAnimationFrame(frame)
    frame=x=y=goalX=goalY=0
    surface.style.removeProperty('--light-x')
    surface.style.removeProperty('--light-y')
  })
})()




;(() => {
  const mast = document.querySelector('.mast')
  const menu = mast.querySelector('.menu')
  const setMenu = open => {
    menu.setAttribute('aria-expanded', String(open))
    menu.textContent = open ? 'Close' : 'Menu'
  }
  menu.onclick = () => setMenu(menu.getAttribute('aria-expanded') !== 'true')
  document.addEventListener('click', e => {
    if (!mast.contains(e.target) || e.target.closest('a')) setMenu(false)
  })
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false)
      menu.focus()
    }
  })
  mast.addEventListener('focusout', e => {
    if (e.relatedTarget && !mast.contains(e.relatedTarget)) setMenu(false)
  })
  matchMedia('(max-width:1100px)').onchange = () => setMenu(false)
})()


{
  const emailFrame = document.querySelector('.campaign-email iframe')
  if (emailFrame && location.protocol !== 'file:') {
    function fitEmail() {
      const body = emailFrame.contentDocument?.body
      if (!body || !body.firstElementChild) return
      const resize = () => {
        emailFrame.style.height = Math.ceil(body.getBoundingClientRect().height) + 'px'
      }
      resize()
      new ResizeObserver(resize).observe(body)
    }
    emailFrame.addEventListener('load', fitEmail, {once:true})
    fitEmail()
  }
}

;(() => {
  const panels = document.querySelectorAll('details.video-fold')
  function revealPanel(hash) {
    const section = document.getElementById(hash.slice(1))
    const panel = section?.querySelector('details.video-fold')
    if (panel) panel.open = true
  }
  revealPanel(location.hash)
  addEventListener('hashchange', () => revealPanel(location.hash))
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', () => revealPanel(link.hash))
  })
  panels.forEach(panel => panel.addEventListener('toggle', () => {
    if (panel.open) return
    panel.querySelectorAll('video').forEach(video => video.pause())
    panel.querySelectorAll('iframe[src*="tiktok.com"]').forEach(frame => {
      frame.contentWindow?.postMessage({'x-tiktok-player':true,type:'pause'}, 'https://www.tiktok.com')
    })
  }))
})()


;(() => {
  const strip = document.querySelector('.brand-strip')
  if (!strip) return
  const list = strip.querySelector('ul')
  const copy = list.cloneNode(true)
  copy.setAttribute('aria-hidden','true')
  strip.append(copy)
  strip.tabIndex = 0
  strip.setAttribute('role','group')
  strip.setAttribute('aria-label','Brands I’ve worked with')
  strip.classList.add('running')
})()
