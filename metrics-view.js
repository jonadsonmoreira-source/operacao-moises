(function(root){
  'use strict';
  const money=n=>n==null?'—':n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  const multiple=n=>n==null?'—':n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'x';
  const number=n=>n==null?'—':n.toLocaleString('pt-BR');
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function text(id,value){const n=document.getElementById(id);if(n){for(const p of ['_counterFrame','_raf'])cancelAnimationFrame(n[p]);n.textContent=value;}}
  function label(id,value){const n=document.getElementById(id);if(n?.previousElementSibling)n.previousElementSibling.textContent=value;}
  function note(s){return s.cost.source==='invoice'?'Custo confirmado por notas':s.cost.source==='estimate'?`Tributos estimados em ${s.cost.rate.toLocaleString('pt-BR',{maximumFractionDigits:4})}%; notas pendentes`:'Gasto registrado; sem imposto adicional confirmado';}
  function period(s){return s.through?'01/'+s.month.slice(5)+' a '+s.through.split('-').reverse().join('/'):'Sem dias encerrados';}
  function status(s){return s.invalid||s.duplicate?'Dados inválidos ou duplicados: cálculo suspenso':!s.complete?'Há dias sem vendas ou mídia: indicadores cruzados suspensos':s.pendingReconciliation?'Faturamento oficial do extrato; diferença entre bases em investigação':'Registros completos no período';}
  function foot(s){return `${period(s)}. ${status(s)}. ${note(s)}. Faturamento da loja ÷ custo da mídia; não mede lucro nem atribui todas as vendas aos anúncios.`;}
  function executiveOpening(s){
    const month=new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(s.month+'-15T12:00:00Z'));
    const title=month.charAt(0).toUpperCase()+month.slice(1);
    if(!s.through)return {title:`${title} · aguardando fechamento do primeiro dia`,text:'Ainda não há um dia completo disponível para apresentar.'};
    if(s.closed)return {title:`${title} · fechamento do mês`,text:`Dados consolidados de ${period(s)}.`};
    const through=s.through.split('-').slice(1).reverse().join('/');
    return {title:`${title} · parcial até ${through}`,text:`Dados consolidados de ${period(s)}. O resultado de hoje ainda está em andamento e será incluído amanhã.`};
  }
  function mount(context,{admin=false}={}){
    function render(deck=false){
      const c=context();if(!c.month||!c.workspaceId)return null;
      const health=root.MoisesHealth?.report({...c,workspaces:[{id:c.workspaceId,name:document.querySelector('[data-workspace-brand]')?.textContent||'Esta loja'}]});
      const s=root.MoisesMetrics.summarize({...c,through:health?.through||c.through}),costNote=note(s);
      text(admin?'salesAccum':'salesTotal',money(s.revenue));text(admin?'salesDaysCount':'salesDays',period(s));
      text(admin?'mediaAccum':'mediaTotal',money(s.spend));text('mediaDays',period(s));text('mediaDaysCount',period(s));
      text('ordersTotal',number(s.orders));label('ordersTotal','Pedidos');
      text('ticket','ticket médio '+money(s.ticket??s.ticketEstimate));
      text(admin?'mediaWithTax':'taxTotal',money(s.cost.total));text('taxTotalCaption',costNote);text('mediaWithTaxText',costNote);
      label(admin?'mediaWithTax':'taxTotal',s.cost.source==='invoice'?'Custo da mídia confirmado':'Custo da mídia · estimativa');
      text('taxRoas',multiple(s.roas));text(admin?'taxRoasText':'taxRoasCaption',costNote+' · '+period(s));
      text(admin?'mediaRoas':'roas',multiple(s.roas));label('taxRoas','ROAS real');label(admin?'mediaRoas':'roas','ROAS real');if(!admin)label('salesTotal','Faturamento líquido');
      const ratioNode=document.getElementById(admin?'mediaRoas':'roas');if(ratioNode?.nextElementSibling)ratioNode.nextElementSibling.textContent=costNote+' · '+period(s);
      text('taxAmount',s.cost.tax==null?'—':money(s.cost.tax));text('taxStatus',costNote);text('taxStatusText',foot(s));
      text('taxSource',s.cost.source==='invoice'?'Notas conferidas':s.cost.source==='estimate'?'Estimativa':'Base fiscal pendente');text('taxAmountText',costNote);text('taxAmountCaption',costNote);text('taxExplanation',foot(s));
      text('salesProjection',money(s.projection));text('salesProjectionBasis',s.projection==null?'Aguardando dados completos':s.reconciliation?'Estimativa pela média diária do faturamento oficial':'Estimativa; médias separadas de domingos e demais dias');
      text('salesProjectionText',s.projection==null?'Projeção suspensa: base em conferência':'Estimativa; domingos incluídos');
      text('mediaProjection',money(s.mediaProjection==null?null:root.MoisesWorkspace.mediaCost(s.month,s.mediaProjection,c.taxes,c.invoices,{useInvoices:false}).total));
      text('mediaProjectionBasis','Estimativa pela média dos dias encerrados');text('mediaProjectionText','Estimativa pela média dos dias encerrados');
      const opening=executiveOpening(s);
      text('heroText',admin?foot(s):opening.text);text('readingText',foot(s));text('readingTitle',s.pendingReconciliation?'Resultado pelo extrato oficial':s.complete?'Resultado dos dias encerrados':'Base incompleta');
      if(!admin)text('heroTitle',opening.title);
      // A sales/media ratio cannot establish a causal budget saving or a safe cut.
      for(const id of admin?['currentMediaSaving','requiredMediaAtCurrentRoas','additionalSavingPotential','summaryPotential','summarySaving']:['saving','efficiency'])text(id,'—');
      text('savingDiagnosis','Sem previsão de economia validada');text('savingDiagnosisText','A relação entre vendas totais e mídia não prevê o efeito de reduzir anúncios.');
      text('additionalSavingText','Depende de teste e margem conferida');text('requiredMediaAtCurrentRoasText','Não é possível garantir faturamento a partir desta relação');
      text('matchedDaysRoas',multiple(s.roas));text('matchedDaysConfidence',period(s)+' · '+status(s));
      text('summaryRevenue',money(s.projection));text('summaryMedia',money(s.mediaProjection));text('summaryConfidence',status(s));
      text('summaryTitle','Resultado e qualidade dos registros');text('summaryText',foot(s));text('summaryAction','Confira margem, descontos e origem das vendas antes de decidir o investimento.');
      text('salesStatus',s.projection==null?'Projeção indisponível':'Estimativa de faturamento');text('salesStatusText',status(s));
      text('salesAvg',s.complete?money(s.revenue/s.end):'—');text('mediaAvg',s.complete?money(s.spend/s.end):'—');
      const target=c.target,goal=Number(target?.goal||0),remaining=s.days-s.end;
      text('goalSales',money(s.revenue));
      if(goal>0){text('goalMessage',`${(s.revenue/goal*100).toLocaleString('pt-BR',{maximumFractionDigits:1})}% da meta de ${money(goal)}.`);text('goalAction',s.revenueReliable&&s.revenue>=goal?`Meta alcançada: ${money(s.revenue-goal)} acima do objetivo.`:s.revenueReliable&&remaining>0?`Faltam ${money(Math.max(goal-s.revenue,0))}; média necessária de ${money(Math.max(goal-s.revenue,0)/remaining)} por dia restante do calendário.`:status(s));for(const [id,value] of [['goalPlusMarker',target.goal_plus],['goalPowerMarker',target.goal_power]]){const n=document.getElementById(id);if(n)n.hidden=Number(value)<=goal;}}
      text('goalNote','Projeção é estimativa; o vendido usa o extrato oficial.');
      text('salesNeededRest',s.revenueReliable&&remaining>0&&goal>0?money(Math.max(goal-s.revenue,0)/remaining):'—');
      if(admin){
        text('planMinimumSale','—');text('planFullTargetSale','—');text('planTitle','Planejamento, sem garantia de vendas');text('planText','Uma relação histórica entre vendas e mídia não determina quanto será vendido ao mudar a verba.');text('planAction','Valide margem, atendimento e resultado de testes antes de definir cortes.');
        text('economicText','Simulação baseada na margem e nos percentuais informados. Não prevê a queda de vendas causada por reduzir mídia.');
        label('baseConversion','Pedidos por 100 conversas');text('leadDelta','Cenário hipotético; não é uma previsão de vendas');
        const salesMap=new Map(c.sales.map(r=>[r.record_date,r]));
        const mediaMap=new Map(c.media.filter(r=>r.record_date>=s.month+'-01'&&r.record_date<=s.through).map(r=>[r.record_date,Number(r.media_spend)]));
        const history=document.getElementById('mediaHistory');if(history)history.innerHTML=[...mediaMap].sort(([a],[b])=>b.localeCompare(a)).map(([date,spend])=>{const sale=salesMap.get(date),pending=s.pendingReconciliation&&date>=s.reconciliation.period_start&&date<=s.reconciliation.period_end,cost=root.MoisesWorkspace.mediaCost(s.month,spend,c.taxes,c.invoices,{useInvoices:false}).total;return `<tr><td>${date.split('-').reverse().join('/')}</td><td>${money(spend)}</td><td>${sale?money(Number(sale.sales)):'Pendente'}</td><td>${pending?'Em conferência':sale&&cost>0?multiple(Number(sale.sales)/cost):'—'}</td></tr>`;}).join('');
      }
      if(!admin){
        const [y,m]=s.month.split('-').map(Number),previousMonth=new Date(Date.UTC(y,m-2,1)).toISOString().slice(0,7);
        const end=s.closed?root.MoisesMetrics.days(previousMonth):Math.min(s.end,root.MoisesMetrics.days(previousMonth));
        const previous=root.MoisesMetrics.summarize({...c,month:previousMonth,through:previousMonth+'-'+String(end).padStart(2,'0')});
        const comparable=s.revenueReliable&&previous.revenueReliable&&(s.closed||s.end===end),change=(v,base)=>base>0?(v/base-1)*100:null;
        const pct=n=>n==null?'—':n.toLocaleString('pt-BR',{maximumFractionDigits:1,signDisplay:'always'})+'%';
        const rd=comparable?change(s.revenue,previous.revenue):null,od=comparable?change(s.orders,previous.orders):null,md=comparable?change(s.cost.total,previous.cost.total):null,ed=comparable&&s.roas!=null?change(s.roas,previous.roas):null;
        s.comparable=comparable;s.previous=previous;s.revenueChange=rd;
        text('comparisonTitle','Comparação com o mesmo período anterior');
        [rd,od,md,ed].forEach((v,i)=>text(['revenueGoal','budgetGoal','revenueRemaining','budgetRemaining'][i],pct(v)));
        ['Faturamento','Pedidos','Custo de mídia','Vendas / mídia'].forEach((v,i)=>text(['revenueCompare','ordersCompare','mediaCompare','efficiencyCompare'][i],comparable?v+' contra o período anterior':'Aguardando base comparável'));
        text('efficiency',pct(ed));
      }
      if(s.pendingReconciliation){
        const history=document.getElementById('history');if(!admin&&history)for(const row of history.rows||[])if(row.cells.length>=5)row.cells[row.cells.length-1].textContent='Em conferência';
        const chart=document.getElementById('chart');if(chart)chart.setAttribute('aria-label','Valores diários ainda em conferência; o acumulado oficial usa o extrato.');
        const salesHistory=document.getElementById('salesHistory');if(admin&&salesHistory)for(const row of salesHistory.rows||[])if(row.cells.length>=4)row.cells[3].textContent='Em conferência';
      }
      if(!admin){
        const history=document.getElementById('history');if(history&&!s.closed){
          const sales=new Map(c.sales.map(r=>[r.record_date,r])),media=new Map(c.media.map(r=>[r.record_date,Number(r.media_spend)]));
          c.leads.filter(r=>r.source==='meta_messaging_conversation_started_7d'&&!r.is_partial).forEach(r=>media.set(r.record_date,Number(r.meta_spend)));
          history.innerHTML=Array.from({length:s.end},(_,i)=>{const date=s.month+'-'+String(s.end-i).padStart(2,'0'),sale=sales.get(date),spend=media.get(date),pending=s.pendingReconciliation&&date>=s.reconciliation.period_start&&date<=s.reconciliation.period_end;const dailyCost=spend==null?null:root.MoisesWorkspace.mediaCost(s.month,spend,c.taxes,c.invoices,{useInvoices:false}).total;return `<tr><td>${date.split('-').reverse().join('/')}</td><td>${sale?money(Number(sale.sales)):'Pendente'}</td><td>${spend==null?'Pendente':money(spend)}</td><td>${sale?number(Number(sale.orders)):'Pendente'}</td><td>${pending?'Em conferência':sale&&dailyCost>0?multiple(Number(sale.sales)/dailyCost):'—'}</td></tr>`;}).join('');
        }
      }
      document.getElementById('metricsAudit')?.remove();
      if(deck){const heading=document.querySelector('.deck-slide h2');if(heading)heading.textContent=s.month+' · '+(s.pendingReconciliation?'resultado pelo extrato':s.complete?'dias encerrados':'base em conferência');text('deckOpening',`${money(s.revenue)} em faturamento. ${foot(s)}`);text('deckSales',money(s.revenue));text('deckRoas',money(s.ticket??s.ticketEstimate));text('deckPointMedia','Vendas / mídia '+multiple(s.roas));text('deckConclusionText',foot(s));const slides=document.querySelectorAll('.deck-slide');if(slides[1])slides[1].hidden=!s.comparable;if(s.comparable){text('deckBaseSales',money(s.previous.revenue));text('deckCurrentSales',money(s.revenue));text('deckSalesDelta',(s.revenueChange>=0?'+':'')+s.revenueChange.toLocaleString('pt-BR',{maximumFractionDigits:1})+'% em faturamento contra o mesmo período anterior');}}
      if(!admin)root.MoisesDesign?.executive(c,s);
      return s;
    }
    return {render};
  }
  function renderGroup({month,memberships,sales,media,leads,taxes,invoices}){
    const initialStores=new Set(['b665f5d2-5ec6-4a9d-828a-a49b6b8e6aef','a6f3afd0-6687-4637-a159-d4858315c3a3']);
    const excluded=memberships.filter(m=>initialStores.has(m.workspace_id)&&![...sales,...media,...leads].some(r=>r.workspace_id===m.workspace_id&&r.record_date.slice(0,7)<=month));
    memberships=memberships.filter(m=>!excluded.includes(m));
    for(const m of excluded){const name=root.MoisesWorkspace.workspaceOf(m).brand_name||root.MoisesWorkspace.workspaceOf(m).name;for(const node of document.querySelectorAll('#stores .store, #paceChart .pace-row, #efficiencyChart .efficiency-row'))if(node.querySelector('h3,.pace-name strong,.efficiency-name strong')?.textContent===name)node.style.display='none';}
    const health=root.MoisesHealth?.report({month,workspaces:memberships.map(m=>({id:m.workspace_id,name:root.MoisesWorkspace.workspaceOf(m).brand_name||root.MoisesWorkspace.workspaceOf(m).name})),sales,media,leads});
    const entries=memberships.map(m=>({id:m.workspace_id,w:root.MoisesWorkspace.workspaceOf(m),s:root.MoisesMetrics.summarize({month,workspaceId:m.workspace_id,sales,media,leads,taxes,invoices,through:health?.through})}));
    const g=root.MoisesMetrics.group(entries.map(e=>e.s));
    text('revenue',money(g.revenue));text('media',money(g.cost));text('orders',number(g.orders));text('roas',multiple(g.roas));label('roas','ROAS real consolidado');label('revenue','Faturamento líquido');
    text('rawMedia',money(g.spend));text('taxTotal',money(entries.reduce((n,e)=>n+Number(e.s.cost.tax||0),0)));text('taxStatus',entries.every(e=>e.s.cost.confirmed)?'confirmado por notas':'estimado ou pendente por loja');
    text('averageTicket',money(g.ticket??g.ticketEstimate));label('averageTicket','Ticket médio');text('costPerOrder',money(g.costPerOrder));
    const pending=entries.some(e=>e.s.pendingReconciliation),p=entries[0]?.s;
    text('reading',p?period(p)+'. '+(g.complete?'Vendas e mídia presentes nos mesmos dias.':'Há datas pendentes em uma ou mais operações.'):'Sem operações');
    label('media',entries.every(e=>e.s.cost.confirmed)?'Custo da mídia confirmado':'Custo da mídia · estimativa');label('orders','Pedidos registrados');
    text('closingEyebrow',p?.closed?'Mês encerrado':'Mês em andamento');text('closingTitle',p?.closed?'Resultado dos registros do mês':'Resultado até o último dia encerrado');
    text('periodLabel',new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric'}).format(new Date(month+'-15T12:00:00'))+' · somente dias encerrados');text('closingStatus',g.complete?'Resultado pelo extrato':'Dados pendentes');
    if(health&&!health.complete&&health.through)text('closingTitle','Resultado disponível até '+health.through.split('-').reverse().join('/'));
    text('closingHeadline','Vendas / custo da mídia: '+multiple(g.roas));text('closingText','Relação entre totais da loja, sem atribuição de todas as vendas à mídia. Impostos estimados até conferir notas.');text('closingIntro','Faturamento realizado e mídia do mesmo período.');
    const [year,monthNumber]=month.split('-').map(Number),previousMonth=new Date(Date.UTC(year,monthNumber-2,1)).toISOString().slice(0,7);
    for(const entry of entries)entry.previousRevenue=root.MoisesReconciliation.sum(sales.filter(r=>r.workspace_id===entry.id&&r.record_date.startsWith(previousMonth+'-')),entry.id);
    const method=document.querySelector('.method-note');if(method&&entries.some(e=>e.s.reconciliation))method.textContent='Vendido até agora usa o extrato oficial. A projeção aplica a média diária do faturamento oficial ao total de dias do mês, incluindo domingos; é uma estimativa e não altera as vendas realizadas. Mês passado mostra a referência anterior.';
    const chartMax=Math.max(1,...entries.flatMap(e=>[e.s.revenue,e.s.projection||0,e.previousRevenue])),roasMax=Math.max(1,...entries.map(e=>e.s.roas||0));
    // Preserve the existing charts, bars, cards and workspace colors.
    for(const {id,w,s,previousRevenue} of entries){
      const name=w.brand_name||w.name;
      const card=[...document.querySelectorAll('#stores .store')].find(n=>n.querySelector('h3')?.textContent===name);
      if(card){const canc=root.MoisesCancelamentos?.DADOS?.[w.slug];const liquido=canc&&s.closed?Math.max(0,s.revenue-canc.posterior):s.revenue;const roasReal=s.cost.total>0&&s.revenueReliable?liquido/s.cost.total:null;const conv=s.leads>0&&s.ordersReliable?s.orders/s.leads*100:null;const grid=card.querySelector('.store-metrics');
        if(grid){grid.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';grid.innerHTML=[['Faturamento líquido',money(liquido)],['ROAS real',multiple(roasReal)],['Ticket médio',money(s.ticket??s.ticketEstimate)],['Conversão',conv==null?'—':conv.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'%'],['Custo / conversa',money(s.leads>0?s.cost.total/s.leads:null)],['Mídia / dia',money(s.end>0?s.cost.total/s.end:null)]].map(([l,v])=>`<div class="store-metric"><span>${l}</span><strong>${v}</strong></div>`).join('');}
        const caption=card.querySelector('.store-status');if(caption)caption.textContent=period(s)+(canc&&s.closed?' · bruto '+money(s.revenue):'');
      }
      const pace=[...document.querySelectorAll('#paceChart .pace-row')].find(n=>n.querySelector('.pace-name strong')?.textContent===name);
      if(pace){const projected=pace.querySelector('.pace-bar-row.projected');if(projected){projected.querySelector('strong').textContent=money(s.projection);const fill=projected.querySelector('.pace-fill');if(fill)fill.style.setProperty('--width',Math.min(100,s.projection/Math.max(...entries.map(e=>e.s.projection||e.s.revenue),1)*100)+'%');}const bars=pace.querySelectorAll('.pace-bar-row');[s.revenue,s.projection,previousRevenue].forEach((value,i)=>{const fill=bars[i]?.querySelector('.pace-fill');if(fill)fill.style.setProperty('--width',value==null?'0%':(value/chartMax*100)+'%');});const verdict=pace.querySelector('.pace-verdict strong');if(verdict)verdict.textContent=s.closed?'Resultado do mês':'Projeção pelo faturamento oficial';const caption=pace.querySelector('.pace-verdict span');if(caption)caption.textContent='Estimativa separada das vendas realizadas.';}
      const row=[...document.querySelectorAll('#efficiencyChart .efficiency-row')].find(n=>n.querySelector('.efficiency-name strong')?.textContent===name);
      if(row){row.querySelector('.efficiency-value strong').textContent=multiple(s.roas);row.querySelector('.efficiency-bar')?.style.setProperty('--width',((s.roas||0)/roasMax*100)+'%');row.querySelector('.efficiency-name span').textContent=period(s)+' · '+note(s);}
    }
    root.MoisesReconciliation.render(month,entries.map(e=>e.id),Object.fromEntries(entries.map(e=>[e.id,e.w.brand_name||e.w.name])));
    root.MoisesDesign?.group({entries,sales});
  }
  root.MoisesMetricsView={mount,renderGroup};
})(typeof window==='undefined'?globalThis:window);