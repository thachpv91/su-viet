// The timeline zoom is the span between the two visible years.
function sharedViewURL(){
 const url=new URL(location.protocol==='file:'?'https://thachpv91.github.io/su-viet/':location.href)
 url.search=''
 if(tocOpen()&&!readerOpen()){url.hash='muc-luc';return url.href}
 const p=new URLSearchParams({view:'1',rows:rows.join(','),from:start,to:end,year})
 if(cat)p.set('type',cat)
 if(compact)p.set('compact','1')
 if(!side.hidden&&selected>=0)p.set('id',selected)
 if(readerOpen()){
  p.set('read',readerDialog.dataset.record)
  if(readerDialog.dataset.story==='1')p.set('story','1')
 }
 if(rows.length===1&&!solo())p.set('compare','1')
 if(solo()){
  const panel=$('overviewPane').classList
  p.set('panel',!panel.contains('expanded')?'closed':panel.contains('wide')?'wide':'open')
 }
 url.hash=p.toString()
 return url.href
}

async function copyView(){
 const link=sharedViewURL()
 try{
  await navigator.clipboard.writeText(link)
  const note=$('shareNote')
  note.textContent='Đã sao chép liên kết'
  clearTimeout(copyView.timer)
  copyView.timer=setTimeout(()=>note.textContent='',2400)
 }catch{
  show('Chia sẻ dòng thời gian','<p>Sao chép liên kết bên dưới để gửi cho người khác.</p><input id="shareLink" aria-label="Liên kết chia sẻ" readonly style="width:100%;padding:10px">')
  const field=$('shareLink')
  field.value=link
  field.focus()
  field.select()
 }
}

function restoreSharedView(){
 const p=new URLSearchParams(location.hash.slice(1))
 if(p.get('view')!=='1')return false
 const lines=p.get('rows')||''
 if(!/^\d(,\d)*$/.test(lines))return false
 const list=lines.split(',').map(Number)
 if(list.some(r=>!names[r])||new Set(list).size!==list.length)return false
 const number=k=>/^-?\d+$/.test(p.get(k))?Number(p.get(k)):NaN
 const a=number('from'),b=number('to'),y=number('year')
 if(!(MIN<=a&&a<b&&b<=MAX&&MIN<=y&&y<=MAX))return false
 closeReader()
 closeToc()
 modal.close()
 $('dock').hidden=side.hidden=true
 selected=-1
 trail=[]
 overviewBounds=null
 rows=list
 if(p.get('compare')==='1')compareRows=list
 previousRows=solo()?[0,1]:list.slice()
 start=a
 end=b
 year=y
 compact=p.get('compact')==='1'
 cat=db.some(e=>e.type===p.get('type'))?p.get('type'):''
 const id=number('id'),read=number('read')
 if(db[id])detail(id,false,!db[read]||read===id)
 year=y
 draw()
 if(solo()){
  const panel=$('overviewPane').classList
  panel.toggle('expanded',!smallScreen()&&p.get('panel')!=='closed')
  panel.toggle('wide',p.get('panel')==='wide')
  syncOverview()
 }
 $('lanes').scrollTop=0
 if(db[read])openReader(read,p.get('story')==='1')
 return true
}
