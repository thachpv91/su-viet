import {linkRecords} from './src/links-build.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {claim,reservations} from './agent.mjs'

const record={id:0,title:'Bài mẫu'}
const mine={number:11,title:'[SV:0] Bài mẫu',login:'a',html_url:'issue/11'}
const earlier={...mine,number:10,login:'b',html_url:'issue/10'}
const run=(before, after)=>{
  let calls=0
  return claim(record,{login:'a',items:()=>calls++ ? after : before,
    create:()=>{assert.deepEqual(before,[]);return mine}})
}
test('Nhận mới và tiếp tục không tạo thêm Issue',()=>{
  assert.equal(run([],[mine]).issue,mine.html_url)
  assert.equal(run([mine]).id,0)
})
test('Từ chối việc đã nhận và khi thua cuộc đua',()=>{
  assert.throws(()=>run([earlier]),/issue\/10/)
  assert.throws(()=>run([],[mine,earlier]),/issue\/10/)
  assert.throws(()=>run([],[]),/Dừng/)
})
test('PR đang mở chặn cả chủ Issue',()=>{
  assert.throws(()=>run([mine,{...mine,number:12,pr:true}]),/Chưa có quyền/)
})
test('Phân biệt ID và bỏ qua Issue không gắn mã',()=>{
  assert.deepEqual([...reservations([mine,{title:'[SV:10] X'},{title:'UI'}]).keys()],[0,10])
})

import {discoverLeads as discover,contributions,overlaps} from './discovery.mjs'
import {comparePRs,readPulls} from './pr-check.mjs'
const row={id:1,title:'Mẫu',country:0,type:'Văn học',work:{author:'Tác Giả'},start:1200}
test('Tác giả được gộp, bỏ qua tên đã có và tên đã liên kết',()=>{
  const tasks=discover([row,{...row,id:2}])
  assert.equal(tasks.length,1)
  assert.deepEqual(tasks[0].related,[1,2])
  assert.equal(discover([row,{...row,id:3,title:'Tac Gia',type:'Nhân vật'}]).length,0)
  assert.equal(discover([{...row,work:{...row.work,authorId:0}}]).length,0)
  assert.equal(discover([row])[0].id,tasks[0].id)
})
test('Khoảng kết thúc mở, không dùng tác phẩm chưa định năm làm mốc',()=>{
  const p={id:2,title:'Kỳ',country:0,type:'Giai đoạn',start:1180,end:1200}
  assert.ok(discover([p,row]).some(t=>t.type==='Văn học'))
  assert.ok(!discover([{...p,undatedWorks:[row.work]},row]).some(t=>t.type==='Văn học'))
})
test('Năm trong bài có nguồn, tự biến mất khi đã có thẻ sự kiện',()=>{
  const a={recordId:1,sections:[{title:'Mục',blocks:[{refs:['s'],text:'Năm 1234, nội dung.'}]}],sources:[{id:'s',url:'https://example.org'}]}
  const lookup=rows=>discover(rows,[],[],[a]).filter(t=>t.kind==='date')
  assert.equal(lookup([row])[0].leads[0],'https://example.org')
  assert.equal(lookup([row,{country:0,type:'Sự kiện',id:2,title:'Mốc',start:1234}]).length,0)
})
test('Tên lặp khác bản ghi và đối chiếu danh mục',()=>{
  const x={...row,summary:'Nguyễn Văn Mẫu',work:null}
  assert.deepEqual(discover([x,{...x,id:2}],[x,{...x,title:'Khác'}]).map(t=>t.kind),['catalog','mention'])
})
test('Hết hạn sau 14 ngày, PR mở vẫn giữ chỗ, cập nhật mới gia hạn',()=>{
  const key='new-123456789abc'
  const now=Date.UTC(2026,5,20)
  const item={...mine,title:'[SV:'+key+'] X',updated_at:new Date(now-14*86400000).toISOString()}
  assert.equal(reservations([item],now).size,0)
  assert.ok(reservations([item],now-1).has(key))
  assert.ok(reservations([{...item,pr:true}],now).has(key))
  assert.ok(reservations([{...item,updated_at:new Date(now).toISOString()}],now).has(key))
})
test('So sánh tệp của hai PR, kể cả PR khác tên',()=>{
  const pages=url=>url.includes('/files?')?[{filename:'proposals/a.json',sha:'a'.repeat(40)}]:
    [{number:1,title:'A'},{number:2,title:'B'}]
  const pulls=readPulls('repo',()=>({encoding:'base64',content:Buffer.from(JSON.stringify({records:[row]})).toString('base64')}),pages)
  assert.equal(comparePRs(pulls)[0].matches[0].reason,'ID')
  assert.equal(overlaps([row],[{title:'MAU'}])[0].reason,'Tên')
  const summary='a b c d e f g h i j k l m'
  assert.equal(overlaps([{summary}],[{summary:summary+' n'}]).length,1)
  assert.equal(overlaps([row],[{id:2,title:'Khác'}]).length,0)
  assert.equal(comparePRs([1,2].map(number=>({number,title:'[SV:1] X',records:[]}))).length,1)
})

test('Trạng thái bài riêng độc lập với trạng thái mốc',()=>{
  const rows=['published','sample','sample','sample','draft'].map((status,id)=>
    ({id,status,type:'Sự kiện',title:'Mốc',country:0,start:id,summary:id===3?' ':'Có'}))
  const tasks=contributions(rows,[{recordId:1,status:'draft'},{recordId:2,status:'published'}])
  assert.deepEqual(tasks.map(t=>[t.id,t.kind]),[[0,'detail'],[1,'draft'],[3,'summary']])
})
test('Đúng ranh giới thời kỳ, mốc chuyển tiếp và dòng quốc gia',()=>{
  const period={id:0,title:'A',type:'Giai đoạn',start:1,end:5,country:0,summary:'A'}
  const next={...period,id:1,title:'B',start:5,end:9}
  const event={...next,id:2,type:'Sự kiện'}
  const tasks=contributions([period,next,event,{...event,id:3,closesPeriod:true},{...event,id:4,country:4}],[])
  assert.deepEqual(tasks.map(t=>t.periodId),[0,1,1,0,null])
  assert.equal(tasks.at(-1).line,'Anh')
  assert.equal(tasks[0].kind,'overview')
})

test('Liên kết bỏ tên cơ quan, chọn câu đủ nghĩa và ghi đúng nơi trích',()=>{
 const base={start:1945,end:1945,type:'Sự kiện'}
 const records=[
  {...base,id:1,type:'Nhân vật',title:'Hồ Chí Minh'},
  {...base,id:2,title:'Mốc chỉ dẫn nguồn',summary:'Bảo tàng Hồ Chí Minh ghi 1932, chuyên trang Hồ Chí Minh ghi 1933.'},
  {...base,id:3,title:'Mốc có bài đọc',article:{sections:[{title:'Tháng Chín',blocks:[{refs:['s1'],text:'Hồ Chí Minh không nghe. Hồ Chí Minh đọc bản Tuyên ngôn trước đông đảo đồng bào.'}]}]}},
  {...base,id:4,title:'Mốc có lược đồ',campaign:{steps:[{when:'2/9/1945',place:'Ba Đình',text:'Hồ Chí Minh đọc Tuyên ngôn Độc lập tại Quảng trường Ba Đình.'}]}},
 ]
 linkRecords(records)
 assert.equal(records[1].links,undefined)
 assert.match(records[2].links[0].text,/Tuyên ngôn/)
 assert.equal(records[2].links[0].at,'Tháng Chín')
 assert.equal(records[3].links[0].at,'2/9/1945 · Ba Đình')
 assert.equal(records[3].links[0].step,true)
})
