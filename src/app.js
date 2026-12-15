'use strict';
const $=s=>document.querySelector(s), view=$('#view'),dlg=$('#dialog');
const money=n=>'¥'+Number(n).toLocaleString('en-US');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const art=(k,thumb=false)=>{
 const n=Object.keys(categories).indexOf(k);
 const sprite=`<span aria-hidden="true" class="art ${k}" style="--x:${n%3*50}%;--y:${Math.floor(n/3)*50}%"></span>`;
 return thumb?`<span class="thumb">${sprite}</span>`:sprite;
};
const badge=n=>`<span class="badge ${n>=90?'high':n<70?'low':''}" title="用途推荐分，满分 100">${n}</span>`;
const btn=(act,txt,icon='',cls='',extra='')=>`<button class="${cls}" data-act="${act}" ${extra}>${icon?ic(icon,cls.includes('swap')?15:18):''}${txt}</button>`;
const ext=(href,txt)=>`<a target="_blank" rel="noopener noreferrer" href="${esc(href)}">${txt} ${ic('link',14)}</a>`;
const list=arr=>`<ul>${arr.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const labels={desk:'台式电脑',lap:'笔记本电脑',game:'游戏',office:'办公'};
let saved=[],quotes={},pins={},page='home',mode='desk',use='game',budget=8000,chosen='',index,plan,query='',category='',sort='smart',toastTimer;
let storageOK=true;
try{
 const data=JSON.parse(localStorage.getItem('djp1')||'{}');
 if(Array.isArray(data.saved))saved=data.saved.filter(r=>Array.isArray(r.ids)&&r.ids.every(id=>byId[id]));
 for(const [id,n] of Object.entries(data.quotes||{}))if(byId[id]?.price&&Number.isInteger(n)&&n>0&&n<=99999)quotes[id]=n;
 if(data.mode==='lap')mode='lap';if(data.use==='office')use='office';
 if(Number.isInteger(data.budget))budget=clamp(data.budget,2000,25000);
 for(const [k,id] of Object.entries(data.pins||{}))if(keys.includes(k)&&byId[id]?.k===k)pins[k]=id;
 if(byId[data.chosen]?.k==='lap')chosen=data.chosen;
}catch{storageOK=false}
function persist(){
 try{localStorage.setItem('djp1',JSON.stringify({saved,quotes,pins,mode,use,budget,chosen}));return true}
 catch{toast('无法写入本地存储，建议导出清单留存');return false}
}
function toast(s){clearTimeout(toastTimer);$('#toast').textContent=s;$('#toast').className='show';toastTimer=setTimeout(()=>$('#toast').className='',2900)}
function modal(title,body,wide=false){
 dlg.className=wide?'wide':'';
 dlg.innerHTML=`<div class="modalTitle"><h2 id="dialogTitle">${title}</h2>${btn('close','','close','plain','aria-label="关闭"')}</div><div class="modalBody">${body}</div>`;
 if(!dlg.open)dlg.showModal();$('.modalBody').scrollTop=0;
}
const seg=(target,names,selected,prefix)=>$(target).innerHTML=names.map(k=>btn(prefix+':'+k,labels[k],k,k===selected?'active':'',`aria-pressed="${k===selected}"`)).join('');
function nav(){
 $('#nav').innerHTML=[['home','智能推荐','spark'],['lib','硬件库','db'],['saved','我的方案','save']].map(([k,v,i])=>btn(k,v,i,k===page?'active':'')).join('');
 $('#filters').hidden=page!=='home';
 seg('#mode',['desk','lap'],mode,'mode');seg('#use',['office','game'],use,'use');
}
function budgetUI(){
 const input=$('#amount'),val=money(budget).slice(1);
 input.value=val;input.style.width=(val.length===5?59:72)+'px';
 $('#range').value=budget;$('#range').style.setProperty('--pct',((budget-2000)/230)+'%');
}
function update(){
 nav();budgetUI();
 if(page==='home')home();else if(page==='lib')library();else records();
}
function navigate(dest){page=dest;dlg.close();update();window.scrollTo(0,0)}
function changeBudget(n){
 budget=clamp(Math.round(n),2000,25000);budgetUI();
 if(chosen&&price(byId[chosen],quotes)>budget)chosen='';
 home();persist();
}
function partName(a,p){return a.id==='gig'&&p?'核显 · '+p.cpu.ig:a.name}
let lastIndex,selection=0,offers=[],newOnly=false,lastBudget;
function picker(){
 const start=Math.floor(selection/6)*6;
 return `<section class="card offers"><div class="line"><strong>同预算方案 · ${offers.length} 套</strong>
 <div class="hgroup">${btn('condition',newOnly?'仅新品 · 切换':'含二手 · 切换','','outline')}
 ${btn('variant:'+Math.max(0,start-6),'上一页','','textbtn',start?'':'disabled')}
 ${start/6+1}/${Math.ceil(offers.length/6)}
 ${btn('variant:'+(start+6),'下一页','','textbtn',start+6<offers.length?'':'disabled')}</div></div>
 <div class="offergrid">${offers.slice(start,start+6).map(({parts:p,total},i)=>btn('variant:'+(start+i),
 '<b>'+money(total)+'</b> · '+p.cpu.name.replace(/AMD 锐龙 |英特尔 酷睿 /,'')+'<br>'+partName(p.gpu,p)+'<br><small>'+p.ram.size+' GB 内存 · '+p.ssd.size+' GB SSD</small>','','offer '+(start+i===selection?'active':''))).join('')}</div>
 <small>优先列出预算 90%–100% 的搭配，不足六套时补入低价方案。参考估价可修改，二手件已标注。固定配件优先。</small></section>`;
}
function home(){
 let minimum,rows,notes=[];
 if(mode==='desk'){
  if(index!==lastIndex||!index||budget!==lastBudget){selection=0;lastBudget=budget;}
  if(!index)index=configure(use,quotes,pins,newOnly);
  lastIndex=index;minimum=index.min;offers=index.options(budget);plan=offers[selection]||index.at(budget);
  notes=Object.values(pins).map(id=>btn('release:'+id,byId[id].name+ic('close',14),'pin','tag'));
 }else{
  rows=laptops(use,quotes,budget);
  minimum=Math.min(...group.lap.map(a=>price(a,quotes)));
  plan=rows.find(r=>r.lap.id===chosen)||rows[0];
  if(chosen&&plan)notes=[btn('auto',plan.lap.name+ic('close',14),'pin','tag')];
 }
 const banner='<div id="market">'+marketBar()+'</div>'+(notes.length?`<div class="line note pinbar"><div class="hgroup">已固定 ${notes.join('')}</div>${btn('auto','恢复智能推荐','reset')}</div>`:'');
 if(!plan){
  const possible=minimum&&minimum<=25000;
  view.innerHTML=banner+(mode==='desk'&&newOnly?btn('condition','允许二手配件','','outline'):'')+`<div class="empty card">${art(mode==='desk'?'box':'lap')}<h2>${minimum?'当前预算还差 '+money(minimum-budget):'固定的配件无法搭配'}</h2><p>${minimum?`本地库内符合条件的最低参考价为 ${money(minimum)}。`:'请解除一项固定配件后重试。'}${notes.length?'可取消固定，让系统重新搭配。':''}</p>${possible?btn('raise:'+minimum,'将预算调至 '+money(minimum),'wallet','primary'):btn(notes.length?'auto':'lib',notes.length?'恢复自动推荐':'查看硬件库','reset','primary')}</div>`;
  return;
 }
 plan={...plan,quotes};
 const story=narrative(plan,use);
 view.innerHTML=banner+(mode==="desk"?picker():"")+`<div class="layout"><section class="card left" id="currentList" data-use="${use}" data-rates="${esc(JSON.stringify(quotes))}">${mode==='desk'?desktop():notebooks(rows)}</section>${summary(story)}</div>`;
}
function desktop(){
 return `<div class="panelTitle"><div class="hgroup">${ic('list',21)}<h2>配置清单</h2>${btn('batchPrice','自填价格','edit','soft')}<span class="count">${plan.parts.gpu.w?8:7} 件</span></div>${btn('checks','适配初筛 '+ic('chev',15),'shield','safe')}</div>
 <div class="gridrow colhead"><span>配件</span><span>型号与推荐理由</span><span>评分</span><span>参考价</span><span>操作</span></div>`+
 keys.map(k=>{
  const a=plan.parts[k],r=reason(a,plan.parts,use);
  return `<div class="part gridrow"><span class="kind">${categories[k]}</span>
   <button class="rowMain" data-act="detail:${a.id}" title="${a.spec}&#10;${r} · 查看详情">${art(a.id==='gig'?'cpu':k,true)}<span><strong>${partName(a,plan.parts)}</strong><small>${r}</small></span></button>
   ${badge(score(a,use,quotes,plan.parts.cpu))}${a.id==='gig'?'<span class="price">已包含</span>':btn('batchPrice:'+a.id,money(price(a,quotes))+'<small style="display:block">'+priceOrigin(a)+' · 改价</small>','','price editCost')}
   ${btn('swap:'+k,pins[k]?'固定':'更换',pins[k]?'pin':'swap','swap'+(pins[k]?' fixed':''),`title="更换${categories[k]}" aria-label="更换${categories[k]}"`)}</div>`;
 }).join('');
}
function notebooks(rows){
 return `<div class="panelTitle"><div class="hgroup">${ic('lap',22)}<h2>整机推荐</h2><span class="count">${rows.length} 款</span></div><small>预算内 · 按推荐度</small></div>`+
 rows.map(row=>{
  const a=row.lap,sel=plan.lap.id===a.id;
  return `<div class="laptop ${sel?'selected':''}"><button class="rowMain" data-act="detail:${a.id}">${art('lap',true)}<span><strong>${a.name}</strong><small>${a.spec}</small><p>${a.why}</p></span></button><div class="price">${badge(row.grade)}<br>${money(row.total)}</div>${btn((sel?'detail:':'pick:')+a.id,sel?'看详情':'选这款','',sel?'swap fixed':'swap')}</div>`;
 }).join('');
}
function summary(story){
 const {lap:a,parts:p,total,grade,fit}=plan;
 const dist=a?[['购机',total],['剩余',budget-total]]:[['显卡',price(p.gpu,quotes)],['处理器',price(p.cpu,quotes)],['内存硬盘',price(p.ram,quotes)+price(p.ssd,quotes)],['其他',keys.slice(2).filter(k=>!['ram','ssd'].includes(k)).reduce((s,k)=>s+price(p[k],quotes),0)]];
 const colors=a?['#4267f9','#dfe6ef']:['#4065fc','#8c76ef','#27bda2','#c4cede'];
 const denom=a?budget:total;
 return `<aside class="summary card"><div class="hero">${art(a?'lap':'box')}
 <div class="eyebrow">${ic('spark',17)} ${a?'选中机型':'整机方案'}</div><h1 class="${a?'lapTitle':''}">${a?a.name:story.title}</h1>
 <button class="scoreWrap" data-act="scores"><span class="ring" style="--v:${grade}%"><b>${grade}</b></span><span class="scoreText">综合评分<small>${a?labels[use]+'推荐分':'适配度 '+fit+'%'} ${ic('info',13)}</small></span></button></div>
 <div class="total"><div class="barTitle"><span>预计总价<span class="bigPrice" id="totalNow" data-val="${total}"><em>¥</em>${money(total).slice(1)}</span></span><span class="remain" id="remaining">剩余 ${money(budget-total)}</span></div>
 <div class="ratio">${dist.map(([n,x],i)=>x?`<i title="${n} ${money(x)}" style="background:${colors[i]};flex:${x}"></i>`:'').join('')}</div>
 <div class="legend">${dist.map(([n,x],i)=>`<span title="${money(x)}"><i style="background:${colors[i]}"></i>${n} ${Math.round(x/denom*100)}%</span>`).join('')}</div>
 <div class="actions">${btn('save','保存方案','save','primary')}${btn('export','导出清单','download','outline')}</div></div>
 <div class="review"><h3>${ic('bulb',19)}${a?'为什么选这款':'为什么这样搭配'}</h3>${list(story.why)}
 <div class="caution"><h3>${ic('alert',18)}可能的不足</h3>${list(story.risks.slice(0,2))}${story.risks.length>2?btn('checks','查看全部 '+story.risks.length+' 条提醒 '+ic('chev',13),'','textbtn'):''}</div></div></aside>`;
}
function checks(){
 const {gpu:g,cpu:c,ram:r,board:b,box:x,psu:u,cool:t}=plan.parts;
 const notes=[
 ['处理器和主板',`${c.name} 搭配 ${b.name}，符合 ${c.socket} 平台、代际与供电分档。下单前确认主板的 BIOS 版本支持所选 CPU。`],
 ['内存与硬盘',`主板支持 DDR${b.ddr}，匹配 ${r.size}GB 套装。硬盘使用 M.2 NVMe 接口，实际速度受插槽代际限制。`],
 ['画面输出',g.w?'显示器接在独立显卡上。':`${c.ig} 已集成在处理器内，显示器接主板。`],
 ['电源余量',`选用 ${u.w}W，估算下限 ${powerFloor(g,c)}W。按处理器功耗预算 ${c.power}W、显卡参考功耗 ${g.w}W、其他 80W 加 35% 余量，再与显卡电源建议取较大值。`],
 ['散热与主板尺寸',`机箱支持所选 ${b.atx?"ATX":"M-ATX"} 主板，风冷高 ${t.h}mm，机箱限高 ${x.h}mm。安装前再核对内存高度和散热扣具。`],
 ['显卡空间',g.w?`按显卡预留长度 ${g.len}mm 筛选，机箱限长 ${x.len}mm。预留值为估算，请核对实际品牌的卡长、厚度和供电线弯折空间。`:'使用核显，无独显尺寸限制。']
 ];
 modal('适配检查',`<div class="note">${ext(b.supportURL,"核对厂商 CPU 支持列表和最低 BIOS")} · 通过本地规则筛选。适配度是搭配均衡分，不能保证所有品牌版本都能直接安装。</div>`+notes.map(([n,v])=>`<div class="checkrow">${ic('shield',19)}<div><b>${n}</b><p>${v}</p></div></div>`).join('')+'<h3>可能的不足</h3>'+list(narrative(plan,use).risks)+'<div class="note warm">下单前请商家按完整型号再次核对显卡、电源接口、主板固件和尺寸。预算不含显示器、键鼠、系统授权和装机费。</div>');
}
function scoring(){
 const parts=plan?.parts;
 modal('评分怎么算',`<p>分数为选购参考，满分 100。基础分根据规格、产品定位与使用场景人工评定，不代表跑分、帧率或实测结果。</p>
 <h3>${labels[use]}用途</h3>${parts?`<table><tr><th>配件</th><th>用途评分</th><th>权重</th></tr>${keys.map((k,i)=>`<tr><td>${categories[k]}</td><td>${score(parts[k],use,quotes,parts.cpu)}</td><td>${weights[use][i]}%</td></tr>`).join('')}</table>
 <div class="note">综合评分 ${plan.grade} 分 ≈ 加权分 ${plan.capability.toFixed(1)} × 85% + 适配度 ${plan.fit} × 15%</div>
 <p>适配度从 100 分起，按处理器与显卡失衡、内存或硬盘偏小、显存容量、供电和散热余量等情况扣分。它不代表安装成功率。</p>`:'<p>游戏看移动版显卡、处理器、内存和屏幕。办公看多任务、便携和存储。笔记本直接采用整机用途评分。</p>'}
 <h3>为什么有时会留出余款</h3><p>优先在预算内选合适的方案。为避免小幅提升花太多钱，每千元会从排序分中减去 ${parts?(use==='game'?0.30:1.32):(use==='game'?0.32:0.7)} 分，展示的综合分不扣这部分。</p>
 <p>自填价格相对参考价每降低 10%，该型号用途分上调 1.2 分，反之下调。最多加 6 分或减 12 分，四舍五入后限制在 1 到 100 分。</p>`);
}
