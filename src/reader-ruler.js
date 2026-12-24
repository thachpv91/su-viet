function mountRuler(root, event, periods) {
  const palette=[['#ede0c1','#705222'],['#d5e6de','#28594d'],['#f4d8cb','#913c2a'],['#e7e0ef','#624e79'],['#d6e4ee','#345570']]
  const {start,end=start}=event
  const center=(start+end)/2
  const nice=n=>{
    const unit=10**Math.floor(Math.log10(n))
    return unit*[1,2,5,10].find(k=>unit*k>=n)
  }
  const span=Math.max(30,Math.min(60,(end-start)*7),Math.ceil((end-start)*1.8))
  const left=Math.round(center-span/2), right=left+span
  const year=y=>y<0?(-y)+' TCN':String(y)
  const label=event.label || (start===end?year(start):year(start)+' – '+year(end))
  root.setAttribute('aria-label','Xem dòng thời gian · '+event.title+' · '+label)
  function draw(){
    const w=root.clientWidth
    if(!w)return
    const x=y=>(y-left)*w/span
    root.replaceChildren()
    function add(cls,pos,text=''){
      const el=document.createElement('span')
      el.className=cls
      el.style.left=pos+'px'
      el.textContent=text
      root.append(el)
      return el
    }
    const step=nice(span*(left<0?82:52)/w)
    for(let y=Math.ceil(left/(step/5))*step/5;y<right;y+=step/5){
      const major=y%step===0 && y!==0 && Math.min(x(y),w-x(y))>(y<0?32:17)
      const tick=add(major?'tick major':'tick',x(y))
      if(major)tick.appendChild(document.createElement('span')).textContent=year(y)
    }
    for(const p of periods){
      if(p.end<=left||p.start>=right)continue
      const a=Math.max(0,x(p.start)), width=Math.min(w,x(p.end))-a
      const bar=add('era',a,p.title)
      const [background,color]=palette[p.color]||palette[0]
      Object.assign(bar.style,{width:Math.max(1,width-1)+'px',background,color})
      bar.title=p.title+' · '+year(p.start)+' – '+year(p.end)
      if(bar.scrollWidth>bar.clientWidth)bar.textContent=p.title.replace(/^Nhà /,'')
      if(bar.scrollWidth>bar.clientWidth)bar.textContent=''
    }
    const size=Math.max(5,x(end)-x(start))
    add('focus',x(center)-size/2).style.width=size+'px'
    add('caption',x(center),label)
  }
  const observer=new ResizeObserver(draw)
  observer.observe(root)
  draw()
  return ()=>observer.disconnect()
}
