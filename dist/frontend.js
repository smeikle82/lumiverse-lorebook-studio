const VERSION="0.2.0";
const TOKEN_MODEL="gpt-4o-mini";
const TOKEN_TEXT="Synthetic lorebook token count. A second sentence checks the tokenizer.";
export function setup(ctx) {
  const tab=ctx.ui.registerDrawerTab({
    id:"probe",title:"Lorebook API Probe",shortName:"LB Probe",
    headerTitle:"Lorebook API Probe",description:"Run disposable lorebook compatibility tests",
    keywords:["lorebook","world info","probe","test"]
  });
  const el=(tag,text,parent)=>{
    const node=document.createElement(tag);
    if(text!==undefined)node.textContent=text;
    if(parent)parent.appendChild(node);
    return node;
  };
  const root=el("section",undefined,tab.root);
  Object.assign(root.style,{padding:"14px",display:"grid",gap:"10px",maxWidth:"100%",lineHeight:"1.45"});
  const heading=el("h3","Lorebook Studio · API Probe",root);
  heading.style.margin="0";
  el("p","Temporary v"+VERSION+" test. Creates two uniquely named books with synthetic entries, checks native read-back, and deletes only those fixtures. No LLM requests, actual vector reindexing or real chat changes.",root).style.margin="0";
  const note=el("p","Keep this tab open until cleanup finishes. If Lumiverse stops unexpectedly, review the uniquely named [Lorebook Studio Probe] books/cards/personas manually.",root);
  note.style.margin="0";note.style.opacity=".8";
  const associationLabel=el("label",undefined,root);
  Object.assign(associationLabel.style,{display:"flex",gap:"8px",alignItems:"flex-start"});
  const associations=el("input",undefined,associationLabel);
  associations.type="checkbox";
  associations.checked=false;
  el("span","Include character/persona attachment tests (creates and deletes a disposable card and non-default persona; requires their permissions).",associationLabel);
  const controls=el("div",undefined,root);
  Object.assign(controls.style,{display:"flex",gap:"8px",flexWrap:"wrap"});
  const start=el("button","Run compatibility tests",controls);
  start.type="button";
  Object.assign(start.style,{padding:"9px 12px",border:"1px solid currentColor",borderRadius:"8px",cursor:"pointer",font:"inherit"});
  const status=el("div","Ready. No tests have run.",root);
  status.setAttribute("role","status");
  const summary=el("div","",root);
  summary.style.fontWeight="600";
  const list=el("div",undefined,root);
  Object.assign(list.style,{display:"grid",gap:"4px",maxHeight:"360px",overflowY:"auto"});
  const reportHeader=el("h4","Report",root);reportHeader.style.margin="0";
  const select=el("button","Select JSON report",root);
  select.type="button";
  select.disabled=true;
  const output=el("textarea",undefined,root);
  output.readOnly=true;
  output.placeholder="Full JSON report will appear here after cleanup.";
  output.setAttribute("aria-label","Compatibility report JSON");
  Object.assign(output.style,{boxSizing:"border-box",width:"100%",minHeight:"180px",resize:"vertical",fontFamily:"monospace",fontSize:"12px"});
  select.addEventListener("click",()=>{output.focus();output.select();});
  let runId=null,waiting=false,watchdog;
  const counts={};
  const watchedBooks=new Set(),observedEvents={},eventErrors=[],eventUnsubs=[],eventSubscriptions=[];
  for(const event of ["WORLD_BOOK_CHANGED","WORLD_BOOK_ENTRY_CHANGED","WORLD_BOOK_ENTRY_DELETED"]){
    try{
      if(typeof ctx.events?.on!=="function")break;
      const unsub=ctx.events.on(event,payload=>{
        // No record of unrelated world books or their payloads.
        const bookId=event==="WORLD_BOOK_CHANGED"?payload?.id:payload?.worldBookId;
        if(waiting&&watchedBooks.has(bookId))observedEvents[event]=(observedEvents[event]||0)+1;
      });
      if(typeof unsub==="function"){eventUnsubs.push(unsub);eventSubscriptions.push(event);}
    }catch(e){eventErrors.push(event+": "+String(e?.message??e).slice(0,200));}
  }
  const refreshCounts=()=>summary.textContent=Object.entries(counts).map(([key,n])=>key+": "+n).join(" · ");
  const showResult=result=>{
    const item=el("div",undefined,list);
    Object.assign(item.style,{borderBottom:"1px solid rgba(128,128,128,.25)",padding:"5px 0",overflowWrap:"anywhere"});
    el("strong",result.status+" · "+result.name,item);
    const detail=el("div",result.detail,item);detail.style.opacity=".8";detail.style.fontSize="12px";
    counts[result.status]=(counts[result.status]||0)+1;refreshCounts();
  };
  const busy=value=>{waiting=value;start.disabled=value;associations.disabled=value;};
  const arm=()=>{
    clearTimeout(watchdog);
    watchdog=setTimeout(()=>{
      status.textContent="No response for 150 seconds. The backend may still be running or cleaning up. Wait before retrying; check the server log and fixture names.";
      busy(false);
    },150000);
  };
  start.addEventListener("click",()=>{
    if(waiting)return;
    list.replaceChildren();output.value="";select.disabled=true;
    watchedBooks.clear();for(const event of Object.keys(observedEvents))delete observedEvents[event];
    for(const key of Object.keys(counts))delete counts[key];refreshCounts();
    try {
      runId=ctx.uuid.v4();
      busy(true);status.textContent="Starting probe: "+runId;
      ctx.sendToBackend({type:"probe_start",runId,associations:associations.checked});
      arm();
    } catch(e) {busy(false);status.textContent="Could not start: "+String(e?.message??e);}
  });
  const unsub=ctx.onBackendMessage(message=>{
    if(!message||message.runId!==runId)return;
    arm();
    if(message.type==="probe_started"){status.textContent="Running isolated tests…";return;}
    if(message.type==="probe_progress"){showResult(message.result);return;}
    if(message.type==="probe_snapshot"){
      const id=runId,token=message.token;
      void (async()=>{
        try{
          if(!Array.isArray(message.ids)||message.ids.length>2||message.ids.some(x=>typeof x!=="string"))throw Error("Invalid snapshot request");
          if(!ctx.worldBooks?.list||!ctx.worldBooks?.entries)throw Error("Frontend worldBooks read API unavailable");
          // Fetch only fixture entry data; filter book list before sending anything.
          const requested=new Set(message.ids);
          for(const bookId of requested)watchedBooks.add(bookId);
          const books=(await ctx.worldBooks.list()).filter(book=>requested.has(book.id));
          const entries=(await Promise.all(books.map(book=>ctx.worldBooks.entries(book.id)))).flat();
          const snapshot={books,entries};
          if(message.stage==="Frontend diagnostics"){
            // Give fixture-specific WebSocket invalidation messages a short delivery window.
            await new Promise(resolve=>setTimeout(resolve,200));
            let nativeEditor=null,tokenCount=null;
            try {
              if(typeof ctx.host?.surfaces?.list==="function"){
                const modals=ctx.host.surfaces.list(["modal"]);
                const modal=modals.find(x=>x.id==="world_book_editor");
                nativeEditor={present:!!modal,invocable:modal?.invocable??null};
              }
            }catch(e){nativeEditor={present:false,error:String(e?.message??e).slice(0,200)};}
            try {
              if(typeof ctx.tokens?.countText==="function"){
                const result=await ctx.tokens.countText(TOKEN_TEXT,{model:TOKEN_MODEL});
                tokenCount={total_tokens:result?.total_tokens,model:result?.model,approximate:result?.approximate,tokenizer_name:result?.tokenizer_name};
              }
            }catch(e){tokenCount={error:String(e?.message??e).slice(0,300)};}
            snapshot.diagnostics={eventSubscriptions:[...eventSubscriptions],eventErrors:[...eventErrors],observedEvents:{...observedEvents},nativeEditor,token:tokenCount};
          }
          if(runId===id)ctx.sendToBackend({type:"probe_snapshot_response",runId:id,token,snapshot});
        }catch(e){
          if(runId===id)ctx.sendToBackend({type:"probe_snapshot_response",runId:id,token,error:String(e?.message??e).slice(0,700)});
        }
      })();
      return;
    }
    if(message.type==="probe_rejected"){
      clearTimeout(watchdog);busy(false);status.textContent=message.detail;return;
    }
    if(message.type==="probe_finished"){
      clearTimeout(watchdog);busy(false);
      const report=message.report;
      const cleanupOK=report.cleanup.length===report.fixtures.length&&report.cleanup.every(x=>x.status==="PASS");
      status.textContent=cleanupOK?"Finished · cleanup verified":"Finished · cleanup needs manual review";
      // Final authoritative report includes tests even if some progress messages were missed.
      list.replaceChildren();for(const key of Object.keys(counts))delete counts[key];
      for(const result of report.tests)showResult(result);
      output.value=JSON.stringify(report,null,2);select.disabled=false;
    }
  });
  return ()=>{clearTimeout(watchdog);unsub();for(const stop of eventUnsubs)stop();tab.destroy();};
}
