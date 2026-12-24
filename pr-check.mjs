import {overlaps} from './discovery.mjs'

export function comparePRs(pulls) {
  const hits=[]
  for(const [i,a] of pulls.entries()) for(const b of pulls.slice(i+1)) {
    const matches=overlaps(a.records,b.records)
    const key=a.title.match(/^\[SV:[\w-]+\]/)?.[0]
    if(key && b.title.startsWith(key)) matches.push({reason:'Mã việc'})
    if(matches.length) hits.push({prs:[a.number,b.number],matches})
  }
  return hits
}

export function readPulls(repo,api,pages) {
  return pages('repos/'+repo+'/pulls?state=open&per_page=100').map(pr=>{
    const files=pages('repos/'+repo+'/pulls/'+pr.number+'/files?per_page=100')
    if(files.length>=3000) throw Error('Cần kiểm tra thủ công PR #'+pr.number)
    const records=[]
    for(const f of files) {
      if(f.status==='removed'||!/^proposals\/.+\.json$/.test(f.filename)) continue
      if(!/^[a-f0-9]{40}$/.test(f.sha)) throw Error('SHA không hợp lệ')
      const blob=api('repos/'+repo+'/git/blobs/'+f.sha)
      if(blob.encoding!=='base64'||blob.size>2000000) throw Error('Kiểm tra thủ công PR #'+pr.number)
      const patch=JSON.parse(Buffer.from(blob.content,'base64').toString())
      for(const r of patch.records??[]) records.push(r)
      for(const id of patch.reviewArticles??[]) records.push({id})
    }
    return {number:pr.number,title:pr.title,records}
  })
}
