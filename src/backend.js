// All requests are explicit, allowlisted commands; host supplies account/session.
export async function dispatch(api,userId,command,args={}){
  if(!userId)throw Error('Missing authenticated user');
  const b=api.world_books,e=b?.entries;
  const getBook=async id=>{const book=await b.get(validId(id),userId);if(!book)throw Error('Book no longer exists');return book;};
  const getEntry=async()=>{await getBook(args.bookId);const row=await e.get(validId(args.entryId),userId);if(!row||row.world_book_id!==args.bookId)throw Error('Entry no longer exists in this book');return row;};
  const count=async bookId=>bookId?(await e.list(validId(bookId),{limit:1,offset:0,userId})).total:(await b.list({limit:1,offset:0,userId})).total;
  switch(command){
    case 'count': return count(args.bookId);
    case 'bookCreate': {
      const p=bookPatch(args.patch);if(!p.name)throw Error('Book name required');
      const {folder,...rest}=p;const book=await b.create(rest,userId);
      let warning=null;
      if(folder)try{await b.update(book.id,{folder},userId);}catch{warning='Book created, but folder assignment failed. Edit the book to retry.';}
      return {id:book.id,warning};
    }
    case 'bookUpdate': {
      const book=await getBook(args.bookId);
      if(book.updated_at!==args.updatedAt)throw Error('Book changed; refresh before editing');
      return {id:(await b.update(book.id,bookPatch(args.patch),userId)).id};
    }
    case 'bookDelete': {
      const book=await getBook(args.bookId);
      if(book.updated_at!==args.updatedAt||await count(book.id)!==args.count)throw Error('Book or entry count changed; refresh before deleting');
      if(!Array.isArray(args.entries)||args.entries.length!==args.count)throw Error('Missing entry confirmation snapshot');
      const expected=new Map(args.entries.map(x=>[validId(x.id),revision(x.revision)]));
      let offset=0;
      while(offset<args.count){
        const page=await e.list(book.id,{limit:200,offset,userId});
        if(page.total!==args.count||!page.data.length||page.data.some(x=>expected.get(x.id)!==x.revision))throw Error('Entries changed; refresh before deleting');
        for(const x of page.data)expected.delete(x.id);
        offset+=page.data.length;
      }
      if(expected.size)throw Error('Entries changed; refresh before deleting');
      // Backend has no atomic revision-conditioned book delete. Preflight is best effort.
      if(!await b.delete(book.id,userId))throw Error('Delete rejected');
      return {deleted:true};
    }
    case 'entryCreate': {
      await getBook(args.bookId);const p=entryPatch(args.patch);
      // A new entry starts disabled. Do not activate or index on creation.
      return {id:(await e.create(args.bookId,{...p,disabled:true,constant:false,vectorized:false},userId)).id};
    }
    case 'entryCopy': {
      const row=await getEntry();if(row.revision!==revision(args.revision))throw Error('WORLD_BOOK_ENTRY_CONFLICT');
      const destination=await getBook(args.destinationBookId);
      const {patch,skipped}=copyEntrySpec(row,destination.id===row.world_book_id);
      // New native identity, always disabled, no original extensions or vector index.
      const created=await e.create(destination.id,patch,userId);
      return {id:validId(created.id),skipped};
    }
    case 'entryUpdate': {
      const row=await getEntry();if(row.revision!==revision(args.revision))throw Error('WORLD_BOOK_ENTRY_CONFLICT');
      const patch=entryPatch(args.patch);
      const result=await e.update(row.id,{...patch,expected_revision:args.revision},userId);
      return {id:result.id,revision:revision(result.revision)};
    }
    case 'entryDelete': {
      const row=await getEntry();if(row.revision!==revision(args.revision))throw Error('WORLD_BOOK_ENTRY_CONFLICT');
      if(!await e.delete(row.id,userId))throw Error('Delete rejected');return {deleted:true};
    }
    case 'tokens': {
      if(typeof args.text!=='string'||args.text.length>1000000||typeof args.model!=='string'||args.model.length>256||!args.model.trim())throw Error('Invalid token request');
      return tokenResult(await api.tokens.countText(args.text,{model:args.model,userId}));
    }
    case 'recoveryWrite': {
      const id=validId(args.recoveryId),entryId=validId(args.entryId),bookId=validId(args.bookId);
      const patch=entryPatch(args.patch);const rev=revision(args.revision);
      if(JSON.stringify(patch).length>2000000)throw Error('Draft recovery exceeds storage limit; copy it manually');
      await api.userStorage.setJson('draft-'+id+'.json',{id,bookId,entryId,revision:rev,patch,updatedAt:Date.now()},{userId});return true;
    }
    case 'recoveryDelete': {
      const path='draft-'+validId(args.recoveryId)+'.json';
      if(await api.userStorage.exists(path,userId))await api.userStorage.delete(path,userId);return true;
    }
    case 'recoveryList': {
      const paths=await api.userStorage.list(undefined,userId);
      return (await Promise.all(paths.filter(p=>/^draft-[a-zA-Z0-9_-]{1,64}\.json$/.test(p)).map(p=>api.userStorage.getJson(p,{fallback:null,userId})))).filter(Boolean);
    }
    case 'prefsGet': return api.userStorage.getJson('layout.json',{fallback:{},userId});
    case 'prefsSet': {
      const {left,right,model}=args;
      if(!Number.isInteger(left)||left<180||left>700||!Number.isInteger(right)||right<220||right>700||typeof model!=='string'||model.length>256)throw Error('Invalid layout preference');
      await api.userStorage.setJson('layout.json',{left,right,model},{userId});return true;
    }
    default: throw Error('Unknown Studio command');
  }
}
if(typeof spindle!=='undefined'){
  spindle.onFrontendMessage((msg,userId,session)=>{
    if(msg?.type!=='studio_request'||!userId||!session||typeof msg.requestId!=='string'||!/^[-a-zA-Z0-9]{10,80}$/.test(msg.requestId))return;
    const respond=payload=>spindle.sendToFrontend({type:'studio_response',requestId:msg.requestId,...payload},userId,{frontendSessionId:session});
    void (async()=>{try{respond({ok:true,result:await dispatch(spindle,userId,msg.command,msg.args)});}catch(err){respond({ok:false,error:String(err?.message??err).slice(0,400)});}})();
  });
}
