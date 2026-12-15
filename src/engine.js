'use strict';
const weights={
 game:[47,23,5,10,7,3,3,2],
 office:[4,34,10,22,16,4,6,4]
};
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x));
const price=(a,quotes)=>quotes[a.id]??a.live?.price??a.price;
const score=(a,use,quotes,cpu)=>{
 const base=a.id==='gig'&&use==='game'&&cpu?cpu.iv:a[use];
 return clamp(Math.round(base+(a.price?clamp((1-price(a,quotes)/a.price)*12,-12,6):0)),1,100);
};
function powerFloor(g,c){
 return Math.max(g.min,Math.ceil((c.power+g.w+80)*1.35));
}
// 按厂商列出的处理器系列建立白名单，另加保守的供电和定位限制。
const families={
 AM4:['430 460 465','360','550 550g 560 560gt 560n 560x 570g 570x'],
 AM5:['750 760 770 780 790','860 870','960 970 980 990 995'],
 LGA1700:['121 121f 124 124f 126kf','131 134f','141f 144 144f 145 146kf 146k 147kf']
};
for(const b of group.board){
 const familiesForBoard=families[b.socket].slice();
 if(b.id==='bh')familiesForBoard.splice(1);
 if(b.id==='b55')familiesForBoard[0]='';
 b.support=new Set(familiesForBoard.join(' ').split(' ').filter(Boolean).map(id=>'c'+id));
 b.supportURL=b.supportURL||b.url.replace('/Specification','/support#cpu');
}
function compatibleBoard(c,b){
 if(c.socket!==b.socket||!b.support.has(c.id))return false;
 if(c.power>200&&b.tier<3||c.power>120&&b.tier<2)return false;
 if(['c570x','c790','c970','c770'].includes(c.id)&&b.tier<2)return false;

 return true;
}
// 三档按当前合适的同代内存主板报价等分，供电限制独立执行。
function boardChoices(cpu,quotes={},ram=null,box=null){
 const rows=group.board.filter(b=>compatibleBoard(cpu,b)&&(!ram||ram.ddr===b.ddr)&&(!box||!b.atx||box.atx))
  .sort((a,b)=>price(a,quotes)-price(b,quotes)||a.id.localeCompare(b.id));
 const options=[];
 for(const ddr of [4,5]){
  const subset=rows.filter(b=>b.ddr===ddr);
  subset.forEach((b,i)=>options.push({board:b,band:Math.floor(i*3/subset.length)}));
 }
 return options;
}
function memoryFits(a,board,gpu){
 return (!board||a.ddr===board.ddr)&&(!gpu||gpu.w<250||a.size>=32);
}
function fitScore(p){
 const {gpu:g,cpu:c,ram:r,ssd:s,psu:u,box:x,board:b,cool:t}=p;
 let f=100;
 if(b.tier===3&&c.power<=120&&c.game<90)f-=12;
 if(b.tier===2&&c.game<70&&c.office<83)f-=8;
 if(g.w){
  f-=Math.max(0,g.game-c.game-7)*0.85;
  if(r.size<32&&g.game>=79)f-=6;
  if(s.size<1000)f-=5;
  if(c.game-g.game>8)f-=Math.min(6,(c.game-g.game-8)*.55);
  if(g.w>=180&&x.len-g.len<10)f-=2;
  if(g.w>140&&x.id==='xd')f-=4;
  if(u.w-powerFloor(g,c)<35)f-=2;
  if(g.w>=180&&r.size===16)f-=2;
  if(g.game>=79&&b.id==='bh')f-=3;
 }
 if(c.power>=115&&t.level===1) f-=3;
 if(u.w>Math.max(550,powerFloor(g,c)*1.35))f-=3;
 if(g.w&&r.size<32)f-=1;
 if(g.w>=180&&g.name.includes('8GB'))f-=3;
 if(c.id==='c980'&&g.game<85)f-=5;
 return clamp(Math.round(f),0,100);
}
function constraints(c,g,b,r,u,t,x){
 return compatibleBoard(c,b)&&(!b.atx||x.atx)&&r.ddr===b.ddr&&(g.w>0||!!c.ig)&&u.w>=powerFloor(g,c)&&
 x.len>=g.len&&x.h>=t.h&&(c.power<=120||t.level>1)&&(c.power<=200||t.level===3)&&!(g.w>=250&&r.size<32);
}
function configure(use,quotes={},pins={},newOnly=false){
 const pool=Object.fromEntries(keys.map(k=>[k,pins[k]?[byId[pins[k]]]:newOnly?group[k].filter(a=>!a.name.includes('二手')):group[k]]));
 const costs={},ratings={};
 for(const a of db){costs[a.id]=price(a,quotes);ratings[a.id]=score(a,use,quotes)}
 // 每个处理器/显卡组合先筛选兼容附件，再保留不同价格档，避免全排列阻塞界面。
 // 自动配单只在各档取代表，手动选择始终使用完整目录。
 const costOrder=(a,b)=>costs[a.id]-costs[b.id];
 function shortlist(items,k){
  if(items.length<=k)return items;
  const list=items.slice().sort(costOrder);
  const top=list.reduce((a,b)=>ratings[b.id]>ratings[a.id]?b:a);
  return [...new Set([list[0],top,list.at(-1),...Array.from({length:k-3},(_,i)=>list[Math.floor((i+1)*list.length/(k-2))])])];
 }
 const drives=[...new Set([...shortlist(pool.ssd,6),...pool.ssd.slice().sort(costOrder).slice(0,3)])];
 const memories=new Map();
 for(const d of [4,5])for(const large of [true,false]){
  const options=pool.ram.filter(a=>a.ddr===d&&(!large||a.size>=32));
  memories.set(d+':'+large,[...new Set([...shortlist(options,4),...options.slice().sort(costOrder).slice(0,3)])]);
 }
 const kits=new Map();
 function accessories(cpu,gpu,atx){
  const min=powerFloor(gpu,cpu),key=[min,gpu.len,cpu.power,atx].join('/');
  if(kits.has(key))return kits.get(key);
  const all=[];
  const units=shortlist(pool.psu.filter(p=>p.w>=min),5);
  const towers=pool.cool.filter(t=>cpu.power<=120||t.level>1&&(cpu.power<=200||t.level===3));
  for(const cool of towers){
   const cases=shortlist(pool.box.filter(x=>(!atx||x.atx)&&x.len>=gpu.len&&x.h>=cool.h),4);
   for(const box of cases)for(const psu of units){
     const cost=costs[psu.id]+costs[cool.id]+costs[box.id];
     const rating=ratings[psu.id]*w[5]+ratings[cool.id]*w[6]+ratings[box.id]*w[7];
     all.push({psu,cool,box,cost,rating});
   }
  }
  all.sort((a,b)=>a.cost-b.cost||b.rating-a.rating);
  let best=-1;
  const list=all.filter(a=>{if(a.rating<=best)return false;best=a.rating;return true});
  if(list.length>1&&list.at(-1)!==all.at(-1))list.push(all.at(-1));
  const sampled=list.length<=4?list:[0,.33,.67,1].map(q=>list[Math.round(q*(list.length-1))]);
  kits.set(key,sampled);return sampled;
 }
 const boards=new Map();
 for(const cpu of pool.cpu){
  const valid=pool.board.filter(b=>compatibleBoard(cpu,b));
  const options=[];
  for(const d of [4,5])for(const atx of [true,false]){
   options.push(...shortlist(valid.filter(b=>b.ddr===d&&b.atx===atx),3));
  }
  boards.set(cpu,options);
 }
 const bands=[],best=new Map(), w=weights[use], gaming=use==='game';
 // 每个总价只保留最优组合。移除更贵且不占优的结果，滑动时只需查表。
 for(const cpu of pool.cpu)for(const gpu of pool.gpu){
  if(!gpu.w&&!cpu.ig)continue;
  const pair=[];bands.push(pair);

  const gs=gpu.w?ratings[gpu.id]:score(gpu,use,quotes,cpu);
  for(const board of boards.get(cpu)){
   const bundles=accessories(cpu,gpu,board.atx);
   if(!bundles.length)continue;
   for(const ram of memories.get(board.ddr+':'+(gpu.w>=250))){
    const fixed=gs*w[0]+ratings[cpu.id]*w[1]+ratings[board.id]*w[2]+ratings[ram.id]*w[3];
    const cost=costs[gpu.id]+costs[cpu.id]+costs[board.id]+costs[ram.id];
    for(const {psu,cool,box} of bundles){
       for(const ssd of drives){
        const total=cost+costs[ssd.id]+costs[psu.id]+costs[cool.id]+costs[box.id];
        if(total>25000)continue;
        const parts={gpu,cpu,board,ram,ssd,psu,cool,box};
        const fit=fitScore(parts);
        const capability=(fixed+ratings[ssd.id]*w[4]+ratings[psu.id]*w[5]+ratings[cool.id]*w[6]+ratings[box.id]*w[7])/100;
        const value=capability*.85+fit*.15;
        // 预算是上限。给性价比留出权重，避免仅因有余款就换贵配件。
        const rank=value-total*(gaming?.00030:.00132);
        const bin=Math.floor(total/100);
        const win=!best.has(total)||best.get(total).rank<rank;
        const alt=total<=25000&&(!pair[bin]||pair[bin].rank<rank);
        if(win||alt){
         const row={parts,total,fit,capability,rank,grade:Math.round(value)};
         if(win)best.set(total,row);
         if(alt)pair[bin]=row;
        }
       }
    }
   }
  }
 }
 const frontier=[];
 for(const total of Array.from(best.keys()).sort((a,b)=>a-b)){
  const row=best.get(total);
  if(!frontier.length||frontier.at(-1).rank<row.rank)frontier.push(row);
 }
 // 同一 CPU、显卡与百元区间保留一套，同时保留每个总价的最优解。
 const choices=[...new Set([...best.values(),...bands.flatMap(a=>a)])].filter(a=>a.total<=25000).sort((a,b)=>b.rank-a.rank||a.total-b.total);
 return {coverage(){return choices.map(a=>a.total).sort((a,b)=>a-b)},count:choices.length,options(limit){
  const seen=new Set(),first=[],rest=[];
  for(const a of choices){
   if(a.total>limit||a.total<limit*.90)continue;
   const id=a.parts.cpu.id+'/'+a.parts.gpu.id;
   if(seen.has(id))rest.push(a);
   else{seen.add(id);first.push(a)}
  }
  const rows=first.concat(rest);
  if(rows.length<6)for(const a of choices){
   if(a.total<limit*.90)rows.push(a);
   if(rows.length>=6)break;
  }
  return rows;
 },min:frontier[0]?.total,at(budget){
  let l=0,r=frontier.length;
  while(l<r){const m=(l+r)>>1;if(frontier[m].total>budget)r=m;else l=m+1;}
  return frontier[l-1]||null;
 }};
}
function laptops(use,quotes,budget){
 return group.lap.map(a=>{
  const total=price(a,quotes),grade=score(a,use,quotes);
  return {lap:a,total,grade,rank:grade-total*(use==='game'?.00032:.00070)};
 }).filter(item=>item.total<=budget).sort((a,b)=>b.rank-a.rank||a.total-b.total);
}
function reason(a,p,use){
 if(!p)return a.why;
 const {cpu:c,gpu:g,psu:u,box:x,ram:r}=p;
 switch(a.k){
  case 'gpu':return !a.w?(use==='game'?'轻量游戏过渡，先省下独显预算':a.why):use==='office'?'独显适合图形工作，纯文档办公可省下这笔钱':a.why;
  case 'cpu':if(!g.w)return `自带 ${c.ig}，无需另买显卡`;
   return !c.ig?'搭配独显，无需额外为核显付费':c.why;
  case 'board':return `匹配 ${c.socket} 接口和 DDR${r.ddr} 内存${/WIFI/i.test(a.name)?'，带 Wi-Fi':''}`;
  case 'ram':return `DDR${r.ddr} 双通道，`+(r.size===16?'满足基础多任务':r.size===32?'多开应用更从容':'适合重度多开和虚拟机');
  case 'ssd':return a.size>=2000&&use==='office'?'多留空间存放项目文件和影像资料':a.why;
  case 'psu':return `额定 ${u.w}W，满足本套方案约 ${Math.ceil(powerFloor(g,c)/10)*10}W 的选型下限`;
  case 'cool':return `${a.h}mm 高，符合机箱 ${x.h}mm 限高`;
  case 'box':return g.w?`显卡限长 ${x.len}mm，${x.len>=350?'宽敞风道利于散热':'下单前确认显卡长度'}`:'支持所选主板，'+(x.id==='xb'?'风道宽敞':'机身较紧凑');
  default:return a.why;
 }
}
function narrative(plan,use){
 const game=use==='game';
 if(plan.lap){
  const a=plan.lap;
  return {title:a.disc?'高性能游戏本':'便携办公本',why:[a.why+'。',game?
   (a.disc?`${a.gpu} 是笔记本版，搭配 ${a.ram}GB 内存。重点比较插电时的游戏表现。`:'当前选择仅配核显，适合休闲游戏。想玩大型游戏请优先看独显机型。'):
   `${a.ram}GB 内存和 ${a.ssd===1024?'1TB':'512GB'} 存储，${a.ram>=32?'更适合常开多个办公软件。':'适合文档、网页和在线会议。'}`],
   risks:[a.con,a.disc?'长时间玩游戏时风扇可能较响，离电后性能会下降。':game?'运行复杂场景可能掉帧，建议先查目标游戏的实测表现。':'同名机型有不同年份和配置，购买前核对接口、内存及售后。']};
 }
 const {gpu:g,cpu:c,ram:r,ssd:s,psu:u,box:x,board:b,cool:t}=plan.parts;
 let title=game?(!g.w?'核显入门主机':g.game<65?'入门游戏主机':g.game<83?'1080P 游戏主机':g.game<96?'2K 均衡游戏主机':'4K 高性能主机'):(r.size<32?'日常办公主机':r.size>=64?'重度多任务主机':'高效办公主机');
 const pct=Math.round(g.w?price(g,plan.quotes)/plan.total*100:0);
 const why=[game?(g.w?`显卡占总价 ${pct}%，${g.why}。${c.spec.split(' · ')[0]}的处理器负责游戏逻辑和后台任务。`:`用 ${c.ig} 核显控制成本，双通道内存为核显提供带宽，适合轻量游戏。`):
 `${c.spec.split(' · ')[0]}搭配 ${r.size}GB 内存，方便同时打开表格、网页和会议软件。${g.w?'独立显卡适合额外的图形任务。':'利用核显输出画面，省去独显开支。'}`,
 `${game?(r.size+'GB 内存搭配 '):'选用 ' }${s.name.split(' ').at(-1)} 固态硬盘，${s.size<1000?'优先保证日常启动和常用软件的速度。':s.size===1000?'兼顾加载速度与文件空间。':'为大型文件和后续更新留出空间。'}`];
 const risks=[];
 if(!g.w)risks.push(game?'核显不适合大型 3D 游戏，建议降低分辨率和画质。':'核显应付文档足够，大型游戏和复杂渲染会吃力。');
 else if(!game)risks.push('日常文档用不到独显，改选带核显的处理器通常更省钱。');
 else if(g.name.includes('8GB')||g.name.includes('6GB'))risks.push(g.con);
 else if(c.game+10<g.game)risks.push('在高帧率网游中，处理器可能限制显卡发挥。');
 else risks.push(g.con);
 if(g.w>=140||c.power>=120)risks.push(x.id==='xd'?'机箱默认进风有限，满载可能偏热，建议补装前置风扇。':'持续高负载时风扇可能偏响，建议给机箱前后留出通风空间。');
 if(s.size<1000)risks.push(s.con);
 if(r.size===16&&game)risks.push(r.con);
 if(['bh','bam'].includes(b.id))risks.push('主板没有板载 Wi-Fi，需用网线或另购无线网卡。');
 if(c.socket==='AM4')risks.unshift('老款平台货源有限，要核对保修和库存状态。');
 if(risks.length<2)risks.push(t.level>1?t.con:'长时间高负载时风扇声会变明显。');
 return {title,why,risks};
}
