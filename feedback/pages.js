function feedbackFor(id=null){
 const entry=db[id]
 const title=entry?entry.t+' · '+stamp(entry):'Giao diện chung'
 const url=new URL('https://github.com/thachpv91/su-viet/issues/new')
 url.searchParams.set('title',(entry?'[Tư liệu] ':'[Giao diện] ')+title)
 if(entry)url.searchParams.set('template','history.md')
 else url.searchParams.set('body','Khoảng năm '+start+'–'+end+'\n\nMô tả vấn đề và đề xuất cải thiện\n')
 show('Góp ý','<p>'+safe(title)+'</p><p>Góp ý trên GitHub sẽ hiển thị công khai. Vui lòng không gửi thông tin cá nhân.</p><a class="box primary" target="_blank" rel="noopener" href="'+safe(url.href)+'">Gửi góp ý trên GitHub ↗</a><p><a href="https://github.com/thachpv91/su-viet/issues" target="_blank" rel="noopener">Xem các góp ý</a></p>')
}
function initFeedback(){
 const params=new URLSearchParams(location.search)
 const key=params.get('article')
 if(key!==null&&db[+key])jump(+key)
 if(params.has('feedback'))feedbackFor(params.get('feedback'))
}
