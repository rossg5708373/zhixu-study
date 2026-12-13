import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
const json=readFileSync(new URL('../lib/textbooks.json',import.meta.url),'utf8');
const source=readFileSync(new URL('../lib/catalog.ts',import.meta.url),'utf8').replace("import books from './textbooks.json';",'const books='+json+';');
const {books,candidates,selectedBook,guides}=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(source)).toString('base64'));
const binding={version:'人教版',grade:'七年级',term:'上册'};
test('matching isolates publisher, semester, subject and school system',()=>{
 const list=candidates(binding,'数学');assert.ok(list.some(b=>b.id==='1321001101241'));assert.ok(list.every(b=>b.system==='义务教育（六三学制）'));
 assert.equal(candidates({...binding,version:'北师大版'},'数学').length,0);
 assert.ok(candidates({...binding,system:'义务教育（五四学制）'},'数学').every(b=>!list.includes(b)));
 assert.equal(selectedBook({...binding,textbookIds:{数学:'1311001101241'}},'数学'),undefined);
 assert.equal(selectedBook({...binding,term:'下册',textbookIds:{数学:'1321001101241'}},'数学'),undefined);
});
test('guides link to exact catalog IDs, covers and reader use official HTTPS',()=>{
 for(const id of Object.keys(guides))assert.ok(books.find(b=>b.id===id));
 for(const b of books){assert.ok(b.cover.startsWith('https://jc.pep.com.cn/'));assert.ok(b.reader.startsWith('https://book.pep.com.cn/'));}
 assert.equal(new Set(books.map(b=>b.id)).size,books.length);
});
