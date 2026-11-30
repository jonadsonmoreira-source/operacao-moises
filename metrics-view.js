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
  function status(s){return s.invalid||s.duplicate?'Dados inválidos ou duplicados: cálculo suspenso':!s.complete?'Há dias sem vendas ou mídia: indicadores cruzados suspensos':s.pendingReconciliation?'Acumulado pelo extrato; pedidos e valores de cada dia em conferência':'Registros completos no período';}
  function foot(s){return `${period(s)}. ${status(s)}. ${note(s)}. Faturamento da loja ÷ custo da mídia; não mede lucro nem atribui todas as vendas aos anúncios.`;}
  function mount(context,{admin=false}={}){
    function render(deck=false){
      const c=context(),s=root.MoisesMetrics.summarize(c),costNote=note(s);
      text(admin?'salesAccum':'salesTotal',money(s.revenue));text(admin?'salesDaysCount':'salesDays',period(s));
      text(admin?'mediaAccum':'mediaTotal',money(s.spend));text('mediaDays',period(s));text('mediaDaysCount',period(s));
      text('ordersTotal',number(s.orders));label('ordersTotal',s.pendingReconciliation?'Pedidos registrados · em conferência':'Pedidos');
      text('ticket',s.ordersReliable?'ticket médio '+money(s.ticket):'Ticket indisponível: pedidos em conferência');
      text(admin?'mediaWithTax':'taxTotal',money(s.cost.total));text('taxTotalCaption',costNote);text('mediaWithTaxText',costNote);
      label(admin?'mediaWithTax':'taxTotal',s.cost.source==='invoice'?'Custo da mídia confirmado':'Custo da mídia · estimativa');
      text('taxRoas',multiple(s.roas));text(admin?'taxRoasText':'taxRoasCaption',costNote+' · '+period(s));
      text(admin?'mediaRoas':'roas',multiple(s.roas));label('taxRoas','Vendas / custo da mídia');label(admin?'mediaRoas':'roas','Vendas / custo da mídia');
      const ratioNode=document.getElementById(admin?'mediaRoas':'roas');if(ratioNode?.nextElementSibling)ratioNode.nextElementSibling.textContent=costNote+' · '+period(s);
      text('taxAmount',s.cost.tax==null?'—':money(s.cost.tax));text('taxStatus',costNote);text('taxStatusText',foot(s));
      text('taxSource',s.cost.source==='invoice'?'Notas conferidas':s.cost.source==='estimate'?'Estimativa':'Base fiscal pendente');text('taxAmountText',costNote);text('taxAmountCaption',costNote);text('taxExplanation',foot(s));
      text('salesProjection',money(s.projection));text('salesProjectionBasis',s.projection==null?'Projeção suspensa: base em conferência':'Estimativa; médias separadas de domingos e demais dias');
      text('salesProjectionText',s.projection==null?'Projeção suspensa: base em conferência':'Estimativa; domingos incluídos');
      text('mediaProjection',money(s.mediaProjection==null?null:root.MoisesWorkspace.mediaCost(s.month,s.mediaProjection,c.taxes,c.invoices,{useInvoices:false}).total));
      text('mediaProjectionBasis','Estimativa pela média dos dias encerrados');text('mediaProjectionText','Estimativa pela média dos dias encerrados');
      text('heroText',foot(s));text('readingText',foot(s));text('readingTitle',s.pendingReconciliation?'Resultado pelo extrato; detalhes em conferência':s.complete?'Resultado dos dias encerrados':'Base incompleta');
      if(!admin)text('heroTitle',`${new Intl.DateTimeFormat('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(s.month+'-15T12:00:00Z'))} · ${s.pendingReconciliation?'resultado pelo extrato':s.complete?'resultado dos dias encerrados':'dados em conferência'}`);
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
      text('goalNote',s.projection==null?'Projeção suspensa enquanto a base está em conferência.':'Projeção é estimativa; não é venda realizada.');
      text('salesNeededRest',s.revenueReliable&&remaining>0&&goal>0?money(Math.max(goal-s.revenue,0)/remaining):'—');
      if(admin){
        text('planMinimumSale','—');text('planFullTargetSale','—');text('planTitle','Planejamento, sem garantia de vendas');text('planText','Uma relação histórica entre vendas e mídia não determina quanto será vendido ao mudar a verba.');text('planAction','Valide margem, atendimento e resultado de testes antes de definir cortes.');
        text('economicText','Simulação baseada na margem e nos percentuais informados. Não prevê a queda de vendas causada por reduzir mídia.');
        label('baseConversion','Pedidos por 100 conversas');text('leadDelta','Cenário hipotético; não é uma previsão de vendas');
        const salesMap=new Map(c.sales.map(r=>[r.record_date,r]));
        const mediaMap=new Map(c.media.filter(r=>r.record_date>=s.month+'-01'&&r.record_date<=s.through).map(r=>[r.record_date,Number(r.media_spend)]));
        const history=document.getElementById('mediaHistory');if(history)history.innerHTML=[...mediaMap].sort(([a],[b])=>b.localeCompare(a)).map(([date,spend])=>{const sale=salesMap.get(date),pending=s.pendingReconciliation&&date>=s.reconciliation.period_start&&date<=s.reconciliation.period_end,cost=root.MoisesWorkspace.mediaCost(s.month,spend,c.taxes,c.invoices,{useInvoices:false}).total;return `<tr><td>${date.split('-').reverse().join('/')}</td><td>${money(spend)}</td><td>${sale?money(Number(sale.sales)):'Pendente'}</td><td>${pending?'Em conferência':sale&&cost>0?multiple(Number(sale.sales)/cost):'—'}</td></tr>`;}).join('');
      }
      for(const id of ['revenueGoal','budgetGoal','revenueRemaining','budgetRemaining'])text(id,'—');
      for(const id of ['revenueCompare','ordersCompare','mediaCompare','efficiencyCompare'])text(id,'Comparação suspensa até validar os mesmos períodos e a conciliação diária.');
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
      let box=document.getElementById('metricsAudit');if(!box){box=document.createElement('p');box.id='metricsAudit';box.style.cssText='padding:18px;border:1px solid #b79b54;border-radius:12px;line-height:1.6';(document.querySelector(admin?'#c5':'main > .hero')||document.querySelector('main')).insertAdjacentElement('afterend',box);}box.textContent=foot(s);
      if(deck){const heading=document.querySelector('.deck-slide h2');if(heading)heading.textContent=s.month+' · '+(s.pendingReconciliation?'resultado pelo extrato':s.complete?'dias encerrados':'base em conferência');text('deckOpening',`${money(s.revenue)} em faturamento. ${foot(s)}`);text('deckSales',money(s.revenue));text('deckRoas',s.ordersReliable?money(s.ticket):'Em conferência');text('deckPointMedia','Vendas / mídia '+multiple(s.roas));text('deckConclusionText',foot(s));const slides=document.querySelectorAll('.deck-slide');if(slides[1])slides[1].hidden=true;}
      return s;
    }
    return {render};
  }
  function renderGroup({month,memberships,sales,media,leads,taxes,invoices}){
    const entries=memberships.map(m=>({id:m.workspace_id,w:root.MoisesWorkspace.workspaceOf(m),s:root.MoisesMetrics.summarize({month,workspaceId:m.workspace_id,sales,media,leads,taxes,invoices})}));
    const g=root.MoisesMetrics.group(entries.map(e=>e.s));
    text('revenue',money(g.revenue));text('media',money(g.cost));text('orders',number(g.orders));text('roas',multiple(g.roas));label('roas','Vendas / custo da mídia');
    text('rawMedia',money(g.spend));text('taxTotal',money(entries.reduce((n,e)=>n+Number(e.s.cost.tax||0),0)));text('taxStatus',entries.every(e=>e.s.cost.confirmed)?'confirmado por notas':'estimado ou pendente por loja');
    text('averageTicket',money(g.ticket));text('costPerOrder',money(g.costPerOrder));
    const pending=entries.some(e=>e.s.pendingReconciliation),p=entries[0]?.s;
    text('reading',p?period(p)+'. '+(g.complete?'Vendas e mídia presentes nos mesmos dias.':'Há datas pendentes em uma ou mais operações.'):'Sem operações');
    label('media',entries.every(e=>e.s.cost.confirmed)?'Custo da mídia confirmado':'Custo da mídia · estimativa');label('orders',pending?'Pedidos registrados · em conferência':'Pedidos registrados');
    text('closingEyebrow',p?.closed?'Mês encerrado':'Mês em andamento');text('closingTitle',p?.closed?'Resultado dos registros do mês':'Resultado até o último dia encerrado');
    text('periodLabel',month+' · somente dias encerrados');text('closingStatus',pending?'Conciliação diária pendente':g.complete?'Registros do período completos':'Dados pendentes');
    text('closingHeadline','Vendas / custo da mídia: '+multiple(g.roas));text('closingText','Relação entre totais da loja, sem atribuição de todas as vendas à mídia. Impostos estimados até conferir notas.');text('closingIntro','Faturamento realizado e mídia do mesmo período.');
    const cards=entries.map(({id,w,s})=>`<article class="store"><div class="store-head"><div><h3>${esc(w.brand_name||w.name)}</h3><span class="store-status">${esc(period(s))}</span></div><a href="./apresentacao.html?workspace=${encodeURIComponent(id)}&month=${month}">Visão executiva</a></div><div class="store-metrics">${[['Faturamento',money(s.revenue)],['Vendas / mídia',multiple(s.roas)],['Ticket médio',money(s.ticket)],['Projeção',money(s.projection)]].map(([k,v])=>`<div class="store-metric"><span>${k}</span><strong>${v}</strong></div>`).join('')}</div><div class="store-insight"><strong>${esc(status(s))}</strong><p>${esc(note(s))}</p></div></article>`).join('');document.getElementById('stores').innerHTML=cards;
    document.getElementById('efficiencyChart').innerHTML=entries.map(({w,s})=>`<div class="efficiency-row"><div class="efficiency-name"><strong>${esc(w.brand_name||w.name)}</strong><span>${esc(period(s))} · ${esc(note(s))}</span></div><div class="efficiency-value"><strong>${multiple(s.roas)}</strong></div></div>`).join('');
    document.getElementById('paceChart').innerHTML=entries.map(({w,s})=>`<div class="pace-row"><div class="pace-head"><div class="pace-name"><strong>${esc(w.brand_name||w.name)}</strong><span>${esc(status(s))}</span></div></div><p>Vendido: <strong>${money(s.revenue)}</strong> · Projeção: <strong>${money(s.projection)}</strong></p></div>`).join('');
    root.MoisesReconciliation.render(month,entries.map(e=>e.id),Object.fromEntries(entries.map(e=>[e.id,e.w.brand_name||e.w.name])));
  }
  root.MoisesMetricsView={mount,renderGroup};
})(typeof window==='undefined'?globalThis:window);
