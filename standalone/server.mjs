import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {fileURLToPath} from 'node:url';
import worker from './worker.mjs';
const base=path.dirname(fileURLToPath(import.meta.url));
const dataDir=path.resolve(process.env.DATA_DIR||'data');
const clientDir=path.resolve(base,'../client');
const port=Number(process.env.PORT||3000);
const host=process.env.HOST||'127.0.0.1';
const origin=new URL(process.env.PUBLIC_ORIGIN||`http://localhost:${port}`).origin;
await fs.mkdir(dataDir,{recursive:true});
const db=new DatabaseSync(path.join(dataDir,'zhixu.sqlite'));
db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;');
if(!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='students'").get())db.exec(await fs.readFile(path.join(base,'schema.sql'),'utf8'));
const DB = {
 prepare(sql) {
  return { bind(...values) {
   return {
    async first() { return db.prepare(sql).get(...values) || null; },
    async run() { const result=db.prepare(sql).run(...values); return {meta:{changes:Number(result.changes)}}; }
   };
  }};
 }
};
function keyPath(key){if(!/^[a-f0-9-]+\/[a-f0-9-]+$/i.test(key))throw Error('Invalid object key');return path.join(dataDir,'uploads',key)}
const BUCKET={async put(key,body,options){const p=keyPath(key);await fs.mkdir(path.dirname(p),{recursive:true});await fs.writeFile(p,Buffer.from(body));await fs.writeFile(p+'.json',JSON.stringify(options.httpMetadata));},async get(key){const p=keyPath(key);try{const bytes=await fs.readFile(p);const metadata=JSON.parse(await fs.readFile(p+'.json','utf8'));return {body:bytes,size:bytes.length,httpMetadata:metadata,async arrayBuffer(){return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)}}}catch(e){if(e.code==='ENOENT')return null;throw e}},async delete(key){const p=keyPath(key);await fs.rm(p,{force:true});await fs.rm(p+'.json',{force:true})}};
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.ttf':'font/ttf'};
const server=http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,origin);
 if(url.pathname==='/health'){res.writeHead(200,{'Content-Type':'application/json'});res.end('{"ok":true}');return}
 if(url.pathname==='/signin-with-chatgpt'||url.pathname==='/callback'){res.writeHead(400,{'Content-Type':'text/plain; charset=utf-8'});res.end('独立部署无需 ChatGPT。旧档案须先在原站迁移并导出；本服务器不冒充原平台身份。');return}
 if(url.pathname.startsWith('/api/')){
  let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>9*1024*1024){res.writeHead(413);res.end('Request too large');return}chunks.push(chunk)}
  const headers=new Headers();for(const [key,value] of Object.entries(req.headers)){if(value&&!key.startsWith('oai-')&&!['host','connection','transfer-encoding','content-length','cf-connecting-ip'].includes(key))headers.set(key,Array.isArray(value)?value.join(','):value)}
  // Only trust a reverse proxy when explicitly configured; never trust browser identity headers.
  const ip=process.env.TRUST_PROXY==='1'?String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',').at(-1).trim():req.socket.remoteAddress;
  headers.set('CF-Connecting-IP',ip||'unknown');
  const body=Buffer.concat(chunks);const request=new Request(new URL(req.url,origin),{method:req.method,headers,...(!['GET','HEAD'].includes(req.method)?{body}:{} )});
  const response=await worker.fetch(request,{DB,BUCKET},{});res.statusCode=response.status;response.headers.forEach((value,key)=>res.setHeader(key,value));res.setHeader('X-Content-Type-Options','nosniff');res.end(Buffer.from(await response.arrayBuffer()));return;
 }
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
 const file=path.resolve(clientDir,'.'+decodeURIComponent(url.pathname));if(file!==clientDir&&!file.startsWith(clientDir+path.sep)){res.writeHead(403);res.end();return}
 let actual=file;try{if(!(await fs.stat(actual)).isFile())actual=path.join(clientDir,'index.html')}catch{if(path.extname(file)){res.writeHead(404);res.end();return}actual=path.join(clientDir,'index.html')}
 const content=await fs.readFile(actual);res.writeHead(200,{'Content-Type':mime[path.extname(actual)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':actual.endsWith('.html')?'no-store':'public, max-age=3600'});res.end(req.method==='HEAD'?undefined:content);
 }catch{res.writeHead(500,{'Content-Type':'application/json'});res.end('{"error":"服务器暂时无法完成请求"}')}});
server.listen(port,host,()=>console.log(`Zhixu standalone listening on ${host}:${port}; public origin ${origin}`));
process.on('SIGTERM',()=>server.close(()=>{db.close();process.exit(0)}));
