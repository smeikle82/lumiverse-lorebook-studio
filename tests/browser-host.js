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
const chat=document.createElement('section');chat.id='qa-chat';document.body.append(chat);
const subscribers=new Set(),rows=new Map(),mounts=new Set();let chatState={mounted:true,chatId:'test-chat',text:'unsent message'},latest='m1';
function row(id){
  const r=document.createElement('div');r.dataset.messageId=id;r.dataset.virtualIndex=String(rows.size);r.className='qa-message';r.innerHTML='<div class="qa-body">Test narrative and tracker content</div>';chat.append(r);rows.set(id,r);return r;
}
row('m1');
function companions(resolve,tracker){
  const r=rows.get(latest);for(const node of r.querySelectorAll('[data-qa-companion]'))node.remove();
  for(const [enabled,cls,label] of [[resolve,'lar-anchor','Resolve Actions'],[tracker,'sst-chat-action','Regenerate Tracker']]){
    if(!enabled)continue;const root=document.createElement('div');root.dataset.spindleInjId=cls;root.dataset.qaCompanion='true';root.innerHTML='<div class="'+cls+'"><button type="button">'+label+'</button></div>';r.append(root);
  }
}
function changeChat(patch,id=latest,create=true){chatState={...chatState,...patch};latest=id;if(id&&create&&!rows.has(id))row(id);for(const f of subscribers)f(chatState);}
const ctx={
  ui:{registerDrawerTab:()=>({root:document.querySelector('#drawer'),destroy(){}}),showModal:modal,showConfirm:async()=>({confirmed:true})},
  composer:{getState:()=>chatState,onChange:fn=>{subscribers.add(fn);return ()=>subscribers.delete(fn);}},
  messages:{getLatestMessageId:()=>latest},
  dom:{addStyle:css=>{const sheet=document.createElement('style');sheet.textContent=css;sheet.dataset.qaShortcutStyle='true';document.head.append(sheet);return ()=>sheet.remove();},
    findMessageElement:id=>rows.get(id)?.isConnected?rows.get(id):null,
    inject:(target,html)=>{const wrapper=document.createElement('div');wrapper.dataset.spindleInjId=crypto.randomUUID();wrapper.innerHTML=html;target.append(wrapper);mounts.add(wrapper);return wrapper;},
    uninject:wrapper=>{wrapper.remove();mounts.delete(wrapper);}},
  uuid:{v4:()=>crypto.randomUUID()},
  onBackendMessage:fn=>{replies.add(fn);return ()=>replies.delete(fn);},
  sendToBackend:msg=>{n.calls.push(structuredClone(msg));void(async()=>{let res;try{res={ok:true,result:await dispatch(n.api,'test-user',msg.command,structuredClone(msg.args))};}catch(e){res={ok:false,error:e.message};}for(const f of replies)f({type:'studio_response',requestId:msg.requestId,...res});})();},
  worldBooks:{list:async()=>structuredClone([...n.books.values()]),entries:async id=>structuredClone(n.records(id))},
  events:{on:(key,fn)=>{if(!n.handlers.has(key))n.handlers.set(key,new Set());n.handlers.get(key).add(fn);return ()=>n.handlers.get(key).delete(fn);}}
};
window.qa={n,chat:{companions,changeChat,row,rows,mounts,subscribers,state:()=>chatState},teardown:setup(ctx)};
