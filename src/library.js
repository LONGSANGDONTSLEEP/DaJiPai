'use strict';
const jd=q=>'https://search.jd.com/Search?keyword='+encodeURIComponent(q);
function library(){
 view.innerHTML=`<section class="page card"><div class="line"><div class="hgroup">${ic('db',22)}<h1>硬件库</h1><span class="count">${db.length} 项</span></div>${btn('use:'+(use==='game'?'office':'game'),labels[use]+'评分 · 切换用途',use,'outline')}</div>
 <div class="query"><div class="searchbox">${ic('search',19)}<input type="search" id="q" placeholder="搜索型号、品牌或类别，如 5060、CPU、小新" aria-label="搜索硬件或笔记本" maxlength="80" value="${esc(query)}"></div>
 <select id="sorting" aria-label="排序方式"><option value="smart">按类别排列</option><option value="grade">评分从高到低</option><option value="low">价格从低到高</option><option value="high">价格从高到低</option></select></div>
 <div class="chips">${btn("rank:"+Math.max(0,keys.indexOf(category)),"京东榜单","","outline")}${[['','全部'],...Object.entries(categories)].map(([k,v])=>btn('cat:'+k,v,'',category===k?'active':'')).join('')}</div>
 <div class="sm" id="found"></div><div class="library" id="results"></div></section>`;
 $('#sorting').value=sort;
 $('#sorting').onchange=e=>{sort=e.target.value;results()};
 $('#q').oninput=e=>{query=e.target.value;results()};results();
}
function normalize(s){return s.toLowerCase().replace(/[\s\-_.+·]/g,'')}
function results(){
 const terms=query.trim().split(/\s+/).map(normalize);
 const shown=db.filter(a=>{
  if(mode==='desk'&&a.k==='board'&&pins.cpu&&!compatibleBoard(byId[pins.cpu],a))return false;
  if(mode==='desk'&&a.k==='board'&&pins.ram&&byId[pins.ram].ddr!==a.ddr)return false;
  if(mode==='desk'&&a.k==='ram'&&(pins.board||pins.cpu)){
   const board=byId[pins.board]||plan?.parts?.board;
   if(!memoryFits(a,board,byId[pins.gpu]))return false;
  }
  const corpus=normalize([a.name,a.spec,a.alias,categories[a.k],a.k,a.why].join(' '));
  return (!category||a.k===category)&&terms.every(t=>corpus.includes(t));
 });
 if(sort==='grade')shown.sort((a,b)=>score(b,use,quotes)-score(a,use,quotes));
 if(['low','high'].includes(sort))shown.sort((a,b)=>(sort==='low'?1:-1)*(price(a,quotes)-price(b,quotes)));
 $('#found').textContent=`共 ${shown.length} 项${mode==="desk"&&(pins.cpu||pins.board||pins.ram)?" · 已按当前平台筛选主板和内存":""} · 点击型号查看两种用途评分、注意事项和报价`;
 $('#results').innerHTML=shown.map(a=>`<div class="tile">
  <button class="rowMain" data-act="detail:${a.id}">${art(a.id==='gig'?'cpu':a.k,true)}<span><strong>${a.name}</strong><small>${a.spec}</small></span></button>
  <p>${a.why}。</p><div class="line">${badge(score(a,use,quotes))}<small>${categories[a.k]}</small><span class="price">${a.price?(priceOrigin(a)+' ')+money(price(a,quotes)):'已包含'}</span>${btn('detail:'+a.id,'看详情','','swap')}</div></div>`).join('')||
 `<div class="empty"><h2>本地库未收录此型号</h2><p>试试简短型号或清除分类。未收录的硬件不会自动生成评分。</p>${btn('search','清空搜索','reset','outline')}　${query.trim()?ext(jd(query.trim()),'去京东搜索'):''}</div>`;
}
function swap(k,filter='all'){
 const current=plan.parts[k],p=plan.parts;
 const fixed=key=>byId[pins[key]];
 const bands=['入门','主流','高端'];
 let hint='选中后固定此配件，其余未固定配件会按预算重算。',controls='',rows=group[k];
 const chips=items=>'<div class="chips">'+items.map(([id,name])=>btn('pickFilter:'+k+'-'+id,name,'',filter===id?'active':'')).join('')+'</div>';
 const option=a=>`<div class="option"><button class="rowMain" data-act="detail:${a.id}"><strong>${a.name} ${a===current?'<span class="tag">当前</span>':''}</strong><small>${a.spec}</small><small>${a.why}</small></button>
 <div>${badge(score(a,use,quotes))}<span class="price">${money(price(a,quotes))}</span></div>
 ${btn('try:'+a.id,'选用','','outline')}</div>`;
 let body='';
 if(k==='board'){
  const all=boardChoices(p.cpu,quotes,fixed('ram'),fixed('box'));
  const types=[...new Set(all.map(x=>x.board.ddr))];
  if(types.length>1)controls=chips([['all','全部'],...types.map(d=>[String(d),'DDR'+d])]);
  const shown=all.filter(x=>filter==='all'||String(x.board.ddr)===filter);
  hint=p.cpu.name+' · '+shown.length+' 款 · '+types.map(d=>'DDR'+d).join(' / ')+'。按同代内存可选主板的当前价格分三档，选板后自动匹配内存和机箱。'+(pins.ram||pins.box?'已按固定内存或机箱筛选，解除固定可查看更多。':'');
  body=bands.map((name,i)=>{
   const items=shown.filter(x=>x.band===i).map(x=>x.board).sort((a,b)=>price(a,quotes)-price(b,quotes));
   return items.length?'<h3 class="boardBand">'+name+' · '+items.length+' 款　'+money(price(items[0],quotes))+' – '+money(price(items.at(-1),quotes))+'</h3>'+items.map(option).join(''):'';
  }).join('');
 }else{
  if(k==='ram'){
   rows=rows.filter(r=>memoryFits(r,p.board,p.gpu));
   hint=p.board.name+' · 仅显示 DDR'+p.board.ddr+(p.gpu.w>=250?'，当前显卡按至少 32GB 筛选':'')+'。如需切换内存代际，请先更换主板。';
   controls=chips([['all','全部'],...Array.from(new Set(rows.map(a=>a.size))).sort((a,b)=>a-b).map(s=>[String(s),s+' GB'])]);
   rows=rows.filter(a=>filter==='all'||String(a.size)===filter);
  }
  if(k==='cpu')rows=rows.filter(a=>group.board.some(b=>(!pins.board||pins.board===b.id)&&compatibleBoard(a,b)&&(!pins.ram||fixed('ram').ddr===b.ddr)&&(!pins.box||!b.atx||fixed('box').atx)));
  if(k==='box'){
   rows=rows.filter(x=>(!fixed('board')?.atx||x.atx)&&(!pins.cool||x.h>=fixed('cool').h)&&(!pins.gpu||x.len>=fixed('gpu').len));
   controls=chips([['all','全部'],['fits','适合当前清单'],['atx','支持 ATX'],['small','仅小板']]);
   if(filter==='fits')rows=rows.filter(x=>(!p.board.atx||x.atx)&&x.len>=p.gpu.len&&x.h>=p.cool.h);
   if(filter==='atx'||filter==='small')rows=rows.filter(x=>x.atx===(filter==='atx'));
  }
  if(k==='psu'){
   const floor=powerFloor(p.gpu,p.cpu);
   rows=rows.filter(a=>!pins.gpu||!pins.cpu||a.w>=floor);
   controls=chips([['all','全部'],['fits','当前 ≥ '+floor+'W'],['low','≤ 650W'],['mid','651–850W'],['max','> 850W']]);
   rows=rows.filter(a=>filter==='all'||(filter==='fits'?a.w>=floor:filter==='low'?a.w<=650:filter==='mid'?a.w>650&&a.w<=850:a.w>850));
  }
  if(newOnly)rows=rows.filter(a=>!a.name.includes('二手')||a===current);
  body='<p class="sm">'+rows.length+' 款 · 按价格排列</p>'+rows.slice().sort((a,b)=>price(a,quotes)-price(b,quotes)).map(option).join('');
 }
 modal('更换'+categories[k],'<p>'+hint+'</p>'+(pins[k]?'<div class="note line">当前已固定 '+current.name+btn('release:'+current.id,'解除固定','pin','textbtn')+'</div>':'')+controls+body,true);
}
function detail(a){
 const match=page==='home'&&plan?.parts?.[a.k]?.id===a.id;
 const cpu=match?plan.parts.cpu:undefined,lp=a.k==='lap';
 const prices=a.price?`<h3>${storageSources[a.id]?"内置渠道参考":"估价"} ${money(a.price)} · 当前采用${priceOrigin(a)} ${quotes[a.id]?'<span class="tag">已使用自填价</span>':''}</h3>
 <div class="query"><label for="quote">${a.k==="ram"?"两条合计":a.k==="ssd"?"此容量单盘价":"我的报价"}</label><input id="quote" type="number" class="input" value="${price(a,quotes)}" min="1" max="99999" step="1" aria-label="我的报价">元 ${btn('quote:'+a.id,'更新价格','','soft')}${quotes[a.id]?btn('unquote:'+a.id,'还原','','textbtn'):''}</div>
 <small id="qtip">${lp?'参考历史发布或上市价，库存与实际售价可能不同。':a.k==='ram'?'请填写两条合计金额，单条报价需要乘二。':a.k==='ssd'?'请核对已选容量，勿填商品页其他容量的起售价。':'未匹配行情时使用估价，独显按芯片系列归类。'} 改价会重新计算推荐。</small>`:'<div class="note">核显包含在处理器价格内。游戏分会根据实际处理器调整。</div>';
 modal(categories[a.k]+'详情',`<div class="dt">${art(a.id==='gig'?'cpu':a.k)}<div><strong>${a.name}</strong><p>${a.spec}</p><div style="margin-top:7px">游戏 ${badge(score(a,'game',quotes,cpu))} 办公 ${badge(score(a,'office',quotes,cpu))}</div></div></div>
 <h3>推荐理由</h3><p>${a.why}。${match&&reason(a,plan.parts,use)!==a.why?reason(a,plan.parts,use)+'。':''}</p>
 <h3>要留意的地方</h3><p>${a.con}</p>
 ${jdLinks(a)}${prices}${a.price?rateDetails(a):''}<div class="links">${a.url?ext(a.url,lp?'查看发布资料':'查看厂商规格'):ext(guide,'装机价格参考')}${a.price?ext(jd(a.name+(lp?' '+a.cpu+' '+a.gpu+' '+a.ram+'G':'')),'去京东比价'):''}</div>
 <div class="actions">${btn('close','关闭','','outline')}${btn(lp?'pick:'+a.id:'try:'+a.id,lp?'查看这款整机':'用它搭配主机',lp?'lap':'pin','primary')}</div>`);
}
function attempt(a,only=false,raise=false){
 const lp=a.k==='lap';
 const draft=lp?{}:{...(only?{}:pins),[a.k]:a.id};
 const next=lp?null:configure(use,quotes,draft,newOnly);
 const min=lp?price(a,quotes):next.min;
 const other=!only&&Object.keys(draft).length>1;
 if(!min||min>25000||min>budget&&!raise){
  const problem=!min?'所选型号与其他固定配件冲突，找不到可用的搭配。':
  `${lp?'这款笔记本':'包含它的最低价方案'}需要 ${money(min)}，超出当前预算 ${money(min-budget)}。`;
  modal('暂时无法选用',`<p>${a.name}</p><div class="note warm">${problem}</div><p>${min>25000?'超出软件预算范围，可以核对并修改实际报价。':'可以换一个型号，或调整以下设置。'}</p>
   <div class="actions">${btn('detail:'+a.id,'返回详情','','outline')}${min&&min<=25000?btn((only?'singleRaise:':'tryRaise:')+a.id,'调至 '+money(min)+' 并选用','','primary'):''}</div>
   ${other?`<div class="actions">${btn('only:'+a.id,'取消其他固定项，只保留这个型号','','soft')}</div>`:''}`);return;
 }
 if(raise)budget=Math.max(budget,min);
 if(lp){mode='lap';chosen=a.id}
 else{mode='desk';pins=draft;index=next}
 persist();navigate('home');toast(lp?'已选中这款笔记本':'已固定'+categories[a.k]+'，其余配件已重新搭配');
}
function help(){
 modal('搭机派 · 新手指南',`<div class="note">先选电脑类型和用途，再拖动预算滑钮。点蓝色金额可直接输入 2,000 至 25,000 元。</div>
 <h3>如何挑选</h3>
 <p>台式机按接口、内存代际、供电和机箱预留空间筛选，优先匹配预算内的高分组合。游戏更看重显卡，办公更看重处理器和内存。点击型号查看详情，点击“更换”可固定一件或多件配件。</p>
 <p>笔记本按整机评分，列表只展示预算内的机型。型号、年份、处理器和显卡都要对上。同名笔记本显卡和台式机显卡的性能可能差很多。</p>
 <h3>评分含义</h3><p>评分是基于规格和用途的人工估计，不是实测。分数适合在同一品类中比较。点推荐卡的分数查看当前权重、适配度和排序依据。</p>
 <h3>价格和数据</h3><p>本地库整理于 2026 年 12 月 15 日，含 ${db.length-group.lap.length} 个台式机选项、${group.lap.length} 款笔记本。台式机参考国内渠道行情估算，二手件单独标明，散片与盒装、不同品牌和保修条件会有差价，笔记本参考历史上市资料，不含补贴，不保证有货。请以商家当日报价为准。台式机预算只含主机硬件。</p>
 <p>点击型号可以去京东比价，分别录入新品标价与券后价后重算。每日自动同步电脑报价网未税渠道行情，缓存超过次日回退估价。配件图片仅示意类别。电源余量、散热等级和机箱预留均为初筛条件，下单前请商家按具体版本复核。</p>
 <div class="links">${ext(guide,'电脑报价网 · 渠道参考')}${ext(ng+'5060-family/','NVIDIA · 电源规格')}${ext(ryzen,'AMD · 处理器')}${ext(byId.ba.url,'微星 · 主板')}${ext(byId.xb.url,'君主 · 机箱')}${ext(byId.ltb.url,'IT之家 · 机型示例')}</div>
 <h3>本地保存</h3><p>按 Ctrl + K 搜索内置库。方案和自填价保存在本机，只有点击外部链接才会打开浏览器。已保存的方案保留当时的价格，可从“我的方案”比较或导出为文本。</p>
 <div class="actions">${btn('close','知道了','ok','primary')}</div>`,true);
}
