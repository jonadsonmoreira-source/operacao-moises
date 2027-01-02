/* Quadros enxutos: ROAS real líquido de manchete, mês sem dia encerrado
   com aviso único, resumo da semana só quando tem conteúdo.
   Líquido só com reconferência de cancelamentos do mês fechado;
   sem reconferência, número segue bruto e nada é presumido. */
(function () {
  'use strict';
  function brl(v){return v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});}
  function mult(v){return v==null?'—':v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'x';}
  function parseBRL(t){if(!t)return null;var n=Number(String(t).replace(/[^\d,.-]/g,'').replace(/\./g,'').replace(',','.'));return isFinite(n)&&n>0?n:null;}
  function setText(el,v){if(el&&el.textContent!==v)el.textContent=v;}
  function mesSelecionado(){var s=document.getElementById('monthSelector');return s&&/^\d{4}-\d{2}$/.test(s.value||'')?s.value:null;}
  function fimDoMes(iso){if(!iso)return false;var p=iso.split('-').map(Number);return p[2]===new Date(Date.UTC(p[0],p[1],0)).getUTCDate();}
  function dadosMesFechado(){
    var dados=window.MoisesCancelamentos&&window.MoisesCancelamentos.DADOS;
    var mes=mesSelecionado();if(!dados||!mes)return null;
    var lista=Object.keys(dados).map(function(k){return dados[k];})
      .filter(function(d){return d.periodoFim&&d.periodoFim.slice(0,7)===mes&&fimDoMes(d.periodoFim);});
    return lista.length?lista:null;
  }
  function aplicarLoja(){
    var lista=dadosMesFechado();if(!lista)return;
    var brutoEl=document.getElementById('salesTotal');
    var brutoTela=parseBRL(brutoEl&&brutoEl.textContent);
    var d=lista.filter(function(x){return brutoTela&&Math.abs(x.bruto-brutoTela)<1;})[0]||(lista.length===1?lista[0]:null);
    if(!d)return;
    var liquido=Math.round((d.bruto-d.posterior)*100)/100;
    var custo=parseBRL((document.getElementById('taxTotal')||{}).textContent);
    setText(brutoEl,brl(liquido));
    setText(document.getElementById('salesDays'),'bruto '+brl(d.bruto)+' · sai '+brl(d.posterior));
    if(custo){setText(document.getElementById('taxRoas'),mult(liquido/custo));
      setText(document.getElementById('taxRoasCaption'),'líquido de cancelamentos · bruto '+mult(d.bruto/custo));}
    var metrics=document.querySelectorAll('#monthClose .close-metric');
    if(metrics.length>=8){
      setText(metrics[0].querySelector('strong'),brl(liquido));
      setText(metrics[0].querySelector('span'),'bruto '+brl(d.bruto)+' · sai '+brl(d.posterior));
      if(custo)setText(metrics[7].querySelector('strong'),mult(liquido/custo));
    }
    setText(document.getElementById('deckSales'),brl(liquido));
  }
  function aplicarGrupo(){
    var lista=dadosMesFechado();if(!lista||lista.length<6)return;
    var bruto=lista.reduce(function(n,d){return n+d.bruto;},0);
    var posterior=lista.reduce(function(n,d){return n+d.posterior;},0);
    var liquido=Math.round((bruto-posterior)*100)/100;
    var custo=parseBRL((document.getElementById('media')||{}).textContent);
    setText(document.getElementById('revenue'),brl(liquido));
    setText(document.getElementById('revenueNote'),'bruto '+brl(bruto)+' · sai '+brl(posterior));
    if(custo){setText(document.getElementById('roas'),mult(liquido/custo));
      setText(document.getElementById('roasNote'),'líquido de cancelamentos · bruto '+mult(bruto/custo));}
    /* Cards das lojas renderizam antes dos cancelamentos carregarem:
       troca bruto por líquido em cada card, ROAS pela mesma proporção. */
    document.querySelectorAll('#stores .store').forEach(function(card){
      var metrics=card.querySelectorAll('.store-metric strong');
      if(metrics.length<2)return;
      var brutoCard=parseBRL(metrics[0].textContent);
      var d=lista.filter(function(x){return brutoCard&&Math.abs(x.bruto-brutoCard)<1;})[0];
      if(!d||!d.posterior)return;
      var liq=Math.round((d.bruto-d.posterior)*100)/100;
      var roasBruto=parseBRL(metrics[1].textContent);
      setText(metrics[0],brl(liq));
      if(roasBruto)setText(metrics[1],mult(roasBruto*liq/d.bruto));
      var cap=card.querySelector('.store-status');
      if(cap&&cap.textContent.indexOf('bruto')<0)cap.textContent+=' · bruto '+brl(d.bruto);
    });
  }
  function aplicarVazio(){
    var hero=document.getElementById('heroTitle');
    var vazio=!!(hero&&/aguardando fechamento do primeiro dia/i.test(hero.textContent||''));
    ['primaryMetrics','metaLeads','goalPath'].forEach(function(id){
      var el=document.getElementById(id);if(el)el.classList.toggle('enxuto-oculto',vazio);});
    var chart=document.getElementById('chart');
    if(chart&&chart.closest('section'))chart.closest('section').classList.toggle('enxuto-oculto',vazio);
    var history=document.getElementById('history');
    if(history&&history.closest('section'))history.closest('section').classList.toggle('enxuto-oculto',vazio);
  }
  function aplicarSemana(){
    var box=document.getElementById('weeklySummary');if(!box)return;
    var insights=box.querySelectorAll('#jonadsonInsights .insight');
    var tem=[].some.call(insights,function(el){
      return !/ainda não foi publicada|nenhum resumo|nenhuma atualização|sendo preparado/i.test(el.textContent||'');
    });
    box.hidden=!tem;
  }
  function aplicar(){aplicarVazio();aplicarSemana();aplicarLoja();aplicarGrupo();}
  var timer=null;
  function agendar(){clearTimeout(timer);timer=setTimeout(aplicar,250);}
  if(typeof module!=='undefined'&&module.exports)module.exports={parseBRL:parseBRL,fimDoMes:fimDoMes};
  if(typeof window==='undefined')return;
  window.addEventListener('moises-cancelamentos',agendar);
  document.addEventListener('DOMContentLoaded',function(){
    aplicar();
    new MutationObserver(agendar).observe(document.body,{childList:true,subtree:true,characterData:true});
    var sel=document.getElementById('monthSelector');
    if(sel)sel.addEventListener('change',function(){setTimeout(aplicar,600);});
  });
})();
