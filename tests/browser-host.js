import {setup} from '../dist/frontend.js';
import {dispatch} from '../dist/backend.js';
import {native} from './mock-host.js';
const n=native(),replies=new Set();
const modal=options=>{
  const overlay=document.createElement('div');overlay.className='host-backdrop';
  const shell=document.createElement('div');shell.className='host-modal';shell.style.width=options.width+'px';shell.style.maxHeight='min(100%, '+options.maxHeight+'px)';
  const title=document.createElement('header');title.className='host-title';title.textContent=options.title;const close=document.createElement('button');close.textContent='Host close';title.append(close);
  const root=document.createElement('div');root.className='host-body';shell.append(title,root);overlay.append(shell);document.body.append(overlay);
  const callbacks=new Set();
  const dismiss=()=>{if(!overlay.isConnected)return;overlay.remove();for(const cb of callbacks)cb();};
  close.addEventListener('click',dismiss);return {root,dismiss,onDismiss:fn=>callbacks.add(fn)};
};
const ctx={
  ui:{registerDrawerTab:()=>({root:document.querySelector('#drawer'),destroy(){}}),showModal:modal,showConfirm:async()=>({confirmed:true})},
  uuid:{v4:()=>crypto.randomUUID()},
  onBackendMessage:fn=>{replies.add(fn);return ()=>replies.delete(fn);},
  sendToBackend:msg=>{n.calls.push(structuredClone(msg));void(async()=>{let res;try{res={ok:true,result:await dispatch(n.api,'test-user',msg.command,structuredClone(msg.args))};}catch(e){res={ok:false,error:e.message};}for(const f of replies)f({type:'studio_response',requestId:msg.requestId,...res});})();},
  worldBooks:{list:async()=>structuredClone([...n.books.values()]),entries:async id=>structuredClone(n.records(id))},
  events:{on:(key,fn)=>{if(!n.handlers.has(key))n.handlers.set(key,new Set());n.handlers.get(key).add(fn);return ()=>n.handlers.get(key).delete(fn);}}
};
window.qa={n,teardown:setup(ctx)};
