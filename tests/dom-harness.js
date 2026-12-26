// Small deterministic DOM fixture for the actual extension handlers.
// It models DOM events, disclosure toggles, controls and focus; not CSS, layout or browser undo.
export function makeDOM(width=1440,height=900){
  let doc;
  class Element {
    constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.parentNode=null;this.attributes={};this.dataset={};this.style={};this.listeners=new Map();this.className='';this._text='';this.value='';this.checked=false;this.hidden=false;this.disabled=false;this._open=false;this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;this.clientWidth=width-24;
      this.classList={toggle:(c,on)=>{const s=new Set(this.className.split(/\s+/).filter(Boolean));const active=on??!s.has(c);if(active)s.add(c);else s.delete(c);this.className=[...s].join(' ');return active;},contains:c=>this.className.split(/\s+/).includes(c)};
    }
    get isConnected(){return this===doc.body||!!this.parentNode?.isConnected;}
    get textContent(){return this._text+this.children.map(n=>n.textContent).join('');}
    set textContent(v){this.replaceChildren();this._text=String(v);}
    get open(){return this._open;}
    set open(v){v=!!v;if(this._open===v)return;this._open=v;setTimeout(()=>this.dispatch('toggle'),0);}
    append(...nodes){for(const n of nodes){n.remove();n.parentNode=this;this.children.push(n);}}
    remove(){if(this.parentNode){this.parentNode.children=this.parentNode.children.filter(n=>n!==this);this.parentNode=null;}}
    replaceChildren(...nodes){for(const n of this.children)n.parentNode=null;this.children=[];this._text='';this.append(...nodes);}
    setAttribute(k,v){this.attributes[k]=String(v);}
    getAttribute(k){return this.attributes[k]??null;}
    addEventListener(k,fn){if(!this.listeners.has(k))this.listeners.set(k,new Set());this.listeners.get(k).add(fn);}
    removeEventListener(k,fn){this.listeners.get(k)?.delete(fn);}
    dispatch(type,props={}){
      const event={type,target:this,currentTarget:this,preventDefault(){this.defaultPrevented=true;},stopPropagation(){this.propagationStopped=true;},...props};
      for(const f of [...(this.listeners.get(type)??[])])f(event);
      if(type==='click'&&this.onclick)this.onclick(event);
      if(!event.defaultPrevented&&type==='click'&&this.tagName==='SUMMARY'&&this.parentNode?.tagName==='DETAILS')this.parentNode.open=!this.parentNode.open;
      return event;
    }
    click(){if(!this.disabled)this.dispatch('click');}
    contains(n){return n===this||this.descendants().includes(n);}
    getBoundingClientRect(){return {left:0,top:0,right:200,bottom:30,width:200,height:30};}
    focus(){doc.activeElement=this;}
    select(){this.selectionStart=0;this.selectionEnd=this.value.length;}
    setPointerCapture(){}
    querySelector(s){return this.querySelectorAll(s)[0]??null;}
    querySelectorAll(s){return this.descendants().filter(n=>s==='details[open]'?n.tagName==='DETAILS'&&n.open:s==='[data-node]'?n.dataset.node!==undefined:s==='[data-section]'?n.dataset.section!==undefined:s[0]==='.'?n.classList.contains(s.slice(1)):n.tagName===s.toUpperCase());}
    descendants(){return this.children.flatMap(n=>[n,...n.descendants()]);}
  }
  doc={createElement:t=>new Element(t),activeElement:null};doc.body=new Element('body');
  const win={innerWidth:width,innerHeight:height,listeners:new Map(),addEventListener(k,f){if(!this.listeners.has(k))this.listeners.set(k,new Set());this.listeners.get(k).add(f);},removeEventListener(k,f){this.listeners.get(k)?.delete(f);},resize(w,h){this.innerWidth=w;this.innerHeight=h;for(const f of this.listeners.get('resize')??[])f();}};
  return {document:doc,window:win};
}
