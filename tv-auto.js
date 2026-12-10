globalThis.REAAuto=(()=>{
const names={drawing:["trend tools"],timeframe:["chart interval"],"chart-types":["bar's style"],indicators:["indicators, metrics, and strategies"],settings:["settings"],layouts:["layout setup"],sidebar:["object tree and data window"]};
async function open(id,run){const labels=names[id];if(!labels)return {opened:false,reason:"No safe automatic opener configured"};return run((labels,id)=>{
const norm=s=>String(s||"").trim().toLowerCase().replace(/\s+/g," ");
const visible=e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>0&&b.height>0&&b.bottom>0&&b.right>0&&b.top<innerHeight&&b.left<innerWidth&&s.visibility==="visible"&&s.display!=="none"};
const candidates=[...document.querySelectorAll('button,[role="button"],[aria-haspopup]')].filter(e=>visible(e)&&!e.closest('form,a,[data-private],[role="dialog"],[role="menu"]')&&!e.matches(':disabled,[aria-disabled="true"],[aria-expanded="true"]')&&e.getAttribute("aria-pressed")!=="true"&&e.getAttribute("type")!=="submit"&&[e.getAttribute("aria-label"),e.getAttribute("title"),e.getAttribute("data-tooltip")].some(v=>labels.includes(norm(v)))&&(id!=="settings"||e.getBoundingClientRect().top<100&&!e.closest('[role="region"]')));
if(candidates.length!==1)return {opened:false,reason:candidates.length?"Ambiguous opener":"Opener not found"};
const e=candidates[0];if(e.getAttribute("role")==="radio")return {opened:false,reason:"Selection control excluded"};
const before=[...document.querySelectorAll('[role="dialog"],[role="menu"],[role="listbox"],[role="tooltip"]')].filter(visible);if(before.some(e=>e.getAttribute("role")!=="tooltip"))return {opened:false,reason:"Existing overlay; no action"};
globalThis.__reaOpener=e;globalThis.__reaBefore=new Set(before);e.click();return {opened:true};
},[labels,id])}
async function close(run){
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const probe=()=>run(()=>{const visible=e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>0&&b.height>0&&s.visibility==="visible"&&s.display!=="none"};return [...document.querySelectorAll('[role="dialog"],[role="menu"],[role="listbox"]')].filter(e=>visible(e)&&!globalThis.__reaBefore?.has(e)).length});
await run(()=>{const visible=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&getComputedStyle(e).visibility==="visible"};const dialogs=[...document.querySelectorAll('[role="dialog"]')].filter(e=>visible(e)&&!globalThis.__reaBefore?.has(e));if(dialogs.length===1){const buttons=[...dialogs[0].querySelectorAll('button,[role="button"],[data-name="close"]')].filter(e=>visible(e)&&!e.matches(':disabled,[aria-disabled="true"]')&&[e.getAttribute("aria-label"),e.getAttribute("title"),e.getAttribute("data-name"),e.innerText,e.textContent].some(v=>/^(close|close dialog|close window)$/i.test(String(v||"").trim().replace(/\s+/g," "))));if(buttons.length===1){buttons[0].click();return}}const active=document.activeElement||document.body;active.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",code:"Escape",bubbles:true,cancelable:true}));});
await sleep(400);
if(await probe()) {await run(()=>{const e=globalThis.__reaOpener;if(e?.isConnected&&e.getAttribute("aria-expanded")==="true")e.click()});await sleep(400)}
const remaining=await probe();
if(remaining!==0)return {closed:false,remaining};
await run(()=>{delete globalThis.__reaOpener;delete globalThis.__reaBefore});return {closed:true,remaining:0}
}
return {open,close,names};
})();