document.querySelectorAll('[data-book]').forEach(book => {
  const preview = book.querySelector('.sample-stack')
  const pages = [...preview.querySelectorAll('img')]
  if (!pages.length) return
  const stack = document.createElement('button')
  stack.type = 'button'
  stack.className = 'sample-stack'
  stack.setAttribute('aria-label','Next sample from '+book.querySelector('h3').textContent)
  const caption = document.createElement('output')
  caption.className = 'sample-caption'
  let current = 0
  function move(direction) {
    current = (current + direction + pages.length) % pages.length
    stack.replaceChildren(...pages.slice(current), ...pages.slice(0,current))
    caption.textContent = 'Sample '+(current+1)+' / '+pages.length+' · '+pages[current].alt
  }
  stack.onclick = () => move(1)
  stack.onkeydown = e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      move(e.key === 'ArrowLeft' ? -1 : 1)
    }
  }
  move(0)
  preview.replaceWith(stack,caption)
})
