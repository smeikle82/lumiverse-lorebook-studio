// Dependency-free extension entry point. Exported probe also runs under Node mocks.
const PREFIX = "[Lorebook Studio Probe]";
export const VERSION = "0.1.0";
const errorText = e => String(e?.message ?? e).slice(0, 700);
const own = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const same = (a,b) => {
  if (a === b) return true;
  if (a == null || b == null || typeof a !== typeof b || typeof a !== "object") return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  return Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every(k => own(b,k) && same(a[k],b[k]));
};
const descriptor = (obj, fields) => Object.fromEntries(
  Object.keys(fields).map(k => [k, own(obj,k) ? obj[k] : "(not exposed)"])
);
function entryFields(runId, updated=false) {
  // Unique trigger strings; fixtures are unassociated, disabled and not vector-eligible.
  return {
    comment: updated ? "Probe entry updated" : "Probe entry created",
    content: updated ? "Synthetic probe text, updated.\nSecond line." : "Synthetic probe text.\nSecond line.",
    key: [runId + (updated ? "-key2" : "-key1")],
    keysecondary: [runId + (updated ? "-secondary2" : "-secondary1")],
    folder: updated ? "Probe Updated" : "Probe Created",
    tags: [updated ? "probe-updated" : "probe-created"],
    position: 4, depth: updated ? 7 : 3, role: updated ? "assistant" : "system",
    order_value: updated ? 123 : 42, selective: !updated, constant: updated,
    disabled: true, group_name: updated ? "probe-group-b" : "probe-group-a",
    group_override: !updated, group_weight: updated ? 43 : 72,
    probability: updated ? 83 : 37, scan_depth: updated ? 5 : 3,
    exclude_greeting: !updated, case_sensitive: !updated, match_whole_words: !updated,
    automation_id: updated ? "probe-automation-b" : "probe-automation-a",
    use_regex: updated, prevent_recursion: !updated, exclude_recursion: updated,
    delay_until_recursion: !updated, priority: updated ? 53 : 27,
    sticky: updated ? 2 : 3, cooldown: updated ? 4 : 2, delay: updated ? 2 : 1,
    selective_logic: updated ? 2 : 1, use_probability: !updated,
    vectorized: updated, outlet_name: updated ? "probe-outlet-b" : "probe-outlet-a",
    wi_marker: updated ? "probe-marker-b" : "probe-marker-a",
    wi_marker_side: updated ? "after" : "before",
    extensions: { lorebook_studio_probe: { value: updated ? "update" : "create" } },
  };
}
function fixtureFieldsMatch(obj, expected, key) {
  // Marker/outlet fields can be mirrored into extensions by native storage.
  if (key === "extensions") {
    return same(obj?.extensions?.lorebook_studio_probe, expected.extensions.lorebook_studio_probe);
  }
  return own(obj,key) && same(obj[key], expected[key]);
}

export async function runProbe(api, {runId, userId, snapshot, progress=()=>{}}) {
  const report = { version:VERSION, runId, startedAt:new Date().toISOString(), source:"Spindle runtime", tests:[], fixtures:[], cleanup:[] };
  const books = api.world_books;
  const entries = books?.entries;
  const owned = new Map();
  let a, b, first, second;
  const row = (name, status, detail, evidence) => {
    const result = {name,status,detail,...(evidence === undefined ? {} : {evidence})};
    report.tests.push(result);
    try { progress(result); } catch { /* progress delivery must never prevent cleanup */ }
  };
  const check = (name, ok, detail, evidence) => row(name, ok ? "PASS" : "FAIL", detail, evidence);
  const test = async (name, fn) => {
    try { return await fn(); }
    catch (e) { row(name, "ERROR", errorText(e)); return undefined; }
  };
  const guardBook = async id => {
    if (!owned.has(id)) throw Error("Refused operation outside current probe fixture IDs");
    const current = await books.get(id,userId);
    if (current?.metadata?.lorebook_studio_probe !== runId) throw Error("Fixture ownership marker no longer matches");
    return current;
  };
  const guardEntry = async (entryId,bookId) => {
    await guardBook(bookId);
    const e = await entries.get(entryId,userId);
    if (!e || e.world_book_id !== bookId) throw Error("Entry is not in its owned fixture book");
    return e;
  };
  const createBook = async suffix => {
    const name = PREFIX + " " + runId + " " + suffix;
    // Record attempted name before mutation, in case response is lost.
    const fixture = {name,id:null};
    report.fixtures.push(fixture);
    const result = await books.create({name,description:"Disposable API test",folder:"Probe Created",metadata:{lorebook_studio_probe:runId}}, userId);
    if (!result?.id || typeof result.id !== "string") throw Error("Create did not return a fixture ID");
    fixture.id = result.id;
    owned.set(result.id,fixture);
    await guardBook(result.id);
    return result.id;
  };
  const frontRead = async (stage, ids) => {
    try { return await snapshot(stage,ids); }
    catch(e) { row(stage+" frontend read","ERROR",errorText(e)); return null; }
  };
  const fields = (label, expect, backend, frontend) => {
    for (const k of Object.keys(expect)) {
      const backendPresent = own(backend,k);
      const backendMatch = fixtureFieldsMatch(backend,expect,k);
      const frontendPresent = own(frontend,k);
      const frontendMatch = fixtureFieldsMatch(frontend,expect,k);
      const evidence = {
        expected:expect[k],
        backend:descriptor(backend,{[k]:0})[k],
        frontend:descriptor(frontend,{[k]:0})[k],
      };
      if (frontendPresent) {
        check(label+" / "+k, frontendMatch && (!backendPresent || backendMatch),
          frontendMatch ? (backendMatch ? "Persisted; both reads match" : backendPresent ? "Frontend persisted; backend value differs" : "Persisted; backend DTO omits field (frontend read required)") : "Frontend read-back does not match",evidence);
      } else if (backendPresent) {
        check(label+" / "+k, backendMatch, "Backend read-back only; frontend not verified",evidence);
      } else {
        row(label+" / "+k,"SKIP","Neither read path exposes this field",evidence);
      }
    }
  };
  const getFrontBook = (s,id) => s?.books?.find(x=>x.id===id);
  const getFrontEntry = (s,id) => s?.entries?.find(x=>x.id===id);
  const nativeCapabilities = [
    ["Cross-book duplicate/move preserving identity", "Native duplicate/bulk move operations are not exposed in inspected world_books API"],
    ["Native reorder / renumber / bulk folder operations", "No equivalent native operation exposed; batch patch tested separately"],
    ["Native lorebook import/export and archives", "No documented Spindle native import/export method"],
    ["Vector reindex / real embedding", "Not invoked: no provider calls or indexing of active entries"],
    ["Chat/persona/character/global associations and activation diagnostics", "Not invoked: no real chat or global attachment changes"],
    ["Token count / native token report", "Not invoked in this data-compatibility probe"],
    ["Native editor rendering / synchronization events", "Requires separate live visual/interoperability testing"],
  ];
  try {
    if (!books || !entries) throw Error("world_books API unavailable");
    if(typeof api.version?.getInfo==="function"){
      try { report.host = await api.version.getInfo(); }
      catch(e){ report.hostVersionError=errorText(e); }
    }
    report.apiMethods = {
      backendWorldBooks:Object.keys(books).filter(k=>typeof books[k]==="function"),
      backendWorldBookEntries:Object.keys(entries).filter(k=>typeof entries[k]==="function"),
      batch:typeof api.batch==="function",
    };
    await test("World book API permission/list", async()=>{
      const page=await books.list({limit:1,offset:0,userId});
      check("World book API permission/list",Array.isArray(page?.data)&&typeof page.total==="number","Read access; existing book contents not recorded");
    });
    a = await test("Create fixture A",()=>createBook("A"));
    b = await test("Create fixture B",()=>createBook("B"));
    if(!a || !b) throw Error("Fixture creation incomplete; remaining mutation tests skipped");
    check("Create isolated books",a!==b,"Two newly created IDs");
    const startBook=await guardBook(a);
    let s=await frontRead("Create book",[a,b]);
    if(s)check("Frontend fixture book visibility",!!getFrontBook(s,a)&&!!getFrontBook(s,b),"Both fixture IDs visible through ctx.worldBooks.list");
    fields("Book create",{name:startBook.name,description:"Disposable API test",folder:"Probe Created",metadata:{lorebook_studio_probe:runId}},startBook,getFrontBook(s,a));
    await test("Book update",async()=>{
      await guardBook(a);
      await books.update(a,{description:"Updated disposable API test",folder:"Probe Updated"},userId);
      const read=await guardBook(a);
      s=await frontRead("Update book",[a,b]);
      fields("Book update",{description:"Updated disposable API test",folder:"Probe Updated",metadata:{lorebook_studio_probe:runId}},read,getFrontBook(s,a));
    });

    const create=entryFields(runId);
    first=await test("Create full entry",async()=>{
      await guardBook(a);
      const e=await entries.create(a,create,userId);
      await guardEntry(e.id,a);
      return e.id;
    });
    second=await test("Create second entry",async()=>{
      await guardBook(a);
      const e=await entries.create(a,{comment:"Second probe entry",content:"Synthetic second fixture",key:[runId+"-second"],disabled:true,vectorized:false},userId);
      await guardEntry(e.id,a); return e.id;
    });
    if(!first || !second || first===second) throw Error("Entry fixtures incomplete; remaining entry tests skipped");
    const initial=await guardEntry(first,a);
    s=await frontRead("Create entry",[a,b]);
    if(s)check("Frontend fixture entry visibility",!!getFrontEntry(s,first)&&!!getFrontEntry(s,second),"Both fixture entries visible through ctx.worldBooks.entries");
    fields("Entry create",create,initial,getFrontEntry(s,first));
    check("Entry identity",typeof initial.uid==="string" && initial.uid.length>0 && initial.world_book_id===a,"UID and owning book returned");
    const page=await entries.list(a,{limit:1,offset:0,userId});
    const page2=await entries.list(a,{limit:1,offset:1,userId});
    check("Entry pagination",page.total===2&&page2.total===2&&page.data.length===1&&page2.data.length===1&&page.data[0].id!==page2.data[0].id,"Distinct paginated fixture entries");
    await test("Update full entry",async()=>{
      const previous=await guardEntry(first,a);
      const update=entryFields(runId,true);
      await entries.update(first,update,userId);
      const latest=await guardEntry(first,a);
      s=await frontRead("Update entry",[a,b]);
      fields("Entry update",update,latest,getFrontEntry(s,first));
      check("UID preservation",latest.uid===previous.uid,"Update retained entry identity");
      row("Vector index state (disabled fixture)","INFO","Observed only; no embedding/reindex request",{
        backend:latest.vector_index_status??"(not exposed)",frontend:getFrontEntry(s,first)?.vector_index_status??"(not exposed)"});
    });
    await test("Greeting exclusion toggle",async()=>{
      await guardEntry(first,a);
      await entries.update(first,{exclude_greeting:true},userId);
      const read=await guardEntry(first,a);
      const snap=await frontRead("Greeting exclusion",[a]);
      fields("Greeting exclusion toggle",{exclude_greeting:true},read,getFrontEntry(snap,first));
    });
    await test("Partial patch preservation",async()=>{
      const prev=await guardEntry(first,a);
      const old=await frontRead("Before partial patch",[a]);
      await entries.update(first,{comment:"Partial patch probe"},userId);
      const now=await guardEntry(first,a);
      const newer=await frontRead("After partial patch",[a]);
      const stable=Object.keys(entryFields(runId,true)).filter(k=>k!=="comment");
      const differ=stable.filter(k=>own(prev,k)&&!same(prev[k],now[k]));
      const oldFront=getFrontEntry(old,first),newFront=getFrontEntry(newer,first);
      const frontDiffer=stable.filter(k=>own(oldFront,k)&&!same(oldFront[k],newFront?.[k]));
      check("Partial patch preservation",now.comment==="Partial patch probe"&&!differ.length&&!frontDiffer.length,
        oldFront&&newFront?"Compared backend and frontend reads":"Compared backend reads only",{backendChanged:differ,frontendChanged:frontDiffer});
    });
    await test("Revision conflict",async()=>{
      const prev=await guardEntry(first,a);
      if(!Number.isSafeInteger(prev.revision)||prev.revision<1){row("Revision conflict","SKIP","Backend does not expose usable revision");return;}
      await entries.update(first,{comment:"Revision current",expected_revision:prev.revision},userId);
      const next=await guardEntry(first,a);
      let rejection=null;
      try{await entries.update(first,{comment:"STALE WRITE",expected_revision:prev.revision},userId);}
      catch(e){rejection=errorText(e);}
      const after=await guardEntry(first,a);
      check("Revision conflict",next.revision>prev.revision&&!!rejection&&after.comment==="Revision current"&&after.revision===next.revision,
        "Stale revision must reject and preserve current content",{previous:prev.revision,current:next.revision,after:after.revision,rejection});
    });
    await test("Batch update and rollback",async()=>{
      if(typeof api.batch!=="function"){row("Batch update and rollback","SKIP","spindle.batch unavailable");return;}
      const x=await guardEntry(first,a), y=await guardEntry(second,a);
      const op=(id,input)=>({domain:"world_books",op:"entries.update",args:{entryId:id,input}});
      const good=await api.batch([op(first,{priority:61}),op(second,{priority:62})],{userId});
      const one=await guardEntry(first,a),two=await guardEntry(second,a);
      check("Batch update",Array.isArray(good)&&good.length===2&&good.every(z=>z.ok===true)&&one.priority===61&&two.priority===62,"Both entries must persist updates");
      if(!Number.isSafeInteger(two.revision)||two.revision<1||!Number.isSafeInteger(y.revision)||y.revision===two.revision){row("Batch rollback","SKIP","No reliably stale revision");return;}
      let failure;
      try{failure=await api.batch([op(first,{priority:91}),op(second,{priority:92,expected_revision:y.revision})],{userId});}
      catch(e){failure={error:errorText(e)};}
      const f=await guardEntry(first,a),g=await guardEntry(second,a);
      const rejected=Array.isArray(failure)?failure.length===2&&failure.every(z=>z.ok===false):!!failure?.error;
      check("Batch rollback",rejected&&same(one.priority,f.priority)&&same(two.priority,g.priority)&&one.revision===f.revision&&two.revision===g.revision,"Second stale write must roll back first mutation",{response:failure,priorities:[f.priority,g.priority]});
    });
    await test("Enable/disable toggle",async()=>{
      await guardEntry(second,a);
      await entries.update(second,{disabled:false},userId);
      const enabled=await guardEntry(second,a);
      await entries.update(second,{disabled:true},userId);
      const disabled=await guardEntry(second,a);
      check("Enable/disable toggle",enabled.disabled===false&&disabled.disabled===true,"Non-vectorized, unassociated fixture only");
    });
    await test("Cross-book create/copy workaround",async()=>{
      await guardBook(b);
      const src=await guardEntry(first,a);
      const sourceSnap=await frontRead("Before cross-book copy",[a]);
      const source={...src,...getFrontEntry(sourceSnap,first)};
      const input=Object.fromEntries(Object.keys(entryFields(runId,true)).filter(k=>own(source,k)).map(k=>[k,source[k]]));
      // Do not pass IDs, read-only fields or unknown metadata to the create endpoint.
      input.disabled=true;
      const copy=await entries.create(b,input,userId);
      const verified=await guardEntry(copy.id,b);
      const snap=await frontRead("Cross-book copy",[a,b]);
      check("Cross-book copy workaround",copy.id!==first&&verified.uid!==src.uid&&verified.content===input.content,
        "Copied exposed editable fields into a new target-book entry; not native duplicate or move");
      fields("Copy workaround fields",input,verified,getFrontEntry(snap,copy.id));
    });
    await test("Entry delete",async()=>{
      await guardEntry(second,a);
      const deleted=await entries.delete(second,userId);
      check("Entry delete",deleted===true&&(await entries.get(second,userId))==null,"Delete and independently re-read fixture ID");
    });
    for(const [name,detail] of nativeCapabilities) row(name,"SKIP",detail);
  } catch(e) {
    row("Probe stopped","ERROR",errorText(e));
  } finally {
    // Only delete IDs returned from our own create calls and re-check the marker.
    // Never sweep by prefix, modify existing books, or attach fixtures to a chat.
    for(const [id,fixture] of owned) {
      try {
        await guardBook(id);
        const before=await entries.list(id,{limit:200,offset:0,userId});
        const deleted=await books.delete(id,userId);
        const absent=(await books.get(id,userId))==null;
        const children=await Promise.all(before.data.map(e=>entries.get(e.id,userId)));
        const ok=deleted===true&&absent&&children.every(e=>e==null);
        report.cleanup.push({id,name:fixture.name,status:ok?"PASS":"FAIL",detail:ok?"Book and remaining entries deleted":"Deletion/cascade could not be verified"});
        check("Cleanup "+fixture.name,ok,"Verified book and remaining entries by ID");
      } catch(e) {
        report.cleanup.push({id,name:fixture.name,status:"ERROR",detail:errorText(e)});
        row("Cleanup "+fixture.name,"ERROR",errorText(e));
      }
    }
    for(const fixture of report.fixtures.filter(x=>!x.id)){
      report.cleanup.push({name:fixture.name,status:"UNKNOWN",detail:"No returned ID; inspect exact name manually if creation may have succeeded"});
    }
    report.finishedAt=new Date().toISOString();
    report.counts=Object.fromEntries(["PASS","FAIL","ERROR","SKIP","INFO"].map(status=>[status,report.tests.filter(r=>r.status===status).length]));
  }
  return report;
}

if (typeof spindle !== "undefined") {
  const active=new Map();
  const validRun=id=>typeof id==="string"&&/^[a-zA-Z0-9-]{10,80}$/.test(id);
  spindle.onFrontendMessage((message,userId,frontendSessionId)=>{
    if (!message || !userId || !validRun(message.runId)) return;
    const send=payload=>spindle.sendToFrontend({...payload,runId:message.runId},userId,frontendSessionId?{frontendSessionId}:undefined);
    const pending=active.get(userId);
    if(message.type==="probe_snapshot_response"){
      if(pending?.runId===message.runId&&pending.session===frontendSessionId&&pending.waiting?.token===message.token){
        const waiting=pending.waiting;
        pending.waiting=null;
        clearTimeout(waiting.timer);
        if(message.error) waiting.reject(Error(String(message.error).slice(0,700)));
        else waiting.resolve(message.snapshot);
      }
      return;
    }
    if(message.type!=="probe_start")return;
    if(pending){send({type:"probe_rejected",detail:"A probe is already running for this user. Wait for automatic cleanup."});return;}
    const run={runId:message.runId,session:frontendSessionId,waiting:null,seq:0};
    active.set(userId,run);
    const snapshot=(stage,ids)=>new Promise((resolve,reject)=>{
      const token=String(++run.seq);
      const timer=setTimeout(()=>{
        run.waiting=null;
        reject(Error("Frontend snapshot timed out (15s)"));
      },15000);
      run.waiting={token,timer,resolve,reject};
      try{send({type:"probe_snapshot",token,stage,ids});}
      catch(e){clearTimeout(timer);run.waiting=null;reject(e);}
    });
    // Never take book IDs, mutation payloads, or user IDs from the browser.
    void (async()=>{
      try{
        send({type:"probe_started"});
        const report=await runProbe(spindle,{runId:run.runId,userId,snapshot,progress:result=>send({type:"probe_progress",result})});
        try { spindle.log.info("Lorebook API probe "+run.runId+" finished: "+JSON.stringify({counts:report.counts,cleanup:report.cleanup})); } catch { /* report delivery is independent of logging */ }
        send({type:"probe_finished",report});
      }catch(e){send({type:"probe_rejected",detail:errorText(e)});}
      finally {active.delete(userId);}
    })();
  });
}
