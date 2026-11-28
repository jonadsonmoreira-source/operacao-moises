const {test}=require('node:test');const assert=require('node:assert/strict');
const api=require('../sales-reconciliation.js');
const report={workspace_id:'porto',period_start:'2026-11-01',period_end:'2026-11-27',official_sales:'578.60',original_sales:'680.09',daily_snapshot:[{record_date:'2026-11-01',sales:0},{record_date:'2026-11-26',sales:637.51},{record_date:'2026-11-27',sales:42.58}]};
const daily=report.daily_snapshot.map(r=>({...r,orders:1}));
const db={from:()=>({select:()=>({in:()=>({order:async()=>({data:[report]})})})})};
test('extrato substitui somente o acumulado coberto, sem alterar dias',async()=>{await api.load(db,['porto']);const before=JSON.stringify(daily);assert.equal(api.sum(daily),578.60);assert.equal(JSON.stringify(daily),before);});
test('novos dias somam ao extrato sem repetir a diferença',()=>{assert.equal(api.sum([...daily,{record_date:'2026-11-28',sales:100}]),678.60);assert.equal(api.sum(daily),578.60);});
test('intervalo parcial, outra loja e outro mês permanecem intactos',()=>{assert.equal(api.sum(daily.slice(2)),42.58);assert.equal(api.sum(daily,'floripa'),680.09);assert.equal(api.sum([{record_date:'2026-10-27',sales:120}]),120);});
test('usa os dias atuais para evitar descontar diferença duas vezes após conciliação',()=>{assert.equal(api.sum(daily.map(r=>({...r,sales:r.record_date==='2026-11-26'?536.02:r.sales}))),578.60);});
