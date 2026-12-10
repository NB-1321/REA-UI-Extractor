globalThis.REAExplore = async function(tabId, capture, report, cancelled, onState=async()=>{}, waitReady=async()=>{}, guard=async()=>{}) {
  const run = async (func,args=[]) => {await guard();return (await chrome.scripting.executeScript({target:{tabId},func,args}))[0]?.result;};
  const states=[], errors=[], seen=new Set(),attempts=[];
  const inventory=await run(()=>{
    const controls=Array.from(document.querySelectorAll("details > summary, [role='tab'], [aria-haspopup], [aria-expanded], [title], [role='tooltip']"));
    return controls.filter(e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0).slice(0,300).map(e=>{const b=e.getBoundingClientRect();return {tag:e.localName,role:e.getAttribute("role"),popup:e.getAttribute("aria-haspopup"),expanded:e.getAttribute("aria-expanded"),hasTitle:e.hasAttribute("title"),rect:{x:b.x,y:b.y,width:b.width,height:b.height},disabled:e.matches(":disabled")||e.getAttribute("aria-disabled")==="true"};}); 
  });
  const count=await run(()=>Array.from(document.querySelectorAll("details:not([name])")).filter(e=>!e.open&&!e.closest("form,[data-private]")&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&e.querySelector(":scope > summary")).length);
  const max=Math.min(count||0,20);
  for(let i=0;i<max&&!cancelled();i++){
    let opened=false;
    await waitReady();
    if(cancelled())break;
    try{
      opened=await run(index=>{
        const items=Array.from(document.querySelectorAll("details:not([name])")).filter(e=>!e.open&&!e.closest("form,[data-private]")&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&e.querySelector(":scope > summary"));
        const e=items[index]; if(!e)return false;
        globalThis.__reaCurrentDetails=e;
        e.open=true;return true;
      },[i]);
      if(!opened){attempts.push({index:i,status:'unavailable'});continue;}
      await new Promise(r=>setTimeout(r,150));
      const scan=await capture();
      let hash=2166136261;const raw=JSON.stringify([scan.nodes,scan.styles]);for(let j=0;j<raw.length;j++){hash=Math.imul(hash^raw.charCodeAt(j),16777619)}const key=raw.length+":"+ (hash>>>0);
      if(!seen.has(key)){seen.add(key);const state={kind:"native-details",index:i,scan};await onState(state);states.push(state);attempts.push({index:i,status:'captured'});}
      report("Captured state "+(i+1)+"/"+max);
    }catch(e){attempts.push({index:i,status:"failed"});errors.push({index:i,reason:String(e.message||e)});}
    finally{if(opened){try{await run(()=>{const e=globalThis.__reaCurrentDetails;if(e){e.open=false;delete globalThis.__reaCurrentDetails;}return true;});}catch(e){errors.push({index:i,reason:"Restore failed; exploration stopped"});break;}}}
    if(states.length>=12)break;
  }
  const popovers=await run(()=>Array.from(document.querySelectorAll('[popover="manual"]')).filter(e=>!e.matches(":popover-open")&&!e.closest("form,[data-private]")&&!e.querySelector("input,textarea,select,form,[data-private]")).length);
  for(let i=0;i<Math.min(popovers||0,5)&&!cancelled();i++){
    let opened=false;
    try{
      await waitReady();
      opened=await run(index=>{
        const e=Array.from(document.querySelectorAll('[popover="manual"]')).filter(e=>!e.matches(":popover-open")&&!e.closest("form,[data-private]")&&!e.querySelector("input,textarea,select,form,[data-private]"))[index];
        if(!e||typeof e.showPopover!=="function"||e.querySelector("[autofocus]"))return false;
        e.showPopover();globalThis.__reaPopover=e;return e.matches(":popover-open");
      },[i]);
      if(!opened){attempts.push({kind:"native-popover",index:i,status:"unavailable"});continue;}
      await new Promise(r=>setTimeout(r,150));
      const state={kind:"native-popover",index:i,scan:await capture()};await onState(state);states.push(state);attempts.push({kind:"native-popover",index:i,status:"captured"});
    }catch(e){errors.push({kind:"native-popover",index:i,reason:String(e.message||e)});}
    finally{if(opened)try{await run(()=>{const e=globalThis.__reaPopover;if(e?.matches(":popover-open"))e.hidePopover();delete globalThis.__reaPopover;});}catch(e){errors.push({reason:"Popover restore failed"});break;}}
  }
  return {states,inventory,errors,coverage:{discoveredManualPopovers:popovers||0,discoveredNativeDetails:count||0,capturedStates:states.length,attempts,inventoryCount:inventory?.length||0,limitations:["Only ungrouped native details and bounded manual native popovers are automatically opened","Other menus, tabs, hover and popup controls are inventoried, not clicked","Maximum twelve native disclosure captures per run","No form submission, navigation or trading actions"]}};
};