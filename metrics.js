(function(root){
  'use strict';
  const source='meta_messaging_conversation_started_7d';
  const key=r=>r.record_date||r.date;
  const dayKey=(month,day)=>month+'-'+String(day).padStart(2,'0');
  function today(now=new Date()){
    const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
    return `${p.year}-${p.month}-${p.day}`;
  }
  const days=month=>{const [y,m]=month.split('-').map(Number);return new Date(Date.UTC(y,m,0)).getUTCDate();};
  const ratio=(n,d)=>Number.isFinite(n)&&Number.isFinite(d)&&d>0?n/d:null;
  function summarize({month,workspaceId,sales=[],media=[],leads=[],taxes=[],invoices=[],now=new Date(),through=null}){
    const date=today(now),limit=month<date.slice(0,7)?days(month):month===date.slice(0,7)?Number(date.slice(-2))-1:0;
    const end=Math.min(limit,through?Number(through.slice(-2)):limit),endDate=dayKey(month,end);
    const selected=list=>list.filter(r=>(!workspaceId||!r.workspace_id||r.workspace_id===workspaceId)&&key(r)>=month+'-01'&&key(r)<=endDate&&end>0);
    const unique=list=>{const map=new Map();let duplicate=false;for(const r of list){if(map.has(key(r)))duplicate=true;map.set(key(r),r);}return {map,duplicate};};
    const sm=unique(selected(sales)),mm=unique(selected(media)),lm=unique(selected(leads).filter(r=>r.source===source&&!r.is_partial));
    const mediaMap=new Map([...mm.map].map(([d,r])=>[d,Number(r.media_spend??r.media)]));
    for(const [d,r] of lm.map)mediaMap.set(d,Number(r.meta_spend));
    const saleRows=[...sm.map.values()],reconciliation=root.MoisesReconciliation?.active(month,workspaceId);
    const missingSales=[],missingMedia=[],missingLeads=[];
    for(let day=1;day<=end;day++){const d=dayKey(month,day);if(!sm.map.has(d))missingSales.push(d);if(!mediaMap.has(d))missingMedia.push(d);if(!lm.map.has(d))missingLeads.push(d);}
    const duplicate=sm.duplicate||mm.duplicate||lm.duplicate;
    const invalid=saleRows.some(r=>!Number.isFinite(Number(r.sales))||Number(r.sales)<0||!Number.isInteger(Number(r.orders))||Number(r.orders)<0)||[...mediaMap.values()].some(n=>!Number.isFinite(n)||n<0)||[...lm.map.values()].some(r=>!Number.isInteger(Number(r.leads))||Number(r.leads)<0);
    const complete=end>0&&!missingSales.length&&!missingMedia.length&&!duplicate&&!invalid;
    const fullMonth=complete&&end===days(month);
    const pendingReconciliation=!!reconciliation&&reconciliation.status!=='resolved';
    const reportCovered=!reconciliation||(sm.map.has(reconciliation.period_end)&&reconciliation.daily_snapshot.filter(r=>Number(r.sales)>0).every(r=>sm.map.has(r.record_date)));
    const intersects=!!reconciliation&&endDate>=reconciliation.period_start;
    const revenueReliable=complete&&(!intersects||reportCovered);
    const rawSales=saleRows.reduce((n,r)=>n+Number(r.sales||0),0);
    const revenue=root.MoisesReconciliation?root.MoisesReconciliation.sum(saleRows,workspaceId):rawSales;
    const orders=saleRows.reduce((n,r)=>n+Number(r.orders||0),0),spend=Math.round([...mediaMap.values()].reduce((n,v)=>n+v,0)*100)/100,leadCount=[...lm.map.values()].reduce((n,r)=>n+Number(r.leads),0);
    const ownTaxes=taxes.filter(r=>!workspaceId||!r.workspace_id||r.workspace_id===workspaceId),ownInvoices=invoices.filter(r=>!workspaceId||!r.workspace_id||r.workspace_id===workspaceId);
    const cost=root.MoisesWorkspace.mediaCost(month,spend,ownTaxes,ownInvoices,{useInvoices:fullMonth});
    const ordersReliable=revenueReliable,leadsComplete=complete&&!missingLeads.length;
    const forecast=field=>{
      if(!complete)return null;
      let result=field==='sales'?revenue:spend;
      if(month<date.slice(0,7))return fullMonth?result:null;
      const [y,m]=month.split('-').map(Number);
      if(field==='media')return end?spend/end*days(month):null;
      if(reconciliation&&rawSales!==revenue)return revenue/end*days(month);
      for(const sunday of [false,true]){
        const isSunday=d=>new Date(Date.UTC(y,m-1,d)).getUTCDay()===0;
        const observed=Array.from({length:end},(_,i)=>i+1).filter(d=>isSunday(d)===sunday);
        const remaining=Array.from({length:days(month)-end},(_,i)=>i+end+1).filter(d=>isSunday(d)===sunday);
        if(remaining.length&&!observed.length)return null;
        result+=observed.length?observed.reduce((n,d)=>n+Number(sm.map.get(dayKey(month,d)).sales),0)/observed.length*remaining.length:0;
      }
      return result;
    };
    return {month,end,through:end?endDate:null,limit,closed:month<date.slice(0,7),days:days(month),complete,fullMonth,duplicate,invalid,missingSales,missingMedia,missingLeads,reconciliation,pendingReconciliation,revenueReliable,ordersReliable,leadsComplete,rawSales,revenue,orders,spend,leads:leadCount,cost,
      roas:revenueReliable?ratio(revenue,cost.total):null,grossRoas:revenueReliable?ratio(revenue,spend):null,
      ticketEstimate:revenueReliable?ratio(revenue,orders):null,ticket:ordersReliable?ratio(revenue,orders):null,cpl:leadsComplete?ratio(spend,leadCount):null,orderLeadRatio:ordersReliable&&leadsComplete?ratio(orders*100,leadCount):null,
      projection:forecast('sales'),mediaProjection:forecast('media')};
  }
  function group(items){
    const sum=k=>items.reduce((n,r)=>n+Number(r[k]||0),0),complete=items.length>0&&items.every(r=>r.complete&&r.through===items[0].through),revenue=sum('revenue'),spend=sum('spend'),orders=sum('orders'),cost=items.reduce((n,r)=>n+r.cost.total,0);
    return {revenue,spend,orders,cost,complete,ticketEstimate:complete?ratio(revenue,orders):null,roas:complete&&items.every(r=>r.revenueReliable)?ratio(revenue,cost):null,ticket:complete&&items.every(r=>r.ordersReliable)?ratio(revenue,orders):null,costPerOrder:complete&&items.every(r=>r.ordersReliable)?ratio(cost,orders):null};
  }
  const api={summarize,group,today,days,ratio};root.MoisesMetrics=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
