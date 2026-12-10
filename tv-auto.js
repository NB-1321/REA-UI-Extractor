globalThis.REAAuto=(()=>{
const names={drawing:["drawing tools","trend line tools","trend line tools menu"],timeframe:["time interval","timeframe","interval"],"chart-types":["chart type","chart types"],indicators:["indicators","indicators, metrics & strategies"],settings:["chart settings","settings"],layouts:["select layout","chart layout","layout"],sidebar:["object tree"],scales:["price scale settings","time scale settings"],replay:["bar replay"]};
async function open(id,run){const labels=names[id];if(!labels)return {opened:false,reason:"No safe automatic opener configured"};return run((labels)=>{
const norm=s=>String(s||"").trim().toLowerCase().replace(/\s+/g," ");
const visible=e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>0&&b.height>0&&b.bottom>0&&b.right>0&&b.top<innerHeight&&b.left<innerWidth&&s.visibility==="visible"&&s.display!=="none"};
const candidates=[...document.querySelectorAll('button,[role="button"],[aria-haspopup]')].filter(e=>visible(e)&&!e.closest('form,a,[data-private],[role="dialog"],[role="menu"]')&&!e.matches(':disabled,[aria-disabled="true"],[aria-expanded="true"]')&&e.getAttribute("aria-pressed")!=="true"&&e.getAttribute("type")!=="submit"&&labels.includes(norm(e.getAttribute("aria-label")||e.getAttribute("title")||e.getAttribute("data-tooltip")||e.innerText)));
if(candidates.length!==1)return {opened:false,reason:candidates.length?"Ambiguous opener":"Opener not found"};
const e=candidates[0];if(!e.hasAttribute("aria-haspopup")&&e.getAttribute("aria-expanded")!=="false")return {opened:false,reason:"No explicit popup semantics"};
const before=[...document.querySelectorAll('[role="dialog"],[role="menu"],[role="listbox"],[role="tooltip"]')].filter(visible);if(before.length)return {opened:false,reason:"Existing overlay; no action"};
e.click();return {opened:true};
},[labels])}
async function close(run){return run(()=>{document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",code:"Escape",bubbles:true,cancelable:true}));const active=document.activeElement;if(active&&active!==document.body)active.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",code:"Escape",bubbles:true,cancelable:true}));return true})}
return {open,close,names};
})();