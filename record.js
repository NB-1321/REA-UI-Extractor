globalThis.REARecord=async function({tabId,capture,guard,waitReady,cancelled,onState,report,seconds=60}){
 const run=async(func,args=[])=>{await guard();return (await chrome.scripting.executeScript({target:{tabId},func,args}))[0]?.result};
 const errors=[];let count=0,previous=null,until=Date.now()+seconds*1000;const seen=new Set();
 const signature=()=>run(()=>{
  const elements=document.querySelectorAll('[role="menu"],[role="dialog"],[role="listbox"],[role="tooltip"],[role="tabpanel"],[popover],details[open],[aria-expanded="true"]');
  const visible=[];
  for(const e of elements){if(visible.length>=200)break;const b=e.getBoundingClientRect(),s=getComputedStyle(e);if(b.width&&b.height&&s.display!=="none"&&s.visibility!=="hidden"&&!e.closest('[data-private],form,[contenteditable]'))visible.push([e.localName,e.getAttribute("role"),Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height),e.childElementCount]);}
  return JSON.stringify(visible);
 });
 try{previous=await signature();seen.add(previous);while(Date.now()<until&&!cancelled()&&count<20){await waitReady();if(cancelled())break;await new Promise(r=>setTimeout(r,350));const next=await signature();if(next===previous)continue;previous=next;if(seen.has(next))continue;await new Promise(r=>setTimeout(r,150));if(cancelled())break;const scan=await capture();await onState({kind:"user-opened-ui",scan});seen.add(next);count++;report("Recording: "+count+" UI changes captured");}}catch(e){if(!cancelled())errors.push({kind:"recording",reason:String(e.message||e)})}
 return {count,errors,limitations:["Records detected visible structural changes only","User opens menus and hovers manually","No keyboard input or form values recorded","Bounded recording duration and capture count"]};
};