// Bài chưa có album riêng thì dùng ảnh gắn với mốc, giống khung bên.
function albumImages(id){
 const r=db[id].record,album=r.article?.photos
 return (album?.length?album:(r.photos||[]).map(id=>({id}))).map(item=>item.file?item:{...photos.get(item.id),place:item.place,artifact:item.artifact})
}
function mapAnchor(p,short=false){
 if(!p.place)return ''
 const url='https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent(p.place)
 const label=p.artifact?'Xem bảo tàng trên Google Maps':'Xem trên Google Maps'
 return '<a href="'+url+'" target="_blank" rel="noopener noreferrer" title="'+label+' · '+safe(p.place)+'" aria-label="'+label+' · '+safe(p.place)+'"><svg style="vertical-align:middle" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg> '+(short?(p.artifact?'Bảo tàng':'Bản đồ'):label+' ↗')+'</a>'
}
function albumSrc(p,small=false){return p.file?'assets/articles/'+p.file+'-'+(small?480:1600)+'.webp':photoURL(p.id,small)}
function openAlbum(id,i){
 const items=albumImages(id),p=items[i]
 const license=p.terms?'<a target="_blank" rel="noopener" href="'+safe(p.terms)+'">'+safe(p.license)+'</a>':safe(p.license)
 const picker=items.map((item,j)=>'<button aria-label="'+safe(item.caption)+'" class="'+(i===j?'selected':'')+'" onclick="openAlbum('+id+','+j+')"><img alt="" src="'+albumSrc(item,true)+'"></button>').join('')
 show('Ảnh tư liệu · '+(i+1)+' / '+items.length,'<img class="original" src="'+albumSrc(p)+'" alt="'+safe(p.caption)+'"><h3>'+safe(p.caption)+'</h3>'+mapAnchor(p)+'<p class="byline">'+safe(p.author)+' · <a target="_blank" rel="noopener" href="'+safe(p.source)+'">Wikimedia Commons</a> · '+license+' · Bản thu nhỏ WebP</p><div class="photoPicker">'+picker+'</div>')
 modal.classList.add('viewer')
}
function periodPhotos(e){
 const items=albumImages(e.id)
 if(!items.length)return e.img==null?'':'<div class="aiPic" style="--x:'+e.img%3*50+'%;--y:'+(e.img>2?100:0)+'%"></div><small>Tranh minh họa AI</small>'
 const cards=items.map((p,i)=>'<figure><button onclick="openAlbum('+e.id+','+i+')" aria-label="Xem ảnh lớn · '+safe(p.caption)+'"><img class="'+(p.artifact||p.file&&!p.place?'artifact':p.file?'':p.whole?'artifact':'record')+'" src="'+albumSrc(p,!!p.file)+'" alt=""><span>'+safe(p.caption)+'</span></button>'+mapAnchor(p,true)+'</figure>')
 const tile=videoTile(e)
 // Ô video đứng thứ hai để trên điện thoại vẫn ló ra mép phải.
 if(tile)cards.splice(1,0,'<figure>'+tile+'</figure>')
 return '<div class="periodPhotos" role="group" aria-label="Hình ảnh liên quan">'+cards.join('')+'</div><button class="photoInfo" onclick="openAlbum('+e.id+',0)">'+items.length+' ảnh · Xem ảnh lớn và nguồn</button>'+(e.record.article?.photoNote?'<small>'+safe(e.record.article.photoNote)+'</small>':'')
}
