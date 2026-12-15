'use strict';
// 按商品编号、完整名称、规格和包装数量共同核价。
const storageSources={
 "rv16": {
  "key": "ram-9a2410ee48",
  "brand": "金士顿",
  "name": "金士顿 8G 3200",
  "spec": "3200 / 8G",
  "qty": 2,
  "unit": 370,
  "date": "2026-12-15"
 },
 "rv32": {
  "key": "ram-b7eadbe249",
  "brand": "金士顿",
  "name": "金士顿 16G 3200",
  "spec": "3200 / 16G",
  "qty": 2,
  "unit": 520,
  "date": "2026-12-15"
 },
 "rkb16": {
  "key": "ram-213fa0c7df",
  "brand": "金百达",
  "name": "银爵8G 3200",
  "spec": "3200 / 8G",
  "qty": 2,
  "unit": 290,
  "date": "2026-12-15"
 },
 "rkb32": {
  "key": "ram-caaff4485f",
  "brand": "金百达",
  "name": "银爵16G 3200",
  "spec": "3200 / 16G",
  "qty": 2,
  "unit": 550,
  "date": "2026-12-15"
 },
 "rkb36": {
  "key": "ram-0845b936a7",
  "brand": "金百达",
  "name": "银爵16G 3600",
  "spec": "3600 / 16G",
  "qty": 2,
  "unit": 575,
  "date": "2026-12-15"
 },
 "rk4": {
  "key": "ram-bcebc51866",
  "brand": "科赋",
  "name": "科赋 DDR4 16G(8G*2) 3200 海力士C16 灯条",
  "spec": "DDR4 3200 / CL16 / 16G",
  "qty": 1,
  "unit": 600,
  "date": "2026-12-15"
 },
 "rk5": {
  "key": "ram-99235dfc79",
  "brand": "科赋",
  "name": "科赋 DDR5 32G(16G*2) 6000 C28 套装 黑 灯条",
  "spec": "DDR5 6000 / CL28 / 32G",
  "qty": 1,
  "unit": 3350,
  "date": "2026-12-15"
 },
 "rk64": {
  "key": "ram-ed29d7dcbd",
  "brand": "科赋",
  "name": "科赋 DDR5 32G(16G*2) 6400 C30 套装 黑/白 灯条",
  "spec": "DDR5 6400 / CL30 / 32G",
  "qty": 1,
  "unit": 3200,
  "date": "2026-12-15"
 },
 "sgm": {
  "key": "ssd-fab53c28ff",
  "brand": "宏碁",
  "name": "宏碁掠夺者 GM7系列（1TB） NVMe PCIe 4.0",
  "spec": "1TB / PCIe 4.0",
  "qty": 1,
  "unit": 880,
  "date": "2026-12-15"
 },
 "sevo": {
  "key": "ssd-554ca47aeb",
  "brand": "三星",
  "name": "三星 990 EVO PLUS 2T",
  "spec": "2TB",
  "qty": 1,
  "unit": 1800,
  "date": "2026-12-15"
 },
 "sz1": {
  "key": "ssd-9a2664ecea",
  "brand": "致态",
  "name": "致态TI PLUS 7100S 1TB",
  "spec": "1TB",
  "qty": 1,
  "unit": 1000,
  "date": "2026-12-15"
 },
 "sz2": {
  "key": "ssd-8fc2a1d1c2",
  "brand": "致态",
  "name": "致态TI PLUS 7100S 2TB",
  "spec": "2TB",
  "qty": 1,
  "unit": 1790,
  "date": "2026-12-15"
 },
 "sz4": {
  "key": "ssd-e4a42ee556",
  "brand": "致态",
  "name": "致态TI PLUS 7100S 4TB",
  "spec": "4TB",
  "qty": 1,
  "unit": 3800,
  "date": "2026-12-15"
 },
 "sz9": {
  "key": "ssd-d1eafbfba0",
  "brand": "致态",
  "name": "致态TiPlus9100 2T",
  "spec": "2TB",
  "qty": 1,
  "unit": 1980,
  "date": "2026-12-15"
 },
 "sti": {
  "key": "ssd-a2b17cdba9",
  "brand": "致态",
  "name": "致态Ti600 1T 盒包",
  "spec": "1TB",
  "qty": 1,
  "unit": 785,
  "date": "2026-12-15"
 },
 "sn256": {
  "key": "ssd-c5e6fc8d9c",
  "brand": "雷克沙",
  "name": "雷克沙NM620 NVMe 256G",
  "spec": "R/W3500/1300",
  "qty": 1,
  "unit": 299,
  "date": "2026-12-15"
 },
 "sn512": {
  "key": "ssd-c6cbdebc6f",
  "brand": "雷克沙",
  "name": "雷克沙NM620 NVMe 512G",
  "spec": "R/W3500/2400",
  "qty": 1,
  "unit": 565,
  "date": "2026-12-15"
 },
 "snm512": {
  "key": "ssd-95de6e461f",
  "brand": "雷克沙",
  "name": "雷克沙NM790 PCIE4.0 512G",
  "spec": "R/W6400/2900",
  "qty": 1,
  "unit": 555,
  "date": "2026-12-15"
 },
 "sp4": {
  "key": "ssd-db1a96683f",
  "brand": "三星",
  "name": "三星990 PRO 4TB PCIe4.0",
  "spec": "R/W7450/6900",
  "qty": 1,
  "unit": 4760,
  "date": "2026-12-15"
 },
 "sp2": {
  "key": "ssd-0bd5228880",
  "brand": "三星",
  "name": "三星990 PRO 2TB PCIe4.0",
  "spec": "2TB / PCIe 4.0",
  "qty": 1,
  "unit": 2260,
  "date": "2026-12-15"
 },
 "sw1": {
  "key": "ssd-a4991d4fcc",
  "brand": "西数",
  "name": "西数BLACK SN850X 1TB",
  "spec": "R/W7300/6300",
  "qty": 1,
  "unit": 1310,
  "date": "2026-12-15"
 },
 "sw2": {
  "key": "ssd-e611e80ff9",
  "brand": "西数",
  "name": "西数BLACK SN850X 2TB",
  "spec": "R/W7300/6600",
  "qty": 1,
  "unit": 2010,
  "date": "2026-12-15"
 },
 "sw4": {
  "key": "ssd-0088282f29",
  "brand": "西数",
  "name": "西数BLACK SN850X 4TB",
  "spec": "R/W7300/6600",
  "qty": 1,
  "unit": 4710,
  "date": "2026-12-15"
 },
 "snm1": {
  "key": "ssd-8a4033c48b",
  "brand": "雷克沙",
  "name": "雷克沙NM790 PCIE4.0 1TB",
  "spec": "R/W7000/6000",
  "qty": 1,
  "unit": 830,
  "date": "2026-12-15"
 },
 "s2": {
  "key": "ssd-85dbb53f6d",
  "brand": "雷克沙",
  "name": "雷克沙NM790 PCIE4.0 2TB",
  "spec": "R/W7000/6000",
  "qty": 1,
  "unit": 1660,
  "date": "2026-12-15"
 },
 "snv5": {
  "key": "ssd-b1a6f33c6f",
  "brand": "金士顿",
  "name": "金士顿SNV3 500G 联保",
  "spec": "500GB",
  "qty": 1,
  "unit": 475,
  "date": "2026-12-15"
 },
 "snv1": {
  "key": "ssd-8568da329b",
  "brand": "金士顿",
  "name": "金士顿SNV3 1T 联保",
  "spec": "1TB",
  "qty": 1,
  "unit": 655,
  "date": "2026-12-15"
 },
 "snv2": {
  "key": "ssd-42294dd009",
  "brand": "金士顿",
  "name": "金士顿SNV3 2T 联保",
  "spec": "2TB",
  "qty": 1,
  "unit": 1530,
  "date": "2026-12-15"
 }
};

Object.assign(storageSources,{"rzy":{"key":"ram-35eb7dcadb","brand":"泽域","name":"泽域内存8G3200 台式机","spec":"3200","qty":2,"unit":230,"date":"2026-12-15"},"rad16":{"key":"ram-d410a0768a","brand":"威刚","name":"威刚万紫千红 8G3200","spec":"3200","qty":2,"unit":305,"date":"2026-12-15"},"rad32":{"key":"ram-53fb9d9463","brand":"威刚","name":"威刚万紫千红 16G3200","spec":"3200","qty":2,"unit":505,"date":"2026-12-15"}});
for(const [id,size] of [['rzy',16],['rad16',16],['rad32',32]]){
 add('ram',id,(id==='rzy'?'泽域':'威刚 万紫千红')+' '+size+'GB DDR4-3200',storageSources[id].unit*2,size===16?70:87,size===16?77:92,'DDR4-3200 · '+size/2+'GB × 2','按两条同规格内存合计','分购两条需确认颗粒与批次。',{size,ddr:4});
}
for(const [id,size,ddr,freq,cl] of [['rk4',16,4,3200,16],['rk5',32,5,6000,28],['rk64',32,5,6400,30]]){
 add('ram',id,'科赋 灯条 '+size+'GB DDR'+ddr+'-'+freq+' CL'+cl,storageSources[id].unit,ddr===4?74:96,ddr===4?79:94,
  'DDR'+ddr+'-'+freq+' · '+size/2+'GB × 2','双通道套装','标称频率需核对内存支持列表。',{size,ddr,alias:'KLEVV RAM'});
}
for(const [id,name,size] of [['sn256','NM620',256],['sn512','NM620',512],['snm512','NM790',512]]){
 add('ssd',id,'雷克沙 '+name+' '+size+'GB',storageSources[id].unit,size===256?50:69,size===256?64:75,'M.2 2280 · NVMe · PCIe '+(name==='NM620'?3:4)+'.0','控制初装成本','安装系统和游戏后可用空间有限。',{size,alias:'Lexar SSD'});
}
function storageMatches(a,r){
 const caps=[...r.name.matchAll(/(\d+)\s*([GT])B?(?![A-Z])/gi)].map(m=>+m[1]*(m[2].toUpperCase()==='T'?1000:1));
 if(a.k==='ssd')return r.qty===1&&caps.length===1&&caps[0]===a.size;
 const ddr=r.spec.match(/DDR(\d)/i)?.[1]||(/3200|3600/.test(r.spec)?'4':'');
 const freq=r.spec.match(/\b[3-6]\d{3}\b/)?.[0];
 if(Number(ddr)!==a.ddr||!freq||!(a.spec+' '+a.name).includes(freq))return false;
 return r.qty===2?caps.length===1&&caps[0]*2===a.size:
  caps.length===2&&caps[0]===a.size&&caps[1]*2===a.size&&r.name.includes('*2');
}
function storageSnapshot(a){
 const r=storageSources[a.id];
 return r&&{...r,price:Math.ceil(r.unit*r.qty)};
}
// 没有同型号渠道记录时按容量和同档规格估算，不冒充平台报价。
const fallbackStorage={
 r416:740,r432:1530,r464:2490,r516:1520,r532:2850,r564:5650,
 rf32:2920,rf64:6150,rd32:1050,ra32:3050,rkb60:2990,rco64:5900,rco32:2940,
 s8:8900,s25:310,s5:485,s1:860,s4:3450,sfx:805
};
for(const a of [...group.ram,...group.ssd]){
 const r=storageSources[a.id];
 if(r&&!storageMatches(a,r))throw Error('报价与容量不符 '+a.name);
 a.price=r?Math.ceil(r.unit*r.qty):fallbackStorage[a.id];
 if(!a.price)throw Error('缺少容量报价 '+a.name);
 if(a.k==='ssd')a.spec=(a.size>=1000?a.size/1000+'TB':a.size+'GB')+' · '+a.spec;
}

