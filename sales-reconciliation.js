(function(root){
  'use strict';
  let reports=[],defaultId=null;
  const date=r=>r.record_date||r.date;
  const money=n=>Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  async function load(db,ids){
    defaultId=ids.length===1?ids[0]:null;
    const result=await db.from('moises_sales_reconciliations').select('*').in('workspace_id',ids).order('period_end',{ascending:false});
    if(result.error){if(root.alert)root.alert('Não foi possível carregar a conferência dos extratos. Atualize a página.');throw new Error('Falha ao carregar conferência dos extratos.');}
    reports=result.data||[];
  }
  function active(month,id=defaultId){return reports.find(r=>r.workspace_id===id&&r.period_start.slice(0,7)===month);}
  function sum(rows,id=defaultId){
    const raw=rows.reduce((a,r)=>a+Number(r.sales||0),0);
    if(!rows.length)return raw;
    const month=date(rows[0]).slice(0,7),report=active(month,id);
    if(!report||rows.some(r=>date(r).slice(0,7)!==month))return raw;
    const dates=new Set(rows.map(date));
    // A partial range must never inherit the full monthly adjustment.
    if(!dates.has(report.period_end)||!report.daily_snapshot.filter(r=>Number(r.sales)>0).every(r=>dates.has(r.record_date)))return raw;
    const covered=rows.filter(r=>date(r)>=report.period_start&&date(r)<=report.period_end).reduce((a,r)=>a+Number(r.sales||0),0);
    return Math.round((raw-covered+Number(report.official_sales))*100)/100;
  }
  function render(month,ids,names={}){
    const selected=ids.map(id=>active(month,id)).filter(Boolean);
    let box=document.getElementById('salesReconciliation');
    if(!box){box=document.createElement('section');box.id='salesReconciliation';box.className='sales-reconciliation';const anchor=document.querySelector('main > .hero, .shell > .hero, #c5');(anchor||document.querySelector('main')||document.body).insertAdjacentElement(anchor?'afterend':'afterbegin',box);}
    box.hidden=!selected.length;if(!selected.length){document.querySelectorAll('.reconciliation-deck-note').forEach(n=>n.remove());return;}
    box.replaceChildren();
    const add=(tag,text,parent=box)=>{const n=document.createElement(tag);n.textContent=text;parent.append(n);return n;};
    add('h2','Atenção: diferença nas vendas');
    add('p','O faturamento acumulado usa o Extrato de Venda. Os registros diários e a quantidade de pedidos ainda estão em conferência. A diferença não representa uma perda confirmada: precisamos entender a causa.');
    for(const r of selected){const card=add('article',''),diff=Number(r.original_sales)-Number(r.official_sales);add('h3',names[r.workspace_id]||'Conferência da loja',card);add('strong',`${money(Math.abs(diff))} ${diff>=0?'a menos':'a mais'} no extrato`,card);add('p',`Antes na Moisés: ${money(r.original_sales)} · Extrato: ${money(r.official_sales)}`,card);add('p',`${r.period_start.split('-').reverse().join('/')} a ${r.period_end.split('-').reverse().join('/')} · ${r.status==='resolved'?'Conferência concluída':'Causa pendente de apuração'}`,card);}
    add('p','Os valores de cada dia foram preservados para investigação. Dias posteriores ao período conferido são somados separadamente. Projeções ficam suspensas até a conciliação diária.');
    for(const id of ['salesProjection','deckProjection','deckProjectedSales']){const n=document.getElementById(id);if(n){if(n._raf)cancelAnimationFrame(n._raf);n.textContent='Em conciliação';}}
    for(const id of ['salesProjectionBasis','salesProjectionText','goalNote','goalAction','salesStatusText']){const n=document.getElementById(id);if(n)n.textContent='O acumulado usa o extrato. A projeção e a análise do ritmo aguardam a conferência de cada dia.';}
    const status=document.getElementById('salesStatus');if(status)status.textContent='Conferência pendente';
    const slide=document.querySelector('#presentation .deck-slide');
    if(slide){let note=slide.querySelector('.reconciliation-deck-note');if(!note){note=document.createElement('aside');note.className='reconciliation-deck-note';slide.append(note);}const r=selected[0],difference=Number(r.original_sales)-Number(r.official_sales);note.textContent=`Conferência de vendas · ${money(Math.abs(difference))} ${difference>=0?'a menos':'a mais'} no extrato. Antes: ${money(r.original_sales)}. Extrato até ${r.period_end.split('-').reverse().join('/')}: ${money(r.official_sales)}. Causa em apuração.`;}
  }
  const api={load,active,sum,render};root.MoisesReconciliation=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
