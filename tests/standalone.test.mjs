import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {mkdtemp} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import net from 'node:net';
test('standalone HTTP registration, persistence, files and unauthenticated isolation',{skip:!existsSync('dist-standalone/server/server.mjs')},async()=>{
 const probe=net.createServer();await new Promise(resolve=>probe.listen(0,'127.0.0.1',resolve));const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
 const data=await mkdtemp(path.join(tmpdir(),'zhixu-test-'));const origin=`http://127.0.0.1:${port}`;
 const app=spawn(process.execPath,['dist-standalone/server/server.mjs'],{env:{...process.env,PORT:String(port),PUBLIC_ORIGIN:origin,DATA_DIR:data,HOST:'127.0.0.1'},stdio:['ignore','pipe','pipe']});
 try{
  await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Startup timeout')),10000);app.stdout.on('data',x=>{if(x.toString().includes('listening')){clearTimeout(timeout);resolve()}});app.once('exit',code=>{clearTimeout(timeout);reject(Error('Server exited '+code))})});
  assert.equal((await fetch(origin)).status,200);assert.equal((await fetch(origin+'/api/data')).status,401);
  const payload={username:'独立测试用户',password:'test-only-password-123'};
  const auth=await fetch(origin+'/api/register',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(payload)});assert.equal(auth.status,200);const cookie=auth.headers.get('set-cookie').split(';')[0];const headers={Origin:origin,Cookie:cookie};
  const profile=await (await fetch(origin+'/api/data',{headers})).json();assert.equal(profile.username,payload.username);
  const updated=await fetch(origin+'/api/data',{method:'PUT',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({data:{...profile.data,goal:14},revision:0})});assert.equal(updated.status,200);
  const upload=await fetch(origin+'/api/upload',{method:'POST',headers:{...headers,'Content-Type':'image/png'},body:new Uint8Array([137,80,78,71])});assert.equal(upload.status,200);const {key}=await upload.json();assert.equal((await fetch(origin+'/api/file?key='+key,{headers})).status,200);assert.equal((await fetch(origin+'/api/file?key='+key)).status,401);
  assert.equal((await fetch(origin+'/api/data',{headers:{'oai-authenticated-user-id':'forged'}})).status,401);
  assert.equal((await fetch(origin+'/api/logout',{method:'POST',headers:{...headers,Origin:'https://other.test'},body:'{}'})).status,403);
  assert.equal(existsSync(path.join(data,'zhixu.sqlite')),true);
 }finally{if(app.exitCode===null&&app.signalCode===null){const exited=new Promise(resolve=>app.once('exit',resolve));app.kill();await exited;}}
});
