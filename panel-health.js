(function(root){
  'use strict';
  const SOURCE='meta_messaging_conversation_started_7d';
  function today(now=new Date()) {const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));return `${p.year}-${p.month}-${p.day}`;}
  const date=(month,d)=>month+'-'+String(d).padStart(2,'0');
  const valid=(n,integer=false)=>n!==null&&n!==undefined&&n!==''&&Number.isFinite(Number(n))&&Number(n)>=0&&(!integer||Number.isInteger(Number(n)));
  function inspect({month,workspaces,sales=[],media=[],leads=[],now=new Date()}) {
    const current=today(now),[y,m]=month.split('-').map(Number),days=new Date(Date.UTC(y,m,0)).getUTCDate();
    const end=month<current.slice(0,7)?days:month===current.slice(0,7)?Number(current.slice(-2))-1:0;
    const stores=workspaces.map(w=>{
      const maps=[new Map(),new Map(),new Map()],duplicates=[],invalid=[];
      [sales,media,leads].forEach((rows,source)=>rows.filter(r=>(r.workspace_id===w.id||(!r.workspace_id&&workspaces.length===1))&&r.record_date>=month+'-01'&&r.record_date<=date(month,end)&&end>0).forEach(r=>{
        if(source===2&&(r.is_partial||r.source!==SOURCE))return;
        const key=r.record_date;if(maps[source].has(key))duplicates.push(key);maps[source].set(key,r);
        const ok=source===0?valid(r.sales)&&valid(r.orders,true):source===1?valid(r.media_spend):valid(r.meta_spend)&&valid(r.leads,true);
        if(!ok)invalid.push(key);
      }));
      const missing={sales:[],media:[],leads:[]};let prefix=0;
      for(let d=1;d<=end;d++){
        const key=date(month,d),sale=maps[0].has(key),ad=maps[1].has(key)||maps[2].has(key),lead=maps[2].has(key);
        if(!sale)missing.sales.push(key);if(!ad)missing.media.push(key);if(!lead)missing.leads.push(key);
        if(d===prefix+1&&sale&&ad)prefix=d;
      }
      if(duplicates.length||invalid.length)prefix=0;
      return {id:w.id,name:w.name,missing,duplicates,invalid,through:prefix?date(month,prefix):null,complete:end>0&&!duplicates.length&&!invalid.length&&Object.values(missing).every(a=>!a.length)};
    });
    const complete=stores.length>0&&stores.every(s=>s.complete);
    const yesterday=new Date(new Date(current+'T12:00:00Z').getTime()-86400000).toISOString().slice(0,10);
    const pendingDaily=stores.length>0&&stores.some(s=>Object.values(s.missing).some(a=>a.length))&&stores.every(s=>!s.duplicates.length&&!s.invalid.length&&Object.values(s.missing).every(a=>a.every(d=>d===yesterday)));
    return {month,end,stores,complete,pendingDaily,status:complete?'ok':pendingDaily||end===0?'pending':'warning',through:stores.length&&stores.every(s=>s.through)?stores.map(s=>s.through).sort()[0]:null};
  }
  const errors=new Set();let latest=null,checkedAt=null,timer;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const short=d=>d.split('-').slice(1).reverse().join('/');
  function node(){
    // Technical diagnostics belong to the protected administration, not meeting views.
    if(!root.location.pathname.endsWith('/painel.html')){document.getElementById('moisesHealth')?.remove();return null;}
    let box=document.getElementById('moisesHealth');if(box)return box;
    if(!document.body)return null;
    box=document.createElement('section');box.id='moisesHealth';box.setAttribute('aria-label','Saúde do painel');box.setAttribute('aria-live','polite');
    box.style.cssText='visibility:visible;position:relative;z-index:1;max-width:1220px;margin:10px auto;padding:8px 12px;border:1px solid #ffffff26;border-radius:10px;background:#17212b;color:#eef3f8;font:12px/1.5 system-ui;overflow-wrap:anywhere';
    const main=document.querySelector('main');if(main)main.prepend(box);else document.body.prepend(box);return box;
  }
  function draw(){
    const box=node();if(!box)return;
    const bad=errors.size>0,attention=latest?.status==='warning',pending=latest?.status==='pending';
    box.dataset.status=bad?'error':latest?latest.status:'checking';
    let title=bad?'Saúde do painel: falha detectada':attention?'Saúde do painel: atenção':pending?(latest.pendingDaily?'Aguardando atualização diária':'Ainda sem dias encerrados neste mês'):latest?'Cobertura dos dados conferida':'Verificando a saúde do painel…';
    let html='<strong>'+title+'</strong>';
    if(bad)html+='<p>'+[...errors].map(esc).join('<br>')+'</p>';
    if(latest){
      html+='<p>Período consultado: '+esc(latest.month)+(latest.end?' · dias 01 a '+latest.end:' · ainda sem dias encerrados')+'. '+(latest.through?'Vendas e mídia completas em todas as operações até '+short(latest.through)+'.':'Ainda não há um período inicial completo de vendas e mídia.')+'</p>';
      if(latest.pendingDaily)html+='<p>O dia de ontem será incluído na próxima atualização. Essa espera faz parte da rotina e não indica falha do sistema.</p>';
      if(!latest.complete&&latest.end>0)html+='<details'+(pending?'':' open')+'><summary>'+(pending?'Próxima atualização por loja':'Pendências por loja')+'</summary><ul>'+latest.stores.map(s=>{
        const gaps=Object.entries(s.missing).filter(([,v])=>v.length).map(([k,v])=>({sales:'vendas',media:'mídia',leads:'leads'}[k])+': '+v.slice(0,5).map(short).join(', ')+(v.length>5?' e mais '+(v.length-5)+' dia(s)':''));
        if(s.duplicates.length)gaps.push('registros duplicados');if(s.invalid.length)gaps.push('valores inválidos');
        return '<li><strong>'+esc(s.name)+'</strong> — '+esc(gaps.length?gaps.join(' · '):'fontes completas')+'</li>';
      }).join('')+'</ul></details>';
      html+='<p style="margin-bottom:0;font-size:12px">Ausência de registro não é venda zero. Este diagnóstico verifica cobertura, formato, duplicidades e falhas de execução; não confirma a contabilidade nem o acesso ao Gestão Central. Conferido às '+esc(checkedAt)+'.</p>';
    }
    const wasOpen=box.querySelector(':scope > details')?.open||false;
    box.innerHTML='<details'+(wasOpen?' open':'')+'><summary style="cursor:pointer">Diagnóstico técnico'+(bad||attention?' · verificar':'')+'</summary><div style="padding-top:12px">'+html+'</div></details>';
  }
  function fail(message){errors.add(message);draw();}
  function report(input){latest=inspect(input);checkedAt=new Date().toLocaleTimeString('pt-BR',{timeZone:'America/Sao_Paulo'});clearTimeout(timer);draw();return latest;}
  root.MoisesHealth={inspect,report,fail};
  if(typeof module!=='undefined')module.exports={inspect};
  if(typeof document!=='undefined'){
    root.addEventListener('error',()=>fail('Uma parte do painel não carregou ou encontrou um erro. Atualize a página; se persistir, os indicadores precisam de revisão.'),true);
    root.addEventListener('unhandledrejection',()=>fail('Uma consulta ou etapa do painel falhou. Os dados exibidos podem estar incompletos.'));
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',draw,{once:true});else draw();
    timer=setTimeout(()=>{if(!latest)fail('O carregamento não terminou em 20 segundos. A sessão, a conexão ou o serviço de dados precisam ser verificados.');},20000);
  }
})(typeof window==='undefined'?globalThis:window);

