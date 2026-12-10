(()=>{
const LIMIT=12000, STYLE_LIMIT=5000, sensitive=/password|token|secret|credential|account|balance|email|phone|address|session|api.?key|private/i;
const nodes=[], styles=[], styleIds=new Map(), ids=new WeakMap(), palette=Object.create(null), fonts=Object.create(null), components=Object.create(null), errors=[];
let styleBytes=0;
let visited=0, skipped=0, frames=0, shadows=0, styleOverflow=0;
const clean=t=>String(t||"").replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,"[redacted]").replace(/\b\d{7,}\b/g,"[redacted]").slice(0,300);
const safeValue=v=>/url\s*\(/i.test(v)?"[url omitted]":clean(v);
function styleRecord(s){const out={};for(let i=0;i<s.length;i++){const k=s.item(i);out[k]=safeValue(s.getPropertyValue(k))}return out}
function intern(s){const record=styleRecord(s),key=JSON.stringify(record);if(styleIds.has(key))return styleIds.get(key);if(styles.length>=STYLE_LIMIT||styleBytes+key.length*2>8*1024*1024){styleOverflow++;return null}const id=styles.length;styleIds.set(key,id);styleBytes+=key.length*2;styles.push(record);return id}
function count(map,key){if(key)map[key]=(map[key]||0)+1}
function visit(e,parent,context){if(visited>=LIMIT)return;visited++;if(e.matches("script,style,template,input,textarea,select,[contenteditable],[data-private]")||sensitive.test([e.id,e.getAttribute("name"),e.getAttribute("aria-label"),e.getAttribute("autocomplete")].join(" "))){skipped++;return}
try{const w=e.ownerDocument.defaultView,s=w.getComputedStyle(e),b=e.getBoundingClientRect();if(s.display==="none"||s.visibility==="hidden"){skipped++;return}
let nextParent=parent;
if(b.width&&b.height){const id=nodes.length;ids.set(e,id);nextParent=id;const text=clean(Array.from(e.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join(" ").trim());const role=e.getAttribute("role")||null;const node={id,parent,context,tag:e.localName,role,text,ariaLabel:clean(e.getAttribute("aria-label")),rect:{x:b.x,y:b.y,width:b.width,height:b.height},scroll:{width:e.scrollWidth,height:e.scrollHeight},styleId:intern(s),pseudo:[],state:{disabled:e.matches(":disabled"),expanded:e.getAttribute("aria-expanded"),selected:e.getAttribute("aria-selected")}};for(const p of ["::before","::after"]){const ps=w.getComputedStyle(e,p);if(ps.content!=="none"&&ps.content!=="normal")node.pseudo.push({type:p,styleId:intern(ps)})}
if(e.localName==="canvas")node.canvas={width:e.width,height:e.height};if(e.namespaceURI==="http://www.w3.org/2000/svg")node.svg={viewBox:e.getAttribute("viewBox"),geometry:Object.fromEntries(["d","points","x","y","cx","cy","r","rx","ry","width","height"].filter(k=>e.hasAttribute(k)).map(k=>[k,e.getAttribute(k).slice(0,4000)]))};nodes.push(node);count(palette,s.color);count(palette,s.backgroundColor);count(fonts,s.fontFamily);count(components,role||e.localName)}
for(const child of e.children){if(visited>=LIMIT)break;visit(child,nextParent,context)}
if(e.shadowRoot){shadows++;for(const child of e.shadowRoot.children)visit(child,nextParent,context+"/shadow")}
if(e.localName==="iframe"){try{const doc=e.contentDocument;if(doc?.documentElement){frames++;visit(doc.documentElement,nextParent,context+"/frame")}else errors.push({type:"frame",reason:"inaccessible"})}catch{errors.push({type:"frame",reason:"inaccessible"})}}
}catch{errors.push({type:"element",reason:"inspection failed"})}}
visit(document.documentElement,null,"top");
return {schemaVersion:2,origin:location.origin,viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},nodes,styles,palette,fonts,components,errors:errors.slice(0,500),coverage:{visited,captured:nodes.length,skipped,frames,shadows,uniqueStyles:styles.length,styleBytes,styleOverflow,truncated:visited>=LIMIT||styleOverflow>0,limitations:["Current rendered state only","Frame coordinates are local to each frame","Closed shadow roots and inaccessible frames excluded","Canvas internals not extracted","Sensitive text filtering is best-effort"]}}
})()