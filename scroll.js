globalThis.REAScroll=async function(tabId,capture,onState,waitReady,cancelled,guard){
 const run=async(func,args=[])=>{await guard();return (await chrome.scripting.executeScript({target:{tabId},func,args}))[0]?.result};
 const errors=[],attempts=[];let initial=null;
 try{
  initial=await run(()=>({x:scrollX,y:scrollY,max:Math.max(0,document.documentElement.scrollHeight-innerHeight),height:innerHeight}));
  if(!initial)throw Error("Missing viewport");
  const offsets=initial.max<100?[]:[Math.min(initial.max,initial.y+initial.height),Math.round(initial.max/2),initial.max].filter((y,i,a)=>Math.abs(y-initial.y)>50&&a.indexOf(y)===i);
  for(const y of offsets){
   if(cancelled())break;await waitReady();if(cancelled())break;
   try{
    await run(y=>{window.scrollTo({left:scrollX,top:y,behavior:"instant"});return true},[y]);
    await new Promise(r=>setTimeout(r,250));
    const scan=await capture();await onState({kind:"document-scroll",requestedY:y,scan});attempts.push({y,status:"captured"});
   }catch(e){attempts.push({y,status:"failed"});errors.push({kind:"scroll",reason:String(e.message||e)});if(cancelled())break;}
   finally{if(initial)try{await run(p=>{window.scrollTo({left:p.x,top:p.y,behavior:"instant"});return true},[initial]);}catch(e){errors.push({kind:"scroll-restore",reason:String(e.message||e)});}}
  }
 }catch(e){errors.push({kind:"scroll",reason:String(e.message||e)})}
 const nested=[];
 try{
  const count=await run(()=>{globalThis.__reaScrollTargets=Array.from(document.querySelectorAll("body *")).filter(e=>{if(e.closest("form,[data-private],[contenteditable]"))return false;const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width>80&&b.height>60&&e.scrollHeight-e.clientHeight>100&&/auto|scroll/.test(s.overflowY)}).slice(0,4);return globalThis.__reaScrollTargets.length});
  for(let i=0;i<count&&!cancelled();i++){
   let original=null;
   try{await waitReady();original=await run(i=>{const e=globalThis.__reaScrollTargets[i];if(!e?.isConnected)return null;const p={x:e.scrollLeft,y:e.scrollTop};e.scrollTo({top:Math.min(e.scrollHeight-e.clientHeight,p.y+e.clientHeight),left:p.x,behavior:"instant"});return p},[i]);if(!original)continue;await new Promise(r=>setTimeout(r,250));if(cancelled())break;await onState({kind:"nested-scroll",index:i,scan:await capture()});nested.push({index:i,status:"captured"});}
   catch(e){nested.push({index:i,status:"failed"});errors.push({kind:"nested-scroll",reason:String(e.message||e)});}
   finally{if(original)try{await run((i,p)=>{const e=globalThis.__reaScrollTargets[i];if(!e?.isConnected)throw Error("Container removed");e.scrollTo({top:p.y,left:p.x,behavior:"instant"})},[i,original])}catch(e){errors.push({kind:"nested-restore",reason:String(e.message||e)});break;}}
  }
 }catch(e){errors.push({kind:"nested-scroll",reason:String(e.message||e)})}
 finally{try{await run(()=>{delete globalThis.__reaScrollTargets})}catch{}}
 return {attempts,nested,errors,limitations:["Maximum three sampled document positions","Up to four nested vertical containers sampled; infinite content not exhaustively explored"]};
};