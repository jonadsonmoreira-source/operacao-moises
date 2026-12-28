/* Operação Moisés — painel cirúrgico V11 (prévia local, 28/12/2026)
   V11: fechamento líquido de cancelamento (decisão do Jonadson:
   cancelado fora do total, número de cancelados em quadro à parte)
   + quadro Cancelamentos expansível e ranking no grupo. Sem contagem
   de pedidos cancelados, pedidos/ticket/conversão/CAC líquidos ficam
   pendentes, nunca estimados. V10: mistura Jow + toque Hextech.
   V9: saúde do mês animada — pulso dos dados diários, vitais com
   contagem e barra, diagnóstico em uma frase; gráfico de ticket mantido
   integral e com miniatura no cabeçalho fechado. Linguagem simples:
   "ponto", nunca sigla. V8: divulgação progressiva — primeira tela respirando (título, placar,
   saúde do mês, caminho até a meta); detalhe em seção expansível fechada
   por padrão, cabeçalho com o número principal. Apresentação expande tudo.
   Clone literal dos componentes do Jow Performance: header limpo,
   painel-título, team-pulse com pulse-cards de anatomia completa
   (avatar, lugar, nome, unidade, score, nota, progresso, stats),
   painéis do admin, tabela e auth compact. Conteúdo cirúrgico intacto:
   onde estamos, pra onde vai, quanto custou (imposto como linha),
   dia a dia. Camada reversível: remover cirurgico.css/js volta ao anterior. */
(function(){
  'use strict';
  function txt(id){var el=document.getElementById(id);return el?el.textContent.trim():'—'}
  function footer(){
    if(document.querySelector('.cir-footer'))return;
    var f=document.createElement('footer');f.className='cir-footer';
    f.innerHTML='<span><strong>Jow <span>Solutions</span></strong></span><span>Operação Moisés</span>';
    var shell=document.querySelector('main.shell');if(shell)shell.appendChild(f);
  }
  function topbar(){
    var top=document.querySelector('.top');if(!top)return;
    var brand=top.querySelector('.brand h1');
    if(brand&&!/cir-logo/.test(brand.innerHTML)){
      var t=brand.textContent.trim();
      brand.innerHTML=(/grupo/i.test(t)?'Visão do <span class="cir-logo-accent">Grupo</span>'
        :'Operação <span class="cir-logo-accent">Moisés</span>');
    }
    var pres=document.getElementById('startPresentation');
    if(pres)pres.textContent='Iniciar apresentação';
  }
  /* Anatomia do pulse-card do Jow, com conteúdo da Moisés */
  function pulseAnatomy(card,cfg){
    if(card.dataset.cirPulse)return;
    card.dataset.cirPulse='1';
    card.classList.add('pulse-card');
    if(cfg.heat)card.dataset.heat=cfg.heat;
    if(cfg.goal)card.dataset.goal='true';
    if(cfg.place)card.dataset.place=String(cfg.place);
    var scoreEl=cfg.scoreEl,noteEl=cfg.noteEl;
    var score=scoreEl?scoreEl.textContent:'—';
    var note=noteEl?noteEl.textContent:'';
    card.innerHTML=
      '<div class="rank-heading"><div class="jow-avatar" aria-hidden="true">'+cfg.avatar+'</div>'+
      '<div class="rank-name"><span class="rank-place">'+cfg.placeLabel+'</span>'+
      '<strong class="rank-person">'+cfg.name+'</strong><small class="muted">'+cfg.unit+'</small></div></div>'+
      '<div class="rank-summary"><strong data-cir-score>'+score+'</strong><span class="muted">'+cfg.suffix+'</span></div>'+
      '<p class="rank-note">'+cfg.note+'</p>'+
      (cfg.progress?'<div class="pulse-contacts"><span class="pulse-label">'+cfg.progress.label+'</span>'+
        '<div class="pulse-track" aria-hidden="true"><div class="pulse-fill" data-cir-fill style="--pulse-progress:'+cfg.progress.width+'"></div></div>'+
        '<span class="pulse-note" data-cir-progress-note>'+cfg.progress.note+'</span>'+
        (cfg.progress.note2?'<span class="pulse-note">'+cfg.progress.note2+'</span>':'')+'</div>':'')+
      '<div class="pulse-stats">'+cfg.stats.map(function(s){
        return '<div><span class="pulse-label">'+s[0]+'</span><strong data-cir-stat="'+s[2]+'">'+s[1]+'</strong>'+
          (s[3]?'<span class="pulse-note">'+s[3]+'</span>':'')+'</div>'}).join('')+'</div>';
    /* Valores vivos: os ids originais continuam atualizando via observer */
    function bind(el,selector){
      if(!el)return;
      var target=card.querySelector(selector);if(!target)return;
      var sync=function(){target.textContent=el.textContent};
      sync();new MutationObserver(sync).observe(el,{subtree:true,characterData:true,childList:true});
    }
    bind(scoreEl,'[data-cir-score]');
    cfg.stats.forEach(function(s){
      if(s[2])bind(document.getElementById(s[2]),'[data-cir-stat="'+s[2]+'"]');
    });
    if(note&&cfg.noteFromSpan){var n=card.querySelector('.rank-note');if(n)n.textContent=note}
  }
  function loja(){
    var main=document.querySelector('main.shell');if(!main)return;
    var hero=main.querySelector('.hero'),
        primary=main.querySelector('.executive-primary'),
        goal=document.getElementById('goalPath'),
        support=main.querySelector('.executive-support'),
        tax=main.querySelector('.tax-summary'),
        reading=main.querySelector('.simple-reading'),
        weekly=main.querySelector('.weekly-summary');
    if(!primary)return;
    if(weekly)weekly.hidden=true;
    if(tax)tax.hidden=true;
    var chartEl=document.getElementById('chart'),histEl=document.getElementById('history');
    var chart=chartEl?chartEl.closest('section.card'):null;
    var history=histEl?histEl.closest('section.card'):null;
    function rename(el,text){var h=el&&el.querySelector('h3');if(h)h.textContent=text}
    rename(support,'Mídia, conversas e retorno');
    rename(reading,'Projeção de fechamento');
    rename(history,'Registro diário');
    rename(chart,'Vendas x mídia por dia');
    if(goal)rename(goal,'O caminho até a meta');
    if(support&&tax&&!support.querySelector('.cir-tax-line')){
      var line=document.createElement('p');line.className='cir-tax-line';
      var sync=function(){
        line.innerHTML='Imposto da mídia (13,8304%): <strong>'+txt('taxAmount')+'</strong>'+
          (txt('taxAmountCaption')!=='—'?' · '+txt('taxAmountCaption'):'');
      };
      sync();new MutationObserver(sync).observe(tax,{subtree:true,characterData:true,childList:true});
      support.appendChild(line);
    }
    if(hero&&!hero.querySelector('.cir-controls')){
      var controls=document.createElement('div');controls.className='cir-controls';
      ['.workspace-control','.month-control'].forEach(function(sel){
        var el=main.querySelector('.top '+sel);if(el)controls.appendChild(el);
      });
      if(controls.children.length)hero.appendChild(controls);
    }
    /* Placar = team-pulse: 4 pulse-cards com anatomia completa */
    var metrics=primary.querySelectorAll('.metric');
    var cfgs=[
      {avatar:'R$',place:1,placeLabel:'Resultado do mês',name:'Faturamento',unit:txt('salesDays'),
       suffix:'acumulados',note:'Faturamento consolidado até ontem, rumo à meta.',heat:'hot',goal:true,
       progress:{label:'Progresso da meta',width:'0%',note:'Acompanhando o caminho até a meta'},
       stats:[['Ticket médio',txt('ticket').replace(/^ticket médio\s*/i,''),'',txt('ticket')],
              ['Pedidos',txt('ordersTotal'),'ordersTotal','pedidos no mês']]},
      {avatar:'#',placeLabel:'Vendas',name:'Pedidos',unit:'pedidos no mês',
       suffix:'pedidos',note:'Quantidade de pedidos fechados no mês.',heat:'warm',
       stats:[['Ticket médio',txt('ticket').replace(/^ticket médio\s*/i,''),'','por pedido'],
              ['Faturamento',txt('salesTotal'),'salesTotal','acumulado']]},
      {avatar:'◎',placeLabel:'Investimento',name:'Custo real da mídia',unit:'mídia com imposto de 13,8304%',
       suffix:'com imposto',note:'Gasto da Meta mais o imposto cobrado no saldo.',heat:'warming',
       stats:[['Gasto na Meta',txt('mediaTotal'),'mediaTotal','antes do imposto'],
              ['Imposto',txt('taxAmount'),'taxAmount','13,8304% sobre a mídia']]},
      {avatar:'×',placeLabel:'Eficiência',name:'Vendas / custo da mídia',unit:'retorno após o imposto',
       suffix:'de retorno',note:'Faturamento para cada R$ 1 de custo real.',heat:'hot',goal:true,
       stats:[['Eficiência',txt('efficiency'),'efficiency','contra a base anterior'],
              ['Projeção de vendas',txt('salesProjection'),'salesProjection','ritmo atual']]}
    ];
    metrics.forEach(function(m,i){
      var cfg=cfgs[i];if(!cfg)return;
      cfg.scoreEl=m.querySelector('strong');
      cfg.noteEl=m.querySelector('span');
      pulseAnatomy(m,cfg);
    });
    var goalFill=document.getElementById('goalFill');
    var firstFill=primary.querySelector('.pulse-fill');
    function syncGoal(){
      if(goalFill&&firstFill&&goalFill.style.width)
        firstFill.style.setProperty('--pulse-progress',goalFill.style.width);
    }
    syncGoal();
    if(goalFill)new MutationObserver(syncGoal).observe(goalFill,{attributes:true,attributeFilter:['style']});
    var pulse=document.createElement('section');pulse.className='cir-pulse';
    pulse.innerHTML='<h2>Resultado da loja <span class="pulse-month"></span></h2>'+
      '<p class="pulse-caption">Faturamento, pedidos, custo real da mídia e retorno. O placar do mês, sem rodeio.</p>';
    var monthSel=document.getElementById('monthSelector');
    function syncMonth(){
      var label=monthSel&&monthSel.selectedOptions&&monthSel.selectedOptions[0]
        ?monthSel.selectedOptions[0].textContent:'';
      pulse.querySelector('.pulse-month').textContent=label;
    }
    syncMonth();
    if(monthSel)monthSel.addEventListener('change',function(){setTimeout(syncMonth,0)});
    primary.classList.add('pulse-grid');
    pulse.appendChild(primary);
    var anchor=hero||main.firstElementChild;
    function place(node){if(node){anchor.after(node);anchor=node}}
    place(pulse);
    var healthSec=document.createElement('section');healthSec.className='card cir-health';
    healthSec.innerHTML='<h3>Saúde do mês</h3><p class="pulse-caption">Carregando ticket, conversão, CAC e projeção…</p>';
    var ticketSec=document.createElement('section');ticketSec.className='card cir-ticket';
    var funnelSec=document.createElement('section');funnelSec.className='card cir-funnel';
    var cacSec=document.createElement('section');cacSec.className='card cir-cac';
    var cancelSec=document.createElement('section');cancelSec.className='card cir-cancellations';
    var catSec=document.createElement('section');catSec.className='card cir-categories';
    place(healthSec);place(goal);
    place(ticketSec);place(funnelSec);place(cacSec);place(cancelSec);place(catSec);
    renderCancellations(cancelSec,window.__moisesCancellations||null);
    makeExpandable(cancelSec,'cancelamentos',cancelSec._cancelSummary);
    renderCategories(catSec,null);
    makeExpandable(catSec,'categorias','Coleta por item do pedido ainda não ligada');
    function fillV6(){
      var d=window.__moisesTicket;if(!d)return;
      var conv=null,ml=document.querySelector('#metaLeads .ml-card:nth-child(3) strong');
      if(ml)conv=parseBRL(ml.textContent);
      var prevMedia=sumRows(d.previous).media;
      d.cac={costReal:parseBRL(txt('taxTotal')),prevCostReal:prevMedia?prevMedia*1.138304:null,conversations:conv};
      renderTicket(ticketSec,d);cacSec._ticketCalc=ticketSec._ticketCalc;
      funnelSec._ticketCalc=ticketSec._ticketCalc;
      renderFunnel(funnelSec,d,window.__moisesLeads);renderCAC(cacSec,d);
      renderHealth(healthSec,d,window.__moisesLeads);
      var c=ticketSec._ticketCalc,f=funnelSec._funnelCalc;
      var dT=c.ticket&&c.prevTicket?(c.ticket/c.prevTicket-1)*100:null;
      var dCac=c.cacVal&&c.cacPrev?(c.cacVal/c.cacPrev-1)*100:null;
      var dpp=f&&f.conversion!=null&&f.prevConversion!=null?f.conversion-f.prevConversion:null;
      makeExpandable(ticketSec,'ticket',brl(c.ticket)+' de ticket médio · '+pct(dT)+' vs mês anterior '+ticketSpark(c));
      makeExpandable(funnelSec,'funil',f?pct1(f.conversion)+' de conversão'+(dpp!=null?' · '+pontos(dpp)+' vs mês anterior':''):'');
      makeExpandable(cacSec,'cac',brl(c.cacVal)+' por pedido · '+pct(dCac)+' vs mês anterior');
      makeExpandable(catSec,'categorias',catSec._catSummary);
      makeExpandable(reading,'projecao',summaryOf(reading));
      makeExpandable(support,'midia',summaryOf(support));
      makeExpandable(history,'registro',summaryOf(history));
    }
    fillV6();document.addEventListener('moises-ticket-data',fillV6);
    document.addEventListener('moises-leads-data',fillV6);
    place(reading);place(support);
    makeExpandable(reading,'projecao',summaryOf(reading));
    makeExpandable(support,'midia',summaryOf(support));
    var leadsPlaced=false;
    function placeLeads(){
      var leads=document.getElementById('metaLeads');
      if(leads&&!leadsPlaced&&support){support.after(leads);leadsPlaced=true;
        makeExpandable(leads,'leads',summaryOf(leads))}
    }
    placeLeads();
    new MutationObserver(placeLeads).observe(main,{childList:true});
    place(chart);place(history);
    makeExpandable(chart,'grafico','Vendas e mídia dia a dia no mês');
    makeExpandable(history,'registro',summaryOf(history));
    main.querySelectorAll(':scope > .grid').forEach(function(g){if(!g.children.length)g.remove()});
  }
  function grupo(){
    var hero=document.querySelector('.hero');
    var month=document.querySelector('.top .month-control');
    if(hero&&month&&!hero.querySelector('.cir-controls')){
      var controls=document.createElement('div');controls.className='cir-controls';
      controls.appendChild(month);hero.appendChild(controls);
    }
    /* Lojas = pulse-cards do placar da equipe, com lugar e stats */
    function cards(){
      var stores=document.querySelectorAll('.stores .store');
      var heats=['hot','warm','warming','warm','warming','hot'];
      stores.forEach(function(s,i){
        if(s.dataset.cirPulse)return;
        var name=(s.querySelector('h3')||{}).textContent||'Loja';
        var city=(s.querySelector('.store-head small')||{}).textContent||'';
        var status=(s.querySelector('.store-status')||{}).textContent||'';
        var link=s.querySelector('.store-head a');
        var vals={};
        s.querySelectorAll('.store-metric').forEach(function(m){
          var k=(m.querySelector('span')||{}).textContent||'';
          vals[k]=(m.querySelector('strong')||{}).textContent||'—';
        });
        var insight=(s.querySelector('.store-insight p')||{}).textContent||'';
        var insightTitle=(s.querySelector('.store-insight strong')||{}).textContent||'';
        s.dataset.cirPulse='1';s.classList.add('pulse-card');
        s.dataset.heat=heats[i%heats.length];
        if(i===0)s.dataset.place='1';
        s.innerHTML=
          '<div class="rank-heading"><div class="jow-avatar" aria-hidden="true">'+name.trim().charAt(0)+'</div>'+
          '<div class="rank-name"><span class="rank-place">'+(i+1)+'º lugar</span>'+
          '<strong class="rank-person">'+name+'</strong><small class="muted">'+city+'</small></div></div>'+
          '<div class="rank-summary"><strong>'+(vals['Faturamento']||'—')+'</strong><span class="muted">de faturamento</span></div>'+
          '<p class="rank-note">'+(insightTitle||status)+'</p>'+
          '<div class="pulse-contacts"><span class="pulse-label">Projeção de fechamento</span>'+
          '<div class="pulse-track" aria-hidden="true"><div class="pulse-fill" style="--pulse-progress:100%"></div></div>'+
          '<span class="pulse-note">'+(vals['Projeção']||'—')+' projetados no ritmo atual</span>'+
          '<span class="pulse-note">'+status+'</span></div>'+
          '<div class="pulse-stats">'+
          '<div><span class="pulse-label">Vendas / custo da mídia</span><strong>'+(vals['Vendas / custo da mídia']||'—')+'</strong><span class="pulse-note">retorno após o imposto</span></div>'+
          '<div><span class="pulse-label">Ticket médio</span><strong>'+(vals['Ticket médio']||'—')+'</strong><span class="pulse-note">por pedido</span></div>'+
          '<div><span class="pulse-label">Leitura</span><strong>'+(insight?'—':'—')+'</strong><span class="pulse-note">'+insight+'</span></div>'+
          '</div>'+(link?'<p style="margin-top:12px"><a href="'+link.getAttribute('href')+'">Visão executiva</a></p>':'');
      });
    }
    cards();
    var stores=document.getElementById('stores');
    var rankTicket=document.createElement('section');rankTicket.className='card cir-rank-ticket';
    var rankConv=document.createElement('section');rankConv.className='card cir-rank-conv';
    var rankCac=document.createElement('section');rankCac.className='card cir-rank-cac';
    var rankCancel=document.createElement('section');rankCancel.className='card cir-rank-cancel';
    rankTicket.dataset.cirExpandable='rank-ticket';
    rankConv.dataset.cirExpandable='rank-conversao';
    rankCac.dataset.cirExpandable='rank-cac';
    rankCancel.dataset.cirExpandable='rank-cancelamentos';
    if(stores&&stores.parentNode){stores.parentNode.after(rankCancel);stores.parentNode.after(rankCac);stores.parentNode.after(rankConv);stores.parentNode.after(rankTicket)}
    function rankConversion(detail){
      var d=detail||window.__moisesLeads;if(!d||!d.byStore)return;
      renderRanking(rankConv,'Ranking de % de conversão',
        d.byStore.map(function(x){return{name:x.name,value:x.conversion,
          note:num(x.orders)+' pedidos ÷ '+num(x.conversations)+' conversas nas mesmas datas'}}),
        function(v){return v==null?'—':v.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%'},
        'Pedidos por 100 conversas, mesma fórmula do fechamento. Relação de volumes, não conversão individual.');
    }
    renderCancellationRanking(rankCancel,window.__moisesCancellationsByStore||null);
    rankConversion();
    document.addEventListener('moises-leads-data',function(e){rankConversion(e.detail)});
    ['closing','efficiency','pace'].forEach(function(id){
      var el=document.getElementById(id)||document.querySelector('.'+id);
      if(el)makeExpandable(el,'grupo-'+id,summaryOf(el));
    });
    function rankings(){
      var items=[];
      document.querySelectorAll('.stores .store').forEach(function(s){
        var name=(s.querySelector('.rank-person')||{}).textContent||'Loja';
        var stats={};s.querySelectorAll('.pulse-stats > div').forEach(function(d){
          stats[(d.querySelector('.pulse-label')||{}).textContent]=(d.querySelector('strong')||{}).textContent});
        var ticket=parseBRL(stats['Ticket médio']),roas=parseBRL(stats['Vendas / custo da mídia']);
        items.push({name:name,ticket:ticket,cac:ticket&&roas?ticket/roas:null});
      });
      renderRanking(rankTicket,'Ranking de ticket médio',items.map(function(x){return{name:x.name,value:x.ticket}}),brl,'Quem vende mais por pedido no grupo.');
      renderRanking(rankCac,'Ranking de CAC de mídia',items.map(function(x){return{name:x.name,value:x.cac,note:'custo real da mídia por pedido'}}),brl,'Menor CAC primeiro: custo real da mídia (com imposto) por pedido. Sem outros custos; pedido não é necessariamente cliente novo.');
    }
    rankings();
    if(stores)new MutationObserver(function(){cards();rankings()}).observe(stores,{childList:true});
  }
  /* ===== V6: ticket médio completo + CAC de mídia + categorias (prévia) ===== */
  function brl(v){return v==null||!isFinite(v)?'—':v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
  function brl0(v){return v==null||!isFinite(v)?'—':'R$ '+Math.round(v).toLocaleString('pt-BR')}
  function pct(v,d){return v==null||!isFinite(v)?'—':(v>0?'+':'')+v.toLocaleString('pt-BR',{minimumFractionDigits:d==null?1:d,maximumFractionDigits:d==null?1:d})+'%'}
  function num(v){return v==null||!isFinite(v)?'—':Math.round(v).toLocaleString('pt-BR')}
  function parseBRL(t){if(!t)return null;var m=String(t).replace(/\./g,'').replace(',','.').match(/-?\d+(\.\d+)?/);return m?parseFloat(m[0]):null}
  function sumRows(rows,maxDay){var s={sales:0,orders:0,media:0,days:0};
    (rows||[]).forEach(function(r){var d=Number(String(r.date).slice(8,10));
      if(maxDay&&d>maxDay)return;s.sales+=Number(r.sales)||0;s.orders+=Number(r.orders)||0;
      s.media+=Number(r.media)||0;if((Number(r.sales)||0)>0)s.days++});return s}
  function operatingDays(month){if(!month)return 27;var p=month.split('-').map(Number);
    var total=new Date(Date.UTC(p[0],p[1],0)).getUTCDate(),n=0;
    for(var d=1;d<=total;d++)if(new Date(Date.UTC(p[0],p[1]-1,d)).getUTCDay()!==0)n++;return n}
  /* V10: UMA projeção de faturamento no painel inteiro — método oficial
     já testado (metrics.js/grupo.html): médias separadas de domingos e
     demais dias, zero confirmado abaixa a média, dia faltante suspende.
     Antes a saúde extrapolava só dias com venda (R$ 1.013.078) e o resto
     mostrava outro ritmo (R$ 939 mil): dois números, uma reunião confusa. */
  function forecastSales(rows,month){
    if(!month||!rows||!rows.length)return null;
    var p=month.split('-').map(Number),total=new Date(Date.UTC(p[0],p[1],0)).getUTCDate();
    var byDay={},through=0;
    rows.forEach(function(r){var d=Number(String(r.date).slice(8,10));
      if(d>=1&&d<=total){byDay[d]=Number(r.sales)||0;through=Math.max(through,d)}});
    if(!through)return null;
    for(var d=1;d<=through;d++)if(!(d in byDay))return null;
    var result=0;
    [false,true].forEach(function(sunday){
      var isSun=function(d){return new Date(Date.UTC(p[0],p[1]-1,d)).getUTCDay()===0};
      var obs=[],rem=[];
      for(var d=1;d<=through;d++)if(isSun(d)===sunday)obs.push(d);
      for(var d=through+1;d<=total;d++)if(isSun(d)===sunday)rem.push(d);
      result+=obs.reduce(function(n,d){return n+byDay[d]},0);
      if(rem.length&&obs.length)
        result+=obs.reduce(function(n,d){return n+byDay[d]},0)/obs.length*rem.length;
    });
    return result;
  }
  function computeTicket(data){
    var cur=sumRows(data.current),maxDay=0;
    (data.current||[]).forEach(function(r){maxDay=Math.max(maxDay,Number(String(r.date).slice(8,10)))});
    var prev=sumRows(data.previous,maxDay||null);
    var t=cur.orders?cur.sales/cur.orders:null,tp=prev.orders?prev.sales/prev.orders:null;
    var op=operatingDays(data.month);
    var projOrders=cur.days?cur.orders/cur.days*op:cur.orders;
    var goal=Number(data.goal)||0;
    var implied=goal&&projOrders?goal/projOrders:null;
    var remOrders=projOrders-cur.orders;
    var needed=goal&&remOrders>0?Math.max(0,(goal-cur.sales)/remOrders):null;
    var effOrders=(cur.orders-prev.orders)*(tp||0);
    var effTicket=cur.orders*((t||0)-(tp||0));
    var daily=(data.current||[]).filter(function(r){return (Number(r.orders)||0)>0})
      .map(function(r){return{date:r.date,day:Number(String(r.date).slice(8,10)),
        sales:Number(r.sales)||0,orders:Number(r.orders)||0,
        ticket:(Number(r.sales)||0)/(Number(r.orders)||1)}});
    var enough=daily.filter(function(d){return d.orders>=3});
    var pool=enough.length?enough:daily;
    var best=pool.slice().sort(function(a,b){return b.ticket-a.ticket})[0]||null;
    var worst=pool.slice().sort(function(a,b){return a.ticket-b.ticket})[0]||null;
    var weeks={};daily.forEach(function(d){var w=Math.ceil(d.day/7);
      weeks[w]=weeks[w]||{sales:0,orders:0};weeks[w].sales+=d.sales;weeks[w].orders+=d.orders});
    var cac=data.cac||{};
    var cacVal=cac.costReal&&cur.orders?cac.costReal/cur.orders:null;
    var cacPrev=cac.prevCostReal&&prev.orders?cac.prevCostReal/prev.orders:null;
    var projSales=forecastSales(data.current,data.month);
    var prevMonth=null;
    if(data.month){var mp=data.month.split('-').map(Number);
      var pd=new Date(Date.UTC(mp[0],mp[1]-2,1));
      prevMonth=pd.getUTCFullYear()+'-'+String(pd.getUTCMonth()+1).padStart(2,'0')}
    var prevProjSales=forecastSales(data.previous,prevMonth);
    return{cur:cur,prev:prev,ticket:t,prevTicket:tp,maxDay:maxDay,projOrders:projOrders,
      opDays:op,projSales:projSales,prevProjSales:prevProjSales,
      goal:goal,implied:implied,needed:needed,remOrders:remOrders,
      effOrders:effOrders,effTicket:effTicket,daily:daily,best:best,worst:worst,
      enough:enough.length>0,weeks:weeks,cac:cac,cacVal:cacVal,cacPrev:cacPrev};
  }
  function mini(label,value,note){return '<div class="mini"><small>'+label+'</small><strong>'+value+'</strong><span>'+note+'</span></div>'}
  function renderTicket(el,data){
    if(!el)return;var c=computeTicket(data);
    var dTicket=c.ticket&&c.prevTicket?(c.ticket/c.prevTicket-1)*100:null;
    var maxDaily=Math.max.apply(null,c.daily.map(function(d){return d.ticket}).concat([1]));
    var bars=c.daily.map(function(d){
      var cls=c.best&&d.date===c.best.date?' is-best':(c.worst&&d.date===c.worst.date?' is-worst':'');
      return '<div class="cir-day'+cls+'" title="'+d.day+' · '+brl(d.ticket)+' · '+d.orders+' pedidos · '+brl0(d.sales)+'">'+
        '<div class="cir-day-bar" style="height:'+Math.max(4,d.ticket/maxDaily*100)+'%"></div><span>'+d.day+'</span></div>'}).join('');
    var weekChips=Object.keys(c.weeks).sort().map(function(w){var s=c.weeks[w];
      return '<div class="cir-week"><small>Semana '+w+'</small><strong>'+brl(s.orders?s.sales/s.orders:null)+'</strong><span>'+s.orders+' pedidos</span></div>'}).join('');
    var maxEff=Math.max(Math.abs(c.effOrders),Math.abs(c.effTicket),1);
    function effRow(label,val,note){return '<div class="cir-eff"><div class="cir-eff-head"><span>'+label+'</span><strong>'+(val>=0?'+ ':'− ')+brl0(Math.abs(val))+'</strong></div>'+
      '<div class="pulse-track"><div class="pulse-fill" style="--pulse-progress:'+(Math.abs(val)/maxEff*100)+'%"></div></div><span class="pulse-note">'+note+'</span></div>'}
    var sim=[100,250,500].map(function(x){
      return mini('Se o ticket subir '+brl0(x),'+ '+brl0(x*c.projOrders),
        'no mês, mantendo '+num(c.projOrders)+' pedidos projetados')}).join('');
    el.innerHTML='<h3>Ticket médio <span class="cir-tag">foco da reunião</span></h3>'+
      '<p class="pulse-caption">Faturamento = pedidos × ticket. A mídia traz pedido; ticket é venda bem feita na loja.</p>'+
      '<div class="plan">'+
      mini('Ticket médio do mês',brl(c.ticket),num(c.cur.orders)+' pedidos · '+brl0(c.cur.sales)+' acumulados')+
      mini('Vs mês anterior (mesmo período)',pct(dTicket),brl(c.prevTicket)+' até o dia '+(c.maxDay||'—')+' do mês passado')+
      mini('Ticket implícito da meta',brl(c.implied),c.goal?'meta '+brl0(c.goal)+' ÷ '+num(c.projOrders)+' pedidos projetados':'sem meta cadastrada no mês')+
      mini('Ticket necessário daqui pra frente',brl(c.needed),c.goal&&c.remOrders>0?'nos '+num(c.remOrders)+' pedidos restantes pra bater a meta':'meta já batida ou sem pedidos restantes')+
      '</div>'+
      '<h4 class="cir-sub">De onde veio o crescimento vs mês anterior</h4>'+
      '<div class="cir-effs">'+
      effRow('Efeito pedidos ('+num(c.prev.orders)+' → '+num(c.cur.orders)+')',c.effOrders,'mais ou menos pedidos, no ticket do mês passado')+
      effRow('Efeito ticket ('+brl(c.prevTicket)+' → '+brl(c.ticket)+')',c.effTicket,'cada pedido valendo mais ou menos que no mês passado')+
      '</div>'+
      '<h4 class="cir-sub">Ticket por dia</h4>'+
      '<div class="cir-days">'+bars+'</div>'+
      '<p class="pulse-note">'+(c.best?'Melhor dia: <strong>'+c.best.day+'</strong> com '+brl(c.best.ticket)+' ('+c.best.orders+' pedidos). ':'')+
      (c.worst?'Pior dia: <strong>'+c.worst.day+'</strong> com '+brl(c.worst.ticket)+' ('+c.worst.orders+' pedidos).':'')+
      (c.enough?' Destaque só entre dias com 3+ pedidos.':'')+'</p>'+
      '<div class="cir-weeks">'+weekChips+'</div>'+
      '<h4 class="cir-sub">Simulação pra reunião</h4><div class="plan">'+sim+
      mini('Ticket pra bater a meta',brl(c.needed),'mantendo o ritmo atual de pedidos')+'</div>';
    el._ticketCalc=c;return c;
  }
  /* ===== V7: funil do mês — métricas do fechamento no decorrer do mês.
     Fórmulas reusadas do month-close.js: pedidos/100 conversas =
     orders/leads*100; CPL = investimento Meta (sem imposto) ÷ leads.
     Conversas/pedidos nas mesmas datas completas (meta-leads summarize). */
  function computeFunnel(data,leads,calc){
    var c=calc||computeTicket(data);
    var m=leads&&leads.monthly,p=leads&&leads.previous;
    var conv=m?m.matchedLeads:((data.funnel||{}).conversations||(data.cac||{}).conversations||null);
    var orders=m?m.matchedOrders:c.cur.orders;
    var conversion=m?m.conversion:(conv?orders/conv*100:null);
    var prevConv=p?p.matchedLeads:((data.funnel||{}).prevConversations||null);
    var prevOrders=p?p.matchedOrders:c.prev.orders;
    var prevConversion=p?p.conversion:(prevConv?prevOrders/prevConv*100:null);
    var spend=m?m.spend:((data.funnel||{}).spend||null);
    var cpl=spend&&m&&m.count?spend/m.count:(spend&&conv?spend/conv:null);
    var covered=m?m.matchedDays:((data.funnel||{}).coveredDays||c.cur.days||null);
    var monthDays=data.month?new Date(Date.UTC(Number(data.month.slice(0,4)),Number(data.month.slice(5,7)),0)).getUTCDate():31;
    var projConv=conv&&covered?conv/covered*monthDays:null;
    var projOrders=projConv&&conversion!=null?projConv*conversion/100:null;
    var projSales=projOrders&&c.ticket?projOrders*c.ticket:null;
    var weekly=(leads&&leads.weekly)||(data.funnel||{}).weekly||[];
    return{calc:c,conversations:conv,orders:orders,conversion:conversion,
      prevConversations:prevConv,prevOrders:prevOrders,prevConversion:prevConversion,
      cpl:cpl,covered:covered,projConversations:projConv,projOrders:projOrders,
      projSales:projSales,weekly:weekly,matched:!!m};
  }
  function pct1(v){return v==null||!isFinite(v)?'—':v.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})+'%'}
  /* Linguagem simples: diferença de % é "ponto", nunca sigla */
  function pontos(v){if(v==null||!isFinite(v))return'—';
    return (v>0?'+':'')+v.toLocaleString('pt-BR',{maximumFractionDigits:1})+
      (Math.abs(Math.round(v*10)/10)===1?' ponto':' pontos')}
  function renderFunnel(el,data,leads){
    if(!el)return;var f=computeFunnel(data,leads,el._ticketCalc),c=f.calc;
    var dpp=f.conversion!=null&&f.prevConversion!=null?f.conversion-f.prevConversion:null;
    var dRel=f.conversion!=null&&f.prevConversion?(f.conversion/f.prevConversion-1)*100:null;
    var weekChips=f.weekly.map(function(w){
      return '<div class="cir-week"><small>'+w.label+'</small><strong>'+pct1(w.conversion)+'</strong><span>'+
        num(w.orders)+' pedidos ÷ '+num(w.conversations)+' conversas</span></div>'}).join('');
    var plus1=f.projConversations?f.projConversations/100:null;
    el.innerHTML='<h3>Funil do mês <span class="cir-tag">conversão no decorrer do mês</span></h3>'+
      '<p class="pulse-caption">As métricas do fechamento, sem esperar o mês fechar: conversas → pedidos → % de conversão, '+
      'nas mesmas datas completas'+(f.covered?' ('+f.covered+' dias)':'')+'.</p>'+
      '<div class="plan">'+
      mini('Conversas iniciadas',num(f.conversations),'atribuídas aos anúncios no período')+
      mini('Pedidos',num(f.orders),'fechados nas mesmas datas')+
      mini('% de conversão',pct1(f.conversion),'pedidos ÷ conversas — a métrica do fechamento, agora no mês')+
      mini('Pedidos por 100 conversas',f.conversion==null?'—':f.conversion.toLocaleString('pt-BR',{maximumFractionDigits:1}),
        'de cada 100 conversas, '+ (f.conversion==null?'—':f.conversion.toLocaleString('pt-BR',{maximumFractionDigits:1})) +' viram pedido registrado')+
      mini('Vs mês anterior (mesmo período)',pontos(dpp),
        pct1(f.prevConversion)+' no mês passado'+(dRel!=null?' · '+pct(dRel)+' relativo':'')+
        (f.prevConversations?' · '+num(f.prevOrders)+' pedidos ÷ '+num(f.prevConversations)+' conversas':''))+
      mini('Custo por conversa (CPL do fechamento)',brl(f.cpl),'investimento Meta sem imposto ÷ conversas, fórmula do fechamento')+
      '</div>'+
      (weekChips?'<h4 class="cir-sub">Conversão por semana</h4><div class="cir-weeks">'+weekChips+'</div>':'')+
      '<h4 class="cir-sub">O que a conversão atual projeta</h4><div class="plan">'+
      mini('Conversas projetadas no mês',num(f.projConversations),'mantendo o ritmo de conversas até aqui')+
      mini('Pedidos projetados pela conversão',num(f.projOrders),'conversas projetadas × '+pct1(f.conversion))+
      mini('Faturamento projetado pelo funil',brl0(f.projSales),'pedidos projetados × ticket de '+brl(c.ticket))+
      mini('Se a conversão subir 1 ponto','+ '+num(plus1)+' pedidos','+ '+brl0(plus1&&c.ticket?plus1*c.ticket:null)+' no mês, mantendo conversas e ticket')+
      '</div>'+
      '<p class="pulse-note">Conversas são atribuídas pela Meta, não pessoas únicas. Pedidos ÷ conversas é relação de volumes do mês, '+
      'não mede conversão individual nem comprova a origem das vendas — mesma ressalva do fechamento.</p>';
    el._funnelCalc=f;return f;
  }
  function renderCAC(el,data){
    if(!el)return;var c=el._ticketCalc||computeTicket(data);
    var dCac=c.cacVal&&c.cacPrev?(c.cacVal/c.cacPrev-1)*100:null;
    var share=c.cacVal&&c.ticket?c.cacVal/c.ticket*100:null;
    var conv=c.cac.conversations||null;
    el.innerHTML='<h3>CAC de mídia <span class="cir-tag">por pedido</span></h3>'+
      '<p class="pulse-caption">Custo real da mídia (com imposto de 13,8304%) ÷ pedidos. É CAC de mídia: não inclui outros custos, e pedido não é necessariamente cliente novo.</p>'+
      '<div class="plan">'+
      mini('CAC por pedido',brl(c.cacVal),brl0(c.cac.costReal)+' de custo real ÷ '+num(c.cur.orders)+' pedidos')+
      mini('Vs mês anterior (mesmo período)',pct(dCac),brl(c.cacPrev)+' por pedido no mês passado')+
      mini('CAC como % do ticket',share==null?'—':share.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%','de cada '+brl(c.ticket)+' de ticket, '+brl(c.cacVal)+' é mídia')+
      mini('Custo por conversa',conv&&c.cac.costReal?brl(c.cac.costReal/conv):'—',conv?num(conv)+' conversas iniciadas no mês':'conversas ainda não carregadas')+
      mini('Conversas por pedido',conv&&c.cur.orders?(conv/c.cur.orders).toLocaleString('pt-BR',{maximumFractionDigits:1}):'—','conversas iniciadas ÷ pedidos fechados')+
      mini('Sobra do ticket após a mídia',c.ticket&&c.cacVal?brl(c.ticket-c.cacVal):'—','ticket menos CAC, antes dos outros custos da loja')+
      '</div>';
    return c;
  }
  function renderCategories(el,data){
    if(!el)return;
    if(!data||!data.categories){
      el.innerHTML='<h3>Venda por categoria e produto</h3>'+
        '<p class="pulse-caption">A Moisés ainda não coleta categoria/produto — hoje só total e pedidos do Gestão. '+
        'Quadro pronto pra ligar quando a coleta por item do pedido entrar (plano no relatório da V6). Sem dado inventado aqui.</p>';
      el._catSummary='Coleta por item do pedido ainda não ligada';
      return;
    }
    var total=data.categories.reduce(function(a,x){return a+x.sales},0);
    var rows=data.categories.slice().sort(function(a,b){return b.sales-a.sales}).map(function(x){
      var share=total?x.sales/total*100:0;
      return '<div class="cir-rank-row"><div class="cir-rank-head"><span><strong>'+x.name+'</strong> <small>'+num(x.orders)+' pedidos</small></span>'+
        '<strong>'+brl0(x.sales)+' · '+share.toLocaleString('pt-BR',{maximumFractionDigits:1})+'%</strong></div>'+
        '<div class="pulse-track"><div class="pulse-fill" style="--pulse-progress:'+share+'%"></div></div>'+
        '<span class="pulse-note">ticket da categoria '+brl(x.orders?x.sales/x.orders:null)+'</span></div>'}).join('');
    var prods=(data.products||[]).map(function(p,i){
      return '<tr><td>'+(i+1)+'º</td><td><strong>'+p.name+'</strong><br><small>'+p.category+'</small></td>'+
        '<td>'+num(p.units)+'</td><td>'+brl0(p.sales)+'</td><td>'+brl(p.units?p.sales/p.units:null)+'</td>'+
        '<td>'+(total?(p.sales/total*100).toLocaleString('pt-BR',{maximumFractionDigits:1})+'%':'—')+'</td></tr>'}).join('');
    el.innerHTML='<h3>Venda por categoria e produto <span class="cir-tag cir-tag-demo">demonstração</span></h3>'+
      '<p class="pulse-caption">Dados de demonstração, só pra validar o quadro — a coleta real por item do pedido ainda não existe. '+
      'Quando ligar: participação no faturamento, pedidos e ticket por categoria, e o que cada loja mais vende.</p>'+
      '<div class="cir-ranks">'+rows+'</div>'+
      '<h4 class="cir-sub">Top produtos da loja (demonstração)</h4>'+
      '<div class="table"><table><thead><tr><th>#</th><th>Produto</th><th>Unidades</th><th>Faturamento</th><th>Ticket do produto</th><th>Participação</th></tr></thead><tbody>'+prods+'</tbody></table></div>';
    var top=data.categories.slice().sort(function(a,b){return b.sales-a.sales})[0];
    el._catSummary=top?top.name+' lidera com '+(total?(top.sales/total*100).toLocaleString('pt-BR',{maximumFractionDigits:1}):'—')+'% do faturamento (demonstração)':'';
  }

  /* ===== V11: fechamento líquido + quadro de cancelamentos =====
     Decisão 28/12: no fechamento o cancelado sai do total; o número de
     cancelados é tratado em quadro à parte. Bruto é a foto da coleta
     (dia gravado não reescreve); o ajuste vem da reconferência do mês.
     Sem contagem de pedidos cancelados, o que depende dela fica
     pendente — nunca estimado. */
  function computeNet(d){
    if(!d)return null;
    var gross=Number(d.grossSales)||0,grossOrders=d.grossOrders==null?null:Number(d.grossOrders);
    var amount=Number(d.cancelledAmount!=null?d.cancelledAmount:d.amount)||0;
    var cOrders=d.cancelledOrders!=null?Number(d.cancelledOrders):(d.orders!=null?Number(d.orders):null);
    var net=gross-amount;
    var netOrders=cOrders==null?(amount>0?null:grossOrders):(grossOrders==null?null:grossOrders-cOrders);
    var conv=d.conversations?Number(d.conversations):null;
    var cost=d.costReal?Number(d.costReal):null;
    var goal=d.goal?Number(d.goal):null;
    return{gross:gross,grossOrders:grossOrders,amount:amount,cancelledOrders:cOrders,
      net:net,netOrders:netOrders,rate:gross>0?amount/gross*100:null,
      grossTicket:grossOrders?gross/grossOrders:null,
      netTicket:netOrders?net/netOrders:null,
      cancelTicket:cOrders?amount/cOrders:null,
      grossConversion:conv&&grossOrders!=null?grossOrders/conv*100:null,
      netConversion:conv&&netOrders!=null?netOrders/conv*100:null,
      grossCac:cost&&grossOrders?cost/grossOrders:null,
      netCac:cost&&netOrders?cost/netOrders:null,
      goalPctGross:goal?gross/goal*100:null,goalPctNet:goal?net/goal*100:null,
      roasGross:cost?gross/cost:null,roasNet:cost?net/cost:null,goal:goal};
  }
  function pend(){return'pendente de contagem'}
  function renderCancellations(el,data){
    if(!el)return;
    if(!data||data.amount==null){
      el.innerHTML='<h3>Cancelamentos</h3>'+
        '<p class="pulse-caption">Reconferência de cancelamentos ainda não ligada para esta loja/mês. '+
        'Quando ligar: valor cancelado após a coleta, pedidos cancelados e % sobre o bruto, em quadro à parte — fora do total do fechamento.</p>';
      el._cancelSummary='Reconferência ainda não ligada';
      return null;
    }
    var n=computeNet(data);
    var weekly=(data.weekly||[]).map(function(w){
      var r=w.gross?w.amount/w.gross*100:null;
      return '<div class="cir-week"><small>'+w.label+'</small><strong>'+(w.amount?'− '+brl0(w.amount):brl0(0))+'</strong>'+
        '<span>'+(r==null?'':r.toLocaleString('pt-BR',{maximumFractionDigits:1})+'% do bruto da semana')+'</span></div>'}).join('');
    el.innerHTML='<h3>Cancelamentos <span class="cir-tag">quadro à parte</span></h3>'+
      '<p class="pulse-caption">Pedido que cancelou depois da coleta sai do total do fechamento e aparece aqui. '+
      (data.throughLabel||'Reconferido no Gestão.')+' Dia gravado não é reescrito: isto é o ajuste, transparente.</p>'+
      '<div class="cir-cancel-hero"><small>Valor cancelado</small><strong>− '+brl(n.amount)+'</strong>'+
      '<span>'+pct1(n.rate)+' do faturamento bruto de '+brl0(n.gross)+' — a % é detalhe, o dinheiro é o número</span></div>'+
      '<div class="plan">'+
      mini('Pedidos cancelados',n.cancelledOrders==null?'—':num(n.cancelledOrders),
        n.cancelledOrders==null?pend()+' na reconferência':'contados pedido a pedido na reconferência')+
      mini('Ticket médio do cancelado',n.cancelTicket==null?'—':brl(n.cancelTicket),
        n.cancelTicket==null?pend():'valor cancelado ÷ pedidos cancelados')+
      mini('Faturamento líquido',brl(n.net),'bruto '+brl0(n.gross)+' menos cancelamentos — é o número do fechamento')+
      '</div>'+
      (weekly?'<h4 class="cir-sub">Cancelamento por semana (data da venda)</h4><div class="cir-weeks">'+weekly+'</div>':'')+
      (data.note?'<p class="pulse-note">'+data.note+'</p>':'');
    el._cancelSummary='− '+brl0(n.amount)+' · '+pct1(n.rate)+' do bruto'+
      (n.cancelledOrders==null?' · contagem pendente':' · '+num(n.cancelledOrders)+' pedidos');
    el._netCalc=n;return n;
  }
  function renderNetClosing(el,data){
    if(!el)return;var n=computeNet(data);if(!n)return null;
    function x(v){return v==null?'—':v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'x'}
    el.innerHTML='<h3>Fechamento líquido <span class="cir-tag">cancelado fora do total</span></h3>'+
      '<p class="pulse-caption">'+(data.caption||'Bruto da coleta, menos cancelamentos reconferidos, igual ao líquido. O líquido é o número principal.')+'</p>'+
      '<div class="cir-net-flow">'+
      '<div class="cir-net-step"><small>Faturamento bruto</small><strong>'+brl(n.gross)+'</strong><span>'+num(n.grossOrders)+' pedidos coletados</span></div>'+
      '<div class="cir-net-op" aria-hidden="true">−</div>'+
      '<div class="cir-net-step is-cancel"><small>Cancelamentos</small><strong>'+brl(n.amount)+'</strong><span>'+pct1(n.rate)+' do bruto · quadro à parte</span></div>'+
      '<div class="cir-net-op" aria-hidden="true">=</div>'+
      '<div class="cir-net-step is-net"><small>Faturamento líquido</small><strong>'+brl(n.net)+'</strong><span>'+(n.netOrders==null?'pedidos líquidos '+pend():num(n.netOrders)+' pedidos líquidos')+'</span></div>'+
      '</div>'+
      '<div class="plan">'+
      mini('Pedidos líquidos',n.netOrders==null?'—':num(n.netOrders),n.netOrders==null?pend()+' de cancelados':'bruto '+num(n.grossOrders)+' menos '+num(n.cancelledOrders)+' cancelados')+
      mini('Ticket médio líquido',n.netTicket==null?'—':brl(n.netTicket),n.netTicket==null?pend()+' · bruto '+brl(n.grossTicket):'bruto '+brl(n.grossTicket))+
      mini('% de conversão líquida',n.netConversion==null?'—':pct1(n.netConversion),n.netConversion==null?pend()+' · bruta '+pct1(n.grossConversion):'bruta '+pct1(n.grossConversion))+
      mini('CAC de mídia líquido',n.netCac==null?'—':brl(n.netCac),n.netCac==null?pend()+' · bruto '+brl(n.grossCac):'bruto '+brl(n.grossCac))+
      mini('Vs meta (líquido)',n.goalPctNet==null?'—':pct1(n.goalPctNet),n.goal?'meta '+brl0(n.goal)+' · bruto '+pct1(n.goalPctGross):'sem meta cadastrada')+
      mini('Vendas / custo da mídia (líquido)',x(n.roasNet),'bruto '+x(n.roasGross)+' · custo real com imposto')+
      '</div>'+
      (data.note?'<p class="pulse-note">'+data.note+'</p>':'');
    el._netCalc=n;return n;
  }
  function renderCancellationRanking(el,items){
    if(!el)return;
    if(!items||!items.length){
      el.innerHTML='<h3>Ranking de cancelamentos</h3><p class="pulse-caption">Reconferência por loja ainda não ligada.</p>';
      el._rankSummary='Reconferência ainda não ligada';
      makeExpandable(el,'rank-cancelamentos',el._rankSummary);return;
    }
    var known=items.filter(function(x){return x.amount!=null&&x.gross})
      .map(function(x){return{name:x.name,gross:x.gross,amount:x.amount,rate:x.amount/x.gross*100,net:x.gross-x.amount}})
      .sort(function(a,b){return b.amount-a.amount});
    var pending=items.filter(function(x){return x.amount==null});
    var max=Math.max.apply(null,known.map(function(x){return x.amount}).concat([1]));
    var totGross=known.reduce(function(a,x){return a+x.gross},0);
    var totAmt=known.reduce(function(a,x){return a+x.amount},0);
    el.innerHTML='<h3>Ranking de cancelamentos <span class="cir-tag">em R$, % é detalhe</span></h3>'+
      '<p class="pulse-caption">Quem mais perde venda depois da coleta. Fechamento de cada loja é líquido; aqui é o debate. '+
      'Nas '+known.length+' lojas reconferidas: − '+brl0(totAmt)+' cancelados, líquido '+brl0(totGross-totAmt)+' ('+pct1(totGross?totAmt/totGross*100:null)+' do bruto)'+
      (pending.length?', sem '+pending.map(function(x){return x.name}).join(', ')+' (pendente)':'')+'.</p>'+
      '<div class="cir-ranks">'+known.map(function(x,i){
        return '<div class="cir-rank-row"><div class="cir-rank-head"><span><span class="rank-place">'+(i+1)+'º lugar</span> <strong>'+x.name+'</strong></span>'+
        '<strong class="cir-cancel-amount">− '+brl(x.amount)+'</strong></div>'+
        '<div class="pulse-track"><div class="pulse-fill" style="--pulse-progress:'+(x.amount/max*100)+'%"></div></div>'+
        '<span class="pulse-note">bruto '+brl0(x.gross)+' → líquido '+brl0(x.net)+' · '+pct1(x.rate)+' do bruto</span></div>'}).join('')+
      pending.map(function(x){
        return '<div class="cir-rank-row"><div class="cir-rank-head"><span><span class="rank-place">pendente</span> <strong>'+x.name+'</strong></span><strong>—</strong></div>'+
        '<span class="pulse-note">'+(x.note||'reconferência pendente')+'</span></div>'}).join('')+
      '</div>';
    if(known.length)el._rankSummary='Maior: '+known[0].name+' − '+brl0(known[0].amount)+
      ' · grupo reconferido − '+brl0(totAmt)+
      (pending.length?' · '+pending[0].name+' pendente':'');
    makeExpandable(el,'rank-cancelamentos',el._rankSummary);
  }

  function renderRanking(el,title,items,format,note){
    if(!el||!items.length)return;
    var expandKey=el.dataset.cirExpandable;
    var sorted=items.filter(function(x){return x.value!=null&&isFinite(x.value)})
      .sort(function(a,b){return title.indexOf('CAC')>=0?a.value-b.value:b.value-a.value});
    var max=Math.max.apply(null,sorted.map(function(x){return x.value}).concat([1]));
    el.innerHTML='<h3>'+title+'</h3><p class="pulse-caption">'+note+'</p><div class="cir-ranks">'+
      sorted.map(function(x,i){
        return '<div class="cir-rank-row"><div class="cir-rank-head"><span><span class="rank-place">'+(i+1)+'º lugar</span> <strong>'+x.name+'</strong></span><strong>'+format(x.value)+'</strong></div>'+
        '<div class="pulse-track"><div class="pulse-fill" style="--pulse-progress:'+(x.value/max*100)+'%"></div></div>'+
        (x.note?'<span class="pulse-note">'+x.note+'</span>':'')+'</div>'}).join('')+'</div>';
    if(sorted.length)el._rankSummary='1º '+sorted[0].name+' · '+format(sorted[0].value)+
      (sorted[1]?' · 2º '+sorted[1].name+' · '+format(sorted[1].value):'');
    if(expandKey)makeExpandable(el,expandKey,el._rankSummary);
  }
  /* ===== V8: divulgação progressiva =====
     Importante aparece; detalhe expande. Estado lembrado na sessão,
     botão real (teclado ok), apresentação expande tudo. */
  var EXP_KEY='moises-cir-expand-v8';
  function expandState(){try{return JSON.parse(sessionStorage.getItem(EXP_KEY)||'{}')}catch(e){return{}}}
  function urlOpen(key){try{var q=new URLSearchParams(location.search).get('detalhes')||'';
    return q==='todos'||q.split(',').indexOf(key)>=0}catch(e){return false}}
  function defaultOpen(key){return urlOpen(key)||expandState()[key]===true||
    document.body.classList.contains('cir-presentation-open')}
  function setOpen(el,open,save){
    if(!el)return;open=!!open;
    el.classList.toggle('is-open',open);
    var btn=el.querySelector('.cir-expand-btn');
    if(btn){btn.setAttribute('aria-expanded',String(open));
      var lbl=btn.querySelector('span');if(lbl)lbl.textContent=open?'Ocultar detalhes':'Ver detalhes'}
    var body=el.querySelector('.cir-expand-body');
    if(body){body.setAttribute('aria-hidden',String(!open));if('inert' in body)body.inert=!open}
    if(save&&el.dataset.cirExpandable){try{var s=expandState();
      s[el.dataset.cirExpandable]=open;sessionStorage.setItem(EXP_KEY,JSON.stringify(s))}catch(e){}}
  }
  function expandAll(open){document.querySelectorAll('.cir-expandable')
    .forEach(function(el){setOpen(el,open,false)})}
  function restoreExpand(){document.querySelectorAll('.cir-expandable')
    .forEach(function(el){setOpen(el,defaultOpen(el.dataset.cirExpandable),false)})}
  function summaryOf(el){
    if(!el)return'';
    var strong=el.querySelector('.mini strong,.metric strong,.closing-stat strong,tbody tr td:nth-child(2)');
    var label=el.querySelector('.mini small,.metric small,.closing-stat small');
    if(strong)return (label?label.textContent.trim()+' ':'')+strong.textContent.trim();
    return'';
  }
  function makeExpandable(el,key,summary){
    if(!el||!key)return el;
    el.dataset.cirExpandable=key;
    var head=el.querySelector(':scope > .cir-expand-head');
    if(head){var s=head.querySelector('.cir-expand-summary');
      if(s&&summary){if(summary.indexOf('<')>=0)s.innerHTML=summary;else s.textContent=summary}return el}
    var titleEl=el.querySelector(':scope > h3,:scope > h2');
    var title=titleEl?titleEl.innerHTML:(el.getAttribute('aria-label')||key);
    if(titleEl)titleEl.remove();
    var inner=document.createElement('div');inner.className='cir-expand-inner';
    while(el.firstChild)inner.appendChild(el.firstChild);
    var body=document.createElement('div');body.className='cir-expand-body';
    body.id='cir-body-'+key;body.appendChild(inner);
    head=document.createElement('div');head.className='cir-expand-head';
    head.innerHTML='<div class="cir-expand-title"><h3>'+title+'</h3>'+
      '<p class="cir-expand-summary">'+(summary||'')+'</p></div>'+
      '<button type="button" class="cir-expand-btn" aria-expanded="false" aria-controls="'+body.id+'">'+
      '<span>Ver detalhes</span><span class="cir-chevron" aria-hidden="true">⌄</span></button>';
    el.classList.add('cir-expandable');
    el.appendChild(head);el.appendChild(body);
    head.querySelector('button').addEventListener('click',function(){
      setOpen(el,!el.classList.contains('is-open'),true)});
    setOpen(el,defaultOpen(key),false);
    return el;
  }
  function presentationWatch(){
    var pres=document.getElementById('presentation');if(!pres)return;
    var was=pres.classList.contains('open');
    new MutationObserver(function(){
      var open=pres.classList.contains('open');
      if(open&&!was){document.body.classList.add('cir-presentation-open');expandAll(true)}
      if(!open&&was){document.body.classList.remove('cir-presentation-open');restoreExpand()}
      was=open;
    }).observe(pres,{attributes:true,attributeFilter:['class']});
  }
  /* ===== V9: saúde do mês animada =====
     Pulso desenhado dos dados diários reais (faturamento por dia),
     vitais como monitores (contagem + barra), diagnóstico em uma frase
     gerado dos sinais, sem inventar causa. Reduced-motion: tudo parado,
     número final direto. */
  function ticketSpark(c){
    if(!c||!c.daily||!c.daily.length)return'';
    var max=Math.max.apply(null,c.daily.map(function(d){return d.ticket}).concat([1]));
    return '<span class="cir-spark" aria-hidden="true" title="Ticket por dia no mês">'+
      c.daily.map(function(d){
        var cls=c.best&&d.date===c.best.date?' is-best':(c.worst&&d.date===c.worst.date?' is-worst':'');
        return '<i class="'+cls+'" style="height:'+Math.max(12,d.ticket/max*100)+'%"></i>'}).join('')+'</span>';
  }
  function ecgPath(data,c){
    var rows=(data.current||[]).slice().sort(function(a,b){return a.date<b.date?-1:1});
    var vals=rows.map(function(r){return Number(r.sales)||0});
    if(vals.length<2)vals=(c.daily||[]).map(function(d){return d.sales});
    if(vals.length<2)return'';
    var max=Math.max.apply(null,vals.concat([1])),min=Math.min.apply(null,vals.concat([0]));
    var span=(max-min)||1,W=1000,H=56,pad=7;
    var pts=vals.map(function(v,i){
      var x=(i/(vals.length-1)*W).toFixed(1);
      var y=(H-pad-((v-min)/span)*(H-pad*2)).toFixed(1);
      return x+','+y});
    var d='M'+pts.join(' L');
    return '<svg class="cir-ecg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" '+
      'role="img" aria-label="Pulso do mês: faturamento por dia, '+vals.length+' dias">'+
      '<path class="cir-ecg-base" d="'+d+'" pathLength="1000"/>'+
      '<path class="cir-ecg-pulse" d="'+d+'" pathLength="1000"/>'+
      '<circle class="cir-ecg-dot" r="4.5"><animateMotion dur="6s" repeatCount="indefinite" path="'+d+'"/></circle>'+
      '</svg>';
  }
  function diagnosis(signals){
    var good=signals.filter(function(x){return x.good===true});
    var bad=signals.filter(function(x){return x.good===false});
    function join(list){var names=list.map(function(x){return x.goodName||x.name});
      if(names.length<2)return names.join('');
      return names.slice(0,-1).join(', ')+' e '+names[names.length-1]}
    if(!bad.length)return'Mês saudável nos quatro sinais.';
    if(!good.length)return'Os quatro sinais pedem atenção neste mês.';
    var g=join(good);g=g.charAt(0).toUpperCase()+g.slice(1);
    var b=bad.map(function(x){return x.name});
    var bTxt=b.length<2?b.join(''):b.slice(0,-1).join(', ')+' e '+b[b.length-1];
    return g+'; '+bTxt+' pedindo atenção.';
  }
  function healthItem(label,value,raw,format,delta,good,note,fill){
    var cls=good==null?'':(good?' is-good':' is-bad');
    var w=fill==null||!isFinite(fill)?0:Math.max(3,Math.min(100,fill));
    return '<div class="cir-health-item'+cls+'"><small>'+label+'</small>'+
      '<strong data-count="'+(raw==null?'':raw)+'" data-format="'+format+'">'+value+'</strong>'+
      '<div class="pulse-track cir-vital-track" aria-hidden="true">'+
      '<div class="pulse-fill cir-vital-fill" style="--pulse-progress:'+w+'%"></div></div>'+
      '<span class="cir-delta'+cls+'">'+delta+'</span><span class="cir-health-note">'+note+'</span></div>';
  }
  function countUp(el){
    if(!el||!window.requestAnimationFrame)return;
    var reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduced)return;
    el.querySelectorAll('[data-count]').forEach(function(node,i){
      var target=parseFloat(node.getAttribute('data-count'));
      if(!isFinite(target))return;
      var fmt=node.getAttribute('data-format');
      var render=function(v){node.textContent=fmt==='brl'?brl(v):fmt==='brl0'?brl0(v):pct1(v)};
      var t0=null,dur=950,delay=i*110;
      var step=function(ts){
        if(t0==null)t0=ts;
        var p=Math.min(1,Math.max(0,(ts-t0-delay)/dur));
        var e=1-Math.pow(1-p,3);
        render(target*e);
        if(p<1)requestAnimationFrame(step);else render(target);
      };
      requestAnimationFrame(step);
    });
  }
  function renderHealth(el,data,leads){
    if(!el)return;var c=computeTicket(data),f=computeFunnel(data,leads,c);
    var dT=c.ticket&&c.prevTicket?(c.ticket/c.prevTicket-1)*100:null;
    var dCac=c.cacVal&&c.cacPrev?(c.cacVal/c.cacPrev-1)*100:null;
    var dpp=f.conversion!=null&&f.prevConversion!=null?f.conversion-f.prevConversion:null;
    var dProj=c.projSales&&c.prevProjSales?(c.projSales/c.prevProjSales-1)*100:null;
    var goalPct=c.goal&&c.projSales?c.projSales/c.goal*100:null;
    var signals=[
      {name:'ticket',goodName:'ticket forte',good:dT==null?null:dT>=0},
      {name:'conversão',goodName:'conversão firme',good:dpp==null?null:dpp>=0},
      {name:'CAC',goodName:'CAC controlado',good:dCac==null?null:dCac<=0},
      {name:'projeção',goodName:goalPct!=null&&goalPct>=100?'projeção acima da meta':'projeção em ritmo',
       good:goalPct==null?(dProj==null?null:dProj>=0):goalPct>=100}];
    el.innerHTML='<div class="cir-health-head"><h3>Saúde do mês</h3>'+
      '<p class="cir-diagnosis">'+diagnosis(signals)+'</p></div>'+
      ecgPath(data,c)+
      '<div class="cir-health-grid">'+
      healthItem('Ticket médio',brl(c.ticket),c.ticket,'brl',pct(dT)+' vs mês anterior',
        signals[0].good,'por pedido',c.ticket&&c.prevTicket?c.ticket/c.prevTicket/1.2*100:null)+
      healthItem('% de conversão',pct1(f.conversion),f.conversion,'pct1',
        dpp==null?'—':pontos(dpp)+' vs mês anterior',
        signals[1].good,'pedidos ÷ conversas',f.conversion!=null?f.conversion/20*100:null)+
      healthItem('CAC de mídia',brl(c.cacVal),c.cacVal,'brl',pct(dCac)+' vs mês anterior',
        signals[2].good,'custo real por pedido',c.cacVal&&c.cacPrev?c.cacPrev/c.cacVal/1.2*100:null)+
      healthItem('Projeção vs meta',brl0(c.projSales),c.projSales,'brl0',
        (goalPct==null?'sem meta':goalPct.toLocaleString('pt-BR',{maximumFractionDigits:0})+'% da meta')+
        (dProj!=null?' · '+pct(dProj)+' vs mês anterior':''),
        signals[3].good,'ritmo atual · domingos separados, zero confirmado conta',goalPct!=null?goalPct/1.2:null)+
      '</div>'+
      '<p class="cir-ecg-note">O pulso é o faturamento de cada dia do mês.</p>';
    el._ticketCalc=c;el._funnelCalc=f;countUp(el);return c;
  }
  window.MoisesV6={computeTicket:computeTicket,renderTicket:renderTicket,renderCAC:renderCAC,
    renderHealth:renderHealth,makeExpandable:makeExpandable,expandAll:expandAll,
    setOpen:setOpen,summaryOf:summaryOf,
    computeFunnel:computeFunnel,renderFunnel:renderFunnel,
    renderCategories:renderCategories,renderRanking:renderRanking,brl:brl,ticketSpark:ticketSpark,
    computeNet:computeNet,renderCancellations:renderCancellations,
    renderNetClosing:renderNetClosing,renderCancellationRanking:renderCancellationRanking};

  function painelAdmin(){
    ['c5','c8'].forEach(function(id){var el=document.getElementById(id);if(el)el.hidden=true});
    document.querySelectorAll('.chapter-index a[href="#c5"],.chapter-index a[href="#c8"]')
      .forEach(function(a){a.hidden=true});
  }
  function login(){
    var kicker=document.querySelector('main.card .kicker');
    if(kicker)kicker.textContent='Jow Solutions';
    var btn=document.getElementById('submitButton');
    if(btn)btn.textContent='Entrar';
  }
  function run(){
    topbar();login();presentationWatch();
    if(!document.body.dataset.demo){loja();grupo();painelAdmin()}
    footer();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();
})();
