/* Quadro Cancelamentos — design antigo, lava escuro, escala de calor.
   Fonte: public.moises_cancellation_adjustments (reconferência no Gestão,
   gravada pelo sincronizador no Mac). Painel só lê, com RLS por membro.
   posterior = cancelou depois da coleta, ainda dentro do bruto; só ele
   sai no líquido. Origem "Gestão" = não preenchido -> "sem origem". */
(function () {
  'use strict';
  var NOMES = { 'jaragua':'Jaraguá/Joinville','floripa':'Floripa','beira-rio':'Beira Rio','porto':'Porto','morada':'A Morada','outlet':'Outlet' };
  var DADOS = {}; /* preenchido da tabela; sem linha no mês = sem quadro */
  function dataBR(iso){ var p=String(iso||'').slice(0,10).split('-'); return p.length===3 ? p[2]+'/'+p[1]+'/'+p[0] : ''; }
  function linhaParaDado(r){
    return { nome: NOMES[r.operation]||r.operation, bruto:+r.gross_sales, pedidosBruto:r.gross_orders,
      posterior:+r.posterior_value, totalPedidos:r.cancelled_orders, totalValor:+r.cancelled_value,
      whatsapp:r.whatsapp_orders, presencial:r.presencial_orders, semOrigem:r.no_origin_orders,
      nota:r.note||'', periodoFim:String(r.period_end||'').slice(0,10), periodoInicio:String(r.period_start||'').slice(0,10), leitura: dataBR(r.period_start).slice(0,5)+'–'+dataBR(r.period_end)+' · lido em '+dataBR(r.read_at) };
  }
  function definirDados(rows){
    DADOS={};
    (rows||[]).forEach(function(r){ if(!DADOS[r.operation]) DADOS[r.operation]=linhaParaDado(r); });
    return DADOS;
  }
  function brl(v) { return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); }
  function pct(v) { return v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%'; }
  function liquido(d) { return Math.round((d.bruto - d.posterior) * 100) / 100; }
  function jaFora(d) { return Math.round((d.totalValor - d.posterior) * 100) / 100; }
  function ticket(d) { return d.totalPedidos ? d.totalValor / d.totalPedidos : 0; }
  function ranking() {
    return Object.keys(DADOS).filter(function (k) { return DADOS[k]; })
      .map(function (k) { return { slug: k, d: DADOS[k] }; })
      .sort(function (a, b) { return b.d.posterior - a.d.posterior; });
  }
  /* Escala de calor: quanto mais cancelamento ainda dentro, mais quente/
     vermelho. Raiz quadrada pra diferença continuar visível mesmo com a
     Jaraguá muito acima das outras (linear deixaria todas iguais). */
  function maxPosterior() { return Math.max.apply(null, ranking().map(function (x) { return x.d.posterior; })); }
  function maxPct() { return Math.max.apply(null, ranking().map(function (x) { return x.d.posterior / x.d.bruto; })); }
  function calorValor(d) { return Math.sqrt(d.posterior / maxPosterior()); }
  function calorLoja(d) { return 0.7 * calorValor(d) + 0.3 * Math.sqrt((d.posterior / d.bruto) / maxPct()); }
  function mistura(a, b, t) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }); }
  function rgb(c, alfa) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + alfa + ')'; }
  function estiloCalor(calor) {
    var cor = mistura([255, 154, 61], [255, 32, 8], calor);       /* laranja → vermelho lava */
    var fundo1 = mistura([27, 11, 4], [47, 8, 3], calor);   /* degradê mais escuro */
    var fundo2 = mistura([12, 6, 3], [18, 4, 2], calor);
    return '--heat:' + calor.toFixed(3) +
      ';--heat-color:' + rgb(cor, 1) +
      ';--heat-soft:' + rgb(cor, (0.05 + 0.16 * calor).toFixed(3)) +
      ';--heat-border:' + rgb(cor, (0.22 + 0.5 * calor).toFixed(3)) +
      ';--heat-bg1:' + rgb(fundo1, 1) +
      ';--heat-bg2:' + rgb(fundo2, 1) +
      ';--heat-glow:' + rgb(cor, (0.10 + 0.30 * calor).toFixed(3));
  }
  var NOTA_CALOR = '<p class="cancel-heat-note"><span class="cancel-heat-bar" aria-hidden="true"></span>' +
    '</p>';
  function grupo() {
    var r = ranking(), g = { bruto: 0, posterior: 0, totalPedidos: 0, totalValor: 0, whatsapp: 0, presencial: 0, semOrigem: 0 };
    r.forEach(function (x) { ['bruto','posterior','totalPedidos','totalValor','whatsapp','presencial','semOrigem'].forEach(function (k) { g[k] += x.d[k]; }); });
    g.liquido = Math.round((g.bruto - g.posterior) * 100) / 100;
    g.jaFora = Math.round((g.totalValor - g.posterior) * 100) / 100;
    return g;
  }


  function passos(totalValor, totalPedidos, fora, dentro) {
    return '<div class="cancel-steps">' +
      '<div class="cancel-step"><b><i>1</i>Total cancelado</b><strong>' + brl(totalValor) + '</strong>' +
      '<span>' + totalPedidos + ' pedidos</span></div>' +
      '<div class="cancel-step"><b><i>2</i>Já fora do faturamento</b><strong>' + brl(fora) + '</strong></div>' +
      '<div class="cancel-step"><b><i>3</i>Sai do faturamento</b><strong>− ' + brl(dentro) + '</strong></div>' +
      '</div>';
  }

  function boardLoja(slug) {
    var d = DADOS[slug];
    if (!d) return '<section class="cancel-board cancel-pending" id="cancelamentos" aria-label="Cancelamentos">' +
      '<div class="eyebrow">Cancelamentos</div><h2>Outlet pendente</h2>' +
      '<p>Reconferência pendente</p></section>';
    return '<section class="cancel-board" id="cancelamentos" aria-label="Cancelamentos" style="' + estiloCalor(calorLoja(d)) + '">' +
      '<div class="eyebrow">' + d.leitura + '</div>' +
      '<h2>Cancelamentos</h2>' +
      NOTA_CALOR +
      passos(d.totalValor, d.totalPedidos, jaFora(d), d.posterior) +
      '<div class="cancel-main"><div><span class="cancel-main-label">Sai do faturamento</span>' +
      '<div class="cancel-value">− ' + brl(d.posterior) + '</div></div>' +
      '<div class="cancel-pct">' + pct(d.posterior / d.bruto * 100) + ' do faturamento</div></div>' +
      '<div class="cancel-grid">' +
      '<div class="cancel-stat"><small>Pedidos cancelados</small><strong>' + d.totalPedidos + ' pedidos</strong><span>' + brl(d.totalValor) + '</span></div>' +
      '<div class="cancel-stat"><small>Ticket cancelado</small><strong>' + brl(ticket(d)) + '</strong></div>' +
      '<div class="cancel-stat"><small>WhatsApp</small><strong>' + d.whatsapp + ' de ' + d.totalPedidos + '</strong></div>' +
      '<div class="cancel-stat"><small>Sem origem</small><strong>' + d.semOrigem + ' de ' + d.totalPedidos + '</strong><span>não preenchido' + (d.presencial ? ' · presencial ' + d.presencial : '') + '</span></div>' +
      '</div>' +
      '<div class="cancel-liquid">' +
      '<div><small>Faturamento</small><strong>' + brl(d.bruto) + '</strong></div>' +
      '<div><small>Sai do faturamento</small><strong>− ' + brl(d.posterior) + '</strong></div>' +
      '<div><small>Faturamento líquido</small><strong>' + brl(liquido(d)) + '</strong></div>' +
      '</div>' +
      (d.nota ? '<p class="cancel-note">' + d.nota + '</p>' : '') + '</section>';
  }

  function boardGrupo() {
    var g = grupo();
    var rows = ranking().map(function (x, i) {
      return '<div class="cancel-row" style="' + estiloCalor(calorValor(x.d)) + '"><b>' + (i + 1) + 'º</b><div>' + x.d.nome +
        '<small>' + x.d.totalPedidos + ' pedidos · ' + brl(x.d.totalValor) + ' · WhatsApp ' + x.d.whatsapp +
        ' · sem origem ' + x.d.semOrigem + ' · líquido ' + brl(liquido(x.d)) + '</small></div>' +
        '<strong>− ' + brl(x.d.posterior) + '</strong></div>';
    }).join('');
    return '<section class="cancel-board" id="cancelamentos" aria-label="Cancelamentos do grupo" style="' + estiloCalor(1) + '">' +
      '<div class="eyebrow">' + (ranking()[0]?ranking()[0].d.leitura:'') + ' · ' + ranking().length + ' de 6 operações' + (DADOS.outlet?'':' · Outlet pendente') + '</div>' +
      '<h2>Cancelamentos</h2>' +
      NOTA_CALOR +
      passos(g.totalValor, g.totalPedidos, g.jaFora, g.posterior) +
      '<div class="cancel-main"><div><span class="cancel-main-label">Sai do faturamento</span>' +
      '<div class="cancel-value">− ' + brl(g.posterior) + '</div></div>' +
      '<div class="cancel-pct">' + pct(g.posterior / g.bruto * 100) + ' do faturamento</div></div>' +
      '<div class="cancel-rank">' + rows + '</div>' +
      '<div class="cancel-liquid">' +
      '<div><small>Faturamento</small><strong>' + brl(g.bruto) + '</strong></div>' +
      '<div><small>Sai do faturamento</small><strong>− ' + brl(g.posterior) + '</strong></div>' +
      '<div><small>Faturamento líquido</small><strong>' + brl(g.liquido) + '</strong></div></div>' +
      '<p class="cancel-note">WhatsApp ' + g.whatsapp + ' · presencial ' + g.presencial + ' · sem origem ' + g.semOrigem + '</p></section>';
  }

  /* Nenhum quadro vazio: seção visível cujo conteúdo é só placeholder some. */
  function esconderVazios(doc) {
    var escondidos = [];
    doc.querySelectorAll('section:not([hidden])').forEach(function (s) {
      if (s.classList.contains('cancel-board')) return;
      var texto = s.textContent.replace(/\s+/g, ' ').trim();
      var valores = texto.replace(/[—–\-·|/\\]/g, '').trim();
      var temNumero = /\d/.test(texto);
      if (!temNumero && valores.length < 120) { s.hidden = true; escondidos.push(texto.slice(0, 60)); }
    });
    return escondidos;
  }

  function mesSelecionado(){
    var sel=document.getElementById('monthSelector');
    if(sel && /^\d{4}-\d{2}$/.test(sel.value||'')) return sel.value;
    var mes=new URLSearchParams(location.search).get('month');
    if(mes && /^\d{4}-\d{2}$/.test(mes)) return mes;
    var n=new Date(); return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0');
  }
  async function montar(){
    var pagina=location.pathname.split('/').pop();
    var main=document.querySelector('main')||document.body;
    if(!main || !window.supabase) return;
    var antiga=document.querySelector('.cancel-board'); if(antiga) antiga.remove();
    var db=window.supabase.createClient('https://nubzdbalhhqgrwjyjord.supabase.co','sb_publishable_TG0W0Ih25aHB2A7u0Tkdig_l6R168sd',{auth:{storageKey:'moises-auth-v2'}});
    var mes=mesSelecionado();
    var res=await db.from('moises_cancellation_adjustments')
      .select('operation,period_start,period_end,read_at,gross_sales,gross_orders,cancelled_orders,cancelled_value,posterior_value,whatsapp_orders,presencial_orders,no_origin_orders,note')
      .eq('month', mes+'-01').order('read_at',{ascending:false});
    if(res.error || !res.data || !res.data.length) return; /* sem reconferência: sem quadro vazio */
    definirDados(res.data);
    var html=null;
    if(pagina==='grupo.html') html=boardGrupo();
    else{
      var params=new URLSearchParams(location.search);
      var slug=document.documentElement.dataset.workspace||params.get('workspace');
      if(slug && !(slug in NOMES)){
        var w=await db.from('moises_workspaces').select('slug').eq('id',slug).maybeSingle();
        slug=w.data&&w.data.slug;
      }
      if(slug && DADOS[slug]) html=boardLoja(slug);
      else if(slug==='outlet') html=boardLoja('outlet');
    }
    if(html){var chart=document.getElementById('chart');var alvo=chart?chart.closest('section'):null;if(alvo)alvo.insertAdjacentHTML('beforebegin',html);else main.insertAdjacentHTML('beforeend',html);}
    window.dispatchEvent(new CustomEvent('moises-cancelamentos',{detail:{mes:mes}}));
    setTimeout(function(){ esconderVazios(document); },3500);
  }
  function ligar(){
    montar();
    var sel=document.getElementById('monthSelector');
    if(sel) sel.addEventListener('change',function(){ setTimeout(montar,300); });
  }

  var api = { get DADOS(){return DADOS;}, definirDados: definirDados, linhaParaDado: linhaParaDado, liquido: liquido, jaFora: jaFora, ticket: ticket, ranking: ranking, grupo: grupo, boardLoja: boardLoja, boardGrupo: boardGrupo, esconderVazios: esconderVazios, calorValor: calorValor, calorLoja: calorLoja, estiloCalor: estiloCalor };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') {
    window.MoisesCancelamentos = api;
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(ligar, 800); });
    else setTimeout(ligar, 800);
  }
})();
