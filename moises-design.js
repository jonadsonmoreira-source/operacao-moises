(function(root){
  'use strict';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money=n=>n==null?'—':Number(n).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
  const number=n=>n==null?'—':Number(n).toLocaleString('pt-BR');
  const dateLabel=date=>date.slice(8)+'/'+date.slice(5,7);
  let serial=0;
  function arrange(){
    const main=document.querySelector('main'),box=document.getElementById('salesReconciliation');
    if(main&&box){let details=document.getElementById('designReconciliation');if(!details){details=document.createElement('details');details.id='designReconciliation';details.className='design-reconciliation';const summary=document.createElement('summary');details.append(summary);main.append(details);}if(box.parentElement!==details)details.append(box);details.hidden=box.hidden;const count=box.querySelectorAll('article').length;details.querySelector('summary').textContent='Diferenças de venda em acompanhamento'+(count?' · '+count+' operaç'+(count===1?'ão':'ões'):'');}
    if(document.body.classList.contains('moises-group')){const chart=document.getElementById('designGroupChart'),leads=document.getElementById('metaLeads');if(chart&&leads&&chart.nextElementSibling!==leads)chart.after(leads);}
  }
  function series(rows,summary,id){
    const counts=new Map(),map=new Map();
    for(const row of rows){if(id&&row.workspace_id!==id)continue;if(!row.record_date?.startsWith(summary.month+'-'))continue;counts.set(row.record_date,(counts.get(row.record_date)||0)+1);map.set(row.record_date,row);}
    return Array.from({length:summary.end},(_,i)=>{const date=summary.month+'-'+String(i+1).padStart(2,'0'),r=map.get(date),valid=r&&counts.get(date)===1&&r.sales!=null&&Number.isFinite(Number(r.sales))&&Number(r.sales)>=0;return {date,sales:valid?Number(r.sales):null,orders:valid&&r.orders!=null?Number(r.orders):null};});
  }
  function chart(rows,{compact=false,label='Faturamento diário',orders=true}={}){
    if(!rows.length)return '<div class="design-chart-empty">Aguardando dias encerrados.</div>';
    const known=rows.filter(r=>r.sales!=null&&Number.isFinite(r.sales));
    if(!known.length)return '<div class="design-chart-empty">Sem registros diários disponíveis.</div>';
    const id='moises-area-'+(++serial),width=680,height=compact?110:250,pad={left:compact?4:58,right:compact?4:18,top:compact?10:20,bottom:compact?12:38},bottom=height-pad.bottom,pw=width-pad.left-pad.right,ph=bottom-pad.top;
    const peak=Math.max(0,...known.map(r=>r.sales)),rough=peak/4||1,power=10**Math.floor(Math.log10(rough)),step=[1,1.25,1.5,2,2.5,5,10].map(n=>n*power).find(n=>n>=rough)||10*power,ceiling=Math.max(step,Math.ceil(peak/step)*step);
    const points=rows.map((r,i)=>({...r,x:pad.left+(rows.length===1?pw/2:i*pw/(rows.length-1)),y:r.sales==null?null:bottom-r.sales/ceiling*ph}));
    const segments=[];let segment=[];for(const p of points){if(p.y==null){if(segment.length)segments.push(segment);segment=[];}else segment.push(p);}if(segment.length)segments.push(segment);
    const paths=segments.map(ps=>{const line=ps.map((p,i)=>(i?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2)).join(' ');return '<path d="'+line+' L'+ps.at(-1).x+' '+bottom+' L'+ps[0].x+' '+bottom+' Z" fill="url(#'+id+')"/><path d="'+line+'" class="chart-line"/>';}).join('');
    const grid=compact?'<line x1="'+pad.left+'" x2="'+(width-pad.right)+'" y1="'+bottom+'" y2="'+bottom+'" class="spark-baseline"/>':Array.from({length:Math.round(ceiling/step)+1},(_,i)=>{const v=i*step,y=bottom-v/ceiling*ph;return '<line x1="'+pad.left+'" x2="'+(width-pad.right)+'" y1="'+y+'" y2="'+y+'" class="chart-grid"/><text x="'+(pad.left-12)+'" y="'+(y+4)+'" text-anchor="end" class="chart-tick">'+esc(v>=1000?number(v/1000)+' mil':number(v))+'</text>';}).join('');
    const labelStep=Math.max(1,Math.ceil((rows.length-1)/6));
    const labels=compact?'':points.filter((_,i)=>i%labelStep===0||i===points.length-1).filter((p,i,a)=>i===0||p.x-a[i-1].x>25).map(p=>'<text x="'+p.x+'" y="'+(height-9)+'" text-anchor="middle" class="chart-tick">'+dateLabel(p.date)+'</text>').join('');
    const kp=points.filter(p=>p.y!=null),best=kp.reduce((a,b)=>b.sales>a.sales?b:a),last=kp.at(-1);
    const dots=compact?'<circle cx="'+last.x+'" cy="'+last.y+'" r="4" class="chart-end"/>':kp.map(p=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="3" class="chart-point"/>').join('')+'<circle cx="'+best.x+'" cy="'+best.y+'" r="10" class="chart-halo"/><circle cx="'+best.x+'" cy="'+best.y+'" r="4" class="chart-end"/>';
    const hits=points.map((p,i)=>{const left=i===0?pad.left/width*100:(points[i-1].x+p.x)/2/width*100,right=i===points.length-1?(width-pad.right)/width*100:(p.x+points[i+1].x)/2/width*100,value=p.sales==null?'Sem registro':money(p.sales),detail=orders?(p.orders==null?'Pedidos não informados':number(p.orders)+' pedidos'):label;return '<button type="button" class="chart-hit" style="left:'+left+'%;width:'+(right-left)+'%" aria-label="'+esc(dateLabel(p.date)+': '+value+', '+detail)+'"><span class="chart-tip '+(i<3?'tip-left':i>points.length-4?'tip-right':'')+'"><small>'+dateLabel(p.date)+'</small><strong>'+esc(value)+'</strong><span>'+esc(detail)+'</span></span></button>';}).join('');
    return '<div class="design-chart '+(compact?'compact':'full')+'"><svg viewBox="0 0 '+width+' '+height+'" '+(compact?'preserveAspectRatio="none"':'')+' role="img" aria-label="'+esc(label)+'"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="currentColor" stop-opacity=".16"/><stop offset="100%" stop-color="currentColor" stop-opacity=".01"/></linearGradient></defs>'+grid+paths+dots+labels+'</svg><div class="chart-interaction">'+hits+'</div></div>';
  }
  function highlights(rows){const known=rows.filter(r=>r.sales!=null);if(!known.length)return '';const peak=known.reduce((a,b)=>b.sales>a.sales?b:a),last=rows.at(-1);return '<div class="design-chart-highlights"><div><small>Maior dia · '+dateLabel(peak.date)+'</small><strong>'+money(peak.sales)+'</strong></div><div><small>Último dia · '+dateLabel(last.date)+'</small><strong>'+(last.sales==null?'Sem registro':money(last.sales))+'</strong></div></div>';}
  function caption(rows){return rows.length?'<div class="design-trend-caption"><span>'+dateLabel(rows[0].date)+'</span><span>Escala da própria loja</span><span>'+dateLabel(rows.at(-1).date)+'</span></div>':'';}
  function note(rows,revenue){const total=rows.reduce((n,r)=>n+Number(r.sales||0),0);return rows.some(r=>r.sales==null)?'Dias sem registro aparecem como lacunas; não são vendas zero.':Math.abs(total-revenue)>.015?'Evolução dos registros diários. O acumulado oficial inclui ajuste do extrato, detalhado na conferência.':'Vendas dos dias encerrados. Selecione um dia para consultar o valor e os pedidos.';}
  function executive(c,s){
    const node=document.getElementById('chart');if(!node)return;
    const section=node.closest('section');if(section){const title=section.querySelector('h3'),intro=section.querySelector('p');if(title)title.textContent='Vendas e mídia por dia';if(intro)intro.textContent='Evolução dos dias encerrados, com escalas separadas.';}
    const rows=series(c.sales,s,c.workspaceId),media=new Map();
    for(const r of c.media||[])if(r.workspace_id===c.workspaceId)media.set(r.record_date,Number(r.media_spend));
    for(const r of c.leads||[])if(r.workspace_id===c.workspaceId&&r.source==='meta_messaging_conversation_started_7d'&&!r.is_partial)media.set(r.record_date,Number(r.meta_spend));
    const mediaRows=rows.map(r=>({date:r.date,sales:media.has(r.date)&&Number.isFinite(media.get(r.date))?media.get(r.date):null,orders:null}));
    node.classList.add('design-live-chart');node.setAttribute('aria-label','Vendas e mídia por dia, em escalas separadas');
    node.innerHTML=highlights(rows)+chart(rows)+'<p class="design-chart-note">'+esc(note(rows,s.revenue))+'</p><div class="design-trend-heading"><span>Investimento diário na Meta</span><span>Escala própria da mídia</span></div><div style="--accent:#c88d47">'+chart(mediaRows,{compact:true,label:'Gasto diário na Meta, antes de tributos',orders:false})+'</div><p class="design-chart-note">Vendas e mídia usam escalas próprias; a altura das linhas não compara seus valores.</p>';
    arrange();
  }
  function group({entries,sales}){
    const all=entries.map(e=>({entry:e,rows:series(sales,e.s,e.id)}));
    for(const {entry:{w,s},rows} of all){const name=w.brand_name||w.name,card=[...document.querySelectorAll('#stores .store')].find(n=>n.querySelector('h3')?.textContent===name);if(!card)continue;
      card.querySelector('.design-card-content')?.remove();const content=document.createElement('div');content.className='design-card-content';
      content.innerHTML='<div class="design-trend-heading"><span>Vendas por dia</span><span>Dias encerrados</span></div>'+chart(rows,{compact:true,label:'Vendas diárias de '+name})+caption(rows)+'<div class="design-card-extra"><div><small>Pedidos</small><strong>'+number(s.orders)+'</strong></div><div><small>Mídia na Meta</small><strong>'+money(s.spend)+'</strong></div><div><small>Conversas</small><strong>'+number(s.leadsComplete?s.leads:null)+'</strong></div></div>';
      card.append(content);
    }
    let panel=document.getElementById('designGroupChart');if(!panel){panel=document.createElement('section');panel.id='designGroupChart';panel.className='design-chart-panel';panel.setAttribute('aria-label','Evolução diária das vendas do grupo');document.getElementById('stores')?.insertAdjacentElement('afterend',panel);}
    const end=Math.max(0,...entries.map(e=>e.s.end)),month=entries[0]?.s.month,rows=Array.from({length:end},(_,i)=>{const parts=all.map(a=>a.rows[i]),valid=parts.every(p=>p&&p.sales!=null);return {date:month+'-'+String(i+1).padStart(2,'0'),sales:valid?parts.reduce((n,p)=>n+p.sales,0):null,orders:valid&&parts.every(p=>p.orders!=null)?parts.reduce((n,p)=>n+p.orders,0):null};});
    panel.innerHTML='<h3>O ritmo das vendas do grupo</h3><p>Resultado diário consolidado das operações exibidas.</p>'+highlights(rows)+chart(rows)+"<p class=\"design-chart-note\">"+esc(note(rows,entries.reduce((n,e)=>n+e.s.revenue,0)))+'</p>';
    arrange();
  }
  root.MoisesDesign={executive,group,chart,series,version:'20261214-lapidado2'};
  if(typeof document!=='undefined'){const main=document.querySelector('main');if(main)new MutationObserver(arrange).observe(main,{childList:true});}
})(typeof window==='undefined'?globalThis:window);