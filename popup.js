const $=id=>document.getElementById(id),start=$("start"),next=$("next"),skip=$("skip"),auto=$("auto"),pause=$("pause"),stop=$("stop"),record=$("record"),manual=$("manual"),download=$("download"),clear=$("clear"),status=$("status"),visual=$("visual");
const tabId=Number(new URLSearchParams(location.search).get("tab"));let job=null,documentId=null,busy=false,paused=false,cancelled=false,authorized=false,origin=null;
const MAX_JOB_BYTES=128*1024*1024;
const recordingLimit=80;
function stateLimit(){return job?.mode==='recording'?recordingLimit:40}
function budget(){return JSON.stringify({base:job.base,states:job.states}).length*2+Object.values(job.images).reduce((n,a)=>n+a.byteLength,0)}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const msg=s=>status.textContent=s;
function buttons(){const list=$("module-list");if(list){list.replaceChildren();for(const m of REATV.report(job||{})){const li=document.createElement("li");li.textContent=m.name+" — "+m.status+" ("+m.attempts+" attempts)";list.append(li)}}const p=$("module-progress");if(p&&job?.mode==="recording")p.textContent=job.states.length+" UI states saved";else if(p)p.textContent=job?.moduleResults?Math.min(job.nextStep||0,REATV.modules.length)+" / "+REATV.modules.length+" stages saved":"0 / "+REATV.modules.length+" stages saved";start.disabled=busy||!authorized;next.disabled=busy||!authorized||job?.mode==="recording"||!job?.moduleResults||job.tabId!==tabId||job.origin!==origin||!Number.isInteger(job.nextStep)||job.nextStep>=REATV.modules.length;skip.disabled=next.disabled||job?.nextStep===0||job?.nextStep===stepNames.length-1;auto.disabled=true;pause.disabled=!busy;stop.disabled=!busy;manual.disabled=busy||!authorized||!job?.base||job.tabId!==tabId||job.origin!==origin;record.disabled=busy||!authorized;download.disabled=busy||!job?.base;clear.disabled=busy||!job;visual.disabled=busy;pause.textContent=paused?"Resume":"Pause"}
async function target(){const t=await chrome.tabs.get(tabId);if(!REATV.allowed(t.url)||new URL(t.url).origin!==origin)throw Error("Target origin changed; reopen extension from target tab");if(documentId){const [probe]=await chrome.scripting.executeScript({target:{tabId,documentIds:[documentId]},func:()=>true});if(!probe?.result)throw Error("Target document changed; start a new scan")}return t}
async function save(){try{await REACheckpoint.save(job)}catch(e){msg("Checkpoint failed: "+e.message);job.errors.push({reason:"Checkpoint write failed"})}}
async function capture(){await target();const [res]=await chrome.scripting.executeScript({target:documentId?{tabId,documentIds:[documentId]}:{tabId},files:["scanner.js"],});if(!res?.result)throw Error("No scan result");if(documentId&&res.documentId&&documentId!==res.documentId)throw Error("Target document changed; start a new scan");documentId=res.documentId||documentId;if(job)job.documentId=documentId;if(res.result.origin!==origin)throw Error("Origin changed during scan");return res.result}
async function takeVisual(name){if(!job.visual||cancelled)return;try{const t=await target();const image=await REAVisual(t);if(budget()+image.byteLength>MAX_JOB_BYTES)throw Error("Local scan memory budget reached");job.images[name]=image}catch(e){job.errors.push({name,reason:String(e.message||e)})}}
async function waitReady(){while(paused&&!cancelled)await sleep(150);if(cancelled)throw Error("Stopped by user")}
async function exportZip(){msg("Compressing and exporting scan…");const blob=await makeZip(REAEntries(job));const url=URL.createObjectURL(blob);try{msg("Compressing and exporting scan…");await chrome.downloads.download({url,filename:"REA-UI-"+job.id+".zip",saveAs:false});msg("ZIP download requested: "+job.status)}finally{setTimeout(()=>URL.revokeObjectURL(url),60000)}}
function begin(){busy=true;paused=false;cancelled=false;buttons()}
function end(){busy=false;paused=false;buttons()}
const stepNames=REATV.modules.map(m=>m.name);
async function addState(state){if(cancelled)throw Error("Stopped by user");if(job.states.length>=stateLimit()||budget()+JSON.stringify(state).length*2>MAX_JOB_BYTES){job.errors.push({reason:"Local scan limit reached"});cancelled=true;throw Error("Local scan limit reached")}job.states.push(state);await takeVisual("SCREENSHOTS/state-"+job.states.length+".png");await save()}
async function pageRun(func,args=[]){await target();return (await chrome.scripting.executeScript({target:documentId?{tabId,documentIds:[documentId]}:{tabId},func,args}))[0]?.result}
async function runSteps(){
 begin();
 try{
  do{
   await waitReady();
   const i=job.nextStep;
   if(i>=stepNames.length)break;
   const mod=REATV.modules[i];let evidence=null;const previous=job.moduleResults[mod.id];const saved=job.states.find(s=>s.module===mod.id&&s.kind==="auto-tradingview");if(saved&&mod.id!=="export"){const pending=await pageRun(()=>[...document.querySelectorAll('[role="dialog"],[role="menu"],[role="listbox"]')].some(e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&getComputedStyle(e).visibility==="visible"));if(pending)throw Error("Close remaining menu before resuming saved capture");job.moduleResults[mod.id]={...previous,status:"captured-unverified",captures:job.states.filter(s=>s.module===mod.id).length,evidence:saved.evidence};job.nextStep=i+1;try{await REACheckpoint.save(job)}catch(e){job.nextStep=i;throw e}buttons();continue}const attempts=(job.moduleResults[mod.id]?.attempts||0)+1;job.moduleResults[mod.id]={status:"running",attempts,captures:0};msg("Step "+(i+1)+"/"+stepNames.length+": "+mod.name+" — "+mod.instruction);
   job.status="running";await save();
   if(i===0){const base=await capture();if(!base.nodes?.length)throw Error("Empty base scan");job.base=base;await takeVisual("SCREENSHOTS/base.png")}
   if(i>0&&mod.id!=="export"){
    let opened=false;
    try{
     if(mod.id!=="toolbar"){const result=await REAAuto.open(mod.id,pageRun);opened=!!result?.opened;if(!opened){if(result?.reason==="Existing overlay; no action")throw Error("Existing overlay blocks "+mod.name+"; close it before resuming");job.moduleResults[mod.id]={status:"unavailable",captures:0,attempts,evidence:{reason:result?.reason||"No opener result"}};job.nextStep=i+1;job.status="step-ready";try{await REACheckpoint.save(job)}catch(e){job.nextStep=i;throw e}buttons();continue}await sleep(700)}
     await waitReady();const scan=await capture();evidence=REATV.inspect(mod.id,scan,job.base);
     if(!evidence.valid&&attempts<2&&mod.id!=="toolbar"){job.moduleResults[mod.id]={status:"retry-needed",captures:0,attempts,evidence};await REACheckpoint.save(job);continue}
     if(!evidence.valid){job.moduleResults[mod.id]={status:"not-detected",captures:0,attempts,evidence};job.nextStep=i+1;job.status="step-ready";try{await REACheckpoint.save(job)}catch(e){job.nextStep=i;throw e}buttons();continue}
     await addState({kind:"auto-tradingview",module:mod.id,evidence,scan});
    }finally{if(opened){const closed=await REAAuto.close(pageRun);if(!closed.closed){job.nextStep=i;job.moduleResults[mod.id]={status:"close-failed",captures:job.states.filter(s=>s.module===mod.id).length,attempts,evidence:{...evidence,remaining:closed.remaining}};throw Error("Menu still open after "+mod.name+"; close it before resuming")}}}
   }
   if(cancelled)throw Error("Stopped by user");
   if(mod.id==="export"){job.status=job.errors.length||job.base.coverage?.truncated||job.states.some(s=>s.scan.coverage?.truncated)||job.inventory.some(c=>c.tag!=="summary")?"partial":"complete";job.status="partial";job.moduleResults[mod.id]={status:"export-requested",captures:0};await exportZip();job.nextStep=stepNames.length;job.moduleResults[mod.id].status="exported";await save();break}
   job.moduleResults[mod.id]={status:"captured-unverified",captures:1,evidence,attempts};job.nextStep=i+1;job.status="step-ready";try{await REACheckpoint.save(job)}catch(e){job.nextStep=i;throw e}
   msg("Step "+(i+1)+" /"+stepNames.length+" saved. Next: "+stepNames[i+1]);
   buttons();await sleep(750);
  }while(!cancelled);
  if(cancelled){job.status="stopped";await save();msg("Stopped. Saved results available.")}
 }catch(e){job.status=cancelled?"stopped":"interrupted";const failed=REATV.modules[job.nextStep];if(failed&&job.moduleResults[failed.id]?.status==="running")job.moduleResults[failed.id].status="retry-needed";job.errors.push({reason:String(e.message||e)});await save();msg("Step paused: "+e.message+"; saved results can be downloaded.")}
 finally{end()}
}
start.onclick=async()=>{if(busy)return;if(job?.base&&!confirm("Start a new scan and replace the saved scan?"))return;documentId=null;job={moduleResults:{},id:Date.now(),tabId,origin,status:"running",nextStep:0,visual:visual.checked,base:null,states:[],images:{},errors:[],inventory:[],exploration:{}};await runSteps()};
next.onclick=async()=>{if(!next.disabled&&job?.moduleResults&&job.nextStep<stepNames.length)await runSteps()};
skip.onclick=async()=>{if(skip.disabled||!confirm("Skip this module?"))return;begin();try{const mod=REATV.modules[job.nextStep];job.moduleResults[mod.id]={...job.moduleResults[mod.id],status:"skipped",captures:0};job.nextStep++;job.status="step-ready";try{await REACheckpoint.save(job)}catch(e){job.nextStep--;throw e}msg("Skipped "+mod.name+". Next: "+stepNames[job.nextStep])}catch(e){msg(e.message)}finally{end()}};
pause.onclick=()=>{paused=!paused;msg(paused?"Pause requested; finishes current step":"Resuming");buttons()};
stop.onclick=()=>{cancelled=true;paused=false;msg("Stopping after current capture");buttons()};
manual.onclick=async()=>{begin();try{await target();msg("Open the desired menu on the website now; capturing in 3 seconds…");await sleep(3000);if(cancelled)throw Error("Stopped by user");if(job.states.length>=stateLimit())throw Error("Capture limit reached");msg("Capturing current visible UI…");const scan=await capture();if(budget()+JSON.stringify(scan).length*2>MAX_JOB_BYTES)throw Error("Local scan memory budget reached");if(cancelled)throw Error("Stopped by user");job.states.push({kind:"manual",scan});await takeVisual("SCREENSHOTS/state-"+job.states.length+".png");await save();msg("Saved "+job.states.length+" extra states")}catch(e){msg(e.message)}finally{end()}};
record.onclick=async()=>{
 if(record.disabled)return;
 if(job?.base&&!confirm("Start a fresh recording? Download existing results first if needed."))return;
 begin();try{documentId=null;job={mode:"recording",version:chrome.runtime.getManifest().version,id:Date.now(),tabId,origin,status:"running",visual:visual.checked,base:null,states:[],images:{},errors:[],inventory:[],exploration:{},moduleResults:{}};
 job.base=await capture();if(!job.base.nodes?.length)throw Error("Empty base scan");await takeVisual("SCREENSHOTS/base.png");await REACheckpoint.save(job);buttons();
 msg("Recording active. Hover and open features one by one. Stop when done.");
 const result=await REARecord({limit:recordingLimit,capture,run:pageRun,waitReady,cancelled:()=>cancelled,onState:async state=>{await addState(state);buttons()},report:msg});
 job.exploration.recording=result;job.errors.push(...result.errors);job.status=result.errors.length||result.limitReached?"partial":cancelled?"recorded":"partial";await REACheckpoint.save(job);await exportZip();
 }catch(e){msg(e.message);if(job){job.status="interrupted";await save()}}finally{end()}
};
download.onclick=async()=>{begin();try{await exportZip()}catch(e){msg(e.message)}finally{end()}};
clear.onclick=async()=>{if(!confirm("Delete the saved local scan?"))return;begin();try{await REACheckpoint.clear();job=null;msg("Saved scan cleared")}catch(e){msg(e.message)}finally{end()}};
(async()=>{try{job=await REACheckpoint.load();documentId=job?.documentId||null;if(job?.status==="running"){job.status="interrupted";await save()}if(!Number.isInteger(tabId)||tabId<=0)throw Error("Invalid target tab");const t=await chrome.tabs.get(tabId);if(REATV.allowed(t.url)){origin=new URL(t.url).origin;authorized=true}else throw Error("Open a TradingView chart first");msg(job?.base?"Saved scan: "+job.status+". "+(Number.isInteger(job.nextStep)&&job.nextStep<stepNames.length?"Next: "+stepNames[job.nextStep]:"Start new or download saved ZIP."):"Ready")}catch(e){msg("Open extension from a website: "+e.message)}finally{buttons()}})();