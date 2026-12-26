import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {setup} from '../dist/frontend.js';
import {dispatch} from '../dist/backend.js';
import {makeDOM} from './dom-harness.js';
import {native} from './mock-host.js';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,message='condition',ms=3500){
  const end=Date.now()+ms;
  while(Date.now()<end){const value=fn();if(value)return value;await sleep(10);}
  assert.fail('Timed out: '+message);
}
const copy=structuredClone;
function mount(n,{width=1440,height=900,chat=false}={}){
  const dom=makeDOM(width,height);globalThis.document=dom.document;globalThis.window=dom.window;
  const root=document.body;const drawer=document.createElement('aside');root.append(drawer);
  const replies=new Set(),modals=[];let confirmed=true;const confirmations=[];
  const ctx={ui:{
    registerDrawerTab:()=>({root:drawer,destroy:()=>drawer.remove()}),
    showModal:opts=>{const el=document.createElement('div');el.dataset.title=opts.title;root.append(el);const dismiss=new Set();const modal={root:el,opts,onDismiss(fn){dismiss.add(fn);},dismiss(){if(!el.isConnected)return;el.remove();for(const fn of dismiss)fn();}};modals.push(modal);return modal;},
    showConfirm:async opts=>{confirmations.push(opts);return {confirmed};}
  },uuid:{v4:randomUUID},onBackendMessage:fn=>{replies.add(fn);return ()=>replies.delete(fn);},sendToBackend:msg=>{
    n.calls.push(copy(msg));void (async()=>{let res;try{res={ok:true,result:await dispatch(n.api,'test-user',msg.command,copy(msg.args))};}catch(e){res={ok:false,error:e.message};}
      for(const fn of replies)fn({type:'studio_response',requestId:msg.requestId,...copy(res)});
    })();
  },worldBooks:{list:async()=>copy([...n.books.values()]),entries:async id=>copy(n.records(id))},events:{on:(k,fn)=>{if(!n.handlers.has(k))n.handlers.set(k,new Set());n.handlers.get(k).add(fn);return ()=>n.handlers.get(k).delete(fn);}}};
  let chatHarness;
  if(chat){
    const rows=new Map(),listeners=new Set(),injections=new Set();let state={mounted:true,chatId:'chat-1',text:'unsent draft'},latest='m1',style=null;
    const row=id=>{const r=document.createElement('div');r.setAttribute('data-message-id',id);root.append(r);rows.set(id,r);return r;};row('m1');
    const update=(patch,id=latest)=>{state={...state,...patch};latest=id;for(const f of listeners)f(state);};
    ctx.composer={getState:()=>state,onChange:fn=>{listeners.add(fn);return ()=>listeners.delete(fn);}};
    ctx.messages={getLatestMessageId:()=>latest};
    ctx.dom={addStyle:css=>{style=document.createElement('style');style.textContent=css;root.append(style);return ()=>style.remove();},findMessageElement:id=>rows.get(id)?.isConnected?rows.get(id):null,
      inject:(target,html)=>{assert.ok(html.includes('lbs-chat-anchor'));const wrap=document.createElement('div'),anchor=document.createElement('div'),b=document.createElement('button');anchor.className='lbs-chat-anchor';b.textContent='Lorebook Studio';b.setAttribute('aria-label','Lorebook Studio');anchor.append(b);wrap.append(anchor);target.append(wrap);injections.add(wrap);return wrap;},
      uninject:wrap=>{wrap.remove();injections.delete(wrap);}};
    chatHarness={rows,row,update,state:()=>state,listeners,injections,style:()=>style};
  }
  const teardown=setup(ctx);
  const all=()=>root.descendants();const find=(f)=>all().find(f);
  const button=label=>find(x=>x.tagName==='BUTTON'&&x.textContent===label);
  const field=label=>find(x=>x.getAttribute('aria-label')===label)||find(x=>x.tagName==='LABEL'&&x.children[0]?.textContent===label)?.children[1];
  const summary=prefix=>find(x=>x.tagName==='SUMMARY'&&x.textContent.startsWith(prefix));
  const node=id=>find(x=>x.dataset.node===id);
  const cls=c=>find(x=>x.classList.contains(c));
  const text=()=>root.textContent;
  const click=async x=>{assert.ok(x,'click target exists');x.click();await sleep(0);};
  const edit=(x,value,event='input')=>{assert.ok(x,'edit target exists');x.value=value;x.dispatch(event);};
  const open=async()=>{await click(button('Open workspace'));await until(()=>summary('Atlas'),'library loaded');};
  const pick=async(id='e1')=>{if(!node(id)){const bookId=n.entries.get(id).world_book_id;if(bookId==='b1')await click(summary('▱ Campaign'));await click(summary(n.books.get(bookId).name));await until(()=>node(id),'entry loaded');}await click(node(id));await until(()=>field('Entry content'),'editor mounted');};
  return {root,dom,ctx,chatHarness,modals,confirmations,confirm:v=>confirmed=v,teardown,all,find,button,field,summary,node,cls,text,click,edit,open,pick};
}
const mutating=n=>n.calls.filter(x=>/^(entry|book)(Create|Update|Delete|Copy)$/.test(x.command));
const saved=(n,id,value)=>until(()=>n.entries.get(id)?.content===value,'native content '+id);
async function scenario(fn,opts){const n=native(),h=mount(n,opts);try{await h.open();await fn(n,h);}finally{h.teardown();await sleep(5);}}
test('launch, lazy tree, focus and inspector toggle without replacing editor or native writes',()=>scenario(async(n,h)=>{
  assert.equal(mutating(n).length,0);assert.equal(h.cls('inspector').hidden,true);assert.equal(h.node('e1'),undefined);
  await h.pick();const editor=h.field('Entry content');editor.focus();editor.selectionStart=3;editor.selectionEnd=6;
  await h.click(h.button('Settings'));assert.equal(h.cls('inspector').hidden,false);await h.click(h.button('Focus'));assert.equal(h.cls('library').hidden,true);assert.equal(h.cls('inspector').hidden,true);
  await h.click(h.button('Exit focus'));assert.equal(h.field('Entry content'),editor);assert.equal(editor.selectionStart,3);assert.equal(editor.selectionEnd,6);assert.equal(mutating(n).length,0);
}));
test('unopened books searched by content and tags, filters and selecting a result',()=>scenario(async(n,h)=>{
  h.edit(h.field('Search all lorebooks and entries'),'wyrm');await until(()=>h.node('e3'),'cross-book result');await until(()=>h.text().includes('Search complete'),'search finished');assert.equal(h.node('e1'),undefined);
  h.edit(h.field('Entry filter'),'enabled','change');assert.equal(h.node('e3'),undefined);h.edit(h.field('Entry filter'),'disabled','change');await h.click(h.node('e3'));assert.equal(h.field('Entry content').value,'Unique wyrm keyword');assert.equal(mutating(n).length,0);
}));
test('large text autosave preserves whitespace, UID and opaque metadata',()=>scenario(async(n,h)=>{
  await h.pick();const text='  {{char}}\n'+('Lore text\n'.repeat(5000))+'  ';h.edit(h.field('Entry content'),text);await saved(n,'e1',text);await until(()=>h.text().includes('Saved')||h.text().includes('Clean'),'save state');assert.equal(n.entries.get('e1').uid,'uid-e1');assert.deepEqual(n.entries.get('e1').extensions,{opaque:{keep:true}});assert.deepEqual(mutating(n).at(-1).args.patch,{content:text});
}));
test('typing during in-flight save and navigating to a second entry never writes to wrong record',()=>scenario(async(n,h)=>{
  await h.pick();let release;n.delay.set('e1',new Promise(r=>release=r));h.edit(h.field('Entry content'),'first');await h.click(h.button('Save'));await until(()=>mutating(n).length===1,'save started');h.edit(h.field('Entry content'),'second');await h.click(h.node('e2'));h.edit(h.field('Entry content'),'road updated');await h.click(h.button('Save'));await saved(n,'e2','road updated');release();await saved(n,'e1','second');assert.equal(h.field('Entry content').value,'road updated');
}));
test('failed save stays dirty, stores recovery, explicit retry succeeds',()=>scenario(async(n,h)=>{
  await h.pick();n.fail.add('e1');h.edit(h.field('Entry content'),'unsaved network text');await h.click(h.button('Save'));await until(()=>h.text().includes('Simulated network failure'),'visible failure');assert.equal(n.entries.get('e1').content,'Original city');await until(()=>[...n.store.values()].some(x=>x.patch?.content==='unsaved network text'),'recovery persisted');assert.equal(h.field('Entry content').value,'unsaved network text');n.fail.delete('e1');await h.click(h.button('Retry save'));await saved(n,'e1','unsaved network text');await until(()=>![...n.store.values()].some(x=>x.patch?.content),'recovery cleared');
}));
test('native external clean update refreshes selected editor; native conflict can use server',()=>scenario(async(n,h)=>{
  await h.pick();n.external('e1',{content:'native edit'});await until(()=>h.field('Entry content').value==='native edit','event refresh');h.edit(h.field('Entry content'),'local edit');n.external('e1',{content:'server wins'});await until(()=>h.button('Use server'),'conflict controls');await h.click(h.button('Use server'));await until(()=>h.field('Entry content').value==='server wins','server restored');assert.equal(n.entries.get('e1').content,'server wins');assert.equal(mutating(n).length,0);
}));
test('conflict reapply uses latest revision and leaves unrelated server changes intact',()=>scenario(async(n,h)=>{
  await h.pick();h.edit(h.field('Entry content'),'local wins');n.external('e1',{comment:'Native rename'});await until(()=>h.button('Reapply local fields'),'conflict');await h.click(h.button('Reapply local fields'));await saved(n,'e1','local wins');assert.equal(n.entries.get('e1').comment,'Native rename');assert.equal(mutating(n).at(-1).args.revision,2);
}));
test('external deletion preserves dirty recovery and never resurrects the entry',()=>scenario(async(n,h)=>{
  await h.pick();h.edit(h.field('Entry content'),'deleted locally edited');n.remove('e1');await until(()=>h.text().includes('deleted externally'),'deleted state');await h.click(h.button('Save'));assert.equal(n.entries.has('e1'),false);assert.equal(mutating(n).length,0);await h.click(h.button('Copy / recover draft'));assert.ok(h.all().some(x=>x.tagName==='TEXTAREA'&&x.value.includes('deleted locally edited')));
}));
test('book and entry CRUD, cancel confirmation and verified cascade',()=>scenario(async(n,h)=>{
  await h.click(h.button('+ Book'));h.edit(h.field('Name'),'Disposable');h.edit(h.field('Description'),'Fixture');h.edit(h.field('Folder (blank = unfiled)'),'Tests');await h.click(h.button('Create'));await until(()=>h.field('Book actions: Disposable'),'book row');const b=[...n.books.values()].find(x=>x.name==='Disposable');assert.equal(b.folder,'Tests');
  await h.click(h.field('Book actions: Disposable'));await h.click(h.button('Edit book'));h.edit(h.field('Name'),'Renamed');await h.click(h.button('Save book'));await until(()=>n.books.get(b.id).name==='Renamed','book renamed');
  await until(()=>h.field('Book actions: Renamed'),'renamed row');await h.click(h.field('Book actions: Renamed'));await h.click(h.button('New entry'));await until(()=>h.field('Entry content'),'new entry editor');const e=n.records(b.id)[0];assert.equal(e.disabled,true);assert.equal(e.comment,'');assert.equal(h.dom.document.activeElement,h.field('Entry title'));
  h.confirm(false);await h.click(h.field('Entry actions: Untitled'));await h.click(h.button('Delete entry'));assert.ok(n.entries.has(e.id));h.confirm(true);await h.click(h.field('Entry actions: Untitled'));await h.click(h.button('Delete entry'));await until(()=>!n.entries.has(e.id),'entry deleted');await until(()=>!h.field('Entry content'),'empty editor');await h.click(h.field('Book actions: Renamed'));await h.click(h.button('Delete book'));await until(()=>!n.books.has(b.id),'book deleted');
}));
test('incomplete list never replaces verified cache or marks a record deleted',()=>scenario(async(n,h)=>{
  await h.pick();n.countOverride.set('b1',999);await h.click(h.button('Refresh'));await until(()=>h.text().includes('Native list changed or is incomplete'),'incomplete list warning');assert.equal(h.field('Entry content').value,'Original city');assert.ok(h.node('e1'));assert.equal(mutating(n).length,0);
}));
test('narrow viewport selection hides navigation and focus toggles preserve editor',()=>scenario(async(n,h)=>{
  await h.pick();assert.equal(h.cls('library').hidden,true);const e=h.field('Entry content');await h.click(h.button('Settings'));assert.equal(h.cls('inspector').hidden,false);await h.click(h.button('Focus'));assert.equal(h.cls('inspector').hidden,true);await h.click(h.button('Exit focus'));assert.equal(h.field('Entry content'),e);
},{width:480,height:800}));
test('Ctrl+S saves keyword edits even before the keyword textarea loses focus',()=>scenario(async(n,h)=>{
  await h.pick();const field=h.field('Primary keywords');field.focus();h.edit(field,'first\nsecond','input');h.cls('lbs').dispatch('keydown',{key:'s',ctrlKey:true});await until(()=>n.entries.get('e1').key.join('|')==='first|second','keyboard save');
}));
test('opening a pane directly from focus always opens the requested pane',()=>scenario(async(n,h)=>{
  await h.pick();await h.click(h.button('Settings'));assert.equal(h.cls('inspector').hidden,false);await h.click(h.button('Focus'));await h.click(h.button('Settings'));assert.equal(h.cls('inspector').hidden,false);
  await h.click(h.button('Focus'));await h.click(h.button('Library'));assert.equal(h.cls('library').hidden,false);
}));
test('inline enabled toggle does not remount selected content or reset its selection',()=>scenario(async(n,h)=>{
  await h.pick();const content=h.field('Entry content');content.selectionStart=2;content.selectionEnd=5;await h.click(h.field('Toggle City'));assert.equal(h.field('Entry content'),content);assert.equal(content.selectionStart,2);assert.equal(content.selectionEnd,5);assert.equal(h.field('Entry status').value,'false');await until(()=>!n.entries.get('e1').disabled,'toggle saved');
}));
test('tokenizer failure is explicit and model change recalculates count',()=>scenario(async(n,h)=>{
  n.setTokenFail(true);await h.pick();await until(()=>h.text().includes('Token count unavailable'),'unknown token count');n.setTokenFail(false);h.edit(h.field('Tokenizer model ID'),'new-model','change');await until(()=>h.text().includes('13 tokens · new-model'),'count recovered');
}));
test('reverting a failed draft to its verified baseline clears the error',()=>scenario(async(n,h)=>{
  await h.pick();n.fail.add('e1');h.edit(h.field('Entry content'),'temporary');await h.click(h.button('Save'));await until(()=>h.text().includes('Simulated network failure'),'failure');h.edit(h.field('Entry content'),'Original city');assert.equal(h.cls('conflict').hidden,true);assert.equal(h.text().includes('Simulated network failure'),false);
}));
test('explicit save during pending write flushes newest text without debounce',()=>scenario(async(n,h)=>{
  await h.pick();let release;n.delay.set('e1',new Promise(r=>release=r));h.edit(h.field('Entry content'),'first');await h.click(h.button('Save'));await until(()=>mutating(n).length===1,'first request');h.edit(h.field('Entry content'),'newer');await h.click(h.button('Save'));release();await until(()=>n.entries.get('e1').content==='newer','explicit flush',450);
}));
test('clearing search resets search label and does not eagerly fetch untouched books',()=>scenario(async(n,h)=>{
  const n0=n.calls.filter(x=>x.command==='count'&&x.args.bookId).length;assert.equal(n0,0);h.edit(h.field('Search all lorebooks and entries'),'unique');await until(()=>h.text().includes('Search complete'),'complete');h.edit(h.field('Search all lorebooks and entries'),'');await sleep(400);assert.equal(h.text().includes('Search complete'),false);assert.ok(h.text().includes('Name, keywords, content, folders and tags'));
}));
test('narrow viewport presents only one overlay at a time',()=>scenario(async(n,h)=>{
  await h.pick();await h.click(h.button('Settings'));assert.equal(h.cls('inspector').hidden,false);await h.click(h.button('Library'));assert.equal(h.cls('inspector').hidden,true);assert.equal(h.cls('library').hidden,false);
},{width:480,height:800}));
test('inspector changes conditional fields, combined strategy and nullable values without touching unrelated data',()=>scenario(async(n,h)=>{
  await h.pick();await h.click(h.button('Settings'));h.edit(h.field('Activation method'),'Combined','change');h.edit(h.field('Position'),'7','change');h.edit(h.field('Marker'),'chat_history','change');h.edit(h.field('Marker side'),'before','change');h.edit(h.field('Outlet name'),'test outlet');h.edit(h.field('Tags'),'alpha\nbeta');await h.click(h.button('Save'));await until(()=>n.entries.get('e1').wi_marker_side==='before','inspector write');const e=n.entries.get('e1');assert.equal(e.constant,true);assert.equal(e.vectorized,true);assert.deepEqual(e.tags,['alpha','beta']);assert.equal(e.outlet_name,'test outlet');assert.equal(e.group_weight,100);assert.equal(h.field('Exclude greeting (host persistence bug)').disabled,true);
  h.edit(h.field('Marker'),'','change');h.edit(h.field('Outlet name'),'');await h.click(h.button('Save'));await until(()=>n.entries.get('e1').wi_marker===null,'clear marker');assert.equal(n.entries.get('e1').outlet_name,null);
}));
test('persisted recovery can be reviewed after a simulated extension reload; never auto-writes',async()=>{
  const n=native();let h=mount(n);try{await h.open();await h.pick();n.fail.add('e1');h.edit(h.field('Entry content'),'reload draft');await h.click(h.button('Save'));await until(()=>[...n.store.values()].some(x=>x.patch?.content==='reload draft'),'recovery storage');await until(()=>h.text().includes('Simulated network failure'),'write failed');h.teardown();await sleep(20);n.fail.delete('e1');h=mount(n);await h.open();await h.click(h.button('Recovery'));await until(()=>h.button('Review against native entry'),'stored draft listed');await h.click(h.button('Review against native entry'));await until(()=>h.button('Reapply local fields'),'review conflict');assert.equal(h.field('Entry content').value,'reload draft');assert.equal(n.entries.get('e1').content,'Original city');await h.click(h.button('Reapply local fields'));await saved(n,'e1','reload draft');await until(()=>![...n.store.values()].some(x=>x.patch?.content==='reload draft'),'recovery cleaned');}finally{h.teardown();await sleep(5);}
});
test('pane resize persists per account and reopening honors saved width',()=>scenario(async(n,h)=>{
  const handle=h.all().find(x=>x.classList.contains('resize'));handle.dispatch('pointerdown',{clientX:300,pointerId:1});handle.dispatch('pointermove',{clientX:350,pointerId:1});handle.dispatch('pointerup',{clientX:350,pointerId:1});await until(()=>n.store.get('layout.json')?.left===350,'layout persisted');assert.equal(h.cls('library').style.width,'350px');await h.click(h.button('Close'));await until(()=>!h.cls('lbs'),'workspace closed');await h.open();assert.equal(h.cls('library').style.width,'350px');
}));
test('network-failed readback can be reconciled without automatically retrying a write',()=>scenario(async(n,h)=>{
  await h.pick();n.countOverride.set('b1',2);let release;n.delay.set('e1',new Promise(r=>release=r));h.edit(h.field('Entry content'),'acknowledged');await h.click(h.button('Save'));await until(()=>mutating(n).length===1,'request waiting');n.countOverride.set('b1',5);release();await saved(n,'e1','acknowledged');await until(()=>h.text().includes('Native list changed or is incomplete'),'read-back failure');assert.equal(mutating(n).length,1);n.countOverride.delete('b1');await h.click(h.button('Refresh'));await until(()=>h.button('Use server'),'authoritative comparison');await h.click(h.button('Use server'));assert.equal(mutating(n).length,1);assert.equal(h.field('Entry content').value,'acknowledged');
}));

test('book actions target their own book and preserve the active editor',()=>scenario(async(n,h)=>{
  await h.pick();const content=h.field('Entry content');content.selectionStart=2;content.selectionEnd=5;
  assert.equal(h.button('Book details'),undefined);assert.equal(h.button('Edit book'),undefined);
  const other=h.summary('Bestiary');assert.equal(other.parentNode.open,false);
  await h.click(h.field('Book actions: Bestiary'));assert.equal(other.parentNode.open,false);
  assert.equal(h.cls('book-menu').getAttribute('role'),'menu');assert.equal(h.field('Book actions: Bestiary').getAttribute('aria-expanded'),'true');
  h.cls('book-menu').dispatch('keydown',{key:'End'});assert.equal(h.dom.document.activeElement.textContent,'Delete book');
  h.cls('book-menu').dispatch('keydown',{key:'Escape'});assert.equal(h.cls('book-menu'),undefined);assert.equal(h.dom.document.activeElement,h.field('Book actions: Bestiary'));
  h.summary('Bestiary').dispatch('contextmenu');await h.click(h.button('Edit book'));assert.equal(h.field('Name').value,'Bestiary');h.edit(h.field('Name'),'Creatures');await h.click(h.button('Save book'));
  await until(()=>h.field('Book actions: Creatures'),'renamed book');assert.equal(h.field('Entry content'),content);assert.equal(content.selectionStart,2);assert.equal(content.selectionEnd,5);
  await h.click(h.summary('Creatures'));await until(()=>h.node('e3'),'other book loaded');assert.equal(h.field('Entry content'),content);
  await h.click(h.field('Book actions: Creatures'));h.confirm(false);await h.click(h.button('Delete book'));await until(()=>h.confirmations.length,'delete confirmation');assert.ok(n.books.has('b2'));assert.equal(h.field('Entry content'),content);
  await h.click(h.field('Book actions: Creatures'));h.confirm(true);await h.click(h.button('Delete book'));await until(()=>!n.books.has('b2'),'other book deleted');assert.equal(h.field('Entry content'),content);assert.ok(n.entries.has('e1'));
}));
test('new entry action targets other book instead of active editor book',()=>scenario(async(n,h)=>{
  await h.pick();const active=h.field('Entry content');await h.click(h.field('Book actions: Bestiary'));await h.click(h.button('New entry'));await until(()=>h.field('Entry content')!==active,'new entry selected');
  const e=n.records('b2').find(e=>e.comment==='');assert.ok(e);assert.equal(e.disabled,true);assert.equal(e.constant,false);assert.equal(e.vectorized,false);assert.equal(e.content,'');assert.deepEqual(e.key,[]);assert.deepEqual(e.keysecondary,[]);assert.equal(n.records('b1').length,2);assert.equal(h.field('Entry title').value,'');assert.equal(h.dom.document.activeElement,h.field('Entry title'));assert.ok(h.node(e.id).textContent.startsWith('Untitled'));assert.equal(h.modals.length,1);
  h.edit(h.field('Entry title'),'New creature');assert.ok(h.node(e.id).textContent.startsWith('New creature'));await until(()=>n.entries.get(e.id).comment==='New creature','title autosaved');
}));

test('toolbar creates blank entry once while pending, reveals it under filters and keeps prior draft',()=>scenario(async(n,h)=>{
  await h.pick();h.edit(h.field('Entry content'),'prior draft');
  h.edit(h.field('Entry filter'),'enabled','change');
  const original=n.api.world_books.entries.create;let release;
  n.api.world_books.entries.create=async(...args)=>{await new Promise(r=>release=r);return original(...args);};
  const toolbar=h.button('+ Entry');await h.click(toolbar);await until(()=>release,'create pending');assert.equal(toolbar.disabled,true);await h.click(toolbar);
  release();await until(()=>h.field('Entry title').value===''&&h.field('Entry content').value==='','new entry editor');
  assert.equal(h.field('Entry filter').value,'all');assert.equal(n.records('b1').length,3);
  assert.equal(mutating(n).filter(x=>x.command==='entryCreate').length,1);assert.equal(h.dom.document.activeElement,h.field('Entry title'));await saved(n,'e1','prior draft');
}));
test('failed creation does not replace active editor or automatically retry',()=>scenario(async(n,h)=>{
  await h.pick();const editor=h.field('Entry content');
  n.api.world_books.entries.create=async()=>{throw Error('Simulated create failure');};
  await h.click(h.button('+ Entry'));await until(()=>h.text().includes('Simulated create failure'),'failure visible');
  assert.equal(h.field('Entry content'),editor);assert.equal(h.button('+ Entry').disabled,false);
  assert.equal(mutating(n).filter(x=>x.command==='entryCreate').length,1);assert.equal(n.records('b1').length,2);
}));

test('chat shortcut opens existing workspace, preserves composer draft and avoids duplicate modals',async()=>{
  const n=native(),h=mount(n,{chat:true});try{
    const c=h.chatHarness;assert.equal(c.injections.size,1);assert.equal(h.button('Lorebook Studio').isConnected,true);
    await h.click(h.button('Lorebook Studio'));await until(()=>h.summary('Atlas'),'shortcut open');await h.click(h.button('Lorebook Studio'));
    assert.equal(h.modals.length,1);assert.equal(c.state().text,'unsent draft');assert.equal(mutating(n).length,0);
    await h.click(h.button('Close'));await until(()=>!h.cls('lbs'),'closed');await h.open();assert.equal(h.modals.length,2);
  }finally{h.teardown();assert.equal(h.chatHarness.injections.size,0);assert.equal(h.chatHarness.listeners.size,0);assert.equal(h.chatHarness.style().isConnected,false);await sleep(5);}
});
test('chat shortcut follows latest message, virtualized remounts and chat changes safely',async()=>{
  const n=native(),h=mount(n,{chat:true});try{
    const c=h.chatHarness,old=h.button('Lorebook Studio');c.row('m2');c.update({},'m2');assert.equal(c.injections.size,1);assert.equal(old.isConnected,false);old.click();assert.equal(h.modals.length,0);
    c.update({},'m3');assert.equal(c.injections.size,0);c.row('m3');await until(()=>h.button('Lorebook Studio'),'delayed mount',2000);
    const wrapper=[...c.injections][0];c.rows.get('m3').remove();c.update({});assert.equal(c.injections.size,1);h.root.append(c.rows.get('m3'));c.update({});assert.equal([...c.injections][0],wrapper);
    c.row('m4');c.update({chatId:'chat-2'},'m4');assert.equal(c.injections.size,1);assert.equal(c.rows.get('m4').contains(h.button('Lorebook Studio')),true);
    c.update({mounted:false,chatId:null},null);assert.equal(c.injections.size,0);assert.equal(h.button('Lorebook Studio'),undefined);assert.ok(h.button('Open workspace'));
  }finally{h.teardown();await sleep(5);}
});

test('entry menu duplicates and copies exactly supported fields, leaves active editor and source untouched',()=>scenario(async(n,h)=>{
  Object.assign(n.entries.get('e2'),{constant:true,vectorized:true,folder:'Existing',key:['alpha'],keysecondary:['beta'],tags:['tag'],content:'  Road lore\n',exclude_greeting:true});
  await h.pick();const editor=h.field('Entry content'),source=copy(n.entries.get('e2'));
  assert.equal(h.button('Delete entry'),undefined);h.node('e2').parentNode.dispatch('contextmenu');
  assert.equal(h.cls('book-menu').getAttribute('aria-label'),'Entry actions for Road');
  h.cls('book-menu').dispatch('keydown',{key:'Escape'});assert.equal(h.dom.document.activeElement,h.field('Entry actions: Road'));
  await h.click(h.field('Entry actions: Road'));await h.click(h.button('Duplicate entry'));
  await until(()=>h.text().includes('Disabled copy created'),'duplicate verified');
  const dupe=n.records('b1').find(e=>e.comment==='Road (copy)');assert.ok(dupe);assert.equal(dupe.disabled,true);assert.equal(dupe.constant,true);assert.equal(dupe.vectorized,true);assert.equal(dupe.folder,'Existing');assert.notEqual(dupe.uid,source.uid);
  assert.deepEqual(dupe.key,source.key);assert.deepEqual(dupe.keysecondary,source.keysecondary);assert.deepEqual(dupe.tags,source.tags);assert.equal(dupe.content,source.content);assert.deepEqual(n.entries.get('e2'),source);assert.equal(h.field('Entry content'),editor);
  await h.click(h.field('Entry actions: Road'));await h.click(h.button('Copy to lorebook…'));assert.equal(h.field('Destination lorebook').value,'b2');
  await h.click(h.button('Copy entry'));await until(()=>n.records('b2').some(e=>e.comment==='Road'),'cross book copy');
  await until(()=>h.text().includes('Disabled copy created in Bestiary'),'cross book verification');
  assert.deepEqual(n.entries.get('e2'),source);assert.equal(h.field('Entry content'),editor);assert.ok(h.text().includes('opaque extension metadata'));assert.ok(h.text().includes('existing vector embeddings'));
  assert.equal(mutating(n).filter(c=>c.command==='entryDelete').length,0);
}));
test('move within folder retains native identity and context menu deletion of another entry preserves editor',()=>scenario(async(n,h)=>{
  await h.pick();const editor=h.field('Entry content'),source=copy(n.entries.get('e2'));
  await h.click(h.field('Entry actions: Road'));await h.click(h.button('Move to folder…'));h.edit(h.field('Destination folder'),'new','change');h.edit(h.field('New folder name'),'Travel');await h.click(h.button('Move entry'));
  await until(()=>h.text().includes('Entry moved to Travel'),'verified move');assert.equal(n.entries.get('e2').folder,'Travel');assert.equal(n.entries.get('e2').uid,source.uid);assert.equal(n.entries.get('e2').world_book_id,source.world_book_id);assert.equal(h.field('Entry content'),editor);assert.deepEqual(mutating(n).at(-1).args.patch,{folder:'Travel'});
  await h.click(h.field('Entry actions: Road'));h.confirm(false);await h.click(h.button('Delete entry'));assert.ok(n.entries.has('e2'));
  await h.click(h.field('Entry actions: Road'));h.confirm(true);await h.click(h.button('Delete entry'));await until(()=>!n.entries.has('e2'),'deleted');assert.equal(h.field('Entry content'),editor);
}));
test('copy rejects dirty source and stale source revision; failed verification never deletes original',()=>scenario(async(n,h)=>{
  await h.pick();h.edit(h.field('Entry content'),'dirty source');await h.click(h.field('Entry actions: City'));await h.click(h.button('Duplicate entry'));assert.ok(h.text().includes('Save or resolve'));assert.equal(mutating(n).length,0);
  await h.click(h.button('Save'));await saved(n,'e1','dirty source');await until(()=>h.text().includes('Saved'),'saved');
  await h.click(h.field('Entry actions: City'));await h.click(h.button('Copy to lorebook…'));n.external('e1',{comment:'External rename'});await sleep(350);
  await h.click(h.button('Copy entry'));await until(()=>h.text().includes('Entry changed'),'stale rejection');assert.equal(n.records('b2').length,1);
  h.modals.at(-1).dismiss();const orig=n.api.world_books.entries.create;n.api.world_books.entries.create=async(id,p,u)=>orig(id,{...p,content:'mismatch'},u);
  await h.click(h.field('Entry actions: External rename'));await h.click(h.button('Duplicate entry'));await until(()=>h.text().includes('fields failed verification'),'mismatch warning');assert.ok(n.entries.has('e1'));assert.equal(n.entries.get('e1').content,'dirty source');assert.equal(n.records('b1').length,3);assert.equal(mutating(n).filter(c=>c.command==='entryDelete').length,0);
}));
