'use strict';
function snapshot(){
 const story=narrative(plan,use);
 const items=plan.lap?[plan.lap]:keys.map(k=>plan.parts[k]);
 return {title:plan.lap?.name||story.title,mode,use,budget,when:new Date().toLocaleDateString('zh-CN'),total:plan.total,grade:plan.grade,fit:plan.fit,
  origins:items.map(priceOrigin),ids:items.map(a=>a.id),prices:items.map(a=>price(a,quotes)),scores:items.map(a=>score(a,use,quotes,plan.parts?.cpu)),
  why:story.why,risks:story.risks,reasons:items.map(a=>reason(a,plan.parts,use))};
}
function saveDialog(){
 const s=snapshot();
 modal('保存到我的方案',`<p>${labels[mode]} · ${labels[use]} · ${money(plan.total)} · ${plan.grade} 分</p>
 <h3>方案名称</h3><input class="input" style="width:100%" maxlength="46" id="titleInput" value="${s.title} · ${money(s.total)}" aria-label="方案名称">
 <div class="actions">${btn('close','取消','','outline')}${btn('confirmSave','保存方案','save','primary')}</div>`);
 $('#titleInput').select();
}
function formatRecord(r){
 const out=['搭机派 · '+r.title,`${r.when}   ${labels[r.mode]} / ${labels[r.use]}   推荐分 ${r.grade}/100${r.fit?'   适配度 '+r.fit+'%':''}`,
 `预算 ${money(r.budget)}   合计 ${money(r.total)}   结余 ${money(r.budget-r.total)}`,''];
 r.ids.forEach((id,i)=>{
  const a=byId[id];
  out.push(`${categories[a.k]}   ${a.name}   ${money(r.prices[i])} ${r.origins?.[i]||""}   ${r.scores[i]} 分`,a.spec,r.reasons[i]+'。', '注意 '+a.con,'');
 });
 out.push('推荐理由',...r.why,'','可能的不足',...r.risks,'','金额为参考价或自填价，分数为用途估计。');
 if(r.mode==='desk')out.push('不含显示器、键鼠、系统授权和装机费。请复核 BIOS 支持、显卡实际尺寸、供电接口和散热空间。');
 else out.push('请核对机型年份、配置版本、实际售价、保修和库存。');
 return out.join('\r\n');
}
function exportRecord(r){
 const text=formatRecord(r);
 if(window.chrome?.webview){window.chrome.webview.postMessage('export\n'+text);return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));a.download='搭机派-选购清单.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
window.chrome?.webview?.addEventListener('message',e=>e.data.startsWith('jdRank:')?readRankMessage(e.data):toast(e.data));
function records(){
 view.innerHTML=`<section class="page card"><div class="line"><div class="hgroup">${ic('save',22)}<h1>我的方案</h1><span class="count">${saved.length} 份</span></div>${saved.length>1?btn('compare','对比方案','compare','outline'):''}</div>`+
 (!saved.length?`<div class="empty">${art('box')}<h2>还没有保存的方案</h2><p>保存喜欢的配置，下次打开还能继续查看和对比。</p>${btn('home','去选电脑','spark','primary')}</div>`:
 `<p class="sm">保留保存时的价格和评分。选择两份方案，即可比较配置和差价。</p>`+
 saved.map((r,i)=>`<div class="record line"><div class="hgroup"><input type="checkbox" class="compareBox" value="${i}" aria-label="选择${esc(r.title)}">${art(r.mode==='desk'?'box':'lap')}
 <div><h3>${esc(r.title)}　${badge(r.grade)}</h3><p>${r.ids.slice(0,2).map(id=>byId[id].name).join(' + ')}${r.mode==='lap'?' · '+byId[r.ids[0]].spec:''}</p>
 <b>${money(r.total)}</b>　<small>${labels[r.mode]} · ${labels[r.use]} · ${r.when}</small></div></div>
 <div class="actions">${btn('record:'+i,'查看方案','','outline')}${btn('out:'+i,'导出','download','outline')}${btn('remove:'+i,'','trash','plain','title="删除方案" aria-label="删除方案"')}</div></div>`).join(''))+'</section>';
}
function compare(){
 const checks=[...document.querySelectorAll('.compareBox:checked')];
 if(checks.length!==2){toast('请先勾选两份要比较的方案');return}
 const [a,b]=checks.map(x=>saved[x.value]);
 const rows=[['用途',... [a,b].map(r=>labels[r.mode]+' · '+labels[r.use])],['合计',money(a.total),money(b.total)],['评分',a.grade,b.grade]];
 for(const k of Object.keys(categories)){
  const values=[a,b].map(r=>{
   const i=r.ids.findIndex(id=>byId[id].k===k);if(i<0)return '—';
   const t=byId[r.ids[i]];return t.name+'<br><small>'+t.spec+'</small><br>'+money(r.prices[i]);
  });
  if(values.some(x=>x!=='—'))rows.push([categories[k],...values]);
 }
 rows.push(['不足',a.risks[0],b.risks[0]]);
 modal('对比方案',`<p class="note">差价 ${money(Math.abs(a.total-b.total))}。不同用途和设备类型的评分侧重点不同。</p><table><tr><th>项目</th><th>${esc(a.title)}</th><th>${esc(b.title)}</th></tr>${rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')}</table>`,true);
}
function record(i){
 const r=saved[i];
 modal('已保存的方案',`<h2 style="overflow-wrap:anywhere">${esc(r.title)}</h2><p>${labels[r.mode]} · ${labels[r.use]} · ${r.grade} 分 · 预算 ${money(r.budget)} · 合计 ${money(r.total)}</p>
 <table>${r.ids.map((id,j)=>`<tr><td>${categories[byId[id].k]}</td><td>${byId[id].name}<br><small>${byId[id].spec}</small></td><td>${badge(r.scores[j])}</td><td>${money(r.prices[j])}</td></tr>`).join('')}</table>
 <h3>推荐理由</h3>${list(r.why)}<h3>可能的不足</h3>${list(r.risks)}<div class="note">继续调整会按当前报价重新计价，台式机将固定清单中的配件，可逐项解除。</div>
 <div class="actions">${btn('out:'+i,'导出清单','download','outline')}${btn('restore:'+i,'继续调整','edit','primary')}</div>`,true);
}
function act(str){
 const [action,v]=str.split(':'),a=byId[v];
 switch(action){
  case 'batchPrice':editPrices(v);break;
  case 'managePrices':editPrices('',true);break;
  case 'clearCost':{const input=$('#cost-'+v);input.value='';previewCosts();break}
  case 'saveCosts':saveCosts(v==='keep');break;
  case 'rank':openRanks(+v);break;
  case 'jdRefresh':if(pendingJD<0){pendingJD=+v;openRanks(+v);window.chrome.webview.postMessage('rank:'+v)}break;
  case 'refresh':refreshMarket();break;
  case 'autoPrice':auto=!auto;cacheMarket();home();break;
  case 'jdList':case 'jdCoupon':case 'jdReset':applyJD(action,a);break;
  case 'variant':selection=+v;home();break;
  case 'condition':newOnly=!newOnly;index=null;home();break;
  case 'home':case 'lib':case 'saved':if(action==='lib'){category='';query=''}navigate(action);break;
  case 'search':query=category='';navigate('lib');$('#q').focus();break;
  case 'help':help();break;
  case 'scores':scoring();break;
  case 'checks':checks();break;
  case 'close':dlg.close();break;
  case 'mode':mode=v;update();persist();break;
  case 'use':use=v;index=null;update();persist();break;
  case 'cat':category=v;library();break;
  case 'raise':changeBudget(+v);break;
  case 'pickFilter':swap(...v.split('-'));break;
  case 'swap':swap(v);break;
  case 'detail':detail(a);break;
  case 'quote':case 'unquote':{
   const n=Number($('#quote').value);
   if(action==='quote'&&(!Number.isInteger(n)||n<1||n>99999)){$('#qtip').textContent='请输入 1 至 99,999 元的整数价格。';$('#quote').focus();return}
   if(action==='quote')quotes[v]=n;else delete quotes[v];
   if(chosen&&price(byId[chosen],quotes)>budget)chosen='';
   index=null;dlg.close();update();if(persist())toast('报价已更新，推荐已重新计算');break;
  }
  case 'only':case 'singleRaise':case 'try':case 'tryRaise':case 'pick':attempt(a,action==='only'||action==='singleRaise',action.endsWith('Raise'));break;
  case 'release':delete pins[a.k];index=null;dlg.close();home();persist();break;
  case 'auto':if(mode==='desk'){pins={};index=null}else chosen='';home();persist();break;
  case 'save':saveDialog();break;
  case 'confirmSave':{
   const r=snapshot();r.title=$('#titleInput').value.trim()||r.title;saved.unshift(r);dlg.close();
   if(persist())toast('已保存，可在“我的方案”中查看');break;
  }
  case 'export':exportRecord(snapshot());break;
  case 'out':exportRecord(saved[v]);break;
  case 'record':record(v);break;
  case 'restore':{
   const r=saved[v];mode=r.mode;use=r.use;budget=r.budget;
   if(mode==='desk'){pins=Object.fromEntries(r.ids.map(id=>[byId[id].k,id]));index=null}
   else{chosen=r.ids[0];if(price(byId[chosen],quotes)>budget){const id=chosen;chosen='';attempt(byId[id]);return}}
   navigate('home');persist();break;
  }
  case 'remove':modal('删除方案',`<p>确认删除“${esc(saved[v].title)}”吗？删除后无法恢复。</p><div class="actions">${btn('close','取消','','outline')}${btn('delete:'+v,'确认删除','trash','primary')}</div>`);break;
  case 'delete':saved.splice(+v,1);persist();dlg.close();records();break;
  case 'compare':compare();break;
 }
}
document.querySelectorAll('[data-ic]').forEach(el=>el.innerHTML=ic(el.dataset.ic,el.dataset.ic==='help'?21:el.dataset.ic==='search'?18:15));
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');
 if(b)act(b.dataset.act);
});
dlg.addEventListener('click',e=>{
 if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}
});
document.addEventListener('keydown',e=>{
 if(e.ctrlKey&&e.key.toLowerCase()==='k'){e.preventDefault();act('search')}
 else if(e.key==='Enter'&&e.target.id==='titleInput')act('confirmSave');
 else if(e.key==='Enter'&&e.target.id==='quote')dlg.querySelector('[data-act^="quote:"]').click();
});
$('#range').oninput=e=>changeBudget(Math.round(+e.target.value/100)*100);
$('#range').onkeydown=e=>{
 const dir={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(dir){e.preventDefault();changeBudget(budget+dir*100)}
};
const amt=$('#amount');
$('.amount').onclick=()=>{amt.focus();amt.select()};
amt.onfocus=()=>{amt.value=budget;amt.select()};
amt.onblur=()=>{
 const value=amt.value.replace(/[,\s¥，元]/g,'');
 if(!/^\d+$/.test(value)){budgetUI();toast('请输入整数金额，例如 8000');return}
 if(+value<2000||+value>25000)toast('预算范围为 2,000 至 25,000 元');
 changeBudget(+value);
};
amt.onkeydown=e=>{if(e.key==='Enter')amt.blur();if(e.key==='Escape'){amt.value=budget;amt.blur()}};
syncRates();update();
function checkDate(){
 if(!auto||typeof fetch!=='function')return;
 const cycle=t=>day(t-11*3600000);
 if(cycle(updated)!==cycle(Date.now()))refreshMarket();
}
checkDate();
if(typeof fetch==='function'){
 let lastDay=day();
 setInterval(()=>{if(lastDay!==day()){lastDay=day();syncRates();if(!dlg.open)update()}checkDate()},3600000);
}
if(!storageOK)toast('本地记录读取失败，建议使用导出清单');
