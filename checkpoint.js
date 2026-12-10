globalThis.REACheckpoint=(()=>{
function db(){return new Promise((resolve,reject)=>{const req=indexedDB.open("rea-local",1);req.onupgradeneeded=()=>req.result.createObjectStore("jobs");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function transaction(mode,fn){const d=await db();try{return await new Promise((resolve,reject)=>{const tx=d.transaction("jobs",mode);const req=fn(tx.objectStore("jobs"));tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error("Transaction aborted"))})}finally{d.close()}}
return {save:job=>transaction("readwrite",s=>s.put(job,"latest")),load:()=>transaction("readonly",s=>s.get("latest")),clear:()=>transaction("readwrite",s=>s.delete("latest"))};
})();