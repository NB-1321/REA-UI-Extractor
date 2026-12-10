globalThis.REAScroll=async function(tabId,capture,onState,waitReady,cancelled,guard){
 const run=async(func,args=[])=>{await guard();return (await chrome.scripting.executeScript({target:{tabId},func,args}))[0]?.result};
 const errors=[],attempts=[];let initial=null;
 try{
  initial=await run(()=>({x:scrollX,y:scrollY,max:Math.max(0,document.documentElement.scrollHeight-innerHeight),height:innerHeight}));
  if(!initial||initial.max<100)return {attempts,errors};
  const offsets=[Math.min(initial.max,initial.y+initial.height),Math.round(initial.max/2),initial.max].filter((y,i,a)=>Math.abs(y-initial.y)>50&&a.indexOf(y)===i);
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
 return {attempts,errors,limitations:["Maximum three sampled document positions","Nested scroll containers and infinite content not exhaustively explored"]};
};