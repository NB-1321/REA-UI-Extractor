globalThis.REAVisual=async function(tab){
  const [active]=await chrome.tabs.query({active:true,windowId:tab.windowId});
  if(active?.id!==tab.id)throw Error("Target tab is no longer active");
  const data=await chrome.tabs.captureVisibleTab(tab.windowId,{format:"png"});
  const [after]=await chrome.tabs.query({active:true,windowId:tab.windowId});
  if(after?.id!==tab.id)throw Error("Active tab changed during capture");
  const prefix="data:image/png;base64,";
  if(!data.startsWith(prefix))throw Error("Unexpected screenshot format");
  const raw=atob(data.slice(prefix.length));
  if(raw.length>12*1024*1024)throw Error("Screenshot exceeds 12 MB limit");
  return Uint8Array.from(raw,c=>c.charCodeAt(0));
};