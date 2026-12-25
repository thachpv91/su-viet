// Thước năm: thời kỳ ở trên, mốc sự kiện nối từ đúng năm xuống nhãn chia đều để không chồng chữ.
// Giữ trạng thái đóng mở khi chuyển sang mốc khác.
let othersOpen=false
function mountRuler(host,event,periods,moments=[],{back,pick,browse,others}={}){
  const palette=[['#ede0c1','#705222'],['#d5e6de','#28594d'],['#f4d8cb','#913c2a'],['#e7e0ef','#624e79'],['#d6e4ee','#345570']]
  const {start,end=start}=event
  const nice=n=>{
    const unit=10**Math.floor(Math.log10(n))
    return Math.max(1,unit*[1,2,5,10].find(k=>unit*k>=n))
  }
  const year=y=>y<0?(-y)+' TCN':String(y)
  const label=event.label || (start===end?year(start):year(start)+' – '+year(end))
  const markers=moments.length>1
  const root=document.createElement('div'),top=document.createElement('div')
  root.className='rBody'
  top.className='rOthers'
  host.replaceChildren(top,root)
  top.hidden=!others
  function draw(){
    const w=root.clientWidth
    if(!w)return
    const at=moments.findIndex(m=>m.current)
    const from=Math.max(0,Math.min(at-1,moments.length-3))
    const shown=w<620?moments.slice(from,from+3):moments
    const years=markers?shown.map(m=>m.year).concat(start,end):[start,end]
    const lo=Math.min(...years),hi=Math.max(...years)
    const span=markers?Math.max(30,Math.ceil((hi-lo)*1.16)):
      Math.max(30,Math.min(60,(end-start)*7),Math.ceil((end-start)*1.8))
    const left=Math.round((lo+hi-span)/2),right=left+span
    const x=y=>(y-left)*w/span
    const focused=host.getRootNode().activeElement?.dataset?.moment
    root.replaceChildren()
    if(others)drawOthers(x,w,left,right)
    function add(cls,pos,text='',tag='span'){
      const el=document.createElement(tag)
      el.className=cls
      el.style.left=pos+'px'
      el.textContent=text
      root.append(el)
      return el
    }
    const step=nice(span*(left<0?82:52)/w),minor=Math.max(1,step/5)
    for(let y=Math.ceil(left/minor)*minor;y<right;y+=minor){
      const major=y%step===0 && y!==0 && Math.min(x(y),w-x(y))>(y<0?32:17)
      const tick=add(major?'rTick major':'rTick',x(y))
      if(major)tick.appendChild(document.createElement('b')).textContent=year(y)
    }
    for(const p of periods){
      if(p.end<=left||p.start>=right)continue
      const a=Math.max(0,x(p.start)), width=Math.min(w,x(p.end))-a
      const bar=add('rEra',a,p.title)
      const [background,color]=palette[p.color]||palette[0]
      Object.assign(bar.style,{width:Math.max(1,width-1)+'px',background,color})
      bar.title=p.title+' · '+year(p.start)+' – '+year(p.end)
      if(bar.scrollWidth>bar.clientWidth)bar.textContent=p.title.replace(/^Nhà /,'')
      if(bar.scrollWidth>bar.clientWidth)bar.textContent=''
    }
    if(!markers||end>start){
      const size=Math.max(5,x(end)-x(start))
      add('rFocus',x((start+end)/2)-size/2).style.width=size+'px'
    }
    if(!markers){
      const caption=add('rCaption',x((start+end)/2),label,back?'button':'span')
      if(back){caption.onclick=back;caption.setAttribute('aria-label','Xem dòng thời gian · '+event.title+' · '+label)}
      return
    }
    const lines=document.createElementNS('http://www.w3.org/2000/svg','svg')
    lines.setAttribute('class','rLinks')
    lines.setAttribute('aria-hidden','true')
    root.append(lines)
    const row=document.createElement('div')
    row.className='rMoments'
    row.style.gridTemplateColumns='repeat('+shown.length+',minmax(0,1fr))'
    shown.forEach((m,i)=>{
      const on=m.current?' on':'',cx=(i+.5)*w/shown.length,px=x(m.year)
      const path=document.createElementNS('http://www.w3.org/2000/svg','path')
      path.setAttribute('d',`M${px} 4C${px} 26 ${cx} 18 ${cx} 42`)
      if(on)path.setAttribute('class','on')
      lines.append(path)
      add('rDot'+on,px)
      const item=document.createElement(m.current?'span':'button')
      item.className='rMoment'+on
      const when=document.createElement('b')
      // m.when đã được mã hoá HTML bởi stamp().
      when.innerHTML=m.current&&end>start?label:m.when
      item.append(when,m.title)
      if(m.current)item.setAttribute('aria-current','true')
      else{item.dataset.moment=m.id;item.onclick=()=>pick(m.id)}
      row.append(item)
    })
    lines.append(...lines.querySelectorAll('.on'))
    root.append(row)
    if(browse){
    const foot=document.createElement('div')
    foot.className='rBrowse'
    const open=document.createElement('button')
    open.textContent='Các mốc theo thời kỳ ▾'
    open.onclick=browse
    foot.append(open)
    root.append(foot)
    }
    if(focused)row.querySelector('[data-moment="'+focused+'"]')?.focus({preventScroll:true})
  }
  // Đóng: một dòng gọn. Mở: các dải nằm trên thước và dùng chung tỉ lệ với thước.
  function drawOthers(x,w,left,right){
    const refocus=top.contains(host.getRootNode().activeElement)
    const make=(tag,cls,text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el}
    const toggle=make('button','rToggle')
    toggle.setAttribute('aria-expanded',othersOpen)
    toggle.append(make('strong','','Cùng thời'),make('i',''))
    // Khi mở, các dải bên dưới đã nói đủ nên không lặp lại phần tóm tắt.
    const line=make('span','rLine')
    if(!othersOpen)line.innerHTML=contemporaryCells(others.map(o=>({name:o.name,color:o.color,title:o.phases.filter(p=>p.now).map(p=>p.title).join(', ')})).filter(o=>o.title))
    toggle.append(line)
    toggle.onclick=()=>{othersOpen=!othersOpen;draw()}
    top.replaceChildren(toggle)
    fitContemporary(line)
    if(othersOpen)for(const o of others){
      const row=make('div','rRow'),now=o.phases.find(p=>p.now),track=make('div','rTrack')
      row.style.setProperty('--ink',o.color)
      const name=make(o.compare&&now?'button':'span','rName',o.name+(o.compare&&now?' ›':''))
      if(o.compare&&now){name.onclick=o.compare;name.title='Đặt cạnh Việt Nam trên trục thời gian'}
      for(const p of o.phases){
        if(p.end<=left||p.start>=right)continue
        const a=Math.max(0,x(p.start)),size=Math.min(w,x(p.end))-a,bar=make('span','rPhase'+(p.now?' on':''),size>40?p.title:'')
        Object.assign(bar.style,{left:a+'px',width:Math.max(1,size-1)+'px'})
        bar.title=p.title+' · '+p.when.replace('&lt;','<')
        track.append(bar)
      }
      if(!track.childElementCount)track.append(make('em','','Chưa có dữ liệu trong khoảng này'))
      const mark=make('i','')
      mark.style.left=x(start)+'px'
      track.append(mark)
      row.append(name,track)
      top.append(row)
    }
    if(refocus)toggle.focus({preventScroll:true})
  }
  host.setAttribute('role','group')
  host.setAttribute('aria-label','Vị trí trên thước năm · '+event.title+' · '+label)
  let width=0
  const observer=new ResizeObserver(()=>{if(root.clientWidth!==width){width=root.clientWidth;draw()}})
  observer.observe(root)
  draw()
  return ()=>observer.disconnect()
}
