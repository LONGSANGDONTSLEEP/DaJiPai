'use strict';
const fs=require('fs'), assert=require('node:assert/strict');
process.chdir(__dirname);
const text=name=>fs.readFileSync(name,'utf8');

const code=['catalog','expansion','storage','laptops','engine'].map(k=>text('src/'+k+'.js')).join('\n');
new Function('assert',code+`
assert.ok(!compatibleBoard(byId.c144f,byId.bh));
assert.ok(!compatibleBoard(byId.c995,byId.bm));
assert.ok(!compatibleBoard(byId.c124,byId.ba));
assert.ok(compatibleBoard(byId.c995,byId.b85t));
assert.ok(compatibleBoard(byId.c144f,byId.b76g4));
assert.equal(new Set(db.map(x=>x.id)).size,db.length);
for(const k of ['box','psu'])assert.ok(new Set(group[k].map(x=>x.name)).size>=50);
let least=999,verified=0;
for(const cpu of group.cpu){
 const choices=boardChoices(cpu);
 for(const d of cpu.socket==='AM4'?[4]:cpu.socket==='AM5'?[5]:[4,5]){
  const rows=choices.filter(x=>x.board.ddr===d);
  least=Math.min(least,rows.length);
  assert.ok(new Set(rows.map(x=>x.board.name)).size>=10,cpu.name+' D'+d);
  assert.equal(new Set(rows.map(x=>x.band)).size,3);
  for(const {board} of rows){
   assert.ok(group.ram.some(r=>memoryFits(r,board,byId.gig)));
   assert.ok(group.ram.every(r=>memoryFits(r,board,byId.gig)===(r.ddr===d)));
   verified++;
  }
 }
}
console.log('CPU/board pairs',verified,'minimum per DDR generation',least);
assert.equal(configure('game',{},{board:'board23',box:'xd'}).min,undefined);
assert.equal(configure('game',{},{cpu:'c750',ram:'r432'}).min,undefined);
assert.equal(configure('game',{},{cpu:'c124',board:'bb',ram:'r532'}).min,undefined);
for(const a of db){
 assert.ok(a.name && a.why && a.con && a.spec && a.price>=0 && a.office>0 && a.game>0);
 if(a.k==='lap')continue;
 const lock=configure('game',{},{[a.k]:a.id}).at(25000);
 assert.ok(lock,'missing option '+a.id);
 assert.equal(lock.parts[a.k],a);
}
let tested=0;
for(const use of ['game','office']){
 assert.equal(weights[use].reduce((a,b)=>a+b),100);
 for(const q of [{},{g5070:3200,c960:890,r532:1800,bh:300,lg:8900},{r416:2200,tx:990}]){
  const index=configure(use,q);
  if(!Object.keys(q).length){
   const sums=index.coverage();let lo=0,hi=0,min=Infinity;
   for(let b=2000;b<=25000;b++){
    while(sums[hi]<=b)hi++;
    while(sums[lo]<b*.90)lo++;
    min=Math.min(min,hi-lo);
   }
   console.log(use,sums.length,'minimum in band',min);
   assert.ok(min>=6&&sums.length>=1000);
  }
  let last=0;
  for(let b=2000;b<=25000;b+=1){
   let plan=index.at(b);
   if(!plan){assert.ok(b<index.min);continue}
   assert.ok(plan.total<=b&&plan.grade>=last);
   assert.equal(plan.total,keys.reduce((s,k)=>s+price(plan.parts[k],q),0));
   assert.ok(constraints(...["cpu","gpu","board","ram","psu","cool","box"].map(k=>plan.parts[k])));
   const {board,cpu,gpu,ram,box,psu,cool}=plan.parts;
   assert.ok(board.socket===cpu.socket && board.ddr===ram.ddr && (gpu.w||cpu.ig));
   assert.ok(!board.atx||box.atx);assert.ok(box.len>=gpu.len && box.h>=cool.h && psu.w>=gpu.min);
   last=plan.grade;tested++;
   if(b%100===0){
    const arr=laptops(use,q,b);
    assert.ok(arr.every(a=>a.total<=b)&&arr.length>0);
    assert.ok(narrative({...plan,quotes:q},use).risks.length>=2);
   }
  }
 }
}
assert.equal(configure('game',{}, {cpu:'c124f',gpu:'gig'}).min,undefined);
assert.equal(configure('game',{}, {board:'bam',ram:'r532'}).min,undefined);
assert.equal(configure('office',{}, {gpu:'g5080',psu:'p450'}).min,undefined);
console.log('Catalog',db.length, 'Desktop',db.length-group.lap.length,'Laptops',group.lap.length,'Valid budget results',tested);
`)(assert);
new Function('assert',code+'\n'+text('src/market.js')+`
 const sample={date:day(),list:[{cat:'cpu',id:'cpu-11',name:'I5-12400F',price:600},{cat:'cpu',id:'cpu-12',name:'I5-12400',ask:'缺货',price:0}]};
 for(const [id,r] of Object.entries(storageSources)){
  const cat=byId[id].k;
  const row={cat,id:r.key,name:r.name,spec:r.spec,brand:r.brand,price:500};
  const check=x=>matchRows(cat,{date:day(),list:[x]})[id];
  assert.equal(check(row).price,500*r.qty);
  assert.ok(!check({...row,spec:'128GB'}));
  assert.ok(!check({...row,name:row.name+' 256GB起'}));
  assert.ok(!check({...row,id:cat+'-00'}));
 }
 assert.equal(byId.snv1.price,655);
 assert.equal(byId.snv2.price,1530);
 assert.equal(byId.rk5.price,3350);
 assert.equal(byId.rkb32.price,1100);
 const prices=matchRows('cpu',sample);
 assert.equal(prices.c124f.price,600);
 assert.ok(!prices.c124);
 assert.equal(matchRows('gpu',{date:day(),list:[{cat:'gpu',id:'gpu-11',name:'RX7600S',spec:'8GB',price:1200}]}).g7600,undefined);
 market=prices;let index;syncRates();
 assert.equal(price(byId.c124f,{}),600);
 assert.equal(price(byId.c124f,{c124f:500}),500);
 jdPrices.c124f={date:day(),list:750,coupon:699,kind:'coupon'};syncRates();
 assert.equal(price(byId.c124f,{}),699);
 console.log('Market checks passed');
`)(assert);
if(!process.argv.includes('--ui'))process.exit(0);
const {JSDOM}=require('./build/node_modules/jsdom');
const html=text('搭机派网页版.html').replace(/<style>[\s\S]*?<\/style>/,'');
const errors=[];const d=new JSDOM(html,{url:'https://test.invalid/',runScripts:'dangerously',beforeParse(w){
 w.scrollTo=()=>{};w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
 w.HTMLDialogElement.prototype.close=function(){this.open=false};
 w.addEventListener('error',e=>errors.push(e.message));
}});
const w=d.window, $=s=>w.document.querySelector(s);
const all=s=>Array.from(w.document.querySelectorAll(s));
function act(k){const sel='[data-act="'+k+'"]';const a=w.document.querySelector('dialog[open] '+sel)||$(sel);assert.ok(a,k);a.click()}
function value(s,n){const inp=$(s);inp.value=n;inp.dispatchEvent(new w.Event('input'))}
assert.equal(all('.part').length,8);assert.ok(+$('#totalNow').dataset.val<=8000);assert.equal(all('.offer').length,6);act('variant:1');assert.ok(all('.offer')[1].classList.contains('active'));act('condition');act('condition');
act('swap:board');assert.equal(all('.boardBand').length,3);assert.ok(all('#dialog .option').length>=10);act('close');
act('swap:ram');assert.ok(all('#dialog .option').every(el=>el.textContent.includes('DDR'+w.eval('plan.parts.board.ddr'))));act('close');
act('swap:box');assert.ok(all('#dialog .option').length>=50);act('close');
act('swap:psu');assert.ok(all('#dialog .option').length>=50);act('close');
const rid=w.eval('plan.parts.ram.id'),sid=w.eval('plan.parts.ssd.id');
act('batchPrice:'+rid);
value('#cost-'+rid,'-10');assert.ok($('[data-act="saveCosts:keep"]').disabled);
value('#cost-'+rid,499);value('#cost-'+sid,399);
const expected=w.eval('previewCosts().total');
act('saveCosts:keep');assert.equal(+$('#totalNow').dataset.val,expected);
assert.equal(JSON.parse(w.localStorage.getItem('djp1')).quotes[rid],499);
assert.equal(w.eval('plan.parts.ssd.id'),sid);
act('managePrices');act('clearCost:'+rid);act('clearCost:'+sid);act('saveCosts:auto');
assert.equal(w.eval('Object.keys(quotes).length'),0);act('auto');value('#range',8000);
act('rank:0');
for(let i=0;i<8;i++){act('rank:'+i);assert.equal(all('#dialog .option').length,10)}
assert.ok(w.eval('jdLists.every((l,i)=>l.rows.every(r=>r[3]==="-"||byId[r[3]]?.k===keys[i]))'));
act('close');act('lib');act('detail:g5060');$('#jdList').value='3200';$('#jdCoupon').value='2999';act('jdCoupon:g5060');
assert.equal(w.eval('price(byId.g5060,quotes)'),2999);
act('detail:g5060');act('jdReset:g5060');act('home');
assert.equal(w.eval('price(byId.g5060,quotes)'),3199);
act('scores');assert.ok($('#dialog').open);act('close');
act('checks');assert.equal(all('.checkrow').length,6);act('close');
act('swap:gpu');act('try:g5070');act('tryRaise:g5070');assert.ok($('.pinbar'));
value('#range',2000);assert.ok($('.empty'));act('auto');assert.equal(all('.part').length,8);
value('#range',8000);act('use:office');assert.ok($('.part').textContent.includes('核显'));
act('save');$('#titleInput').value='我的 <示例> & 测试';act('confirmSave');
act('mode:lap');act('use:game');assert.ok(all('.laptop').length>2);act('pick:ljg');
act('save');act('confirmSave');act('saved');assert.equal(all('.record').length,2);
all('.compareBox').forEach(el=>el.click());act('compare');assert.ok($('#dialog').textContent.includes('差价'));act('close');
act('record:1');act('restore:1');assert.equal(all('.part .fixed').length,8);act('auto');
act('search');value('#q','rtx 5060 ti');assert.ok(all('.tile').length>=2);act('detail:g5060x');
$('#quote').value=3456;act('quote:g5060x');act('detail:g5060x');assert.equal($('#quote').value,'3456');act('unquote:g5060x');
value('#q','<测试>');assert.ok($('.empty'));act('home');act('help');act('close');
act('saved');act('remove:1');act('delete:1');assert.equal(all('.record').length,1);
assert.ok(w.eval('formatRecord(saved[0])').includes('推荐理由'));
assert.equal(JSON.parse(w.localStorage.getItem('djp1')).saved.length,1);
assert.deepEqual(errors,[]);w.close();console.log('UI flow tests passed');

