// Shared synthetic native host for DOM and real-browser tests. No live user data.
const copy=structuredClone;
const assert={equal(a,b){if(a!==b)throw Error('Incorrect user scope');}};
const fixture=(id,bookId,comment,content,extra={})=>({id,world_book_id:bookId,uid:'uid-'+id,revision:1,comment,content,key:['primary'],keysecondary:[],folder:'',tags:[],disabled:true,constant:false,vectorized:false,selective:false,selective_logic:0,use_probability:false,probability:100,scan_depth:null,exclude_greeting:false,case_sensitive:false,match_whole_words:false,use_regex:false,position:0,depth:4,role:null,order_value:10,outlet_name:null,wi_marker:null,wi_marker_side:null,group_name:'',group_weight:100,group_override:false,priority:1,sticky:0,cooldown:0,delay:0,prevent_recursion:false,exclude_recursion:false,delay_until_recursion:false,automation_id:null,extensions:{opaque:{keep:true}},...extra});
export function native(){
  const books=new Map([['b1',{id:'b1',name:'Atlas',description:'Atlas book',folder:'Campaign',updated_at:1}],['b2',{id:'b2',name:'Bestiary',description:'Creatures',folder:'',updated_at:1}]]);
  const entries=new Map([['e1',fixture('e1','b1','City','Original city')],['e2',fixture('e2','b1','Road','Other text',{disabled:false})],['e3',fixture('e3','b2','Dragon','Unique wyrm keyword',{tags:['rare']})]]);
  const store=new Map(),calls=[],handlers=new Map(),fail=new Set(),delay=new Map(),countOverride=new Map();
  let next=0,tokenFail=false;
  const records=id=>[...entries.values()].filter(x=>x.world_book_id===id);
  const emit=(key,p)=>{for(const fn of handlers.get(key)??[])fn(copy(p));};
  const external=(id,p)=>{const e=entries.get(id);Object.assign(e,copy(p),{revision:e.revision+1});emit('WORLD_BOOK_ENTRY_CHANGED',{worldBookId:e.world_book_id});};
  const remove=id=>{const e=entries.get(id);entries.delete(id);emit('WORLD_BOOK_ENTRY_DELETED',{worldBookId:e.world_book_id});};
  const page=(xs,o)=>({total:xs.length,data:copy(xs.slice(o.offset,o.offset+o.limit))});
  const api={world_books:{
    list:async o=>{assert.equal(o.userId,'test-user');return page([...books.values()],o);},
    get:async(id,u)=>{assert.equal(u,'test-user');return copy(books.get(id)??null);},
    create:async(p,u)=>{assert.equal(u,'test-user');const id='b-new-'+(++next);books.set(id,{id,folder:'',updated_at:1,...copy(p)});emit('WORLD_BOOK_CHANGED',{id});return copy(books.get(id));},
    update:async(id,p,u)=>{assert.equal(u,'test-user');const b=books.get(id);Object.assign(b,p,{updated_at:b.updated_at+1});emit('WORLD_BOOK_CHANGED',{id});return copy(b);},
    delete:async(id,u)=>{assert.equal(u,'test-user');books.delete(id);for(const e of records(id))entries.delete(e.id);emit('WORLD_BOOK_DELETED',{id});return true;},
    entries:{list:async(id,o)=>{assert.equal(o.userId,'test-user');const r=page(records(id),o);if(countOverride.has(id))r.total=countOverride.get(id);return r;},
      get:async(id,u)=>{assert.equal(u,'test-user');return copy(entries.get(id)??null);},
      create:async(id,p,u)=>{assert.equal(u,'test-user');const eid='e-new-'+(++next);const e=fixture(eid,id,p.comment,p.content,p);entries.set(eid,e);emit('WORLD_BOOK_ENTRY_CHANGED',{worldBookId:id});return copy(e);},
      update:async(id,p,u)=>{assert.equal(u,'test-user');if(delay.has(id))await delay.get(id);if(fail.has(id))throw Error('Simulated network failure');const e=entries.get(id);if(!e||e.revision!==p.expected_revision)throw Error('WORLD_BOOK_ENTRY_CONFLICT');const {expected_revision,...patch}=p;Object.assign(e,copy(patch),{revision:e.revision+1});emit('WORLD_BOOK_ENTRY_CHANGED',{worldBookId:e.world_book_id});return copy(e);},
      delete:async(id,u)=>{assert.equal(u,'test-user');remove(id);return true;}
    }
  },tokens:{countText:async(t,o)=>{assert.equal(o.userId,'test-user');if(tokenFail)throw Error('Tokenizer unavailable');return {total_tokens:t.length,model:o.model,approximate:false};}},
  userStorage:{getJson:async(p,o)=>{assert.equal(o.userId,'test-user');return copy(store.get(p)??o.fallback);},setJson:async(p,v,o)=>{assert.equal(o.userId,'test-user');store.set(p,copy(v));},list:async(p,u)=>{assert.equal(u,'test-user');return [...store.keys()];},exists:async(p,u)=>{assert.equal(u,'test-user');return store.has(p);},delete:async(p,u)=>{assert.equal(u,'test-user');store.delete(p);}}};
  return {books,entries,store,calls,handlers,fail,delay,countOverride,records,api,external,remove,emit,setTokenFail:v=>tokenFail=v};
}
