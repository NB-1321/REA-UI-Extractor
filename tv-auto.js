globalThis.REAAuto=(()=>{
const names={drawing:["trend tools"],timeframe:["chart interval"],"chart-types":["bar's style"],indicators:["indicators, metrics, and strategies"],settings:["settings"],layouts:["layout setup"],sidebar:["object tree and data window"]};
async function open(id,run){const labels=names[id];if(!labels)return {opened:false,reason:"No safe automatic opener configured"};return run((labels,id)=>{
const norm=s=>String(s||"").trim().toLowerCase().replace(/\s+/g," ");
const visible=e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>0&&b.height>0&&b.bottom>0&&b.right>0&&b.top<innerHeight&&b.left<innerWidth&&s.visibility==="visible"&&s.display!=="none"};
const candidates=[...document.querySelectorAll('button,[role="button"],[aria-haspopup]')].filter(e=>visible(e)&&!e.closest('form,a,[data-private],[role="dialog"],[role="menu"]')&&!e.matches(':disabled,[aria-disabled="true"],[aria-expanded="true"]')&&e.getAttribute("aria-pressed")!=="true"&&e.getAttribute("type")!=="submit"&&[e.getAttribute("aria-label"),e.getAttribute("title"),e.getAttribute("data-tooltip")].some(v=>labels.includes(norm(v)))&&(id!=="settings"||e.getBoundingClientRect().top<100&&!e.closest('[role="region"]')));
if(candidates.length!==1)return {opened:false,reason:candidates.length?"Ambiguous opener":"Opener not found"};
const e=candidates[0];if(e.getAttribute("role")==="radio")return {opened:false,reason:"Selection control excluded"};
const before=[...document.querySelectorAll('[role="dialog"],[role="menu"],[role="listbox"],[role="tooltip"]')].filter(visible);if(before.length)return {opened:false,reason:"Existing overlay; no action"};
e.click();return {opened:true};
},[labels,id])}
async function close(run){return run(()=>{document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",code:"Escape",bubbles:true,cancelable:true}));const active=document.activeElement;if(active&&active!==document.body)active.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",code:"Escape",bubbles:true,cancelable:true}));return true})}
return {open,close,names};
})();