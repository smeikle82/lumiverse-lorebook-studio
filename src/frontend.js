const CSS=`
.lbs{--bg:var(--lumiverse-bg, #181a20);--text:var(--lumiverse-text,#e9e9f0);--dim:var(--lumiverse-text-dim,#9ca0b0);--line:var(--lumiverse-border,#555666);--fill:var(--lumiverse-fill-subtle,#ffffff08);--accent:var(--lumiverse-accent,#8f80e9);color:var(--text);font:inherit;display:flex;flex-direction:column;gap:8px;height:calc(100dvh - 128px);min-height:250px;min-width:0;overflow:hidden}
.lbs *{box-sizing:border-box}.lbs button,.lbs input,.lbs textarea,.lbs select{font:inherit;color:inherit;border:1px solid var(--line);border-radius:7px;background:var(--fill);padding:7px 9px;min-width:0}.lbs button{cursor:pointer;white-space:nowrap}.lbs button:hover:not(:disabled),.lbs button[aria-pressed=true]{border-color:var(--accent);background:var(--fill)}.lbs button:disabled{opacity:.44;cursor:not-allowed}.lbs :focus-visible{outline:2px solid var(--accent);outline-offset:1px}.lbs select option{background:var(--bg);color:var(--text)}.lbs .bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.lbs .spacer{flex:1}.lbs .dim{color:var(--dim);font-size:.82em}.lbs .strong{font-weight:650}.lbs .danger{color:#f28c8c}.lbs .primary{border-color:var(--accent);font-weight:650}.lbs .workspace{display:flex;min-height:0;flex:1;overflow:hidden;border:1px solid var(--line);border-radius:10px}.lbs .library,.lbs .inspector{flex:none;min-width:0;display:flex;flex-direction:column;overflow:hidden;background:var(--fill)}.lbs .library{border-right:1px solid var(--line)}.lbs .inspector{border-left:1px solid var(--line)}.lbs .panehead{padding:10px;display:grid;gap:7px;border-bottom:1px solid var(--line)}.lbs .tree,.lbs .sections{overflow:auto;flex:1;min-height:0;padding:8px}.lbs .tree details{padding-left:9px}.lbs summary{cursor:pointer;padding:5px 0;overflow-wrap:anywhere}.lbs .node{display:flex;gap:4px;padding:3px 0;align-items:center}.lbs .node button:first-child{flex:1;text-align:left;overflow:hidden;text-overflow:ellipsis;border-color:transparent}.lbs .node button[aria-pressed=true]{border-color:var(--accent);font-weight:650}.lbs .node small{color:var(--dim)}.lbs .editor{flex:1;min-width:0;display:flex;flex-direction:column;min-height:0;padding:12px;gap:8px}.lbs .entryhead{display:grid;gap:7px}.lbs .entryhead input{flex:1}.lbs .entryhead textarea{height:54px;resize:vertical;max-height:100px;width:100%}.lbs .content{flex:1;min-height:0;width:100%;resize:none;line-height:1.65;padding:14px;font-size:15px;background:var(--bg);white-space:pre-wrap;overflow:auto}.lbs .status{min-height:25px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.lbs .conflict{border:1px solid var(--line);padding:8px;border-radius:7px;display:grid;gap:6px;max-height:24vh;overflow:auto}.lbs .conflict pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:0;font-size:12px}.lbs .field{display:grid;gap:4px;margin:8px 0}.lbs .field>span{font-size:.83em;color:var(--dim)}.lbs .field.check{display:flex;align-items:center;gap:8px}.lbs .field textarea{resize:vertical;min-height:52px}.lbs .sections details{border-bottom:1px solid var(--line);padding:4px 4px 10px}.lbs .sections pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px}.lbs .resize{width:7px;flex:none;cursor:col-resize;touch-action:none;background:transparent}.lbs .resize:hover{background:var(--accent)}.lbs.focus-mode .entryhead>.field,.lbs.focus-mode .entryhead>details{display:none}.lbs [hidden]{display:none!important}.lbs .placeholder{margin:auto;max-width:320px;text-align:center;color:var(--dim)}.lbs .notice{font-size:12px;color:var(--dim);min-height:16px;overflow-wrap:anywhere}.lbs .mutedwrap{white-space:normal;overflow-wrap:anywhere}
.lbs{position:relative}.lbs .book-summary{display:flex;align-items:center;gap:5px;list-style:none;min-width:0}.lbs .book-summary::-webkit-details-marker{display:none}.lbs .book-summary::before{content:'▸';flex:none;color:var(--dim)}.lbs details[open]>.book-summary::before{content:'▾'}.lbs .book-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lbs .book-active .book-name{color:var(--text);font-weight:650}.lbs .book-count{color:var(--dim);font-size:.8em}.lbs .book-actions{flex:none;padding:2px 6px;line-height:1.3;border-color:transparent;color:var(--dim)}.lbs .book-actions:hover,.lbs .book-actions[aria-expanded=true]{color:var(--text);border-color:var(--accent)}.lbs .book-menu{position:absolute;z-index:5;min-width:160px;max-width:calc(100% - 8px);padding:5px;display:grid;gap:2px;background:var(--bg);border:1px solid var(--line);border-radius:8px;box-shadow:0 6px 20px #0007}.lbs .book-menu button{text-align:left;border-color:transparent;white-space:normal}.lbs .book-menu-title{padding:5px 8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lbs .entry-actions{flex:none;padding:2px 5px;border-color:transparent;color:var(--dim);opacity:0}.lbs .node:hover .entry-actions,.lbs .node:focus-within .entry-actions,.lbs .entry-actions[aria-expanded=true]{opacity:1}.lbs .entry-actions:hover{color:var(--text)}@media(hover:none){.lbs .entry-actions{opacity:1}}
@media(max-width:1100px){.lbs .workspace{position:relative}.lbs .library,.lbs .inspector{position:absolute;z-index:2;top:0;bottom:0;max-width:90%;background:var(--bg);box-shadow:0 0 16px #0008}.lbs .library{left:0}.lbs .inspector{right:0}.lbs .resize{display:none}.lbs .editor{padding:8px}.lbs .bar button{padding:5px 7px;max-width:100%;white-space:normal}.lbs .status{gap:4px}.lbs .notice{max-height:3.5em;overflow:auto}.lbs .entryhead textarea{height:42px}}
`;
// The current host has no ordered message-action slot. Keep our own injection
// independent and combine only the known action wrappers on the same message row.
// The extra own-anchor qualifier intentionally outranks the existing tracker pair rules.
const CHAT_ACTION_ROW='[data-message-id][data-virtual-index]:has(> [data-spindle-inj-id] > .lbs-chat-anchor):has(> [data-spindle-inj-id] > :is(.lar-anchor,.sst-chat-action)):has(> [data-spindle-inj-id] > .lbs-chat-anchor)';
const CHAT_ACTION_WRAPPER='[data-spindle-inj-id]:has(> :is(.lbs-chat-anchor,.lar-anchor,.sst-chat-action))';
const CHAT_SHORTCUT_CSS=`
.lbs-chat-anchor{display:flex;justify-content:flex-end;margin:4px 4px 8px;min-width:0}
.lbs-chat-anchor button{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:34px;max-width:100%;padding:7px 11px;border:1px solid var(--lumiverse-border,#555666);border-radius:8px;background:var(--lumiverse-fill-subtle,transparent);color:var(--lumiverse-text,inherit);font:inherit;font-size:12px;font-weight:600;cursor:pointer}
.lbs-chat-anchor button:hover{background:var(--lumiverse-fill-hover,rgba(128,128,128,.15));border-color:var(--lumiverse-accent,#8f80e9)}
.lbs-chat-anchor button:focus-visible{outline:2px solid var(--lumiverse-accent,#8f80e9);outline-offset:2px}
.lbs-chat-anchor svg{flex:none;pointer-events:none}
${CHAT_ACTION_ROW}{display:flex;flex-flow:row wrap;justify-content:flex-end}
${CHAT_ACTION_ROW} > :not(${CHAT_ACTION_WRAPPER}){flex:0 0 100%;min-width:0}
${CHAT_ACTION_ROW} > ${CHAT_ACTION_WRAPPER}{flex:0 1 auto;min-width:0;max-width:100%;align-self:center}
${CHAT_ACTION_ROW} > [data-spindle-inj-id]:has(> .lbs-chat-anchor){order:1}
${CHAT_ACTION_ROW} > [data-spindle-inj-id]:has(> .lar-anchor){order:2}
${CHAT_ACTION_ROW} > [data-spindle-inj-id]:has(> .sst-chat-action){order:3}
`;
function setupChatShortcut(ctx,open,report){
  const dom=ctx.dom,composer=ctx.composer,messages=ctx.messages;
  if(!dom?.addStyle||!dom.findMessageElement||!dom.inject||!dom.uninject||!composer?.getState||!messages?.getLatestMessageId)return ()=>{};
  let root=null,chatId=null,messageId=null,disposed=false;
  const stops=[];let removeStyle;
  try{removeStyle=dom.addStyle(CHAT_SHORTCUT_CSS);}catch{return ()=>{};}
  function detach(){
    const old=root;root=null;chatId=null;messageId=null;
    if(old)try{dom.uninject(old);}catch{/* host may already have retired it */}
  }
  function refresh(){
    if(disposed)return;
    try{
      const state=composer.getState(),id=state.mounted?messages.getLatestMessageId():null;
      if(root&&(state.chatId!==chatId||id!==messageId||!state.mounted))detach();
      if(!state.mounted||!state.chatId||!id)return;
      const target=dom.findMessageElement(id);
      if(!target)return; // Native registry replays an injection when its message remounts.
      if(root&&target.contains(root))return;
      if(root)detach(); // Recover if host discarded a wrapper rather than replaying it.
      root=dom.inject(target,'<div class="lbs-chat-anchor"><button type="button" aria-label="Lorebook Studio" title="Open Lorebook Studio"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 6c-3-3-7-3-10-2v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7-1-10 2v15"/></svg><span>Lorebook Studio</span></button></div>','beforeend');
      const mount=root,btn=mount?.querySelector('button');if(!btn){detach();return;}
      chatId=state.chatId;messageId=id;
      btn.addEventListener('click',()=>{
        if(disposed||root!==mount)return;
        try{const current=composer.getState();if(current.mounted&&current.chatId===chatId&&messages.getLatestMessageId()===messageId)open();}
        catch(e){report(e);}
      });
    }catch{/* Optional shortcut: drawer remains available; retry after next host update. */}
  }
  try{const stop=composer.onChange?.(refresh);if(typeof stop==='function')stops.push(stop);}catch{}
  for(const event of ['MESSAGE_SENT','MESSAGE_RECEIVED','MESSAGE_EDITED','MESSAGE_DELETED','MESSAGE_SWIPED','CHAT_SWITCHED','GENERATION_ENDED','GENERATION_STOPPED']){
    try{const stop=ctx.events?.on(event,refresh);if(typeof stop==='function')stops.push(stop);}catch{/* older host */}
  }
  // Only a cheap state/visible-message check; catches delayed virtualizer mounts.
  const timer=setInterval(refresh,750);refresh();
  return ()=>{disposed=true;clearInterval(timer);for(const stop of stops)try{stop();}catch{}detach();try{removeStyle?.();}catch{}};
}
export function setup(ctx){
  const tab=ctx.ui.registerDrawerTab({id:'studio',title:'Lorebook Studio',shortName:'Lorebook',description:'Open the full-screen lorebook writing workspace',keywords:['world info','lore','editor']});
  const el=(tag,text,parent,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;if(parent)parent.append(n);return n;};
  const button=(parent,label,fn,cls)=>{const n=el('button',label,parent,cls);n.type='button';n.addEventListener('click',()=>{Promise.resolve().then(fn).catch(report);});return n;};
  const launcher=el('div',undefined,tab.root);launcher.style.cssText='padding:16px;display:grid;gap:10px';
  el('h3','Lorebook Studio',launcher);el('p','Stage 1 · Native lorebook editing',launcher);
  button(launcher,'Open workspace',open,'primary');const drawerStatus=el('p','No changes are made until you edit.',launcher);
  const pending=new Map(),drafts=new Map(),cache=new Map(),loading=new Map(),expanded=new Set(),unsubs=[];
  let filter='all';let books=[],selectedBook=null,selectedEntry=null,modal=null,ui=null,focus=false,showTree=true,showInspector=false,closed=false,query='',searchGeneration=0,librarySerial=Promise.resolve(),searchTimer,eventTimer,tokenTimer,prefsTimer;
  let prefs={left:300,right:320,model:'gpt-4o-mini'};
  let bookMenu=null,creatingEntry=false,entryActionBusy=false;const bookButtons=new Map(),entryButtons=new Map();
  const eventBooks=new Set();let libraryDirty=false,tokenGeneration=0;
  const rpc=(command,args={})=>new Promise((resolve,reject)=>{
    if(closed)return reject(Error('Studio session ended'));
    const requestId=ctx.uuid.v4();
    const timer=setTimeout(()=>{pending.delete(requestId);reject(Error('Request timed out; outcome unknown. Refresh before repeating a mutation.'));},30000);
    pending.set(requestId,{resolve,reject,timer});
    try{ctx.sendToBackend({type:'studio_request',requestId,command,args});}catch(e){clearTimeout(timer);pending.delete(requestId);reject(e);}
  });
  unsubs.push(ctx.onBackendMessage(m=>{if(m?.type!=='studio_response')return;const p=pending.get(m.requestId);if(!p)return;pending.delete(m.requestId);clearTimeout(p.timer);m.ok?p.resolve(m.result):p.reject(Error(m.error||'Native operation failed'));}));
  function report(e){const msg=String(e?.message??e);drawerStatus.textContent=msg;if(ui)ui.notice.textContent=msg;}
  function note(msg){drawerStatus.textContent=msg;if(ui)ui.notice.textContent=msg;}
  function selected(){return drafts.get(selectedEntry);}
  function book(){return books.find(b=>b.id===selectedBook);}
  function savePrefs(){clearTimeout(prefsTimer);prefsTimer=setTimeout(()=>rpc('prefsSet',prefs).catch(report),350);}
  rpc('prefsGet').then(p=>{if(Number.isInteger(p?.left)&&p.left>=180&&p.left<=700)prefs.left=p.left;if(Number.isInteger(p?.right)&&p.right>=220&&p.right<=700)prefs.right=p.right;if(typeof p?.model==='string'&&p.model.trim())prefs.model=p.model;if(ui?.model){ui.model.value=prefs.model;countTokens();}layout();}).catch(()=>{});
  async function readEntries(id){
    if(!ctx.worldBooks?.entries)throw Error('Native frontend entry reads unavailable');
    const list=await ctx.worldBooks.entries(id);
    return checkList(list,await rpc('count',{bookId:id}),id).map(normalEntry);
  }
  async function refreshBook(id){
    // Serialize reads per book and re-read when another event arrives during a request.
    const prior=loading.get(id)??Promise.resolve();
    const work=prior.catch(()=>{}).then(async()=>{
      const list=await readEntries(id);if(closed)return list;
      cache.set(id,list);
      for(const d of drafts.values())if(d.base.world_book_id===id&&!d.pending){
        const old=d.base;const row=list.find(e=>e.id===old.id);if(row&&row.revision<old.revision)continue;d.receive(row);
        if(d===selected()&&!d.dirty&&d.base!==old&&d.base.revision!==old.revision)renderEntry();
      }
      renderTree();renderStatus();return list;
    });
    loading.set(id,work);
    try{return await work;}finally{if(loading.get(id)===work)loading.delete(id);}
  }
  function refreshLibrary(){
    const work=librarySerial.catch(()=>{}).then(async()=>{
      if(!ctx.worldBooks?.list)throw Error('Native frontend book reads unavailable');
      const list=checkList(await ctx.worldBooks.list(),await rpc('count'));
      if(closed)return;
      books=list;
      for(const [id] of cache)if(!books.some(b=>b.id===id))cache.delete(id);
      for(const d of drafts.values())if(!books.some(b=>b.id===d.base.world_book_id))d.receive(null);
      renderTree();updateBookContext();renderStatus();
    });librarySerial=work;return work;
  }
  async function refresh(){await refreshLibrary();const ids=new Set([...cache.keys(),...Array.from(drafts.values(),d=>d.base.world_book_id)]);for(const id of ids)if(books.some(b=>b.id===id))await refreshBook(id);if(query)await searchAll();}
  function scheduleEvents(){clearTimeout(eventTimer);eventTimer=setTimeout(async()=>{
    const ids=[...eventBooks];eventBooks.clear();const lib=libraryDirty;libraryDirty=false;
    try{if(lib)await refreshLibrary();for(const id of ids)if(books.some(b=>b.id===id)&&(cache.has(id)||[...drafts.values()].some(d=>d.base.world_book_id===id)))await refreshBook(id);}
    catch(e){report(e);}
  },250);}
  for(const event of ['WORLD_BOOK_CHANGED','WORLD_BOOK_ENTRY_CHANGED','WORLD_BOOK_ENTRY_DELETED','WORLD_BOOK_DELETED']){
    try{const stop=ctx.events?.on(event,p=>{
      const id=event==='WORLD_BOOK_CHANGED'||event==='WORLD_BOOK_DELETED'?p?.id:p?.worldBookId;
      if(event==='WORLD_BOOK_CHANGED'||event==='WORLD_BOOK_DELETED'||!id)libraryDirty=true;
      if(id)eventBooks.add(id);
      scheduleEvents();
    });if(typeof stop==='function')unsubs.push(stop);}catch{/* unsupported deletion event; refresh/reopen recovers */}
  }
  function persistDraft(d){
    if(closed)return;
    d.recoveryId??=ctx.uuid.v4();d.storageQueued=true;
    if(d.storageRunning)return;
    d.storageRunning=true;
    void (async()=>{
      try{
        while(d.storageQueued&&!closed){
          d.storageQueued=false;
          const data={recoveryId:d.recoveryId,entryId:d.base.id,bookId:d.base.world_book_id,revision:d.base.revision,patch:{...d.fields}};
          await rpc(d.dirty?'recoveryWrite':'recoveryDelete',data);d.recoveryError=false;
        }
      }catch{d.recoveryError=true;note('Draft recovery storage unavailable. Copy unsaved changes before reload.');}
      finally{d.storageRunning=false;}
    })();
  }
  function queue(d){clearTimeout(d.timer);if(d.dirty&&!['Conflict','Deleted','Error'].includes(d.status))d.timer=setTimeout(()=>void save(d),600);}
  function edit(d,k,v){try{const old=d.base;d.edit(k,v);if(d.base!==old&&d===selected())renderEntry();persistDraft(d);queue(d);renderStatus();if(['comment','disabled','constant','vectorized','folder','tags'].includes(k))renderTree();if(k==='content'&&d===selected())countTokens();}catch(e){report(e);}}
  async function save(d,flush=false){
    if(closed||!d||!d.dirty||['Conflict','Deleted'].includes(d.status))return;
    clearTimeout(d.timer);
    if(d.pending){await d.pending;if(flush&&d.dirty&&!['Conflict','Deleted','Error'].includes(d.status))return save(d,true);return;}
    let s;try{s=d.snapshot();}catch(e){d.status='Error';d.error=e.message;renderStatus();return;}
    d.status='Saving';d.error=null;
    const work=(async()=>{
      try{
        const ack=await rpc('entryUpdate',{bookId:d.base.world_book_id,entryId:d.base.id,revision:s.revision,patch:s.patch});
        const list=await readEntries(d.base.world_book_id);const row=list.find(x=>x.id===d.base.id);
        if(!row){d.status='Deleted';return;}
        d.accept(s,row,ack.revision);cache.set(d.base.world_book_id,list);
      }catch(e){
        d.status='Error';d.error=String(e?.message??e);
        // Check authoritative state after a stale or ambiguous failure. Never retry automatically.
        try{const rows=await readEntries(d.base.world_book_id);const row=rows.find(x=>x.id===d.base.id);
          if(!row){d.status='Deleted';d.server=null;}
          else if(row.revision!==d.base.revision){d.status='Conflict';d.server=row;}
        }catch{/* retain error and draft */}
      }
    })();
    d.pending=work;renderStatus();await work;d.pending=null;
    if(closed)return;
    persistDraft(d);renderTree();renderStatus();if(d.status==='Unsaved')queue(d);
    // Reconcile all records, including external events during the write.
    refreshBook(d.base.world_book_id).catch(report);
  }
  function selectEntry(e){
    selectedBook=e.world_book_id;selectedEntry=e.id;expanded.add('b:'+e.world_book_id);
    if(!drafts.has(e.id))drafts.set(e.id,new Draft(e));
    renderTree();renderEntry();if(narrow()){showTree=false;layout();}
  }
  function updateBookContext(){
    if(!ui)return;const b=book();ui.newEntry.disabled=!b||creatingEntry;ui.newEntry.title=creatingEntry?'Creating entry…':b?'Create entry in '+b.name:'Select a book or use its actions menu';
    if(bookMenu?.createItem)bookMenu.createItem.disabled=creatingEntry;
    if(ui.breadcrumb&&selected())ui.breadcrumb.textContent=(b?.name??'Unavailable book')+' / '+(selected().value.folder||'Unfiled');
    for(const [id,anchor] of bookButtons)anchor.parentNode.classList.toggle('book-active',id===selectedBook);
  }
  function closeBookMenu(restore=false){
    if(!bookMenu)return;const {panel,id,kind}=bookMenu;bookMenu=null;panel.remove();
    const anchor=(kind==='entry'?entryButtons:bookButtons).get(id);anchor?.setAttribute('aria-expanded','false');if(restore&&anchor?.isConnected)anchor.focus({preventScroll:true});
  }
  function positionBookMenu(){
    if(!bookMenu||!ui)return;const anchor=(bookMenu.kind==='entry'?entryButtons:bookButtons).get(bookMenu.id);
    if(!anchor?.isConnected||ui.library.hidden){closeBookMenu();return;}
    const a=anchor.getBoundingClientRect(),f=ui.frame.getBoundingClientRect(),p=bookMenu.panel.getBoundingClientRect();
    const t=ui.tree.getBoundingClientRect();if(!a.width||!a.height||a.bottom<=t.top||a.top>=t.bottom){closeBookMenu();return;}
    anchor.setAttribute('aria-expanded','true');
    const w=p.width||180,h=p.height||130;
    bookMenu.panel.style.left=Math.max(4,Math.min(f.width-w-4,a.right-f.left-w))+'px';
    bookMenu.panel.style.top=Math.max(4,Math.min(f.height-h-4,a.bottom-f.top+3))+'px';
  }
  function openBookMenu(b){
    openActions('book',b.id,b.name,[['Edit book',bookForm],['New entry',createEntry],['Delete book',deleteBook]],()=>{const current=books.find(x=>x.id===b.id);if(!current)throw Error('Book no longer available. Refresh the library.');return current;});
  }
  function openEntryMenu(e){
    openActions('entry',e.id,e.comment?.trim()||'Untitled',[
      ['Duplicate entry',d=>copyEntry(d,d.base.world_book_id)],
      ['Copy to lorebook…',copyForm],['Move to folder…',folderForm],['Delete entry',deleteEntry]
    ],()=>actionDraft(e));
  }
  function openActions(kind,id,name,actions,resolve){
    if(!ui)return;if(bookMenu?.id===id&&bookMenu.kind===kind){closeBookMenu(true);return;}closeBookMenu();
    const panel=el('div',undefined,ui.frame,'book-menu');panel.setAttribute('role','menu');panel.setAttribute('aria-label',(kind==='book'?'Book':'Entry')+' actions for '+name);
    el('div',name,panel,'dim book-menu-title');
    const items=actions.map(([label,action])=>{
      const item=button(panel,label,()=>{closeBookMenu(true);return action(resolve());},label.startsWith('Delete')?'danger':undefined);
      item.setAttribute('role','menuitem');if(label==='New entry')item.disabled=creatingEntry;return item;
    });
    bookMenu={kind,id,panel,createItem:kind==='book'?items[1]:null};positionBookMenu();if(!bookMenu)return;items[0].focus({preventScroll:true});
    panel.addEventListener('keydown',e=>{const idx=items.indexOf(document.activeElement);let target;
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeBookMenu(true);return;}
      if(e.key==='ArrowDown')target=items[(idx+1)%items.length];else if(e.key==='ArrowUp')target=items[(idx+items.length-1)%items.length];else if(e.key==='Home')target=items[0];else if(e.key==='End')target=items.at(-1);
      if(target){e.preventDefault();target.focus({preventScroll:true});}else if(e.key==='Tab')closeBookMenu(true);
    });
  }
  const narrow=()=>window.innerWidth<=1100;
  function togglePane(side){
    const wasFocused=focus;focus=false;
    if(side==='left'){showTree=wasFocused||!showTree;if(narrow()&&showTree)showInspector=false;}
    else {showInspector=wasFocused||!showInspector;if(narrow()&&showInspector)showTree=false;}
    layout();
  }
  function layout(){
    if(!ui)return;
    ui.library.hidden=focus||!showTree;ui.leftHandle.hidden=ui.library.hidden;
    ui.inspector.hidden=focus||!showInspector;ui.rightHandle.hidden=ui.inspector.hidden;
    // Keep a usable central editor even when both desktop panes have been expanded.
    let left=prefs.left,right=prefs.right;
    if(!narrow()){
      const available=Math.max(400,(ui.frame.clientWidth||window.innerWidth-40)-400);
      const requested=(ui.library.hidden?0:left)+(ui.inspector.hidden?0:right);
      if(requested>available){const factor=available/requested;if(!ui.library.hidden)left=Math.max(180,Math.floor(left*factor));if(!ui.inspector.hidden)right=Math.max(220,Math.floor(right*factor));}
    }
    ui.library.style.width=left+'px';ui.inspector.style.width=right+'px';
    positionBookMenu();ui.frame.classList.toggle('focus-mode',focus);ui.focus.textContent=focus?'Exit focus':'Focus';ui.treeBtn.setAttribute('aria-pressed',String(!ui.library.hidden));ui.settings.setAttribute('aria-pressed',String(!ui.inspector.hidden));
  }
  function viewportChanged(){if(narrow()&&showTree&&showInspector)showInspector=false;layout();}
  window.addEventListener('resize',viewportChanged);
  unsubs.push(()=>window.removeEventListener('resize',viewportChanged));
  function resize(handle,side){handle.addEventListener('pointerdown',ev=>{
    const origin=ev.clientX,before=prefs[side];handle.setPointerCapture(ev.pointerId);
    const move=e=>{prefs[side]=Math.round(Math.max(side==='left'?180:220,Math.min(700,window.innerWidth*.48,before+(e.clientX-origin)*(side==='left'?1:-1))));layout();};
    const finish=()=>{handle.removeEventListener('pointermove',move);handle.removeEventListener('pointerup',finish);handle.removeEventListener('pointercancel',finish);savePrefs();};
    handle.addEventListener('pointermove',move);handle.addEventListener('pointerup',finish);handle.addEventListener('pointercancel',finish);
  });}
  function open(){
    if(closed||modal)return;
    if(!ctx.ui.showModal)throw Error('Host modal placement unavailable');
    modal=ctx.ui.showModal({title:'Lorebook Studio · Development 0.1.5',width:Math.max(280,window.innerWidth-24),maxHeight:Math.max(360,window.innerHeight-24),persistent:true});
    const frame=el('section',undefined,modal.root,'lbs');el('style',CSS,frame);
    const toolbar=el('div',undefined,frame,'bar');
    const treeBtn=button(toolbar,'Library',()=>togglePane('left'));
    const focusBtn=button(toolbar,'Focus',()=>{focus=!focus;layout();});
    const settings=button(toolbar,'Settings',()=>togglePane('right'));
    const manager=button(toolbar,'Entry Manager · Stage 2',()=>{});manager.disabled=true;manager.title='Bulk management is not included in Stage 1';
    el('div',undefined,toolbar,'spacer');
    button(toolbar,'Refresh',refresh);button(toolbar,'Recovery',recoveryList);
    button(toolbar,'Reset layout',()=>{prefs.left=300;prefs.right=320;showTree=true;showInspector=false;focus=false;layout();savePrefs();});
    button(toolbar,'Close',async()=>{if(await settleClose())modal?.dismiss();});
    const notice=el('div','Stage 1 preview — use disposable books. Native editor remains available.',frame,'notice');notice.setAttribute('role','status');
    const workspace=el('div',undefined,frame,'workspace');
    const library=el('aside',undefined,workspace,'library');
    const panehead=el('div',undefined,library,'panehead');el('div','Library',panehead,'strong');
    const search=el('input',undefined,panehead);search.placeholder='Search all lore…';search.setAttribute('aria-label','Search all lorebooks and entries');search.value=query;
    const result=el('div','Name, keywords, content, folders and tags',panehead,'dim');
    const filterSelect=el('select',undefined,panehead);filterSelect.setAttribute('aria-label','Entry filter');for(const [v,t] of [['all','All entries'],['enabled','Enabled'],['disabled','Disabled'],['trigger','Key match'],['constant','Constant (includes combined)'],['vector','Vector (includes combined)']]){const o=el('option',t,filterSelect);o.value=v;}filterSelect.value=filter;filterSelect.addEventListener('change',()=>{filter=filterSelect.value;renderTree();});
    const actions=el('div',undefined,panehead,'bar');button(actions,'+ Book',()=>bookForm(null));const newEntry=button(actions,'+ Entry',createEntry);
    const tree=el('div',undefined,library,'tree');
    const leftHandle=el('div',undefined,workspace,'resize');resize(leftHandle,'left');
    const editor=el('main',undefined,workspace,'editor');
    const rightHandle=el('div',undefined,workspace,'resize');resize(rightHandle,'right');
    const inspector=el('aside',undefined,workspace,'inspector');const iHead=el('div',undefined,inspector,'panehead');el('strong','Entry settings',iHead);button(iHead,'Hide',()=>{showInspector=false;layout();});
    const sections=el('div',undefined,inspector,'sections');
    ui={frame,treeBtn,focus:focusBtn,settings,notice,library,tree,leftHandle,editor,rightHandle,inspector,sections,result,newEntry,search,filterSelect};
    search.addEventListener('input',()=>{query=search.value;searchGeneration++;clearTimeout(searchTimer);searchTimer=setTimeout(()=>void searchAll().catch(report),350);renderTree();});
    frame.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();void save(selected(),true);}});
    frame.addEventListener('pointerdown',e=>{if(bookMenu&&!bookMenu.panel.contains(e.target)&&!(bookMenu.kind==='entry'?entryButtons:bookButtons).get(bookMenu.id)?.contains(e.target))closeBookMenu();});
    tree.addEventListener('scroll',positionBookMenu);
    modal.onDismiss(()=>{closeBookMenu();bookButtons.clear();entryButtons.clear();for(const d of drafts.values())if(d.dirty&&!d.pending&&!['Conflict','Deleted','Error'].includes(d.status))void save(d);modal=null;ui=null;drawerStatus.textContent=dirtyCount()?'Workspace closed. Drafts retained in this session; reopen to resolve.':'Workspace closed.';});
    layout();renderTree();renderEntry();refresh().catch(report);
  }
  const dirtyCount=()=>[...drafts.values()].filter(d=>d.dirty||d.pending).length;
  async function settleClose(){
    await Promise.all([...drafts.values()].filter(d=>d.pending).map(d=>d.pending));
    await Promise.all([...drafts.values()].filter(d=>d.dirty&&!['Conflict','Deleted','Error'].includes(d.status)).map(save));
    if(!dirtyCount())return true;
    return (await ctx.ui.showConfirm({title:'Keep unsaved drafts?',message:'Some drafts could not be saved. Closing retains them in this session. Use Recovery to review stored drafts; copy changes manually if recovery storage failed.',variant:'warning',confirmLabel:'Keep and close'})).confirmed;
  }
  async function searchAll(){
    const generation=++searchGeneration;
    if(!query.trim()){renderTree();if(ui)ui.result.textContent='Name, keywords, content, folders and tags';return;}
    const targets=books.slice();if(ui)ui.result.textContent='Searching '+targets.length+' books…';
    for(const b of targets){if(generation!==searchGeneration||closed)return;if(!cache.has(b.id))await refreshBook(b.id);}
    if(generation===searchGeneration){renderTree();if(ui)ui.result.textContent='Search complete · '+targets.length+' books';}
  }
  function group(parent,key,title,openDefault=false){
    const d=el('details',undefined,parent);d.open=!!query||expanded.has(key)||openDefault;
    el('summary',title,d);d.addEventListener('toggle',()=>{if(query||!d.isConnected)return;d.open?expanded.add(key):expanded.delete(key);positionBookMenu();});return d;
  }
  function renderTree(){
    if(!ui)return;
    const {tree}=ui;const scroll=tree.scrollTop;const focused=document.activeElement?.dataset?.node;const focusedBook=document.activeElement?.dataset?.bookAction;const focusedEntry=document.activeElement?.dataset?.entryAction;bookButtons.clear();entryButtons.clear();tree.replaceChildren();
    if(!books.length)el('p','No books loaded. Refresh or create a book.',tree,'dim');
    const folders=new Map();for(const b of books){const folder=b.folder||'';if(!folders.has(folder))folders.set(folder,[]);folders.get(folder).push(b);}
    for(const [folder,items] of [...folders].sort(([a],[b])=>a.localeCompare(b))){
      let container=tree;
      const eligible=items.filter(b=>!query||matches(b,null,query)||cache.get(b.id)?.some(e=>matches(b,drafts.get(e.id)?.value??e,query))||!cache.has(b.id));
      if(!eligible.length)continue;if(folder)container=group(tree,'bf:'+folder,'▱ '+folder);
      for(const b of eligible){
        const rows=cache.get(b.id);const key='b:'+b.id;
        const details=group(container,key,'');const summary=details.children[0];summary.className='book-summary';
        const name=el('span',b.name,summary,'book-name');name.title=b.name;if(rows)el('span',String(rows.length),summary,'book-count');
        const actions=el('button','⋯',summary,'book-actions');actions.type='button';actions.title='Book actions: '+b.name;actions.setAttribute('aria-label',actions.title);actions.setAttribute('aria-haspopup','menu');actions.setAttribute('aria-expanded','false');actions.dataset.bookAction=b.id;bookButtons.set(b.id,actions);
        actions.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openBookMenu(b);});
        actions.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();e.stopPropagation();openBookMenu(b);}});
        summary.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();openBookMenu(b);});
        summary.addEventListener('click',()=>{if(!selectedEntry){selectedBook=b.id;updateBookContext();}});
        details.addEventListener('toggle',()=>{if(details.isConnected&&!query.trim()&&details.open&&!cache.has(b.id)&&!loading.has(b.id))void refreshBook(b.id).catch(report);});
        if(!rows){el('div','Expand to load entries',details,'dim');continue;}
        const entryFolders=new Map();for(const raw of rows){const e=drafts.get(raw.id)?.value??raw;if(!matches(b,e,query)||(filter==='enabled'&&e.disabled)||(filter==='disabled'&&!e.disabled)||(filter==='constant'&&!e.constant)||(filter==='vector'&&!e.vectorized)||(filter==='trigger'&&(e.constant||e.vectorized)))continue;const f=e.folder||'';if(!entryFolders.has(f))entryFolders.set(f,[]);entryFolders.get(f).push(e);}
        for(const [f,entries] of [...entryFolders].sort(([a],[b])=>a.localeCompare(b))){
          const target=f?group(details,'ef:'+b.id+':'+f,'▱ '+f):details;
          for(const e of entries){const line=el('div',undefined,target,'node');const label=(e.comment?.trim()||'Untitled')+' · '+activation(e);const p=button(line,label,()=>selectEntry(e));p.title=label;p.dataset.node=e.id;p.setAttribute('aria-pressed',String(selectedEntry===e.id));const toggle=button(line,e.disabled?'Off':'On',()=>{if(!drafts.has(e.id))drafts.set(e.id,new Draft(e));const d=drafts.get(e.id);edit(d,'disabled',!d.value.disabled);if(d===selected()&&ui?.enabled)ui.enabled.value=String(!!d.value.disabled);});toggle.title='Toggle entry enabled state';toggle.setAttribute('aria-label','Toggle '+(e.comment||'entry'));toggle.disabled=!own(e,'disabled')||!Number.isSafeInteger(e.revision);
            const more=el('button','⋯',line,'entry-actions');more.type='button';more.title='Entry actions: '+(e.comment?.trim()||'Untitled');more.setAttribute('aria-label',more.title);more.setAttribute('aria-haspopup','menu');more.setAttribute('aria-expanded','false');more.dataset.entryAction=e.id;entryButtons.set(e.id,more);
            more.addEventListener('click',ev=>{ev.stopPropagation();openEntryMenu(e);});
            more.addEventListener('keydown',ev=>{if(ev.key==='ArrowDown'){ev.preventDefault();ev.stopPropagation();openEntryMenu(e);}});
            line.addEventListener('contextmenu',ev=>{ev.preventDefault();ev.stopPropagation();openEntryMenu(e);});
          }
        }
      }
    }
    // Deleted or otherwise unavailable dirty entries remain navigable as drafts.
    const detached=[...drafts.values()].filter(d=>d.dirty&&(d.status==='Deleted'||!books.some(b=>b.id===d.base.world_book_id)));
    if(detached.length){el('strong','Recovery drafts',tree);for(const d of detached)button(tree,d.value.comment||d.base.id,()=>selectEntry(d.value));}
    tree.scrollTop=scroll;if(focused){const target=[...tree.querySelectorAll('[data-node]')].find(n=>n.dataset.node===focused);target?.focus({preventScroll:true});}if(focusedBook)bookButtons.get(focusedBook)?.focus({preventScroll:true});if(focusedEntry)entryButtons.get(focusedEntry)?.focus({preventScroll:true});updateBookContext();positionBookMenu();
  }
  function field(parent,d,key,label,{type='text',options,readonly=false,nullable=false,header=false}={}){
    const v=d.value[key],wrap=el('label',undefined,parent,'field'+(type==='checkbox'?' check':''));el('span',label,wrap);
    const n=el(type==='select'?'select':type==='array'||type==='multiline'?'textarea':'input',undefined,wrap);
    if(n.tagName==='INPUT')n.type=type;
    if(type==='checkbox')n.checked=!!v;
    else if(type==='select'){
      for(const [value,name] of options) {const opt=el('option',name,n);opt.value=String(value??'');}
      if(!options.some(([value])=>same(value,v))&&v!==undefined){const opt=el('option','Current: '+String(v),n);opt.value=String(v??'');opt.disabled=true;}
      n.value=String(v??'');
    }else n.value=type==='array'?(Array.isArray(v)?v.join('\n'):''):v??'';
    if(type==='array')n.placeholder='One exact key or tag per line';
    n.disabled=readonly||!own(d.value,key)||!Number.isSafeInteger(d.base.revision);
    if(type==='number')n.step='1';
    const change=()=>{
      let value;
      if(type==='checkbox')value=n.checked;
      else if(type==='array')value=n.value===''?[]:n.value.split('\n');
      else if(type==='number'){if(n.value===''&&!nullable)return;value=n.value===''?null:Number(n.value);}
      else if(type==='select'){value=options.find(([x])=>String(x??'')===n.value)?.[0];if(value===undefined)return;}
      else value=nullable&&n.value===''?null:n.value;
      try{entryPatch({[key]:value});}catch(e){report(e);n.value=String(d.value[key]??'');return;}
      edit(d,key,value);
      if(key==='selective'&&value&&ui?.secondary)ui.secondary.open=true;if(['position','wi_marker','selective','use_probability'].includes(key))renderInspector(d);
    };
    n.setAttribute('aria-label',label);n.addEventListener(['text','multiline','array'].includes(type)?'input':'change',change);
    return n;
  }
  function renderEntry(){
    if(!ui)return;
    const {editor}=ui;editor.replaceChildren();ui.sections.replaceChildren();ui.content=null;ui.conflict=null;ui.status=null;ui.tokens=null;ui.enabled=null;ui.secondary=null;ui.model=null;ui.breadcrumb=null;ui.entryTitle=null;
    const d=selected(),b=book();
    if(!d){
      const empty=el('div',undefined,editor,'placeholder');el('h3','Select a lorebook entry',empty);el('p','Expand a book to read an entry, or use its actions menu to create one.',empty);
      return;
    }
    const titlebar=el('div',undefined,editor,'bar');ui.breadcrumb=el('span',(b?.name??'Unavailable book')+' / '+(d.value.folder||'Unfiled'),titlebar,'dim');
    const head=el('div',undefined,editor,'entryhead');const title=el('div',undefined,head,'bar');
    const name=el('input',undefined,title);ui.entryTitle=name;name.value=d.value.comment??'';name.placeholder='Entry title';name.setAttribute('aria-label','Entry title');name.disabled=!own(d.value,'comment')||!Number.isSafeInteger(d.base.revision);name.addEventListener('input',()=>edit(d,'comment',name.value));
    const enabled=el('select',undefined,title);enabled.setAttribute('aria-label','Entry status');for(const [v,t] of [['false','Enabled'],['true','Disabled']]){const o=el('option',t,enabled);o.value=v;}enabled.value=String(!!d.value.disabled);enabled.disabled=!own(d.value,'disabled')||!Number.isSafeInteger(d.base.revision);enabled.addEventListener('change',()=>edit(d,'disabled',enabled.value==='true'));ui.enabled=enabled;
    const strategy=el('select',undefined,title);strategy.setAttribute('aria-label','Activation method');for(const val of ['Key match','Constant','Vector','Combined']){const o=el('option',val,strategy);o.value=val;}strategy.value=activation(d.value);strategy.disabled=!own(d.value,'constant')||!own(d.value,'vectorized')||!Number.isSafeInteger(d.base.revision);strategy.addEventListener('change',()=>{edit(d,'constant',['Constant','Combined'].includes(strategy.value));edit(d,'vectorized',['Vector','Combined'].includes(strategy.value));});
    field(head,d,'key','Primary keywords',{type:'array'});const secondary=el('details',undefined,head);secondary.open=!!d.value.selective;ui.secondary=secondary;el('summary','Secondary keywords',secondary);field(secondary,d,'keysecondary','Secondary keywords',{type:'array'});
    const content=el('textarea',undefined,editor,'content');content.value=d.value.content??'';content.setAttribute('aria-label','Entry content');content.spellcheck=false;content.disabled=!own(d.value,'content')||!Number.isSafeInteger(d.base.revision);
    content.addEventListener('input',()=>edit(d,'content',content.value));ui.content=content;
    ui.conflict=el('div',undefined,editor,'conflict');ui.conflict.hidden=true;
    const status=el('div',undefined,editor,'status');ui.status=el('span','',status,'strong');button(status,'Save',()=>save(d,true),'primary');button(status,'Copy / recover draft',()=>recover(d));el('div',undefined,status,'spacer');ui.tokens=el('span','',status,'dim');
    const model=el('input',undefined,status);model.value=prefs.model;model.placeholder='Tokenizer model';model.title='Explicit model ID for native tokenizer';model.setAttribute('aria-label','Tokenizer model ID');model.style.width='140px';ui.model=model;model.addEventListener('change',()=>{if(!model.value.trim()||model.value.trim().length>256){model.value=prefs.model;report(Error('Enter a model ID of 1–256 characters.'));return;} prefs.model=model.value.trim();savePrefs();countTokens();});
    renderInspector(d);renderStatus();countTokens();
  }
  function renderInspector(d){
    if(!ui||selected()!==d)return;
    const parent=ui.sections;const openSections=new Set([...parent.querySelectorAll('details[open]')].map(x=>x.dataset.section));parent.replaceChildren();
    const sec=(name,defaultOpen=false)=>{const node=el('details',undefined,parent);node.dataset.section=name;node.open=openSections.size?openSections.has(name):defaultOpen;el('summary',name,node);return node;};
    const a=sec('Activation',true);for(const [key,label] of [['selective','Selective matching'],['use_probability','Use probability'],['case_sensitive','Case sensitive'],['match_whole_words','Whole words'],['use_regex','Regex']])field(a,d,key,label,{type:'checkbox'});
    field(a,d,'exclude_greeting','Exclude greeting (host persistence bug)',{type:'checkbox',readonly:true});el('p','Unavailable: GAP-03. Host ignores writes in tested baseline.',a,'dim');
    if(d.value.selective)field(a,d,'selective_logic','Secondary matching',{type:'select',options:[[0,'AND all'],[1,'NOT none'],[2,'OR any'],[3,'NOT all']]});
    if(d.value.use_probability)field(a,d,'probability','Probability %',{type:'number'});field(a,d,'scan_depth','Scan depth (blank = default)',{type:'number',nullable:true});
    const inj=sec('Injection');field(inj,d,'position','Position',{type:'select',options:[[0,'Before main prompt'],[1,'After main prompt'],[2,'Before author note'],[3,'After author note'],[4,'At depth'],[7,'Named marker'],[8,'Outlet only']]});
    if(d.value.position===4)field(inj,d,'depth','Depth',{type:'number'});
    field(inj,d,'role','Role',{type:'select',options:[[null,'Default'],['system','System'],['user','User'],['assistant','Assistant']]});field(inj,d,'order_value','Order',{type:'number'});field(inj,d,'outlet_name','Outlet name',{nullable:true});
    if(d.value.position===7){field(inj,d,'wi_marker','Marker',{type:'select',options:[[null,'None'],...MARKERS.map(m=>[m,m.replaceAll('_',' ')])]});if(d.value.wi_marker)field(inj,d,'wi_marker_side','Marker side',{type:'select',options:[[null,'Default'],['before','Before'],['after','After']]});}
    const g=sec('Inclusion groups');field(g,d,'group_name','Group');field(g,d,'group_weight','Weight',{type:'number'});field(g,d,'group_override','Override group',{type:'checkbox'});
    const t=sec('Timing');for(const k of ['priority','sticky','cooldown','delay'])field(t,d,k,k[0].toUpperCase()+k.slice(1),{type:'number'});
    const r=sec('Recursion');for(const [k,l] of [['prevent_recursion','Prevent recursion'],['exclude_recursion','Exclude recursion'],['delay_until_recursion','Delay until recursion']])field(r,d,k,l,{type:'checkbox'});
    const org=sec('Organization');field(org,d,'folder','Folder');field(org,d,'tags','Tags',{type:'array'});
    const meta=sec('Metadata');field(meta,d,'automation_id','Automation ID',{nullable:true});ui.metadata=el('pre','',meta);updateMetadata(d);
    const vector=sec('Vector status');ui.vector=el('pre','',vector);updateMetadata(d);el('p','Indexing and diagnostics actions are deferred; displayed values are native read-only status.',vector,'dim');
  }
  function updateMetadata(d){
    const format=keys=>JSON.stringify(Object.fromEntries(keys.filter(k=>own(d.base,k)).map(k=>[k,d.base[k]])),null,2);
    if(ui?.metadata)ui.metadata.textContent=format(['id','world_book_id','uid','revision','created_at','updated_at','extensions']);
    if(ui?.vector)ui.vector.textContent=format(['vector_index_status','vector_indexed_at','vector_index_error']);
  }
  function renderStatus(){
    if(!ui?.status)return;const d=selected();if(!d)return;
    updateMetadata(d);ui.status.textContent=d.status+(d.error?' · '+d.error:'');ui.status.className=['Error','Deleted','Conflict'].includes(d.status)?'danger strong':'strong';
    const panel=ui.conflict;panel.hidden=!['Conflict','Deleted','Error'].includes(d.status);panel.replaceChildren();
    if(panel.hidden)return;
    if(d.status==='Conflict'&&d.server){
      el('strong','Native entry changed or verification failed',panel);el('div','Compare changed fields before choosing. Reapply uses the latest observed revision; no automatic overwrite.',panel,'dim');
      const pre=el('pre','',panel);pre.textContent=Object.keys(d.fields).map(k=>k+'\nServer: '+JSON.stringify(d.server[k])+'\nLocal: '+JSON.stringify(d.fields[k])).join('\n\n').slice(0,6000);
      const row=el('div',undefined,panel,'bar');
      button(row,'Use server',async()=>{if((await ctx.ui.showConfirm({title:'Discard local changes?',message:'Replace this draft with the observed server version.',variant:'warning'})).confirmed){d.reload();persistDraft(d);renderEntry();renderTree();}});
      button(row,'Reapply local fields',async()=>{if((await ctx.ui.showConfirm({title:'Reapply local fields?',message:'Only your changed fields will be saved against the latest observed revision.',variant:'warning'})).confirmed){d.reapply();persistDraft(d);renderEntry();await save(d);}});
    }else if(d.status==='Deleted')el('p','This entry was deleted externally. Your draft remains available to copy; Studio will not recreate it.',panel);
    else{el('p','The write was not confirmed. Refresh or retry explicitly; your changes are retained.',panel);button(panel,'Retry save',()=>save(d));}
  }
  function countTokens(){
    clearTimeout(tokenTimer);const g=++tokenGeneration,d=selected();if(!ui?.tokens||!d)return;ui.tokens.textContent='Counting…';
    tokenTimer=setTimeout(async()=>{try{const model=prefs.model;const result=await rpc('tokens',{text:d.value.content??'',model});if(g===tokenGeneration&&ui?.tokens&&selected()===d)ui.tokens.textContent=(result.approximate===true?'~':'')+result.count+' tokens · '+(result.model||model)+(result.approximate===null?' (accuracy unknown)':'');}catch{if(g===tokenGeneration&&ui?.tokens)ui.tokens.textContent='Token count unavailable';}},800);
  }
  function recover(d){
    const m=ctx.ui.showModal({title:'Draft recovery — copy before reload',width:650,maxHeight:500});const t=el('textarea',undefined,m.root);t.value=JSON.stringify({id:d.base.id,bookId:d.base.world_book_id,revision:d.base.revision,changedFields:d.fields,content:d.value.content},null,2);t.readOnly=true;t.style.cssText='width:100%;height:300px';button(m.root,'Select recovery text',()=>{t.focus();t.select();});
  }
  async function recoveryList(){
    const rows=await rpc('recoveryList');const m=ctx.ui.showModal({title:'Stored recovery drafts',width:650,maxHeight:550});
    if(!rows.length){el('p','No stored drafts.',m.root);return;}el('p','These are account-scoped recovery records, possibly from another open browser. Close or settle that session before reviewing or discarding.',m.root);
    for(const record of rows){
      const row=el('div',undefined,m.root);row.style.cssText='padding:10px;border-bottom:1px solid currentColor;display:grid;gap:5px';
      el('strong',record.patch?.comment||'Entry '+record.entryId,row);
      el('small',new Date(record.updatedAt).toLocaleString()+' · '+Object.keys(record.patch??{}).join(', '),row);
      const preview=el('textarea',undefined,row);preview.readOnly=true;preview.value=JSON.stringify(record.patch,null,2);preview.style.cssText='width:100%;height:80px';
      button(row,'Review against native entry',async()=>{
        const existing=drafts.get(record.entryId);
        if(existing?.dirty||existing?.pending)throw Error('This session already has a draft for the entry. Resolve it first.');
        const entries=await refreshBook(record.bookId);const current=entries.find(e=>e.id===record.entryId);
        if(!current)throw Error('Original entry unavailable. Copy recovery text instead.');
        const d=new Draft(current);d.fields=entryPatch(record.patch);for(const k of Object.keys(d.fields))d.versions[k]=++d.sequence;
        d.recoveryId=record.id;d.status='Conflict';d.server=current;drafts.set(current.id,d);
        m.dismiss();selectEntry(current);renderStatus();
      });
      button(row,'Discard stored draft',async()=>{
        if(drafts.get(record.entryId)?.dirty)throw Error('Resolve the active draft first.');
        // This is already a nested modal: use a deliberate second button press rather than opening a third modal.
        const confirm=el('button','Confirm permanent discard',row);confirm.type='button';confirm.onclick=async()=>{try{await rpc('recoveryDelete',{recoveryId:record.id});row.remove();}catch(e){report(e);}};
      },'danger');
    }
  }
  async function bookForm(b){
    const m=ctx.ui.showModal({title:b?'Edit book':'Create book',width:460});const form=el('div',undefined,m.root);form.style.cssText='display:grid;gap:9px;padding:8px';
    const fields={};for(const [key,label] of [['name','Name'],['description','Description'],['folder','Folder (blank = unfiled)']]){const l=el('label',label,form);const input=el(key==='description'?'textarea':'input',undefined,form);input.setAttribute('aria-label',label);input.value=b?.[key]??'';fields[key]=input;}
    const feedback=el('div','',form);const submit=button(form,b?'Save book':'Create',async()=>{
      submit.disabled=true;try{const patch=bookPatch(Object.fromEntries(Object.entries(fields).filter(([k,x])=>!b||x.value!==b[k]).map(([k,x])=>[k,x.value])));const result=await rpc(b?'bookUpdate':'bookCreate',{bookId:b?.id,updatedAt:b?.updated_at,patch});await refreshLibrary();const created=books.find(x=>x.id===result.id);if(!created)throw Error('Operation acknowledged but book not present on read-back; refresh before repeating');const mismatches=Object.entries(patch).filter(([k,v])=>created[k]!==v);m.dismiss();if(!b||b.folder!==created.folder){if(created.folder)expanded.add('bf:'+created.folder);}if(!selectedEntry)selectedBook=created.id;renderTree();updateBookContext();note(result.warning||(mismatches.length?'Book saved but some fields failed verification: '+mismatches.map(([k])=>k).join(', '):'Book saved.'));}catch(e){feedback.textContent=String(e?.message??e)+' — Refresh before repeating if the outcome is unknown.';submit.disabled=false;}
    });
  }
  async function createEntry(b=book()){
    if(!b||!ui||creatingEntry)return;
    const workspace=ui,previousBook=selectedBook,previousEntry=selectedEntry;
    const patch={comment:'',content:'',key:[],keysecondary:[]};
    creatingEntry=true;updateBookContext();note('Creating entry in '+b.name+'…');
    try{
      const result=await rpc('entryCreate',{bookId:b.id,patch});
      const rows=await refreshBook(b.id);const e=rows.find(x=>x.id===result.id);
      if(!e)throw Error('Entry created but read-back unavailable; refresh before repeating');
      const unexpected=Object.entries({...patch,disabled:true,constant:false,vectorized:false}).filter(([k,v])=>!same(e[k],v)).map(([k])=>k);
      if(ui===workspace&&selectedBook===previousBook&&selectedEntry===previousEntry){
        // Reveal the blank entry if a query or filter would otherwise hide it.
        if(!matches(b,e,query)){query='';ui.search.value='';searchGeneration++;clearTimeout(searchTimer);ui.result.textContent='Name, keywords, content, folders and tags';}
        if((filter==='enabled'&&e.disabled)||(filter==='disabled'&&!e.disabled)||(filter==='constant'&&!e.constant)||(filter==='vector'&&!e.vectorized)||(filter==='trigger'&&(e.constant||e.vectorized))){filter='all';ui.filterSelect.value='all';}
        if(b.folder)expanded.add('bf:'+b.folder);selectEntry(e);ui.entryTitle?.focus();
      }
      note(unexpected.length?'Entry created, but native defaults differed: '+unexpected.join(', '):'New entry created.');
    }catch(e){report(Error(String(e?.message??e)+' — Refresh before repeating if the outcome is unknown.'));}
    finally{creatingEntry=false;updateBookContext();}
  }
  function actionDraft(e){
    const row=cache.get(e.world_book_id)?.find(x=>x.id===e.id);
    if(!row)throw Error('Entry no longer available. Refresh the library.');
    if(!drafts.has(e.id))drafts.set(e.id,new Draft(row));
    return drafts.get(e.id);
  }
  function cleanAction(d,expected=d.base.revision){
    if(entryActionBusy)throw Error('Another entry action is in progress.');
    if(d.dirty||d.pending||['Conflict','Deleted','Error'].includes(d.status))throw Error('Save or resolve this draft before managing it.');
    if(d.base.revision!==expected||!Number.isSafeInteger(expected))throw Error('Entry changed. Reopen its actions menu.');
  }
  async function copyEntry(d,destinationId,expected=d.base.revision){
    cleanAction(d,expected);
    const destination=books.find(b=>b.id===destinationId);if(!destination)throw Error('Destination lorebook unavailable.');
    const {patch,skipped}=copyEntrySpec(d.base,destinationId===d.base.world_book_id);
    const sourceId=d.base.id,sourceUid=d.base.uid;
    entryActionBusy=true;
    try{
      const result=await rpc('entryCopy',{bookId:d.base.world_book_id,entryId:sourceId,revision:expected,destinationBookId:destinationId});
      const rows=await refreshBook(destinationId),copy=rows.find(x=>x.id===result.id);
      if(!copy||copy.id===sourceId||typeof copy.uid!=='string'||!copy.uid||copy.uid===sourceUid)throw Error('Copy identity or read-back could not be verified.');
      const mismatches=Object.entries(patch).filter(([k,v])=>!same(copy[k],v)).map(([k])=>k);
      if(mismatches.length)throw Error('Copy created, but fields failed verification: '+mismatches.join(', ')+'. Original untouched.');
      expanded.add('b:'+destinationId);if(destination.folder)expanded.add('bf:'+destination.folder);if(copy.folder)expanded.add('ef:'+destinationId+':'+copy.folder);
      renderTree();
      const omissions=[...new Set([...skipped,...(result.skipped??[])])];
      note('Disabled copy created in '+destination.name+'. Original untouched.'+(omissions.length?' Not copied: '+omissions.join(', ')+'.':''));
    }catch(e){throw Error(String(e?.message??e)+' — Refresh before repeating if the outcome is unknown.');}finally{entryActionBusy=false;}
  }
  function copyForm(d){
    cleanAction(d);const expected=d.base.revision;
    const targets=books.filter(b=>b.id!==d.base.world_book_id).sort((a,b)=>(a.folder||'').localeCompare(b.folder||'')||a.name.localeCompare(b.name));
    if(!targets.length)throw Error('Create another lorebook before copying to it.');
    const m=ctx.ui.showModal({title:'Copy to lorebook',width:460}),form=el('div',undefined,m.root);form.style.cssText='display:grid;gap:10px;padding:8px';
    el('p','Copy “'+(d.value.comment||'Untitled')+'” as a disabled entry. Original stays unchanged; opaque metadata and vector data are not copied.',form);
    const pick=el('select',undefined,form);pick.setAttribute('aria-label','Destination lorebook');for(const b of targets){const o=el('option',(b.folder?b.folder+' / ':'')+b.name,pick);o.value=b.id;}pick.value=targets[0].id;
    const feedback=el('div','',form);const submit=button(form,'Copy entry',async()=>{submit.disabled=true;try{await copyEntry(d,pick.value,expected);m.dismiss();}catch(e){feedback.textContent=String(e?.message??e);}});button(form,'Cancel',()=>m.dismiss());
  }
  function folderForm(d){
    cleanAction(d);const expected=d.base.revision,bookId=d.base.world_book_id;
    const folders=[...new Set(['',...(cache.get(bookId)??[]).map(e=>e.folder||'')])].sort();
    const m=ctx.ui.showModal({title:'Move to folder',width:460}),form=el('div',undefined,m.root);form.style.cssText='display:grid;gap:10px;padding:8px';
    el('p','Move “'+(d.value.comment||'Untitled')+'” within its current lorebook.',form);
    const pick=el('select',undefined,form);pick.setAttribute('aria-label','Destination folder');
    folders.forEach((f,i)=>{const o=el('option',f||'Unfiled',pick);o.value=String(i);});const other=el('option','New folder…',pick);other.value='new';pick.value=String(folders.indexOf(d.value.folder||''));
    const name=el('input',undefined,form);name.placeholder='New folder name';name.setAttribute('aria-label','New folder name');name.hidden=true;name.style.width='100%';pick.addEventListener('change',()=>{name.hidden=pick.value!=='new';});
    const feedback=el('div','',form);const submit=button(form,'Move entry',async()=>{
      submit.disabled=true;try{
        cleanAction(d,expected);const folder=pick.value==='new'?name.value.trim():folders[Number(pick.value)];if(folder===undefined||(pick.value==='new'&&!folder))throw Error('Choose or enter a folder.');
        if(folder===(d.value.folder||'')){m.dismiss();return;}
        entryActionBusy=true;try{if(folder)expanded.add('ef:'+bookId+':'+folder);edit(d,'folder',folder);await save(d,true);
          if(d.status!=='Saved'||d.base.folder!==folder)throw Error('Folder move not verified. Review the draft or refresh before retrying.');
          m.dismiss();note('Entry moved to '+(folder||'Unfiled')+'.');
        }finally{entryActionBusy=false;}
      }catch(e){feedback.textContent=String(e?.message??e);submit.disabled=false;}
    });button(form,'Cancel',()=>m.dismiss());
  }
  async function deleteEntry(d){
    cleanAction(d);
    const expected=d.base.revision;
    if(!(await ctx.ui.showConfirm({title:'Delete entry?',message:'Permanently delete '+(d.value.comment||'this entry')+'? Native delete does not provide an atomic revision condition through Spindle.',variant:'danger',confirmLabel:'Delete entry'})).confirmed)return;
    cleanAction(d,expected);entryActionBusy=true;try{
    await rpc('entryDelete',{bookId:d.base.world_book_id,entryId:d.base.id,revision:expected});const rows=await refreshBook(d.base.world_book_id);if(rows.some(x=>x.id===d.base.id))throw Error('Deletion not verified');drafts.delete(d.base.id);if(selectedEntry===d.base.id){selectedEntry=null;renderEntry();}renderTree();
    }finally{entryActionBusy=false;}
  }
  async function deleteBook(b){
    if([...drafts.values()].some(d=>d.base.world_book_id===b.id&&(d.dirty||d.pending)))throw Error('Resolve all drafts in this book before deleting.');
    const rows=await refreshBook(b.id);
    if(!(await ctx.ui.showConfirm({title:'Delete lorebook?',message:'Permanently delete “'+b.name+'” and all '+rows.length+' entries? Native deletion cascades; the revision/count check is best effort, not atomic.',variant:'danger',confirmLabel:'Delete book'})).confirmed)return;
    if([...drafts.values()].some(d=>d.base.world_book_id===b.id&&(d.dirty||d.pending)))throw Error('Draft changed while confirming.');
    await rpc('bookDelete',{bookId:b.id,updatedAt:b.updated_at,count:rows.length,entries:rows.map(e=>({id:e.id,revision:e.revision}))});await refreshLibrary();if(books.some(x=>x.id===b.id))throw Error('Deletion not verified');for(const [id,d] of drafts)if(d.base.world_book_id===b.id)drafts.delete(id);if(selectedBook===b.id){selectedBook=null;selectedEntry=null;renderEntry();}renderTree();
  }
  unsubs.push(setupChatShortcut(ctx,open,report));
  return ()=>{closed=true;for(const d of drafts.values())clearTimeout(d.timer);for(const t of [searchTimer,eventTimer,tokenTimer,prefsTimer])clearTimeout(t);for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('Studio session ended'));}pending.clear();for(const stop of unsubs)if(typeof stop==='function')stop();drafts.clear();cache.clear();books=[];modal?.dismiss();tab.destroy();};
}
