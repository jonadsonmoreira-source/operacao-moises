(function(){
  const storageKey='moises-workspace';
  const safeStorage={get(){try{return localStorage.getItem(storageKey)}catch(e){return null}},set(value){try{localStorage.setItem(storageKey,value)}catch(e){}}};
  function workspaceOf(member){return member?.moises_workspaces||member?.workspace||null}
  function routeFor(role){return role==='admin'?'painel.html?v=20260929-real-roas':role==='traffic_manager'?'gestor.html':'apresentacao.html'}
  async function memberships(db,userId){
    const {data,error}=await db.from('moises_workspace_members').select('workspace_id,role,moises_workspaces(id,name,slug,brand_name,accent_color,secondary_color,description,is_active)').eq('user_id',userId);
    if(error)throw error;
    return (data||[]).filter(m=>workspaceOf(m)?.is_active!==false);
  }
  function pendingConfig(id){
    if(!['b665f5d2-5ec6-4a9d-828a-a49b6b8e6aef','a6f3afd0-6687-4637-a159-d4858315c3a3'].includes(id))return null;
    // Empty UI state only: never persisted as historical results or business targets.
    return {configuration_pending:true,period_label:'Referência anterior não cadastrada',operating_days:0,base_spend:0,base_revenue:0,base_orders:0,base_leads:0,previous_spend:0,previous_revenue:0,budget:0,days:31,hours:24,retention:0,conversion:0,margin:0,ideal_daily_spend:0,max_daily_spend:0};
  }
  function requested(){const p=new URLSearchParams(location.search);return p.get('workspace')||safeStorage.get()}
  function choose(items){
    const wanted=requested();
    const chosen=items.find(m=>m.workspace_id===wanted||workspaceOf(m)?.slug===wanted)||items[0]||null;
    if(chosen)safeStorage.set(chosen.workspace_id);
    return chosen;
  }
  async function resolve(db,userId){const items=await memberships(db,userId),membership=choose(items);return{memberships:items,membership,workspace:workspaceOf(membership)}}
  function applyBrand(workspace){
    if(!workspace)return;
    const root=document.documentElement,accent=workspace.accent_color||'#f4589b',secondary=workspace.secondary_color||'#6d2ccf';
    root.style.setProperty('--brand-accent',accent);root.style.setProperty('--brand-secondary',secondary);root.style.setProperty('--pink',accent);root.style.setProperty('--purple',secondary);
    root.dataset.workspace=workspace.slug||'';
    ensureWorkspaceTheme();
    document.querySelectorAll('[data-workspace-brand]').forEach(n=>n.textContent=workspace.brand_name||workspace.name);
    document.querySelectorAll('[data-workspace-name]').forEach(n=>n.textContent=workspace.name||workspace.brand_name);
  }
  function workspaceUrl(path,id){const url=new URL(path,location.href);url.searchParams.set('workspace',id);if(url.pathname.endsWith('/painel.html'))url.searchParams.set('v','20260929-real-roas');return url.pathname.split('/').pop()+url.search}
  function wireSelector(node,items,current){
    if(!node)return;
    node.innerHTML=items.map(m=>{const w=workspaceOf(m);return `<option value="${m.workspace_id}">${w?.brand_name||w?.name||'Operação'}</option>`}).join('');
    node.value=current.workspace_id;
    node.addEventListener('change',()=>{safeStorage.set(node.value);location.assign(workspaceUrl(location.pathname,node.value))});
  }
  function wireLinks(id){document.querySelectorAll('a[data-workspace-link]').forEach(a=>a.href=workspaceUrl(a.getAttribute('href'),id))}
  function mediaCost(month,media,taxes=[],invoices=[],options={}){
    const monthDate=month.length===7?month+'-01':month;
    const amount=Number(media)||0,row=taxes.find(x=>x.month===monthDate);
    const previous=taxes.filter(x=>x.month<monthDate).sort((a,b)=>b.month.localeCompare(a.month))[0];
    const rate=row?(row.media_excludes_tax&&row.estimated_rate!=null?Number(row.estimated_rate):null):previous?.media_excludes_tax&&previous.estimated_rate!=null?Number(previous.estimated_rate):null;
    const monthInvoices=invoices.filter(x=>x.month===monthDate),confirmed=options.useInvoices!==false&&!!row?.invoices_complete&&monthInvoices.length>0;
    if(confirmed){
      const total=monthInvoices.reduce((sum,x)=>sum+(Number(x.invoice_total)||0),0);
      const hasBases=monthInvoices.every(x=>x.invoice_base!=null),base=hasBases?monthInvoices.reduce((sum,x)=>sum+(Number(x.invoice_base)||0),0):null;
      return{media:amount,total,tax:base===null?null:total-base,rate,source:'invoice',confirmed:true};
    }
    const tax=rate==null?0:Math.round(amount*rate)/100;
    return{media:amount,total:amount+tax,tax,rate,source:rate==null?'unadjusted':'estimate',confirmed:false};
  }
  function realRoas(revenue,month,media,taxes=[],invoices=[],options={}){const cost=mediaCost(month,media,taxes,invoices,options);return{...cost,roas:cost.total>0?(Number(revenue)||0)/cost.total:0}}

  function ensureWorkspaceTheme(){
    if(document.getElementById('moises-workspace-theme'))return;
    const style=document.createElement('style');
    style.id='moises-workspace-theme';
    style.textContent=`
html[data-workspace="beira-rio"]{
  --ink:#15323a;--muted:#627c82;--pink:#2f91a5;--purple:#164c63;--line:#cfe1e4;
}
html[data-workspace="beira-rio"] body{
  background:radial-gradient(circle at 90% 0,#d9f1f3,transparent 28%),linear-gradient(145deg,#fff,#f2faf9);
}
html[data-workspace="beira-rio"] body:before{background:radial-gradient(circle,#9edce2,transparent 68%)}
html[data-workspace="beira-rio"] body:after{background:radial-gradient(circle,#8bbac8,transparent 68%)}
html[data-workspace="beira-rio"] .brand h1{
  background-image:linear-gradient(110deg,var(--ink),#237b8e,#42afbf);
}
html[data-workspace="beira-rio"] .hero{
  background:linear-gradient(125deg,#3195a8,#1e697e 60%,#123f55);
  box-shadow:0 24px 70px #164c6330;
}
html[data-workspace="beira-rio"] .metric strong,
html[data-workspace="beira-rio"] .mini strong{color:#185f72}
html[data-workspace="beira-rio"] .presentation-button{
  background:linear-gradient(110deg,#3195a8,#164c63);
}
html[data-workspace="beira-rio"] .presentation{background:#071519}
html[data-workspace="beira-rio"] .presentation-bg{
  background:radial-gradient(circle at 76% 20%,#2d91a45c,transparent 31%),radial-gradient(circle at 15% 83%,#1f718542,transparent 28%),linear-gradient(145deg,#061216,#0d2d36 57%,#07191f);
}
html[data-workspace="beira-rio"][data-theme="dark"]{
  --ink:#f1fbfc;--muted:#aac2c7;--pink:#45b3c5;--purple:#278aa0;--line:#294953;
}
html[data-workspace="beira-rio"][data-theme="dark"] body{
  background:radial-gradient(circle at 92% 0,#164c63 0,transparent 32%),radial-gradient(circle at 4% 74%,#0d3843 0,transparent 30%),linear-gradient(145deg,#071216,#10232a 55%,#09191e);
}
html[data-workspace="beira-rio"][data-theme="dark"] body:before{background:radial-gradient(circle,#23798b,transparent 68%)}
html[data-workspace="beira-rio"][data-theme="dark"] body:after{background:radial-gradient(circle,#22586a,transparent 68%)}
html[data-workspace="beira-rio"][data-theme="dark"] .brand h1{
  background-image:linear-gradient(110deg,#fff,#a8e3e8,#4fb6c8);
}
html[data-workspace="beira-rio"][data-theme="dark"] .metric,
html[data-workspace="beira-rio"][data-theme="dark"] .card{
  background:#10242bdd;border-color:#294953;box-shadow:0 18px 48px #0005;
}
html[data-workspace="beira-rio"][data-theme="dark"] .metric:hover,
html[data-workspace="beira-rio"][data-theme="dark"] .card:hover{
  border-color:#397181;box-shadow:0 26px 65px #0007;
}
html[data-workspace="beira-rio"][data-theme="dark"] .metric strong,
html[data-workspace="beira-rio"][data-theme="dark"] .mini strong{color:#9edee6}
html[data-workspace="beira-rio"][data-theme="dark"] .mini{background:#153039;border-color:#315560}
html[data-workspace="beira-rio"][data-theme="dark"] .mini:hover{background:#193943}
html[data-workspace="beira-rio"][data-theme="dark"] .next-step{background:#0f252c;border-color:#294953}
html[data-workspace="beira-rio"][data-theme="dark"] .chart{
  background:repeating-linear-gradient(to top,transparent 0,transparent 40px,#76ced912 41px);
  border-color:#294953;
}
html[data-workspace="beira-rio"][data-theme="dark"] th,
html[data-workspace="beira-rio"][data-theme="dark"] td{border-color:#294953}
html[data-workspace="beira-rio"][data-theme="dark"] tbody tr:hover{background:#18343d}
html[data-workspace="beira-rio"][data-theme="dark"] .insight{
  background:linear-gradient(145deg,#15313a,#10262d);border-color:#294953;
}
html[data-workspace="beira-rio"][data-theme="dark"] .insight-empty{background:#132b33;color:#aac2c7}
html[data-workspace="beira-rio"][data-theme="dark"] .summary-section-title{color:#8ed9e2}
html[data-workspace="beira-rio"][data-theme="dark"] .actions a,
html[data-workspace="beira-rio"][data-theme="dark"] .theme-toggle,
html[data-workspace="beira-rio"][data-theme="dark"] .month-control{
  background:#102a32!important;color:#d7f4f6!important;border-color:#315560!important;
}

html[data-workspace="floripa"]{
  --ink:#17352f;--muted:#667e79;--pink:#23a36d;--purple:#11607a;--line:#cfe5dc;
}
html[data-workspace="floripa"] body{
  background:radial-gradient(circle at 90% 0,#dff5ea,transparent 28%),linear-gradient(145deg,#fff,#f3fbf8);
}
html[data-workspace="floripa"] body:before{background:radial-gradient(circle,#a9e5cb,transparent 68%)}
html[data-workspace="floripa"] body:after{background:radial-gradient(circle,#a9d8e3,transparent 68%)}
html[data-workspace="floripa"] .brand h1{
  background-image:linear-gradient(110deg,var(--ink),#178b61,#2489a0);
}
html[data-workspace="floripa"] .hero{
  background:linear-gradient(125deg,#32ad76,#187d79 60%,#11546e);
  box-shadow:0 24px 70px #11607a30;
}
html[data-workspace="floripa"] .metric strong,
html[data-workspace="floripa"] .mini strong{color:#176c58}
html[data-workspace="floripa"] .presentation-button{
  background:linear-gradient(110deg,#2aa971,#11607a);
}
html[data-workspace="floripa"] .presentation{background:#071713}
html[data-workspace="floripa"] .presentation-bg{
  background:radial-gradient(circle at 76% 20%,#2cab775c,transparent 31%),radial-gradient(circle at 15% 83%,#217d9142,transparent 28%),linear-gradient(145deg,#061510,#0c302b 57%,#08222a);
}
html[data-workspace="floripa"][data-theme="dark"]{
  --ink:#f2fcf8;--muted:#aac7bd;--pink:#4bce91;--purple:#3ca1b5;--line:#294f49;
}
html[data-workspace="floripa"][data-theme="dark"] body{
  background:radial-gradient(circle at 92% 0,#145b57 0,transparent 32%),radial-gradient(circle at 4% 74%,#0d4138 0,transparent 30%),linear-gradient(145deg,#061511,#102923 55%,#081c20);
}
html[data-workspace="floripa"][data-theme="dark"] body:before{background:radial-gradient(circle,#238b64,transparent 68%)}
html[data-workspace="floripa"][data-theme="dark"] body:after{background:radial-gradient(circle,#236c7a,transparent 68%)}
html[data-workspace="floripa"][data-theme="dark"] .brand h1{
  background-image:linear-gradient(110deg,#fff,#a9ead0,#67cad9);
}
html[data-workspace="floripa"][data-theme="dark"] .metric,
html[data-workspace="floripa"][data-theme="dark"] .card{
  background:#102a25dd;border-color:#294f49;box-shadow:0 18px 48px #0005;
}
html[data-workspace="floripa"][data-theme="dark"] .metric:hover,
html[data-workspace="floripa"][data-theme="dark"] .card:hover{
  border-color:#397d70;box-shadow:0 26px 65px #0007;
}
html[data-workspace="floripa"][data-theme="dark"] .metric strong,
html[data-workspace="floripa"][data-theme="dark"] .mini strong{color:#a4e8cf}
html[data-workspace="floripa"][data-theme="dark"] .mini{background:#15372f;border-color:#315d55}
html[data-workspace="floripa"][data-theme="dark"] .next-step{background:#0f2b25;border-color:#294f49}
html[data-workspace="floripa"][data-theme="dark"] .chart{border-color:#294f49}
html[data-workspace="floripa"][data-theme="dark"] .insight{
  background:linear-gradient(145deg,#15372f,#102b26);border-color:#294f49;
}
html[data-workspace="floripa"][data-theme="dark"] .summary-section-title{color:#91dfc3}
html[data-workspace="floripa"][data-theme="dark"] .actions a,
html[data-workspace="floripa"][data-theme="dark"] .theme-toggle,
html[data-workspace="floripa"][data-theme="dark"] .month-control{
  background:#102e29!important;color:#dcf7ed!important;border-color:#315d55!important;
}

/* outlet: isolated brand palette, light and dark. */
html[data-workspace="outlet"]{--ink:#321617;--muted:#806466;--line:#E9D3D1;--pink:#C62828;--purple:#861B24;--store-bright:#FF8882;--store-surface:#29181B}
html[data-workspace="outlet"] body{background:radial-gradient(circle at 90% 0,#F6DAD6,transparent 35%),linear-gradient(145deg,#fff,#FFF5F3)}
html[data-workspace="outlet"] body:before,html[data-workspace="outlet"] body:after{background:radial-gradient(circle,#F6DAD6,transparent 68%)}
html[data-workspace="outlet"] .brand h1{background-image:linear-gradient(110deg,#321617,#C62828,#861B24)}
html[data-workspace="outlet"] .hero,html[data-workspace="outlet"] .presentation-button{background:linear-gradient(125deg,#C62828,#861B24);color:#fff}
html[data-workspace="outlet"] .metric strong,html[data-workspace="outlet"] .mini strong{color:#861B24}
html[data-workspace="outlet"] .sales,html[data-workspace="outlet"] .strategy-progress{background:linear-gradient(125deg,#C62828,#861B24)}
html[data-workspace="outlet"] .presentation{background:#1C1012}
html[data-workspace="outlet"] .presentation-bg{background:radial-gradient(circle at 76% 20%,#C6282844,transparent 34%),linear-gradient(145deg,#1C1012,#29181B)}
html[data-workspace="outlet"] .deck-kicker,html[data-workspace="outlet"] .deck-slide h2 em{color:#FF8882}
html[data-workspace="outlet"] .deck-mega{background-image:linear-gradient(110deg,#fff,#FF8882);-webkit-background-clip:text;background-clip:text}
html[data-workspace="outlet"] .deck-lead{color:#F6DAD6}
html[data-workspace="outlet"] .deck-line,html[data-workspace="outlet"] .deck-dot{stroke:#FF8882}
html[data-workspace="outlet"] .deck-fill,html[data-workspace="outlet"] .deck-fill.current,html[data-workspace="outlet"] .deck-progress i{background:linear-gradient(90deg,#861B24,#FF8882)}
html[data-workspace="outlet"] .deck-ring{background:conic-gradient(#FF8882 calc(var(--value)*1%),#ffffff13 0)}
html[data-workspace="outlet"] .deck-ring:after{background:#1C1012}
html[data-workspace="outlet"] .deck-pill{color:#F6DAD6;border-color:#C6282866;background:#C6282822}
html[data-workspace="outlet"][data-theme="dark"]{--ink:#FFF5F3;--muted:#FF8882;--line:#861B24;--pink:#FF8882;--purple:#C62828}
html[data-workspace="outlet"][data-theme="dark"] body{background:radial-gradient(circle at 92% 0,#861B2466,transparent 36%),linear-gradient(145deg,#1C1012,#29181B)}
html[data-workspace="outlet"][data-theme="dark"] body:before,html[data-workspace="outlet"][data-theme="dark"] body:after{background:radial-gradient(circle,#C6282833,transparent 68%)}
html[data-workspace="outlet"][data-theme="dark"] .brand h1{background-image:linear-gradient(110deg,#fff,#F6DAD6,#FF8882)}
html[data-workspace="outlet"][data-theme="dark"] .metric,html[data-workspace="outlet"][data-theme="dark"] .card,html[data-workspace="outlet"][data-theme="dark"] .mini,html[data-workspace="outlet"][data-theme="dark"] .next-step,html[data-workspace="outlet"][data-theme="dark"] .insight{background:#29181B;border-color:#861B24}
html[data-workspace="outlet"][data-theme="dark"] .metric strong,html[data-workspace="outlet"][data-theme="dark"] .mini strong,html[data-workspace="outlet"][data-theme="dark"] .summary-section-title{color:#FF8882}
html[data-workspace="outlet"][data-theme="dark"] .chart,html[data-workspace="outlet"][data-theme="dark"] th,html[data-workspace="outlet"][data-theme="dark"] td{border-color:#861B24}
html[data-workspace="outlet"][data-theme="dark"] .actions a,html[data-workspace="outlet"][data-theme="dark"] .theme-toggle,html[data-workspace="outlet"][data-theme="dark"] .month-control,html[data-workspace="outlet"][data-theme="dark"] .workspace-control{background:#29181B!important;color:#F6DAD6!important;border-color:#861B24!important}
html[data-workspace="outlet"][data-theme="dark"] .workspace-control select,html[data-workspace="outlet"][data-theme="dark"] .month-control select{color:#FFF5F3}


/* morada: isolated brand palette, light and dark. */
html[data-workspace="morada"]{--ink:#39291F;--muted:#7B695B;--line:#DFD1C1;--pink:#A77456;--purple:#76523E;--store-bright:#DDBB97;--store-surface:#2A221C}
html[data-workspace="morada"] body{background:radial-gradient(circle at 90% 0,#F0E2D1,transparent 35%),linear-gradient(145deg,#fff,#F8F2E9)}
html[data-workspace="morada"] body:before,html[data-workspace="morada"] body:after{background:radial-gradient(circle,#F0E2D1,transparent 68%)}
html[data-workspace="morada"] .brand h1{background-image:linear-gradient(110deg,#39291F,#A77456,#76523E)}
html[data-workspace="morada"] .hero,html[data-workspace="morada"] .presentation-button{background:linear-gradient(125deg,#A77456,#76523E);color:#fff}
html[data-workspace="morada"] .metric strong,html[data-workspace="morada"] .mini strong{color:#76523E}
html[data-workspace="morada"] .sales,html[data-workspace="morada"] .strategy-progress{background:linear-gradient(125deg,#A77456,#76523E)}
html[data-workspace="morada"] .presentation{background:#1C1713}
html[data-workspace="morada"] .presentation-bg{background:radial-gradient(circle at 76% 20%,#A7745644,transparent 34%),linear-gradient(145deg,#1C1713,#2A221C)}
html[data-workspace="morada"] .deck-kicker,html[data-workspace="morada"] .deck-slide h2 em{color:#DDBB97}
html[data-workspace="morada"] .deck-mega{background-image:linear-gradient(110deg,#fff,#DDBB97);-webkit-background-clip:text;background-clip:text}
html[data-workspace="morada"] .deck-lead{color:#F0E2D1}
html[data-workspace="morada"] .deck-line,html[data-workspace="morada"] .deck-dot{stroke:#DDBB97}
html[data-workspace="morada"] .deck-fill,html[data-workspace="morada"] .deck-fill.current,html[data-workspace="morada"] .deck-progress i{background:linear-gradient(90deg,#76523E,#DDBB97)}
html[data-workspace="morada"] .deck-ring{background:conic-gradient(#DDBB97 calc(var(--value)*1%),#ffffff13 0)}
html[data-workspace="morada"] .deck-ring:after{background:#1C1713}
html[data-workspace="morada"] .deck-pill{color:#F0E2D1;border-color:#A7745666;background:#A7745622}
html[data-workspace="morada"][data-theme="dark"]{--ink:#F8F2E9;--muted:#DDBB97;--line:#76523E;--pink:#DDBB97;--purple:#A77456}
html[data-workspace="morada"][data-theme="dark"] body{background:radial-gradient(circle at 92% 0,#76523E66,transparent 36%),linear-gradient(145deg,#1C1713,#2A221C)}
html[data-workspace="morada"][data-theme="dark"] body:before,html[data-workspace="morada"][data-theme="dark"] body:after{background:radial-gradient(circle,#A7745633,transparent 68%)}
html[data-workspace="morada"][data-theme="dark"] .brand h1{background-image:linear-gradient(110deg,#fff,#F0E2D1,#DDBB97)}
html[data-workspace="morada"][data-theme="dark"] .metric,html[data-workspace="morada"][data-theme="dark"] .card,html[data-workspace="morada"][data-theme="dark"] .mini,html[data-workspace="morada"][data-theme="dark"] .next-step,html[data-workspace="morada"][data-theme="dark"] .insight{background:#2A221C;border-color:#76523E}
html[data-workspace="morada"][data-theme="dark"] .metric strong,html[data-workspace="morada"][data-theme="dark"] .mini strong,html[data-workspace="morada"][data-theme="dark"] .summary-section-title{color:#DDBB97}
html[data-workspace="morada"][data-theme="dark"] .chart,html[data-workspace="morada"][data-theme="dark"] th,html[data-workspace="morada"][data-theme="dark"] td{border-color:#76523E}
html[data-workspace="morada"][data-theme="dark"] .actions a,html[data-workspace="morada"][data-theme="dark"] .theme-toggle,html[data-workspace="morada"][data-theme="dark"] .month-control,html[data-workspace="morada"][data-theme="dark"] .workspace-control{background:#2A221C!important;color:#F0E2D1!important;border-color:#76523E!important}
html[data-workspace="morada"][data-theme="dark"] .workspace-control select,html[data-workspace="morada"][data-theme="dark"] .month-control select{color:#F8F2E9}

`;
    document.head.appendChild(style);
  }
  window.MoisesWorkspace={pendingConfig,memberships,resolve,choose,workspaceOf,routeFor,applyBrand,wireSelector,wireLinks,workspaceUrl,safeStorage,mediaCost,realRoas};
})();


