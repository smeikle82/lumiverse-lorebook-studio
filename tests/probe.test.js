import {test} from "node:test";
import assert from "node:assert/strict";
import {runProbe} from "../dist/backend.js";

const clone=x=>structuredClone(x);
const runId="probe-unit-test-123";
function mocks({omit=false,dropFolder=false,failCreate=false,failDelete=false,ignoreGreeting=false}={}){
  const bookRows=new Map([["existing",{id:"existing",name:"Real book",metadata:{untouched:true}}]]);
  const entryRows=new Map([["real-entry",{id:"real-entry",world_book_id:"existing",content:"Real content",revision:1}]]);
  let id=0,creates=0;
  const checkUser=user=>assert.equal(user,"owner");
  const backendBook=b=>{
    if(!b)return null;
    const copy=clone(b);if(omit)delete copy.folder;return copy;
  };
  const backendEntry=e=>{
    if(!e)return null;
    const copy=clone(e);
    if(omit)for(const key of ["folder","tags","outlet_name","wi_marker","wi_marker_side","vector_index_status"])delete copy[key];
    return copy;
  };
  const entries={
    async get(id,user){checkUser(user);return backendEntry(entryRows.get(id));},
    async list(bookId,{limit,offset,userId}){checkUser(userId);const rows=[...entryRows.values()].filter(e=>e.world_book_id===bookId);return {data:rows.slice(offset,offset+limit).map(backendEntry),total:rows.length};},
    async create(bookId,input,user){checkUser(user);assert.notEqual(bookId,"existing");assert.ok(bookRows.has(bookId));const e={...clone(input),id:"e"+(++id),uid:"u"+id,world_book_id:bookId,revision:1,vector_index_status:"not_enabled"};if(ignoreGreeting)e.exclude_greeting=false;entryRows.set(e.id,e);return backendEntry(e);},
    async update(id,input,user){checkUser(user);assert.notEqual(id,"real-entry");const old=entryRows.get(id);if(input.expected_revision!==undefined&&input.expected_revision!==old.revision)throw Error("Revision conflict");const patch=clone(input);delete patch.expected_revision;if(ignoreGreeting)delete patch.exclude_greeting;const e={...old,...patch,revision:old.revision+1};entryRows.set(id,e);return backendEntry(e);},
    async delete(id,user){checkUser(user);assert.notEqual(id,"real-entry");return entryRows.delete(id);}
  };
  const api={world_books:{
    entries,
    async list({limit,offset,userId}){checkUser(userId);return {total:bookRows.size,data:[...bookRows.values()].slice(offset,offset+limit).map(backendBook)};},
    async create(input,user){checkUser(user);if(failCreate&&++creates===2)throw Error("Create failed");const row={...clone(input),id:"b"+(++id)};if(dropFolder)delete row.folder;bookRows.set(row.id,row);return backendBook(row);},
    async get(id,user){checkUser(user);return backendBook(bookRows.get(id));},
    async update(id,input,user){checkUser(user);assert.notEqual(id,"existing");const row={...bookRows.get(id),...clone(input)};bookRows.set(id,row);return backendBook(row);},
    async delete(id,user){checkUser(user);assert.notEqual(id,"existing");if(failDelete)throw Error("Delete failed");for(const e of entryRows.values())if(e.world_book_id===id)entryRows.delete(e.id);return bookRows.delete(id);}
  },async batch(ops,{userId}){checkUser(userId);const prior=clone(entryRows);try{const results=[];for(const op of ops)results.push({ok:true,result:await entries.update(op.args.entryId,op.args.input,userId)});return results;}catch(e){entryRows.clear();for(const [k,v] of prior)entryRows.set(k,v);return ops.map(()=>({ok:false,error:e.message}));}}};
  const snapshot=async(_,ids)=>({books:[...bookRows.values()].filter(b=>ids.includes(b.id)).map(clone),entries:[...entryRows.values()].filter(e=>ids.includes(e.world_book_id)).map(clone)});
  return {api,snapshot,bookRows,entryRows};
}
async function run(m,extra={}){return runProbe(m.api,{runId,userId:"owner",snapshot:m.snapshot,...extra});}
function assertUntouched(m){assert.deepEqual(m.bookRows.get("existing"),{id:"existing",name:"Real book",metadata:{untouched:true}});assert.deepEqual(m.entryRows.get("real-entry"),{id:"real-entry",world_book_id:"existing",content:"Real content",revision:1});}
function assertClean(m){assertUntouched(m);assert.equal(m.bookRows.size,1);assert.equal(m.entryRows.size,1);}
function result(report,name){return report.tests.find(x=>x.name===name);}
test("happy path verifies writes, conflicts, transaction rollback and deletion",async()=>{
  const m=mocks();const r=await run(m);
  assert.equal(r.counts.ERROR,0);assert.equal(r.counts.FAIL,0);
  assert.equal(result(r,"Revision conflict").status,"PASS");
  assert.equal(result(r,"Batch rollback").status,"PASS");
  assert.equal(result(r,"Entry delete").status,"PASS");
  assert.equal(r.cleanup.length,2);assert.ok(r.cleanup.every(c=>c.status==="PASS"));assertClean(m);
});
test("distinguishes hidden backend fields from genuinely lost writes",async()=>{
  const m=mocks({omit:true,dropFolder:true,ignoreGreeting:true});
  // Native read path still exposes the empty folder, as it would on the real host.
  const snap=m.snapshot;m.snapshot=async(...args)=>{const s=await snap(...args);s.books.forEach(x=>{x.folder??="";});return s;};
  const r=await run(m);
  assert.equal(result(r,"Book create / folder").status,"FAIL");
  assert.equal(result(r,"Book update / folder").status,"PASS");
  assert.match(result(r,"Book update / folder").detail,/DTO omits/);
  assert.equal(result(r,"Entry update / wi_marker").status,"PASS");
  assert.equal(result(r,"Greeting exclusion toggle / exclude_greeting").status,"FAIL");
  assertClean(m);
});
test("frontend failure is visible and cleanup still runs",async()=>{
  const m=mocks({omit:true});
  const r=await run(m,{snapshot:async()=>{throw Error("frontend unavailable");}});
  assert.ok(r.counts.ERROR>0);assert.equal(result(r,"Entry update / wi_marker").status,"SKIP");
  assertClean(m);
});
test("partial setup failure cleans the created fixture and identifies uncertain second creation",async()=>{
  const m=mocks({failCreate:true});
  const r=await run(m);
  assert.equal(r.cleanup[0].status,"PASS");assert.equal(r.cleanup[1].status,"UNKNOWN");
  assertClean(m);
});
test("failed cleanup retains exact fixture names and IDs for manual review",async()=>{
  const m=mocks({failDelete:true});
  const r=await run(m);
  assert.ok(r.cleanup.every(c=>c.status==="ERROR"&&c.id&&c.name.startsWith("[Lorebook Studio Probe]")));
  assertUntouched(m);assert.equal(m.bookRows.size,3);
});
test("progress callback failure does not interrupt cleanup",async()=>{
  const m=mocks();
  const r=await run(m,{progress(){throw Error("closed browser");}});
  assert.equal(r.counts.ERROR,0);assertClean(m);
});
