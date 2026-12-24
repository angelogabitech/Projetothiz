import http from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'dist');
export function server(){return http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,'http://localhost');let pathname=decodeURIComponent(url.pathname);if(!path.extname(pathname))pathname=path.posix.join(pathname,'index.html');
 const file=path.resolve(root,'.'+pathname);if(!file.startsWith(root+path.sep))throw Error('path');
 const data=await readFile(file);const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.woff':'font/woff','.svg':'image/svg+xml'};
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});res.end(data);
 }catch{res.writeHead(404);res.end('Não encontrado');}});}
if(process.argv[1]===fileURLToPath(import.meta.url)){server().listen(4189,'127.0.0.1',()=>console.log('Local: http://127.0.0.1:4189'));}
