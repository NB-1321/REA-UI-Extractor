globalThis.REAExplore = async function(tabId, capture, report, cancelled, onState=async()=>{}, waitReady=async()=>{}, guard=async()=>{}) {
  const run = async (func,args=[]) => {await guard();return (await chrome.scripting.executeScript({target:{tabId},func,args}))[0]?.result;};
  const states=[], errors=[], seen=new Set(),attempts=[];
  const inventory=await run(()=>{
    const controls=Array.from(document.querySelectorAll("details > summary, [role='tab'], [aria-haspopup], [aria-expanded], [title], [role='tooltip']"));
    return controls.filter(e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0).slice(0,300).map(e=>{const b=e.getBoundingClientRect();return {tag:e.localName,role:e.getAttribute("role"),popup:e.getAttribute("aria-haspopup"),expanded:e.getAttribute("aria-expanded"),hasTitle:e.hasAttribute("title"),rect:{x:b.x,y:b.y,width:b.width,height:b.height},disabled:e.matches(":disabled")||e.getAttribute("aria-disabled")==="true"};}); 
  });
  const count=await run(()=>Array.from(document.querySelectorAll("details")).filter(e=>!e.open&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&e.querySelector(":scope > summary")).length);
  const max=Math.min(count||0,20);
  for(let i=0;i<max&&!cancelled();i++){
    let opened=false;
    await waitReady();
    if(cancelled())break;
    try{
      opened=await run(index=>{
        const items=Array.from(document.querySelectorAll("details")).filter(e=>!e.open&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&e.querySelector(":scope > summary"));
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
  return {states,inventory,errors,coverage:{discoveredNativeDetails:count||0,capturedStates:states.length,attempts,inventoryCount:inventory?.length||0,limitations:["Only native details disclosure controls are automatically opened","Other menus, tabs, hover and popup controls are inventoried, not clicked","Maximum twelve native disclosure captures per run","No form submission, navigation or trading actions"]}};
};