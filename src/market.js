'use strict';
const models={
 "cpu": {
  "I3-14100F": "c141f",
  "I5-14400F": "c144f",
  "I5-14600KF": "c146kf",
  "I5-13400F": "c134f",
  "R5-5500GT": "c550g",
  "I3-12100F": "c121f",
  "I5-12400": "c124",
  "I5-12400F": "c124f",
  "i5-12600KF": "c126kf",
  "i3 12100 4核8线集成": "c121",
  "I3-13100 4核8线集成": "c131",
  "I514400 10核16线集显": "c144",
  "RYzen5 5600GT集显": "c560gt",
  "RYzen5 5500不带集显": "c550",
  "RYzen5 5600不带集显": "c560n",
  "RYzen7 5700G集显": "c570g",
  "R5 5600X不带集显": "c560x",
  "R7 5700X不带集显": "c570x",
  "R5-7500F不带集显": "c750",
  "R7-7700集显": "c770",
  "R7-7800X3D集显": "c780",
  "R5-9600X集显": "c960",
  "R7-9700X集显": "c970",
  "R7-9800X3D集显": "c980",
  "R9-9950X3D集显": "c995"
 },
 "mb": {
  "微星A520M-A PRO (D4)": "bam",
  "微星B550M-A PRO (D4)": "b55",
  "微星B550M PRO-VDH WIFI (D4)": "b55w",
  "微星 PRO B760M-E DDR4": "b76e",
  "微星 B760M GAMING PLUS WIFI DDR4 小电竞星": "b76g4",
  "微星 B760M GAMING PLUS WIFI DDR5 小电竞星": "b76g5",
  "微星PRO B650M-B 带5V (D5)": "b65b",
  "微星B650M BOMBER WIFI (D5)": "bm",
  "微星B850M GAMING PLUS WIFI6E (D5)": "b85e"
 },
 "ssd": {},
 "psu": {
  "长城电源X6金牌全模额定 650W": "px6",
  "长城电源X7金牌全模ATX3.1 额定 750W": "px7",
  "长城电源X8金牌全模 额定 850W": "px8",
  "航嘉WD500K 金牌 额定500W": "pwd5",
  "航嘉WD650K金牌（650W）": "pwd6",
  "航嘉WD750K金牌（750W）": "pwd7"
 },
 "cooler": {
  "利民风冷/TL-AX 120 R SE（单塔四热管 无光 双平台 ）": "tx",
  "利民风冷/TL-AK 120 SE（单塔五热管 无光）": "tak",
  "利民风冷/TR-BA 120 SE（单塔六热管 无光）": "tba"
 },
 "ram": {},
 "case": {
  "A21白色": "xa21",
  "GT502弹药库（白色）": "xgt"
 }
};
for(const [id,key] of morePower)models.psu[key.trim()]=id;
models.gpu={};
for(const [id,r] of Object.entries(storageSources))models[byId[id].k][r.name]=id;
const endpoint='https://www.yunzhuanmi.com/bj/api.php?action=list&size=200';
const day=(t=Date.now())=>new Date(t+28800000).toISOString().slice(0,10);
const validMoney=n=>Number.isFinite(n)&&n>0&&n<=99999;
function matchRows(cat,data){
 const hits={};
 for(const x of data.list){
  if(x.cat!==cat||x.ask||!validMoney(x.price)||!/^\w+-[a-f\d]+$/i.test(x.id)||/拆机|二手|工包|翻新|矿卡/.test(x.name))continue;
  let id=models[cat][x.name.trim()];
  if(cat==='gpu'){
   const chip=x.name.toUpperCase().replace(/\s/g,'').match(/(?:RTX|RX)\d{4}(?:TISUPER|TI|SUPER|XT|XTX)?/);
   const size=x.spec?.match(/\b(\d+)GB/i);
   const explicit=x.name.match(/(?:^|[^\d])(\d{1,2})G(?:B|D|\s|$|[^A-Z])/i);
   if(!chip||!size||/XTX|D版|笔记本|RX\s*\d{4}[SM]|RTX\s*\d{4}(?:TI)?\s*(?:SUPER|D\b|M\b)|\d{5}/i.test(x.name)||explicit&&explicit[1]!==size[1])continue;
   id=group.gpu.find(g=>!g.name.includes('二手')&&g.name.toUpperCase().replace(/\s/g,'').endsWith(chip[0]+size[1]+'GB'))?.id;
  }
  if(!id||!byId[id]||byId[id].name.includes('二手'))continue;
  const rule=storageSources[id];
  if(cat==='ram'||cat==='ssd'){
   if(!rule||x.id!==rule.key||x.brand!==rule.brand||x.spec!==rule.spec||!storageMatches(byId[id],rule))continue;
  }
  const qty=rule?.qty||1;
  (hits[id]??=[]).push({date:data.date,price:Math.ceil(x.price*qty),unit:x.price,qty,name:x.name+(qty===2?' × 2':''),key:x.id});
 }
 return Object.fromEntries(Object.entries(hits).map(([id,a])=>{
  a.sort((x,y)=>x.price-y.price);
  return [id,{...a[Math.floor((a.length-1)/2)],samples:a.length}];
 }));
}
let market={},jdPrices={},loading=false,updated=0,fail='',auto=true;
try{
 const m=JSON.parse(localStorage.getItem('djp-market')||'{}');
 market=m.market||{};
 if(m.storageVersion!==2){for(const id in market)if(['ram','ssd'].includes(byId[id]?.k))delete market[id];m.updated=0;}jdPrices=m.jdPrices||{};updated=+m.updated||0;auto=m.auto!==false;
}catch{}
function cacheMarket(){
 try{localStorage.setItem('djp-market',JSON.stringify({market,jdPrices,updated,auto,storageVersion:2}))}catch{toast('行情缓存写入失败')}
}
function activeRate(a){
 const j=jdPrices[a.id],m=market[a.id];
 if(j&&j.date===day()&&validMoney(j[j.kind]))return {price:Math.ceil(j[j.kind]),label:j.kind==='coupon'?'京东券后':'京东标价'};
 if(m&&validMoney(m.price)&&[day(),day(Date.now()-86400000)].includes(m.date))return {price:m.price,label:(m.qty===2?'单条×2 ':'渠道 ')+m.date.slice(5)};
}
function syncRates(){
 for(const a of db)a.live=activeRate(a);
 index=null;
}
function priceOrigin(a){
 return !a.price?'已含':quotes[a.id]?'自填':a.live?.label||(storageSources[a.id]?'快照':null)||(a.k==='lap'?'历史价':a.name.includes('二手')?'二手估':'估价');
}
function marketBar(){
 const count=db.filter(a=>a.live&&!quotes[a.id]).length;
 return '<div class="market"><strong>国内行情</strong> '+btn('rank:0','京东榜单','','outline')+btn('managePrices','我的报价 '+Object.keys(quotes).length,'','textbtn')+' '+(loading?'正在查询…':updated?'上次完整同步 '+esc(new Date(updated).toLocaleString('zh-CN')):'未完整同步')+' · '+count+' 项已采用外部报价 '+btn('refresh','刷新行情','','outline',loading?'disabled':'')+btn('autoPrice',auto?'自动更新已开':'自动更新已关','','textbtn')+
 '<br><small>'+esc(fail)+' 电脑报价网每日更新 · 未税渠道参考价，非最终售价。未匹配用快照或估价。点配件查京东标价和券后价。</small></div>';
}
async function getCategory(cat){
 const rows=[];let date;
 for(let pageNo=1;pageNo<=6;pageNo++){
  const res=await fetch(endpoint+'&cat='+cat+'&page='+pageNo,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});
  if(!res.ok)throw Error();
  const {ok,data}=await res.json();
  if(!ok||!Array.isArray(data.list)||!data.list.length||!/^\d{4}-\d{2}-\d{2}$/.test(data.date)||date&&date!==data.date)throw Error();
  date=data.date;rows.push(...data.list);
  if(!data.has_more)return matchRows(cat,{date,list:rows});
 }
 throw Error();
}
async function refreshMarket(){
 if(loading)return;
 loading=true;fail='';if($('#market'))$('#market').innerHTML=marketBar();
 const errors=[],cats=Object.keys(models);
 const next={...market};
 async function worker(){
  while(cats.length){
   const cat=cats.shift();
   try{
    const matches=await getCategory(cat);
    for(const id in next)if(next[id].key?.startsWith(cat+'-'))delete next[id];
    Object.assign(next,matches);
   }catch{errors.push(cat)}
  }
 }
 await Promise.all([worker(),worker(),worker()]);
 market=next;loading=false;
 if(errors.length)fail=errors.length+' 类刷新失败，保留有效缓存。';
 else updated=Date.now();
 syncRates();cacheMarket();if(!dlg.open)update();else{if($('#market'))$('#market').innerHTML=marketBar();dlg.addEventListener('close',()=>update(),{once:true})}
}
function rateDetails(a){
 const m=(a.live?.label?.startsWith('渠道')||a.live?.label?.startsWith('单条')?market[a.id]:storageSnapshot(a))||market[a.id],j=jdPrices[a.id]||{};
 const cat=({board:'mb',box:'case',cool:'cooler'})[a.k]||a.k;
 const source=m?esc(m.date)+' · '+(m.qty===2?money(m.unit)+' × 2 = ':'')+money(m.price)+' · '+ext('https://diannaobaojia.com/p/'+encodeURIComponent(m.key)+'.html',esc(m.name))+(a.k==='gpu'?'（同芯片及显存 '+m.samples+' 条取中间档）':''):'暂无匹配 · '+ext('https://diannaobaojia.com/c/'+cat+'.html','查同类行情');
 return (a.k==='board'?'<p>'+ext(a.supportURL,'核对 CPU 型号和最低 BIOS')+'</p>':'')+
 (a.k==='lap'?'':'<p>未税渠道参考价，非最终售价<br>'+source+'</p>')+
 (a.name.includes('二手')?'':'<h3>京东新品 · '+ext(jd(a.name+' '+(a.k==='ram'?a.spec:'')),'查京东商品')+'</h3><p>手动记录同一商品的标价和可用券后价。当天有效，按整元向上取整。'+(j.date?'记录于 '+esc(j.date):'')+'</p>'+
 '<div class="jdfields"><label>标价 ¥ <input class="input" type="number" id="jdList" step="0.01" value="'+(validMoney(j.list)?j.list:'')+'"></label><label>券后价 ¥ <input class="input" type="number" id="jdCoupon" step="0.01" value="'+(validMoney(j.coupon)?j.coupon:'')+'"></label></div>'+
 '<div class="actions">'+btn('jdList:'+a.id,'用标价','','outline')+btn('jdCoupon:'+a.id,'用券后价','','soft')+(j.date?btn('jdReset:'+a.id,'清除','','textbtn'):'')+'</div><small id="jdTip">采用京东价会替换自填价。优惠以账号、地区和结算页为准。</small>');
}
function applyJD(action,a){
 if(action==='jdReset')delete jdPrices[a.id];
 else{
  const list=+$('#jdList').value,coupon=+$('#jdCoupon').value;
  if(!validMoney(list)||($('#jdCoupon').value||action==='jdCoupon')&&(!validMoney(coupon)||coupon>list)){
   $('#jdTip').textContent='请输入有效标价，券后价须大于零且不超过标价。';return;
  }
  jdPrices[a.id]={date:day(),list,coupon,kind:action==='jdList'?'list':'coupon'};
  delete quotes[a.id];
 }
 cacheMarket();syncRates();persist();dlg.close();update();
}
