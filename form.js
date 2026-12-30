const cinema = document.createElement('dialog')
cinema.className = 'cinema'
cinema.setAttribute('aria-labelledby','film-name')
cinema.innerHTML = '<form method="dialog"><strong id="film-name"></strong><button aria-label="Close player">Close ×</button></form><div></div>'
document.body.append(cinema)
const screenArea = cinema.querySelector('div')
function presentFilm(title,media) {
  cinema.querySelector('strong').textContent = title
  screenArea.replaceChildren(media)
  cinema.showModal()
}
cinema.onclick = event => { if (event.target === cinema) cinema.close() }
cinema.onclose = () => {
  screenArea.querySelector('video')?.pause()
  screenArea.replaceChildren()
}
document.querySelectorAll('#videos video').forEach(film=>{
  const launch=document.createElement('button')
  const title=film.getAttribute('aria-label')
  launch.className='poster'
  launch.setAttribute('aria-label','Play '+title)
  launch.setAttribute('aria-haspopup','dialog')
  const image=new Image()
  image.src=film.poster
  image.alt=''
  launch.append(image)
  film.replaceWith(launch)
  launch.onclick=()=>{
    presentFilm(title,film)
    film.play().catch(()=>{}) // Native controls remain available if autoplay is blocked.
  }
})
if (['http:', 'https:'].includes(location.protocol)) {
  document.querySelectorAll('.yt-preview').forEach(link=>{
    link.onclick=event=>{
      if(event.metaKey || event.ctrlKey || event.shiftKey) return
      event.preventDefault()
      const frame=document.createElement('iframe')
      frame.title=link.querySelector('img').alt
      frame.allowFullscreen=true
      frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen'
      frame.referrerPolicy='strict-origin-when-cross-origin'
      frame.src='https://www.youtube-nocookie.com/embed/'+link.dataset.video+'?autoplay=1'
      presentFilm(frame.title,frame)
    }
  })
}

const inquiry=document.querySelector('#inquiry')
if (inquiry) {
const recipient=document.querySelector('.email a').textContent
const statusLine=inquiry.querySelector('output')
function draft(){
  const data=new FormData(inquiry)
  const read=key=>String(data.get(key)).trim()
  return {subject:read('subject'),body:read('message')+'\n\n'+read('sender')+'\n'+read('reply')}
}
inquiry.oninput=()=>{statusLine.textContent=''}
inquiry.onsubmit=event=>{
  event.preventDefault()
  const {subject,body}=draft()
  statusLine.textContent='Send the draft in your email app. If it didn’t open, use Copy message below.'
  location.href='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)
}
document.querySelector('#draft-copy').onclick=async()=>{
  if(!inquiry.reportValidity())return
  const {subject,body}=draft()
  const text='To: '+recipient+'\nSubject: '+subject+'\n\n'+body
  try{
    await navigator.clipboard.writeText(text)
    statusLine.textContent='Copied. Paste into your email app to send.'
  }catch{
    statusLine.textContent=text
    const range=document.createRange()
    range.selectNodeContents(statusLine)
    getSelection().removeAllRanges()
    getSelection().addRange(range)
  }
}

}
