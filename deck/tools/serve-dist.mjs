// Static server for the built deck with byte-range support (video seeking) and one request per connection.
// Usage: node tools/serve-dist.mjs [port] [dir]
import {createServer} from 'node:http'
import {createReadStream,statSync} from 'node:fs'
import {extname,join,normalize,resolve} from 'node:path'
const [port='43192',dir='dist']=process.argv.slice(2)
const root=resolve(dir)
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml',
  '.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.woff2':'font/woff2','.woff':'font/woff','.ico':'image/x-icon','.txt':'text/plain'}
createServer((req,res)=>{
  res.setHeader('Connection','close');res.setHeader('Cache-Control','no-store')
  let path=normalize(decodeURIComponent(new URL(req.url,'http://x').pathname)).replace(/^([\\/])+/,'')
  let file=join(root,path)
  if(!file.startsWith(root)){res.writeHead(403).end();return}
  let st;try{st=statSync(file);if(st.isDirectory()){file=join(file,'index.html');st=statSync(file)}}catch{file=join(root,'index.html');st=statSync(file)}
  const type=TYPES[extname(file)]??'application/octet-stream',range=/bytes=(\d*)-(\d*)/.exec(req.headers.range??'')
  if(range){
    const start=range[1]?+range[1]:st.size-+range[2],end=range[1]&&range[2]?Math.min(+range[2],st.size-1):st.size-1
    if(start>=st.size||start>end){res.writeHead(416,{'Content-Range':`bytes */${st.size}`}).end();return}
    res.writeHead(206,{'Content-Type':type,'Content-Length':end-start+1,'Content-Range':`bytes ${start}-${end}/${st.size}`,'Accept-Ranges':'bytes'})
    if(req.method==='HEAD'){res.end();return}
    createReadStream(file,{start,end}).pipe(res);return
  }
  res.writeHead(200,{'Content-Type':type,'Content-Length':st.size,'Accept-Ranges':'bytes'})
  if(req.method==='HEAD'){res.end();return}
  createReadStream(file).pipe(res)
}).listen(+port,'127.0.0.1',()=>console.log(`serving ${root} on http://127.0.0.1:${port}/`))
