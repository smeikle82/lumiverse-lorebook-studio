import test from 'node:test';
import assert from 'node:assert/strict';
import {Draft,entryPatch,bookPatch,checkList,matches,tokenResult,activation,normalEntry,copyEntrySpec} from '../dist/frontend.js';
import {dispatch} from '../dist/backend.js';
const row=(p={})=>({id:'e1',world_book_id:'b1',uid:'uid1',revision:1,content:'original',comment:'Title',folder:'',tags:[],disabled:0,constant:1,vectorized:1,extensions:{other:{keep:true}},...p});
test('sparse edits preserve unknown data, combined mode, whitespace and numeric booleans',()=>{
  const d=new Draft(row());assert.equal(activation(d.value),'Combined');d.edit('content','  x\n\n{{char}}  ');
  assert.deepEqual(d.snapshot().patch,{content:'  x\n\n{{char}}  '});assert.deepEqual(d.value.extensions,{other:{keep:true}});assert.equal(normalEntry(row()).disabled,false);
});
test('rejects identity, metadata, blocked greeting, unknown enum and invalid numeric mutations',()=>{
  for(const patch of [{id:'x'},{extensions:{}},{exclude_greeting:true},{position:5},{position:99},{probability:101},{role:'x'},{key:'x'},{depth:-1},{selective_logic:4},{wi_marker:'unknown'}])assert.throws(()=>entryPatch(patch));
  assert.deepEqual(entryPatch({scan_depth:null,wi_marker:null,wi_marker_side:null,outlet_name:null,role:null}),{scan_depth:null,wi_marker:null,wi_marker_side:null,outlet_name:null,role:null});
});
test('all supported writable field types preserve false/0, arrays, null',()=>{
  const patch={comment:'',content:'\n',key:['a,b',' /x/ '],keysecondary:[],disabled:false,constant:true,vectorized:true,selective:false,selective_logic:0,use_probability:false,probability:0,case_sensitive:false,match_whole_words:true,use_regex:true,scan_depth:0,position:8,depth:0,role:'user',order_value:-1,outlet_name:'test',wi_marker:'chat_history',wi_marker_side:'before',group_name:'g',group_weight:0,group_override:true,priority:0,sticky:0,cooldown:0,delay:0,prevent_recursion:false,exclude_recursion:true,delay_until_recursion:false,folder:'',tags:['a'],automation_id:null};
  assert.deepEqual(entryPatch(patch),patch);
});
test('new typing during save is retained including undo to previous baseline',()=>{
  const d=new Draft(row());d.edit('content','first');const s=d.snapshot();d.pending=Promise.resolve();d.edit('content','original');d.edit('comment','new title');
  assert.equal(d.accept(s,row({revision:2,content:'first'}),2),true);assert.equal(d.status,'Unsaved');assert.deepEqual(d.fields,{content:'original',comment:'new title'});
});
test('confirmed save clears only matching draft and preserves native metadata',()=>{
  const d=new Draft(row());d.edit('folder','F');const s=d.snapshot();assert.equal(d.accept(s,row({revision:2,folder:'F'}),2),true);assert.equal(d.status,'Saved');assert.equal(d.dirty,false);assert.equal(d.base.uid,'uid1');
});
test('read-back mismatch and superseding revision never show saved',()=>{
  const d=new Draft(row());d.edit('folder','F');const s=d.snapshot();assert.equal(d.accept(s,row({revision:2}),2),false);assert.equal(d.status,'Conflict');assert.deepEqual(d.fields,{folder:'F'});
  const other=new Draft(row());other.edit('content','x');assert.equal(other.accept(other.snapshot(),row({revision:3,content:'x'}),2),false);
});
test('external clean update refreshes, dirty update conflicts, reapply retains only local fields',()=>{
  const d=new Draft(row());d.receive(row({revision:2,comment:'Server'}));assert.equal(d.value.comment,'Server');d.edit('content','local');d.receive(row({revision:3,comment:'Server again'}));assert.equal(d.status,'Conflict');d.reapply();assert.equal(d.base.revision,3);assert.deepEqual(d.fields,{content:'local'});assert.equal(d.value.comment,'Server again');
});
test('external deletion preserves local draft without resurrection',()=>{const d=new Draft(row());d.edit('content','unsaved');d.receive(null);assert.equal(d.status,'Deleted');assert.equal(d.value.content,'unsaved');assert.throws(()=>d.reapply());});
test('list verification rejects missing pages duplicates and cross-book records',()=>{
  assert.throws(()=>checkList([row()],2,'b1'));assert.throws(()=>checkList([row(),row()],2,'b1'));assert.throws(()=>checkList([row()],1,'b2'));assert.equal(checkList([row()],1,'b1').length,1);
});
test('token count handles both host shapes and distinguishes unknown from zero',()=>{
  assert.deepEqual(tokenResult({total_tokens:0,approximate:false}),{count:0,model:null,approximate:false,tokenizer:null});assert.equal(tokenResult({token_count:14}).count,14);assert.throws(()=>tokenResult({token_count:null}));
});
test('search names, folders, tags, content and keywords case insensitively',()=>{const b={name:'Universe',folder:'RP'};const e=row({content:'A secret passage',key:['Dragon'],tags:['Castle']});for(const q of ['universe','rp','SECRET','dragon','castle','title'])assert.equal(matches(b,e,q),true);assert.equal(matches(b,e,'nothing'),false);});
test('book patches do not replace metadata or accept blank names',()=>{assert.deepEqual(bookPatch({description:'',folder:'World'}),{description:'',folder:'World'});assert.throws(()=>bookPatch({metadata:{}}));assert.throws(()=>bookPatch({name:' '}));});
function mock(){
  const calls=[];const storage=new Map();
  const book={id:'b1',name:'Book',updated_at:9};let entry=row();
  const api={world_books:{
    get:async(id,u)=>{assert.equal(u,'alice');return id==='b1'?book:null;},
    list:async(opts)=>{assert.equal(opts.userId,'alice');return {total:1,data:[book]};},
    create:async(p,u)=>{calls.push(['bookCreate',p,u]);return book;},
    update:async(id,p,u)=>{calls.push(['bookUpdate',id,p,u]);return book;},
    delete:async(id,u)=>{calls.push(['bookDelete',id,u]);return true;},
    entries:{get:async(id,u)=>{assert.equal(u,'alice');return id==='e1'?entry:null;},list:async(id,o)=>{assert.equal(o.userId,'alice');return {total:1,data:[entry]};},
      update:async(id,p,u)=>{calls.push(['entryUpdate',id,p,u]);entry={...entry,...p,revision:2};return entry;},
      create:async(id,p,u)=>{calls.push(['entryCreate',id,p,u]);return row({id:'new'});},
      delete:async(id,u)=>{calls.push(['entryDelete',id,u]);return true;}
    }
  },tokens:{countText:async(t,o)=>{assert.equal(o.userId,'alice');return {total_tokens:7,model:o.model,approximate:false};}},
  userStorage:{setJson:async(p,v,o)=>{assert.equal(o.userId,'alice');storage.set(p,v);},getJson:async(p,o)=>{assert.equal(o.userId,'alice');return storage.get(p)??o.fallback;},list:async(p,u)=>{assert.equal(u,'alice');return [...storage.keys()];},exists:async(p,u)=>{assert.equal(u,'alice');return storage.has(p);},delete:async(p,u)=>{assert.equal(u,'alice');storage.delete(p);}}};
  return {api,calls,book,storage};
}
test('backend scopes update and passes expected_revision, rejects stale before writing',async()=>{
  const {api,calls}=mock();const args={bookId:'b1',entryId:'e1',revision:1,patch:{content:'new'}};
  assert.deepEqual(await dispatch(api,'alice','entryUpdate',args),{id:'e1',revision:2});
  assert.deepEqual(calls,[['entryUpdate','e1',{content:'new',expected_revision:1},'alice']]);
  await assert.rejects(dispatch(api,'alice','entryUpdate',args),/CONFLICT/);
  await assert.rejects(dispatch(api,'alice','entryUpdate',{...args,bookId:'other'}));assert.equal(calls.length,1);
});
test('book creation assigns folder separately and reports partial failure',async()=>{
  const {api,calls}=mock();const result=await dispatch(api,'alice','bookCreate',{patch:{name:'A',folder:'F'}});assert.equal(result.id,'b1');assert.deepEqual(calls,[['bookCreate',{name:'A'},'alice'],['bookUpdate','b1',{folder:'F'},'alice']]);
  api.world_books.update=async()=>{throw Error('problem');};assert.match((await dispatch(api,'alice','bookCreate',{patch:{name:'A',folder:'F'}})).warning,/created/);
});
test('create entry is disabled even if input says otherwise',async()=>{const {api,calls}=mock();await dispatch(api,'alice','entryCreate',{bookId:'b1',patch:{comment:'Test',disabled:false,constant:true,vectorized:true}});assert.deepEqual(calls[0][2],{comment:'Test',disabled:true,constant:false,vectorized:false});});
test('destructive operations refuse stale confirmation snapshots',async()=>{const {api,calls}=mock();await assert.rejects(dispatch(api,'alice','bookDelete',{bookId:'b1',updatedAt:9,count:1,entries:[{id:'e1',revision:0}]}));await assert.rejects(dispatch(api,'alice','entryDelete',{bookId:'b1',entryId:'e1',revision:0}));assert.equal(calls.length,0);await dispatch(api,'alice','bookDelete',{bookId:'b1',updatedAt:9,count:1,entries:[{id:'e1',revision:1}]});assert.deepEqual(calls,[['bookDelete','b1','alice']]);});
test('read commands/token count do not mutate native data',async()=>{const {api,calls}=mock();assert.equal(await dispatch(api,'alice','count'),1);assert.equal((await dispatch(api,'alice','tokens',{text:'abc',model:'model'})).count,7);assert.deepEqual(calls,[]);await assert.rejects(dispatch(api,'alice','arbitrary'));await assert.rejects(dispatch(api,null,'count'));});
test('scoped recovery persists only draft fields and can be explicitly discarded',async()=>{const {api,storage}=mock();const args={recoveryId:'record1',bookId:'b1',entryId:'e1',revision:1,patch:{content:'draft'}};await dispatch(api,'alice','recoveryWrite',args);await assert.rejects(dispatch(api,'alice','recoveryWrite',{...args,recoveryId:'../bad'}));assert.deepEqual((await dispatch(api,'alice','recoveryList'))[0].patch,{content:'draft'});await dispatch(api,'alice','recoveryDelete',args);assert.equal(storage.size,0);});

test('copy spec preserves supported activation and field values, disables copy and excludes identity and opaque data',()=>{
  const {patch,skipped}=copyEntrySpec(row({key:['x'],keysecondary:['y'],exclude_greeting:true,position:5,scan_depth:null}),true);
  assert.equal(patch.comment,'Title (copy)');assert.equal(patch.disabled,true);assert.equal(patch.constant,true);assert.equal(patch.vectorized,true);assert.deepEqual(patch.key,['x']);assert.equal(patch.scan_depth,null);assert.equal('uid' in patch,false);assert.equal('extensions' in patch,false);assert.equal('position' in patch,false);assert.ok(skipped.includes('position'));assert.ok(skipped.includes('exclude_greeting'));
});
test('entryCopy backend rejects foreign destinations and stale source revisions before mutation',async()=>{
  const {api,calls}=mock();const args={bookId:'b1',entryId:'e1',revision:1,destinationBookId:'not-owned'};
  await assert.rejects(dispatch(api,'alice','entryCopy',args));await assert.rejects(dispatch(api,'alice','entryCopy',{...args,destinationBookId:'b1',revision:0}),/CONFLICT/);assert.equal(calls.length,0);
});
