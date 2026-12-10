globalThis.REATV=(()=>{
 function allowed(url){try{const u=new URL(url);return u.protocol==="https:"&&(u.hostname==="tradingview.com"||u.hostname.endsWith(".tradingview.com"))&&/^\/chart(?:\/|$)/.test(u.pathname)}catch{return false}}
 const modules=[
 ["base","Main chart UI","Keep the main chart visible."],
 ["toolbar","Top toolbar","Keep the main chart toolbar visible."],
 ["drawing","Drawing tools","Open the drawing tools menu."],
 ["timeframe","Timeframe","Open the timeframe dropdown."],
 ["chart-types","Chart types","Open the chart type dropdown."],
 ["indicators","Indicators","Open the indicators dialog."],
 ["settings","Chart settings","Open an accessible settings tab."],
 ["layouts","Multi-chart layouts","Open the layout menu."],
 ["replay","Bar Replay","Show accessible replay controls without placing trades."],
 ["sidebar","Right sidebar","Open a non-sensitive sidebar panel."],
 ["watchlist","Watchlist and alerts","Show only non-sensitive controls; do not create alerts."],
 ["scales","Price and time scales","Open a scale menu."],
 ["context","Context menus","Open the chart context menu."],
 ["tooltips","Tooltips and submenus","Hover over a chart control or open a submenu."],
 ["export","Combined ZIP","Export local results."]
 ].map(([id,name,instruction])=>({id,name,instruction}));
 function report(job){return modules.map((m,index)=>({id:m.id,name:m.name,status:job.moduleResults?.[m.id]?.status||"pending",captures:job.moduleResults?.[m.id]?.captures||0,attempts:job.moduleResults?.[m.id]?.attempts||0,evidence:job.moduleResults?.[m.id]?.evidence||null,index}))}
 function inspect(id,scan,base){
 const nodes=Array.isArray(scan?.nodes)?scan.nodes:[];
 const roles=new Set(nodes.map(n=>n.role));
 const labels=nodes.map(n=>[n.text,n.ariaLabel].filter(Boolean).join(" ")).join(" ").slice(0,100000);
 const patterns={drawing:/trend line|fibonacci|drawing|brush/i,timeframe:/\b(?:minutes?|hours?|days?|seconds?)\b/i,"chart-types":/candles|heikin ashi|renko|bars/i,indicators:/indicators|strategies/i,settings:/settings|scales|appearance/i,layouts:/layout|synchroniz/i,replay:/replay/i,sidebar:/watchlist|object tree|alerts/i,watchlist:/watchlist|alerts/i,scales:/price scale|time scale|logarithmic/i,context:/reset chart|context menu|copy price/i,tooltips:/tooltip/i};
 const overlay=["menu","dialog","listbox","tooltip"].some(x=>roles.has(x));
 const match=patterns[id]?.test(labels)||false;
 const baseline=new Set((base?.nodes||[]).map(n=>[n.role,n.text,n.ariaLabel].join("|")));const added=nodes.filter(n=>!baseline.has([n.role,n.text,n.ariaLabel].join("|")));const newLabels=added.map(n=>[n.text,n.ariaLabel].join(" ")).join(" ").slice(0,100000);const newMatch=patterns[id]?.test(newLabels)||false;const valid=nodes.length>0&&(id==="base"||id==="toolbar"||id==="tooltips"&&!!scan.tooltips?.some(t=>!(base?.tooltips||[]).some(b=>JSON.stringify([b.title,b.described,b.text])===JSON.stringify([t.title,t.described,t.text])))|| (base?newMatch:match));
 return {valid,match,newMatch,addedNodes:added.length,overlay,nodeCount:nodes.length,confidence:"heuristic-only"};
 }
 return {allowed,modules,report,inspect};
})();