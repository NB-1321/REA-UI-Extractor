globalThis.REAValidate=function(scan){
 const issues=[];
 if(!scan||!Array.isArray(scan.nodes)||!Array.isArray(scan.styles))return ["Missing nodes or styles"];
 const ids=new Set();
 for(const n of scan.nodes){
  if(!Number.isInteger(n.id)||ids.has(n.id))issues.push("Invalid or duplicate node ID");
  if(n.parent!==null&&!ids.has(n.parent))issues.push("Invalid parent reference");
  ids.add(n.id);
  if(n.styleId!==null&&(!Number.isInteger(n.styleId)||n.styleId<0||n.styleId>=scan.styles.length))issues.push("Invalid style reference");
  if(!n.rect||!["x","y","width","height"].every(k=>Number.isFinite(n.rect[k])))issues.push("Invalid geometry");
  for(const p of n.pseudo||[])if(p.styleId!==null&&(!Number.isInteger(p.styleId)||p.styleId<0||p.styleId>=scan.styles.length))issues.push("Invalid pseudo style reference");
  if(issues.length>=100)break;
 }
 return issues;
};
globalThis.REASummary=function(job){
 const all=[job.base,...(job.states||[]).map(s=>s.scan)].filter(Boolean);
 return {captures:all.length,elements:all.reduce((n,s)=>n+s.nodes.length,0),viewports:all.map(s=>s.viewport),styledElements:all.reduce((n,s)=>n+s.nodes.filter(x=>x.styleId!==null).length,0),missingStyles:all.reduce((n,s)=>n+s.nodes.filter(x=>x.styleId===null).length,0),truncatedCaptures:all.filter(s=>s.coverage?.truncated).length,validation:all.map((s,index)=>({index,issues:REAValidate(s)})),limitations:["Capture count is not percentage of all website states","Responsive information is observed viewport metadata, not automated emulation"]};
};