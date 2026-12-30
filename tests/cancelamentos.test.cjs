const {test}=require('node:test');const assert=require('node:assert/strict');
const api=require('../cancelamentos.js');
api.definirDados([
 {operation:'jaragua',period_start:'2026-12-01',period_end:'2026-12-26',read_at:'2026-12-28',gross_sales:2924839.85,gross_orders:652,cancelled_orders:32,cancelled_value:168010.19,posterior_value:127301.73,whatsapp_orders:24,presencial_orders:4,no_origin_orders:4,note:'Total inclui 1 atacadista de R$ 42.900 e 2 simbólicos de centavos; sem eles: 29 pedidos, R$ 125.110, ticket R$ 4.314.'},
 {operation:'floripa',period_start:'2026-12-01',period_end:'2026-12-26',read_at:'2026-12-28',gross_sales:787949.89,gross_orders:176,cancelled_orders:6,cancelled_value:20570,posterior_value:15176.01,whatsapp_orders:6,presencial_orders:0,no_origin_orders:0},
 {operation:'beira-rio',period_start:'2026-12-01',period_end:'2026-12-26',read_at:'2026-12-28',gross_sales:711279.63,gross_orders:175,cancelled_orders:5,cancelled_value:17895,posterior_value:10709.98,whatsapp_orders:3,presencial_orders:0,no_origin_orders:2},
 {operation:'porto',period_start:'2026-12-01',period_end:'2026-12-26',read_at:'2026-12-28',gross_sales:432551.22,gross_orders:101,cancelled_orders:6,cancelled_value:24575,posterior_value:11029.95,whatsapp_orders:0,presencial_orders:0,no_origin_orders:6},
 {operation:'morada',period_start:'2026-12-01',period_end:'2026-12-26',read_at:'2026-12-28',gross_sales:390987,gross_orders:93,cancelled_orders:3,cancelled_value:11285,posterior_value:8285,whatsapp_orders:1,presencial_orders:0,no_origin_orders:2},
]);
test('liquido = bruto - posterior, sem descontar duas vezes',()=>{
  assert.equal(api.liquido(api.DADOS.floripa),772773.88);
  assert.equal(api.liquido(api.DADOS.jaragua),2797538.12);
  assert.equal(api.jaFora(api.DADOS.porto),13545.05);
});
test('grupo 5 operacoes fecha',()=>{const g=api.grupo();
  assert.equal(Math.round(g.posterior*100)/100,172502.67);
  assert.equal(g.liquido,5075104.92);assert.equal(g.totalPedidos,52);
  assert.equal(g.whatsapp,34);assert.equal(g.semOrigem,14);});
test('ranking em reais, Jaragua primeiro',()=>{
  assert.equal(api.ranking()[0].slug,'jaragua');
  assert.equal(api.ranking().length,5);});
test('outlet pendente sem numero presumido',()=>{
  const h=api.boardLoja('outlet');assert.match(h,/pendente/);assert.doesNotMatch(h,/R\$/);});
test('sem origem nao vira canal Gestao',()=>{
  assert.doesNotMatch(api.boardLoja('porto'),/origem Gestão/);
  assert.match(api.boardLoja('porto'),/não preenchido/);});
test('escala de calor: Jaragua mais quente, menores mais laranja',()=>{
  const r=api.ranking().map(x=>api.calorValor(x.d));
  assert.equal(r[0],1);
  for(let i=1;i<r.length;i++) assert.ok(r[i]<r[i-1],'calor cai com o valor');
  assert.ok(api.calorLoja(api.DADOS.jaragua)>api.calorLoja(api.DADOS.morada));
  assert.match(api.boardGrupo(),/cancel-heat-bar/);
  assert.doesNotMatch(api.boardGrupo()+api.boardLoja('jaragua'),/coleta|Quanto mais vermelho|ainda estava|Cancelamento não é/);
  assert.match(api.boardGrupo(),/Total cancelado/);assert.match(api.boardGrupo(),/Já fora do faturamento/);
  assert.match(api.boardGrupo(),/Sai do faturamento/);assert.match(api.boardGrupo(),/Faturamento líquido/);
  assert.match(api.boardLoja('morada'),/--heat:0\./);
  assert.match(api.boardLoja('jaragua'),/--heat:1\.000/);});
