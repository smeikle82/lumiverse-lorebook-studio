// Shared field mapper; only explicit fields ever cross the mutation boundary.
export const BOOLEAN = new Set('disabled constant vectorized selective use_probability case_sensitive match_whole_words use_regex group_override prevent_recursion exclude_recursion delay_until_recursion'.split(' '));
export const ARRAYS = new Set(['key','keysecondary','tags']);
export const TEXT = new Set(['comment','content','folder','group_name']);
export const NULL_TEXT = new Set(['automation_id','outlet_name','wi_marker','wi_marker_side','role']);
export const NUMERIC = new Set(['position','depth','order_value','selective_logic','probability','scan_depth','group_weight','priority','sticky','cooldown','delay']);
export const MARKERS = ['chat_history','world_info_before','world_info_after','char_description','char_personality','persona_description','scenario','dialogue_examples','main_prompt','enhance_definitions','jailbreak','nsfw_prompt'];
export const own=(o,k)=>Object.prototype.hasOwnProperty.call(o??{},k);
export const same=(a,b)=>a===b||(a!==null&&b!==null&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>own(b,k)&&same(a[k],b[k])));
export const normalize=(k,v)=>(BOOLEAN.has(k)||k==='exclude_greeting')&&(v===0||v===1)?!!v:v;
export const normalEntry=e=>Object.fromEntries(Object.entries(e).map(([k,v])=>[k,normalize(k,v)]));
export function validId(id){if(typeof id!=='string'||!/^[a-zA-Z0-9_-]{1,64}$/.test(id))throw Error('Invalid record identity');return id;}
export function revision(v){if(!Number.isSafeInteger(v)||v<0)throw Error('Missing or invalid native revision');return v;}
export function entryPatch(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid entry patch');
  const out={};
  for(const [k,v] of Object.entries(input)){
    let ok=false;
    if(BOOLEAN.has(k))ok=typeof v==='boolean';
    if(ARRAYS.has(k))ok=Array.isArray(v)&&v.length<=10000&&v.every(x=>typeof x==='string');
    if(TEXT.has(k))ok=typeof v==='string';
    if(NULL_TEXT.has(k)){
      ok=v===null||typeof v==='string';
      if(k==='role')ok=v===null||['system','user','assistant'].includes(v);
      if(k==='wi_marker')ok=v===null||MARKERS.includes(v);
      if(k==='wi_marker_side')ok=v===null||['before','after'].includes(v);
    }
    if(NUMERIC.has(k)){
      ok=Number.isSafeInteger(v);
      if(k==='scan_depth'&&v===null)ok=true;
      if(['scan_depth','depth','sticky','cooldown','delay','group_weight'].includes(k)&&v!==null)ok=ok&&v>=0;
      if(k==='position')ok=ok&&[0,1,2,3,4,7,8].includes(v);
      if(k==='selective_logic')ok=ok&&v>=0&&v<=3;
      if(k==='probability')ok=ok&&v>=0&&v<=100;
    }
    if(!ok)throw Error('Unsupported or invalid field: '+k);
    out[k]=v;
  }
  return out;
}
// Copy only native fields that Studio understands. Identity, vector index data,
// and opaque extension metadata are intentionally never carried across.
export function copyEntrySpec(source,duplicate=false){
  const row=normalEntry(source),patch={},skipped=[];
  for(const key of [...BOOLEAN,...ARRAYS,...TEXT,...NULL_TEXT,...NUMERIC]){
    if(key==='disabled'||!own(row,key))continue;
    try{Object.assign(patch,entryPatch({[key]:row[key]}));}catch{skipped.push(key);}
  }
  if(!own(patch,'content')||!own(patch,'key')||!own(patch,'comment'))throw Error('Source entry is missing essential copy fields');
  if(duplicate)patch.comment=(patch.comment.trim()||'Untitled')+' (copy)';
  patch.disabled=true;
  if(row.exclude_greeting)skipped.push('exclude_greeting');
  if(row.extensions&&Object.keys(row.extensions).length)skipped.push('opaque extension metadata');
  if(row.vectorized)skipped.push('existing vector embeddings');
  return {patch,skipped};
}
export function bookPatch(input){
  if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid book fields');
  const out={};
  for(const [k,v] of Object.entries(input)){
    if(!['name','description','folder'].includes(k)||typeof v!=='string'||(k==='name'&&!v.trim()))throw Error('Invalid book field: '+k);
    out[k]=v;
  }
  return out;
}
export function checkList(list,total,bookId){
  if(!Array.isArray(list)||!Number.isSafeInteger(total)||total!==list.length||new Set(list.map(x=>x.id)).size!==list.length)throw Error('Native list changed or is incomplete. Refresh and retry.');
  for(const e of list){validId(e.id);if(bookId&&e.world_book_id!==bookId)throw Error('Unexpected entry scope');}
  return list;
}
export function tokenResult(r){
  const n=r?.total_tokens??r?.token_count;
  if(!Number.isSafeInteger(n)||n<0)throw Error('Native token count unavailable');
  return {count:n,model:r.model??null,approximate:typeof r.approximate==='boolean'?r.approximate:null,tokenizer:r.tokenizer_name??null};
}
export function activation(e){return e.constant&&e.vectorized?'Combined':e.constant?'Constant':e.vectorized?'Vector':'Key match';}
export function matches(book,entry,query){
  const q=query.trim().toLowerCase();
  return !q||[book.name,book.folder,entry?.comment,entry?.content,entry?.folder,...(entry?.key??[]),...(entry?.keysecondary??[]),...(entry?.tags??[])].some(v=>typeof v==='string'&&v.toLowerCase().includes(q));
}
export class Draft {
  constructor(entry){this.base=normalEntry(entry);this.fields={};this.versions={};this.sequence=0;this.status='Clean';this.server=null;this.pending=null;}
  get value(){return {...this.base,...this.fields};}
  get dirty(){return Object.keys(this.fields).length>0;}
  edit(k,v){
    entryPatch({[k]:v});this.versions[k]=++this.sequence;
    if(same(this.base[k],v)&&!this.pending)delete this.fields[k];else this.fields[k]=v;
    if(!this.dirty&&!this.pending&&this.status!=='Deleted'){
      // An error/conflict with no remaining local changes is no longer a failed draft.
      if(this.server){this.base=this.server;this.server=null;}
      this.status='Clean';this.error=null;
    }else if(!['Conflict','Deleted','Error','Saving'].includes(this.status))this.status='Unsaved';
  }
  receive(entry){
    if(!entry){this.server=null;this.status='Deleted';return;}
    entry=normalEntry(entry);
    if(this.pending)return;
    if(this.dirty&&entry.revision!==this.base.revision){this.server=entry;this.status='Conflict';return;}
    if(!this.dirty){const unchanged=entry.revision===this.base.revision;this.base=entry;this.server=null;this.status=this.status==='Saved'&&unchanged?'Saved':'Clean';this.error=null;}
  }
  snapshot(){return {patch:entryPatch(this.fields),versions:{...this.versions},revision:revision(this.base.revision)};}
  accept(s,entry,ackRevision){
    entry=normalEntry(entry);
    if(entry.revision!==ackRevision||Object.entries(s.patch).some(([k,v])=>!own(entry,k)||!same(entry[k],v))){
      this.server=entry;this.status='Conflict';return false;
    }
    this.base=entry;
    for(const k of Object.keys(this.fields))if(this.versions[k]===s.versions[k]||same(this.fields[k],entry[k]))delete this.fields[k];
    this.status=this.dirty?'Unsaved':'Saved';this.server=null;return true;
  }
  reload(){if(!this.server)throw Error('No server version');this.base=this.server;this.fields={};this.server=null;this.status='Clean';this.error=null;}
  reapply(){if(!this.server)throw Error('No server version');this.base=this.server;this.server=null;for(const k of Object.keys(this.fields))if(same(this.fields[k],this.base[k]))delete this.fields[k];this.status=this.dirty?'Unsaved':'Clean';this.error=null;}
}
