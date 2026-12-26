import {test} from "node:test";
import assert from "node:assert/strict";
import {runProbe} from "../dist/backend.js";

const clone=x=>structuredClone(x);
const runId="probe-unit-test-123";
function mocks({omit=false,dropFolder=false,failCreate=false,failDelete=false,ignoreGreeting=false,numericGreeting=false,permitAssociations=true,failAssociationDelete=false}={}){
  const bookRows=new Map([["existing",{id:"existing",name:"Real book",metadata:{untouched:true}}]]);
  const characterRows=new Map([["real-char",{id:"real-char",name:"Existing character",world_book_ids:["existing"],extensions:{keep:1}}]]);
  const personaRows=new Map([["real-persona",{id:"real-persona",name:"Existing persona",attached_world_book_id:"existing",is_default:true,metadata:{keep:1}}]]);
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
    async list(bookId,{limit,offset,userId}){checkUser(userId);const rows=[...entryRows.values()].filter(e=>e.world_book_id===bookId).sort((a,b)=>(a.order_value??100)-(b.order_value??100));return {data:rows.slice(offset,offset+limit).map(backendEntry),total:rows.length};},
    async create(bookId,input,user){checkUser(user);assert.notEqual(bookId,"existing");assert.ok(bookRows.has(bookId));const e={...clone(input),id:"e"+(++id),uid:"u"+id,world_book_id:bookId,revision:1,vector_index_status:"not_enabled"};if(ignoreGreeting)e.exclude_greeting=false;entryRows.set(e.id,e);return backendEntry(e);},
    async update(id,input,user){checkUser(user);assert.notEqual(id,"real-entry");const old=entryRows.get(id);if(input.expected_revision!==undefined&&input.expected_revision!==old.revision)throw Error("Revision conflict");const patch=clone(input);delete patch.expected_revision;if(ignoreGreeting)delete patch.exclude_greeting;const e={...old,...patch,revision:old.revision+1};entryRows.set(id,e);return backendEntry(e);},
    async setExtension(id,key,value,user){checkUser(user);assert.notEqual(id,"real-entry");const row=entryRows.get(id);row.extensions??={};if(value===null)delete row.extensions[key];else row.extensions[key]=clone(value);return {value};},
    async delete(id,user){checkUser(user);assert.notEqual(id,"real-entry");return entryRows.delete(id);}
  };
  const domain=(rows,existing,kind)=>({
    async create(input,user){checkUser(user);const row={...clone(input),id:kind+(++id)};rows.set(row.id,row);return clone(row);},
    async get(id,user){checkUser(user);return clone(rows.get(id)??null);},
    async update(id,patch,user){checkUser(user);assert.notEqual(id,existing);const row={...rows.get(id),...clone(patch)};rows.set(id,row);return clone(row);},
    async delete(id,user){checkUser(user);assert.notEqual(id,existing);if(failAssociationDelete&&kind==="persona")throw Error("Persona deletion blocked");return rows.delete(id);}
  });
  const characters=domain(characterRows,"real-char","character");
  const personas={...domain(personaRows,"real-persona","persona"),
    async getActive(user){checkUser(user);return clone(personaRows.get("real-persona"));},
    async getDefault(user){checkUser(user);return clone(personaRows.get("real-persona"));},
    async getWorldBook(id,user){checkUser(user);return clone(bookRows.get(personaRows.get(id)?.attached_world_book_id)??null);}
  };
  const api={characters,personas,permissions:{has(permission){return permission==="world_books"||permitAssociations;}},
    tokens:{async countText(text,{model,userId}){checkUser(userId);assert.equal(model,"gpt-4o-mini");assert.match(text,/Synthetic/);return {total_tokens:12,approximate:false,model};}},
    world_books:{async getGlobal(user){checkUser(user);return ["existing"];},
    entries,
    async list({limit,offset,userId}){checkUser(userId);return {total:bookRows.size,data:[...bookRows.values()].slice(offset,offset+limit).map(backendBook)};},
    async create(input,user){checkUser(user);if(failCreate&&++creates===2)throw Error("Create failed");const row={...clone(input),id:"b"+(++id)};if(dropFolder)delete row.folder;bookRows.set(row.id,row);return backendBook(row);},
    async get(id,user){checkUser(user);return backendBook(bookRows.get(id));},
    async update(id,input,user){checkUser(user);assert.notEqual(id,"existing");const row={...bookRows.get(id),...clone(input)};bookRows.set(id,row);return backendBook(row);},
    async delete(id,user){checkUser(user);assert.notEqual(id,"existing");if(failDelete)throw Error("Delete failed");for(const e of entryRows.values())if(e.world_book_id===id)entryRows.delete(e.id);return bookRows.delete(id);}
  },async batch(ops,{userId}){checkUser(userId);const prior=clone(entryRows);try{const results=[];for(const op of ops)results.push({ok:true,result:await entries.update(op.args.entryId,op.args.input,userId)});return results;}catch(e){entryRows.clear();for(const [k,v] of prior)entryRows.set(k,v);return ops.map(()=>({ok:false,error:e.message}));}}};
  const snapshot=async(stage,ids)=>({
    books:[...bookRows.values()].filter(b=>ids.includes(b.id)).map(clone),
    entries:[...entryRows.values()].filter(e=>ids.includes(e.world_book_id)).map(e=>{const row=clone(e);if(numericGreeting)row.exclude_greeting=Number(!!row.exclude_greeting);return row;}),
    ...(stage==="Frontend diagnostics"?{diagnostics:{eventSubscriptions:["WORLD_BOOK_CHANGED","WORLD_BOOK_ENTRY_CHANGED"],observedEvents:{WORLD_BOOK_CHANGED:1,WORLD_BOOK_ENTRY_CHANGED:3},nativeEditor:{present:true,invocable:true},token:{total_tokens:12,model:"gpt-4o-mini",approximate:false}}}:{})
  });
  return {api,snapshot,bookRows,entryRows,characterRows,personaRows};
}
async function run(m,extra={}){return runProbe(m.api,{runId,userId:"owner",snapshot:m.snapshot,...extra});}
function assertUntouched(m){assert.deepEqual(m.bookRows.get("existing"),{id:"existing",name:"Real book",metadata:{untouched:true}});assert.deepEqual(m.entryRows.get("real-entry"),{id:"real-entry",world_book_id:"existing",content:"Real content",revision:1});}
function assertClean(m){assertUntouched(m);assert.equal(m.bookRows.size,1);assert.equal(m.entryRows.size,1);assert.equal(m.personaRows.size,1);assert.equal(m.characterRows.size,1);}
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
  assert.equal(result(r,"Book create / folder").status,"INFO");
  assert.equal(result(r,"Book folder create-then-update workaround").status,"PASS");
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

test("integer booleans are equivalent to true/false but failed writes remain visible",async()=>{
  const m=mocks({omit:true,numericGreeting:true,ignoreGreeting:true,dropFolder:true});
  const snap=m.snapshot;m.snapshot=async(...args)=>{const s=await snap(...args);s.books.forEach(x=>x.folder??="");return s;};
  const r=await run(m);
  assert.equal(result(r,"Entry create / exclude_greeting").status,"FAIL");
  assert.equal(result(r,"Entry update / exclude_greeting").status,"PASS");
  assert.equal(result(r,"Greeting exclusion toggle / exclude_greeting").status,"FAIL");
  assert.equal(result(r,"Copy workaround fields / exclude_greeting").status,"PASS");
  assert.equal(result(r,"Entry create / wi_marker").evidence.expected,"chat_history");
  assert.equal(result(r,"Entry update / wi_marker").evidence.expected,"char_description");
  assert.equal(result(r,"Restore optional fields / wi_marker").evidence.expected,"scenario");
  assert.equal(result(r,"Clear optional fields / wi_marker").status,"PASS");
  assert.equal(r.counts.FAIL,2);
  assertClean(m);
});
test("bulk order, independent namespace and frontend diagnostics are exercised",async()=>{
  const m=mocks({omit:true});const r=await run(m);
  for(const name of ["Namespace merge","Namespace removal","Namespace preserves marker and outlet","Bulk order value / read order","Bulk organization entry A / tags","Frontend event observations","Native editor surface discovery","Token-count parity","Global association unchanged","Portable fixture JSON serialization"])
    assert.equal(result(r,name).status,"PASS",name);
  assertClean(m);
});
test("selected associations use owned fixtures, leave existing character/persona intact, and clean up",async()=>{
  const m=mocks();const r=await run(m,{options:{associations:true}});
  for(const name of ["Character association on create","Character association add","Character association detach","Persona association on create","Persona association change","Persona association detach","Active/default persona unchanged"])
    assert.equal(result(r,name).status,"PASS",name);
  assert.equal(r.cleanup.length,4);assert.ok(r.cleanup.every(x=>x.status==="PASS"));assertClean(m);
  assert.deepEqual(m.characterRows.get("real-char").world_book_ids,["existing"]);
  assert.equal(m.personaRows.get("real-persona").attached_world_book_id,"existing");
  assert.equal(m.personaRows.get("real-persona").is_default,true);
});
test("association permission denial is a skip, not a mutation",async()=>{
  const m=mocks({permitAssociations:false});const r=await run(m,{options:{associations:true}});
  assert.equal(result(r,"Character association").status,"SKIP");
  assert.equal(result(r,"Persona association").status,"SKIP");
  assert.equal(r.fixtures.length,2);assertClean(m);
});
test("association cleanup failure is reported while book cleanup continues",async()=>{
  const m=mocks({failAssociationDelete:true});const r=await run(m,{options:{associations:true}});
  assert.equal(r.cleanup.find(x=>x.kind==="persona").status,"ERROR");
  assert.ok(r.cleanup.filter(x=>x.kind==="book").every(x=>x.status==="PASS"));
  assert.equal(m.personaRows.size,2);assert.equal(m.characterRows.size,1);assert.equal(m.bookRows.size,1);assertUntouched(m);
});
