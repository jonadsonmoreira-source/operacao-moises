const test=require('node:test');const assert=require('node:assert');
const fs=require('node:fs');const path=require('node:path');
const base=path.join(__dirname,'..');
const ap=fs.readFileSync(path.join(base,'apresentacao.html'),'utf8');
const gr=fs.readFileSync(path.join(base,'grupo.html'),'utf8');
const enx=require(path.join(base,'enxutos.js'));
test('leitura direta e quadros repetidos fora da loja',()=>{
  for(const c of ['executive-support','tax-summary','simple-reading'])assert.match(ap,new RegExp('class="card '+c+'" hidden'));
  assert.match(ap,/Faturamento líquido/);assert.match(ap,/ROAS real/);});
test('grupo sem fechamento separado, eficiencia e ritmo repetidos',()=>{
  for(const c of ['closing','efficiency','pace'])assert.match(gr,new RegExp('class="'+c+' enter" hidden'));});
test('parse BRL e fim do mes',()=>{
  assert.strictEqual(enx.parseBRL('R$ 777.734,63'),777734.63);
  assert.strictEqual(enx.fimDoMes('2026-12-31'),true);
  assert.strictEqual(enx.fimDoMes('2026-12-30'),false);});
test('scripts enxutos ligados nas duas telas',()=>{
  assert.match(ap,/enxutos\.js/);assert.match(gr,/enxutos\.js/);});
