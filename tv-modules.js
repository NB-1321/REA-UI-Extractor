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
 function report(job){return modules.map((m,index)=>({id:m.id,name:m.name,status:job.moduleResults?.[m.id]?.status||"pending",captures:job.moduleResults?.[m.id]?.captures||0,index}))}
 return {allowed,modules,report};
})();