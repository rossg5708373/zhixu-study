import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const dest=path.resolve(process.argv[2]||path.join(root,'external-assets'));
await fs.mkdir(dest,{recursive:true});
const books=JSON.parse(await fs.readFile(path.join(root,'lib/textbooks.json'),'utf8'));
const tasks=books.map(b=>({id:b.id,url:b.cover,file:'textbook-covers/'+b.id+path.extname(new URL(b.cover).pathname),title:b.title,rights:'教材封面权利归原权利人；不属于项目 MIT 许可'}));
tasks.push({id:'font-license',url:'https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/OFL.txt',file:'fonts/OFL.txt',rights:'SIL Open Font License 1.1'});
const fontURL='https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700;800&display=swap';
async function fetchBytes(url){const r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('HTTP '+r.status);return Buffer.from(await r.arrayBuffer())}
try{const css=(await fetchBytes(fontURL)).toString('utf8');const urls=[...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]))];for(const [i,url] of urls.entries())tasks.push({id:'font-'+i,url,file:'fonts/'+i+path.extname(new URL(url).pathname),rights:'Noto 字体：SIL Open Font License；参见 THIRD_PARTY_NOTICES.md'});await fs.mkdir(path.join(dest,'fonts'),{recursive:true});await fs.writeFile(path.join(dest,'fonts/google-fonts-original.css'),css);let local=css;urls.forEach((u,i)=>local=local.replaceAll(u,'./'+i+path.extname(new URL(u).pathname)));await fs.writeFile(path.join(dest,'fonts/local-fonts.css'),local);}catch(e){tasks.push({id:'font-stylesheet',url:fontURL,file:'fonts/google-fonts-original.css',error:e.message})}
const results=[];let cursor=0;
async function worker(){while(cursor<tasks.length){const t=tasks[cursor++];let result={...t};for(let attempt=0;attempt<2;attempt++){try{if(t.error)throw Error(t.error);const bytes=await fetchBytes(t.url);await fs.mkdir(path.dirname(path.join(dest,t.file)),{recursive:true});await fs.writeFile(path.join(dest,t.file),bytes);result={...t,status:'downloaded',bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};break}catch(e){result={...t,status:'failed',error:e.message}}}results.push(result);if(results.length%100===0)console.log('Assets processed:',results.length,'/',tasks.length)}}
await Promise.all(Array.from({length:8},worker));results.sort((a,b)=>a.id.localeCompare(b.id));await fs.writeFile(path.join(dest,'manifest.json'),JSON.stringify({createdAt:new Date().toISOString(),source:'https://jc.pep.com.cn/',assets:results},null,2));console.log(JSON.stringify({total:results.length,downloaded:results.filter(x=>x.status==='downloaded').length,failed:results.filter(x=>x.status==='failed').length}));
