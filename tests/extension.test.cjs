const assert=require("node:assert/strict");
const {chromium}=require("playwright");
const path=require("node:path");
const fs=require("node:fs");
const os=require("node:os");
(async()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),"rea-extension-"));const root=path.resolve(__dirname,"..");let context;try{
 context=await chromium.launchPersistentContext(dir,{channel:"chromium",headless:true,args:["--disable-extensions-except="+root,"--load-extension="+root]});
 const worker=context.serviceWorkers()[0]||await context.waitForEvent("serviceworker",{timeout:20000});
 const id=new URL(worker.url()).hostname;
 const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.goto("chrome-extension://"+id+"/popup.html?tab=0");
 await page.waitForFunction(()=>document.querySelector("#status").textContent.includes("Invalid target tab"));
 assert.equal(await page.locator("#start").isDisabled(),true);
 assert.equal(await page.locator("#next").isDisabled(),true);
 assert.equal(await page.locator("#module-list li").count(),15);
 assert.deepEqual(errors,[]);
 console.log("Installed extension startup and unauthorized target guards passed");
 }finally{if(context)await context.close();fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1});
