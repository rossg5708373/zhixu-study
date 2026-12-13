import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { DatabaseSync } from 'node:sqlite';
const source=readFileSync(new URL('../worker/index.ts',import.meta.url),'utf8').replace("import handler from 'vinext/server/fetch-handler';","const handler={fetch:()=>new Response('page')};");
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(source)).toString('base64'));
const sql=new DatabaseSync(':memory:');sql.exec(readFileSync(new URL('../drizzle/0001.sql',import.meta.url),'utf8'));
const DB={prepare(query){return {bind(...args){const stmt=sql.prepare(query);return {first:async()=>stmt.get(...args),run:async()=>({meta:{changes:Number(stmt.run(...args).changes)}})}}}}};
const files=new Map();const BUCKET={put:async(k,b,m)=>files.set(k,{b,m}),get:async(k)=>{const f=files.get(k);return f?{body:f.b,httpMetadata:f.m.httpMetadata}:null},delete:async(k)=>files.delete(k)};
const env={DB,BUCKET};let cookie='';
async function call(path,body,method=body?'POST':'GET',owner='teacher',origin='https://test.local'){const headers={'oai-authenticated-user-id':owner,Origin:origin,Cookie:cookie};if(body)headers['Content-Type']='application/json';return worker.fetch(new Request('https://test.local/api/'+path,{method,headers,body:body?JSON.stringify(body):undefined}),env,{})}
test('authentication, persistence, isolation and recovery lifecycle',async()=>{
 assert.equal((await call('data')).status,401);
 const a=await call('register',{username:'测试同学',password:'test-password-123',hint:'测试提示'});assert.equal(a.status,200);const saved=await a.json();assert.ok(saved.recovery);cookie=a.headers.get('Set-Cookie').split(';')[0];
 const loaded=await (await call('data')).json();assert.equal(loaded.username,'测试同学');assert.equal(loaded.revision,0);assert.deepEqual(loaded.data.errors,[]);
 assert.equal((await call('data',undefined,'GET','different-owner')).status,401);
 assert.equal((await call('data',{data:loaded.data,revision:0},'PUT','teacher','https://evil.test')).status,403);
 const d={...loaded.data,goal:7};assert.equal((await call('data',{data:d,revision:0},'PUT')).status,200);assert.equal((await call('data',{data:d,revision:0},'PUT')).status,409);
 assert.equal((await call('file?key=someone-else/private')).status,403);
 assert.equal((await call('recover',{username:'测试同学',password:'new-password-123',recovery:'wrong'})).status,400);
 const recovered=await call('recover',{username:'测试同学',password:'new-password-123',recovery:saved.recovery});assert.equal(recovered.status,200);assert.equal((await call('data')).status,401);cookie=recovered.headers.get('Set-Cookie').split(';')[0];assert.equal((await call('data')).status,200);
 await call('logout',{});assert.equal((await call('data')).status,401);
 assert.equal((await call('login',{username:'测试同学',password:'test-password-123'})).status,400);
 const login=await call('login',{username:'测试同学',password:'new-password-123'});assert.equal(login.status,200);
 const dbuser=sql.prepare('SELECT * FROM students').get();assert.notEqual(dbuser.password,'new-password-123');assert.notEqual(dbuser.recovery,saved.recovery);
});

