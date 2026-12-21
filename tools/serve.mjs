import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.mp4':'video/mp4','.jpg':'image/jpeg','.json':'application/json','.xml':'application/xml','.txt':'text/plain','.wasm':'application/wasm','.webm':'video/webm','.vtt':'text/vtt; charset=utf-8'};
http.createServer((req,res)=>{
  try {
    const url=new URL(req.url,'http://localhost');
    let file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
    if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
    if(fs.existsSync(file)&&fs.statSync(file).isDirectory()) file=path.join(file,'index.html');
    if(!fs.existsSync(file)){res.writeHead(404);res.end('No encontrado');return;}
    const ext=path.extname(file);
    const {size}=fs.statSync(file);
    const headers={'Content-Type':types[ext]||'application/octet-stream','Cache-Control':'no-store','Content-Length':size};
    let range;
    if(ext==='.mp4'||ext==='.webm'){
      headers['Accept-Ranges']='bytes';
      const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
      if(match){
        const start=Number(match[1]),end=match[2]?Math.min(Number(match[2]),size-1):size-1;
        if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});res.end();return;}
        range={start,end};
        headers['Content-Length']=end-start+1;
        headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
      }
    }
    res.writeHead(range?206:200,headers);
    if(req.method==='HEAD') return res.end();
    const stream=fs.createReadStream(file,range);
    stream.on('error',()=>res.destroy());
    res.on('close',()=>stream.destroy());
    stream.pipe(res);
  }catch{res.writeHead(400);res.end('Solicitud inválida');}
}).listen(4173,'127.0.0.1',()=>console.log('Vista Tenkai: http://127.0.0.1:4173'));
