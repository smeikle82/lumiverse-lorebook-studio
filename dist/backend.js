// Dependency-free extension entry point. Exported probe also runs under Node mocks.
const PREFIX = "[Lorebook Studio Probe]";
export const VERSION = "0.2.0";
const TOKEN_MODEL = "gpt-4o-mini";
const TOKEN_TEXT = "Synthetic lorebook token count. A second sentence checks the tokenizer.";
const BOOLEAN_FIELDS = new Set(["selective","constant","disabled","group_override","exclude_greeting","case_sensitive","match_whole_words","use_regex","prevent_recursion","exclude_recursion","delay_until_recursion","use_probability","vectorized"]);
const norm = (key,value) => BOOLEAN_FIELDS.has(key) && (value===0 || value===1) ? Boolean(value) : value;
const hasMethods = (api, names) => names.every(name => typeof api?.[name] === "function");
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
    position: 7, depth: updated ? 7 : 3, role: updated ? "assistant" : "system",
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
    wi_marker: updated ? "char_description" : "chat_history",
    wi_marker_side: updated ? "after" : "before",
    extensions: { lorebook_studio_probe: { value: updated ? "update" : "create" } },
  };
}
function fixtureFieldsMatch(obj, expected, key) {
  // Marker/outlet fields can be mirrored into extensions by native storage.
  if (key === "extensions") {
    return same(obj?.extensions?.lorebook_studio_probe, expected.extensions.lorebook_studio_probe);
  }
  return own(obj,key) && same(norm(key,obj[key]), norm(key,expected[key]));
}

export async function runProbe(api, {runId, userId, snapshot, progress=()=>{}, options={}}) {
  const report = { version:VERSION, runId, startedAt:new Date().toISOString(), source:"Spindle runtime", tests:[], fixtures:[], cleanup:[], options:{associations:options.associations===true} };
  const books = api.world_books;
  const entries = books?.entries;
  const owned = new Map();
  const ownedAssociations = [];
  let globalBefore;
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
    const fixture = {kind:"book",name,id:null};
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
    ["Native cross-book duplicate/move preserving identity", "Native duplicate/bulk move operations are not exposed in inspected world_books API; copy workaround is separate"],
    ["Native reorder / renumber / bulk folder operations", "No equivalent native operation exposed; order/folder batch patch workaround tested separately"],
    ["Native lorebook import/export and archives", "No documented Spindle native import/export method"],
    ["Vector reindex / real embedding", "Not invoked: no provider calls or indexing of active entries"],
    ["Chat association", "Spindle has no documented chat-create endpoint; no real chat will be edited"],
    ["Global association mutation", "Not invoked: never change the real account global selection"],
    ["Activation diagnostics", "Not invoked: no real chat, generation, or provider retrieval"],
    ["Native token report UI", "Token helpers tested; full built-in report not exposed"],
    ["Native editor rendering / manual interoperability", "Native editor surface discovery and events are tested separately; no editor is opened automatically"],
  ];
  const runAssociations = async()=>{
    if(options.associations!==true) {
      row("Character / persona associations","SKIP","Optional disposable association tests not selected");
      return;
    }
    const marker="lorebook_studio_probe";
    const permitted = permission => typeof api.permissions?.has!=="function" || api.permissions.has(permission);
    const createFixture = async (kind, domain, input) => {
      const fixture={kind,name:input.name,id:null};
      report.fixtures.push(fixture);
      const result=await domain.create(input,userId);
      if(typeof result?.id!=="string")throw Error("Association create did not return a fixture ID");
      fixture.id=result.id;
      const verify=async()=>{
        const x=await domain.get(result.id,userId);
        const ownedMarker=kind==="character"?x?.extensions?.[marker]:x?.metadata?.[marker];
        if(x?.name!==fixture.name||ownedMarker!==runId)throw Error("Association fixture marker mismatch");
        return x;
      };
      ownedAssociations.push({fixture,domain,verify});
      await verify();
      return {id:result.id,verify};
    };
    if(!permitted("characters")||!hasMethods(api.characters,["create","get","update","delete"]))row("Character association","SKIP","Grant characters permission and use a host with character CRUD");
    else await test("Character association",async()=>{
      await guardBook(a);await guardBook(b);
      const domain=api.characters;
      const fx=await createFixture("character",domain,{name:PREFIX+" "+runId+" Character",description:"Disposable probe character",world_book_ids:[a],extensions:{[marker]:runId}});
      let got=await fx.verify();
      check("Character association on create",same(got.world_book_ids,[a]),"Create fresh card with fixture book only");
      await domain.update(fx.id,{world_book_ids:[a,b]},userId);got=await fx.verify();
      check("Character association add",Array.isArray(got.world_book_ids)&&got.world_book_ids.length===2&&[a,b].every(id=>got.world_book_ids.includes(id)),"Two owned books attached");
      await domain.update(fx.id,{world_book_ids:[]},userId);got=await fx.verify();
      check("Character association detach",same(got.world_book_ids,[]),"No attached books remain on fixture card");
    });
    if(!permitted("personas")||!hasMethods(api.personas,["create","get","update","delete","getWorldBook","getDefault","getActive"]))row("Persona association","SKIP","Grant personas permission and use a host with persona CRUD");
    else await test("Persona association",async()=>{
      await guardBook(a);await guardBook(b);
      const domain=api.personas;
      const defaultBefore=(await domain.getDefault(userId))?.id??null;
      const activeBefore=(await domain.getActive(userId))?.id??null;
      const fx=await createFixture("persona",domain,{name:PREFIX+" "+runId+" Persona",description:"Disposable probe persona",is_default:false,attached_world_book_id:a,metadata:{[marker]:runId}});
      let got=await fx.verify();
      check("Persona association on create",got.attached_world_book_id===a&&(await domain.getWorldBook(fx.id,userId))?.id===a&&(got.is_default===false||got.is_default===0),"Fresh non-default persona with fixture book");
      await domain.update(fx.id,{attached_world_book_id:b},userId);got=await fx.verify();
      check("Persona association change",got.attached_world_book_id===b&&(await domain.getWorldBook(fx.id,userId))?.id===b,"Change only fixture attachment");
      await domain.update(fx.id,{attached_world_book_id:null},userId);got=await fx.verify();
      check("Persona association detach",got.attached_world_book_id==null&&(await domain.getWorldBook(fx.id,userId))==null,"No book attached");
      check("Active/default persona unchanged",((await domain.getDefault(userId))?.id??null)===defaultBefore && ((await domain.getActive(userId))?.id??null)===activeBefore,"Read-only checks; no persona switch or default update");
    });
  };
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
      characterMethods:Object.keys(api.characters??{}).filter(k=>typeof api.characters[k]==="function"),
      personaMethods:Object.keys(api.personas??{}).filter(k=>typeof api.personas[k]==="function"),
      tokenMethods:Object.keys(api.tokens??{}).filter(k=>typeof api.tokens[k]==="function"),
    };
    await test("World book API permission/list", async()=>{
      const page=await books.list({limit:1,offset:0,userId});
      check("World book API permission/list",Array.isArray(page?.data)&&typeof page.total==="number","Read access; existing book contents not recorded");
    });
    await test("Global association read",async()=>{
      if(typeof books.getGlobal!=="function"){row("Global association read","SKIP","getGlobal unavailable");return;}
      globalBefore=await books.getGlobal(userId);
      check("Global association read",Array.isArray(globalBefore)&&globalBefore.every(id=>typeof id==="string"),"Read only; book IDs are not logged");
    });
    a = await test("Create fixture A",()=>createBook("A"));
    b = await test("Create fixture B",()=>createBook("B"));
    if(!a || !b) throw Error("Fixture creation incomplete; remaining mutation tests skipped");
    check("Create isolated books",a!==b,"Two newly created IDs");
    const startBook=await guardBook(a);
    let s=await frontRead("Create book",[a,b]);
    if(s)check("Frontend fixture book visibility",!!getFrontBook(s,a)&&!!getFrontBook(s,b),"Both fixture IDs visible through ctx.worldBooks.list");
    fields("Book create",{name:startBook.name,description:"Disposable API test",metadata:{lorebook_studio_probe:runId}},startBook,getFrontBook(s,a));
    const createdFolder=getFrontBook(s,a)?.folder ?? startBook.folder;
    if(createdFolder==="Probe Created") check("Book create / folder",true,"Direct create now persists folder",{actual:createdFolder});
    else if(createdFolder==="") row("Book create / folder","INFO","Known host limitation: create dropped folder; explicit update workaround tested next",{expected:"Probe Created",actual:createdFolder});
    else if(createdFolder===undefined) row("Book create / folder","SKIP","Neither read exposed folder");
    else check("Book create / folder",false,"Unexpected folder returned",{expected:"Probe Created",actual:createdFolder});
    await test("Book update",async()=>{
      await guardBook(a);
      await books.update(a,{description:"Updated disposable API test",folder:"Probe Updated"},userId);
      const read=await guardBook(a);
      s=await frontRead("Update book",[a,b]);
      fields("Book update",{description:"Updated disposable API test",folder:"Probe Updated",metadata:{lorebook_studio_probe:runId}},read,getFrontBook(s,a));
      const actual=getFrontBook(s,a)?.folder ?? read.folder;
      if(actual===undefined)row("Book folder create-then-update workaround","SKIP","Folder read unavailable");
      else check("Book folder create-then-update workaround",actual==="Probe Updated","Explicit update after create persisted the intended folder");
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
    await test("Clear and restore optional entry fields",async()=>{
      await guardEntry(first,a);
      const clear={wi_marker:null,wi_marker_side:null,outlet_name:null,keysecondary:[],folder:"",tags:[],role:null,scan_depth:null,position:4};
      await entries.update(first,clear,userId);
      let now=await guardEntry(first,a), snap=await frontRead("Clear optional fields",[a]);
      fields("Clear optional fields",clear,now,getFrontEntry(snap,first));
      const restore={wi_marker:"scenario",wi_marker_side:"before",outlet_name:"probe-outlet-restored",keysecondary:[runId+"-restored"],folder:"Probe Restored",tags:["probe-restored"],role:"system",scan_depth:6,position:7};
      await entries.update(first,restore,userId);
      now=await guardEntry(first,a);snap=await frontRead("Restore optional fields",[a]);
      fields("Restore optional fields",restore,now,getFrontEntry(snap,first));
    });
    await test("Entry extension namespace isolation",async()=>{
      if(typeof entries.setExtension!=="function"){row("Entry extension namespace isolation","SKIP","entries.setExtension unavailable");return;}
      const before=await guardEntry(first,a);
      const key="lorebook_studio_probe_secondary", value={nested:{ok:true},list:[1,false]};
      await entries.setExtension(first,key,value,userId);
      const changed=await guardEntry(first,a);
      let snap=await frontRead("Add namespace",[a]);
      const f=getFrontEntry(snap,first);
      check("Namespace merge",same(changed.extensions?.[key],value)&&same(changed.extensions?.lorebook_studio_probe,before.extensions?.lorebook_studio_probe)&&(!f||same(f.extensions?.[key],value)),"New namespace persists without replacing the existing namespace");
      await entries.setExtension(first,key,null,userId);
      const cleared=await guardEntry(first,a);snap=await frontRead("Remove namespace",[a]);
      const ff=getFrontEntry(snap,first);
      check("Namespace removal",!own(cleared.extensions,key)&&same(cleared.extensions?.lorebook_studio_probe,before.extensions?.lorebook_studio_probe)&&(!ff||!own(ff.extensions,key)),"Remove only the added namespace");
      if(f&&ff)check("Namespace preserves marker and outlet",f.wi_marker==="scenario"&&ff.wi_marker==="scenario"&&f.outlet_name==="probe-outlet-restored"&&ff.outlet_name==="probe-outlet-restored","Native fields survive metadata edits");
    });
    await test("Partial patch preservation",async()=>{
      const prev=await guardEntry(first,a);
      const old=await frontRead("Before partial patch",[a]);
      await entries.update(first,{comment:"Partial patch probe"},userId);
      const now=await guardEntry(first,a);
      const newer=await frontRead("After partial patch",[a]);
      const stable=Object.keys(entryFields(runId,true)).filter(k=>k!=="comment");
      const differ=stable.filter(k=>own(prev,k)&&!same(norm(k,prev[k]),norm(k,now[k])));
      const oldFront=getFrontEntry(old,first),newFront=getFrontEntry(newer,first);
      const frontDiffer=stable.filter(k=>own(oldFront,k)&&!same(norm(k,oldFront[k]),norm(k,newFront?.[k])));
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
    await test("Bulk order and organization workaround",async()=>{
      if(typeof api.batch!=="function"){row("Bulk order and organization workaround","SKIP","spindle.batch unavailable");return;}
      await guardEntry(first,a);await guardEntry(second,a);
      const op=(id,input)=>({domain:"world_books",op:"entries.update",args:{entryId:id,input}});
      const firstPatch={order_value:200,folder:"Bulk Probe",tags:["bulk-probe"],key:[runId+"-batch-a"]};
      const secondPatch={order_value:100,folder:"Bulk Probe",tags:["bulk-probe"],key:[runId+"-batch-b"]};
      const results=await api.batch([op(first,firstPatch),op(second,secondPatch)],{userId});
      const e1=await guardEntry(first,a), e2=await guardEntry(second,a);
      const page=await entries.list(a,{limit:10,offset:0,userId}),snap=await frontRead("Bulk organization",[a]);
      check("Bulk order value / read order",Array.isArray(results)&&results.length===2&&results.every(x=>x.ok)&&e1.order_value===200&&e2.order_value===100&&page.data[0]?.id===second&&page.data[1]?.id===first,"Batch patch controls order_value and native backend list ordering");
      fields("Bulk organization entry A",firstPatch,e1,getFrontEntry(snap,first));
      fields("Bulk organization entry B",secondPatch,e2,getFrontEntry(snap,second));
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
      const input=Object.fromEntries(Object.keys(entryFields(runId,true)).filter(k=>own(source,k)).map(k=>[k,norm(k,source[k])]));
      // Do not pass IDs, read-only fields or unknown metadata to the create endpoint.
      input.disabled=true;
      const roundTrip=JSON.parse(JSON.stringify(input));
      check("Portable fixture JSON serialization",same(input,roundTrip),"Editable fixture fields survive JSON serialization; not a native import/export format");
      const copy=await entries.create(b,roundTrip,userId);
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
    await test("Backend token count",async()=>{
      if(typeof api.tokens?.countText!=="function"){row("Backend token count","SKIP","tokens.countText unavailable");return;}
      const count=await api.tokens.countText(TOKEN_TEXT,{model:TOKEN_MODEL,userId});
      check("Backend token count",Number.isSafeInteger(count?.total_tokens)&&count.total_tokens>0,"Explicit synthetic text and model; no LLM generation",{total_tokens:count?.total_tokens,model:count?.model,approximate:count?.approximate,tokenizer_name:count?.tokenizer_name});
      report.backendTokenCount=count?.total_tokens;
    });
    const diagnostics=await frontRead("Frontend diagnostics",[a,b]);
    if(diagnostics?.diagnostics){
      const d=diagnostics.diagnostics;
      if(d.eventSubscriptions?.includes("WORLD_BOOK_CHANGED")&&d.eventSubscriptions?.includes("WORLD_BOOK_ENTRY_CHANGED")) {
        check("Frontend event observations",Number(d.observedEvents?.WORLD_BOOK_CHANGED??0)>0&&Number(d.observedEvents?.WORLD_BOOK_ENTRY_CHANGED??0)>0,"Observe fixture-specific book and entry change events, not visual native-editor refresh", {subscriptions:d.eventSubscriptions,eventCounts:d.observedEvents,subscriptionErrors:d.eventErrors});
      } else row("Frontend event observations","SKIP","Required fixture event subscriptions unavailable",{subscriptions:d.eventSubscriptions,eventErrors:d.eventErrors,observedEvents:d.observedEvents});
      if(d.nativeEditor===null)row("Native editor surface discovery","SKIP","Host surface catalog not available");
      else check("Native editor surface discovery",d.nativeEditor?.present===true,"Read-only host modal catalog; not invoked",d.nativeEditor);
      if(d.token?.error)row("Frontend token count","ERROR",d.token.error);
      else if(d.token) {
        check("Frontend token count",Number.isSafeInteger(d.token.total_tokens)&&d.token.total_tokens>0,"Synthetic text with explicit model",d.token);
        if(Number.isSafeInteger(report.backendTokenCount))check("Token-count parity",report.backendTokenCount===d.token.total_tokens,"Same explicit model and fixture text in frontend and backend",{backend:report.backendTokenCount,frontend:d.token.total_tokens});
      } else row("Frontend token count","SKIP","Frontend token API unavailable");
    } else row("Frontend diagnostics","SKIP","Frontend diagnostics response unavailable");
    await runAssociations();
    if(Array.isArray(globalBefore))await test("Global association unchanged",async()=>{
      const after=await books.getGlobal(userId);
      const noFixtures=Array.isArray(after)&&after.every(id=>!owned.has(id));
      check("Global association unchanged",noFixtures&&same([...globalBefore].sort(),[...after].sort()),"Compared read-only before/after; no global writes attempted");
    });
    for(const [name,detail] of nativeCapabilities) row(name,"SKIP",detail);
  } catch(e) {
    row("Probe stopped","ERROR",errorText(e));
  } finally {
    // Only delete IDs returned from our own create calls and re-check the marker.
    // Never sweep by prefix, modify existing books, or attach fixtures to a chat.
    for(const {fixture,domain,verify} of ownedAssociations.reverse()) {
      try {
        await verify();
        const deleted=await domain.delete(fixture.id,userId);
        const absent=(await domain.get(fixture.id,userId))==null;
        const ok=deleted===true&&absent;
        report.cleanup.push({...fixture,status:ok?"PASS":"FAIL",detail:ok?"Association fixture deleted":"Deletion could not be verified"});
        check("Cleanup "+fixture.name,ok,"Verified by returned fixture ID");
      } catch(e) {
        report.cleanup.push({...fixture,status:"ERROR",detail:errorText(e)});
        row("Cleanup "+fixture.name,"ERROR",errorText(e));
      }
    }
    for(const [id,fixture] of owned) {
      try {
        await guardBook(id);
        const before=await entries.list(id,{limit:200,offset:0,userId});
        const deleted=await books.delete(id,userId);
        const absent=(await books.get(id,userId))==null;
        const children=await Promise.all(before.data.map(e=>entries.get(e.id,userId)));
        const ok=deleted===true&&absent&&children.every(e=>e==null);
        report.cleanup.push({kind:"book",id,name:fixture.name,status:ok?"PASS":"FAIL",detail:ok?"Book and remaining entries deleted":"Deletion/cascade could not be verified"});
        check("Cleanup "+fixture.name,ok,"Verified book and remaining entries by ID");
      } catch(e) {
        report.cleanup.push({kind:"book",id,name:fixture.name,status:"ERROR",detail:errorText(e)});
        row("Cleanup "+fixture.name,"ERROR",errorText(e));
      }
    }
    for(const fixture of report.fixtures.filter(x=>!x.id)){
      report.cleanup.push({kind:fixture.kind,name:fixture.name,status:"UNKNOWN",detail:"No returned ID; inspect exact name manually if creation may have succeeded"});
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
        const report=await runProbe(spindle,{runId:run.runId,userId,snapshot,progress:result=>send({type:"probe_progress",result}),options:{associations:message.associations===true}});
        try { spindle.log.info("Lorebook API probe "+run.runId+" finished: "+JSON.stringify({counts:report.counts,cleanup:report.cleanup})); } catch { /* report delivery is independent of logging */ }
        send({type:"probe_finished",report});
      }catch(e){send({type:"probe_rejected",detail:errorText(e)});}
      finally {active.delete(userId);}
    })();
  });
}
