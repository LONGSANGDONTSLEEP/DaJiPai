'use strict';
const categories={gpu:'显卡',cpu:'处理器',board:'主板',ram:'内存',ssd:'固态硬盘',psu:'电源',cool:'散热器',box:'机箱',lap:'笔记本'};
const keys=Object.keys(categories).slice(0,-1);
const db=[], byId={}, group={};
const guide='https://diannaobaojia.com/peizhi/';
function add(k,id,name,price,game,office,spec,why,con,extra={}){
  const a={k,id,name,price,game,office,spec,why,con,...extra};
  db.push(a);byId[id]=a;(group[k]??=[]).push(a);
}
const ng='https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-';
const amd='https://www.amd.com/en/products/';
const gpus=[
 ['ig','处理器自带核显',0,28,97,0,0,0,'不用另买显卡，日常办公更省电','核显会占用一部分系统内存，大型游戏需大幅降低画质。'],
 ['3050','GeForce RTX 3050 6GB',1280,54,73,300,70,260,'适合轻量网游，整卡功耗低','6GB 显存较小，玩新游戏需要降低材质质量。'],
 ['7600','Radeon RX 7600 8GB',2060,69,70,550,165,300,'兼顾 1080p 游戏画质和预算','大型游戏开启光线追踪后，流畅度可能明显下降。',amd+'graphics/desktops/radeon/7000-series/amd-radeon-rx-7600.html'],
 ['4060','GeForce RTX 4060 8GB',2470,72,75,550,115,300,'功耗较低，适合 1080p 游戏','8GB 显存在高分辨率下可能需要降低纹理质量。'],
 ['5060','GeForce RTX 5060 8GB',2890,79,74,550,145,310,'适合 1080p 高画质，支持 DLSS 4','8GB 显存在新款大型游戏中可能限制画质。',ng+'5060-family/'],
 ['5060t','GeForce RTX 5060 Ti 8GB',3790,83,71,600,180,315,'适合 1080p 高刷，也可尝试 2K 游戏','开启高分辨率材质时，8GB 显存容易成为瓶颈。',ng+'5060-family/'],
 ['5060x','GeForce RTX 5060 Ti 16GB',4880,87,72,600,180,315,'16GB 显存为 2K 高清材质留出空间','显存较大，但在 4K 或重光追游戏里算力依然有限。',ng+'5060-family/'],
 ['5070','GeForce RTX 5070 12GB',6490,92,66,650,250,330,'适合 2K 高画质和高刷新率显示器','12GB 显存玩部分 4K 游戏时需控制纹理和光追。',ng+'5070-family/'],
 ['5070t','GeForce RTX 5070 Ti 16GB',9690,96,63,750,300,350,'16GB 显存兼顾高刷 2K 与 4K 游戏','长时间高负载发热较多，需要留足风道与供电空间。',ng+'5070-family/'],
 ['5080','GeForce RTX 5080 16GB',12900,99,60,850,360,365,'适合高画质 4K 和重光追游戏','对电源、机箱空间与散热要求较高，低分辨率下收益小。',ng+'5080/']
];
for(const [id,name,p,g,o,min,w,len,why,con,url] of gpus)
 add('gpu','g'+id,name,p,g,o,w?`独立显卡 · 参考功耗 ${w}W · 电源建议 ≥ ${min}W`:'集成显卡 · 需搭配带核显的 CPU',why,con,{min,w,len,url,alias:'GPU '+(name.startsWith('GeForce')?'英伟达 NVIDIA N卡':w?'AMD A卡':'集显 核显')});
const ryzen=amd+'processors/desktops/ryzen.html';
for(const [id,name,p,g,o,cores,socket,power,ig,iv,why,con] of [
 ['460','AMD 锐龙 5 4600G',395,55,68,'6 核 12 线程','AM4',88,'Radeon Vega 7',38,'核显省下显卡预算，适合网课和轻办公','老平台请核对货源和保修，大型游戏表现有限。'],
 ['560','AMD 锐龙 5 5600G',615,64,78,'6 核 12 线程','AM4',88,'Radeon Vega 7',42,'六核和核显兼顾办公与轻量网游','老款 AM4 平台升级空间有限，PCIe 最高支持 3.0。'],
 ['121','英特尔 酷睿 i3-12100',585,59,76,'4 核 8 线程','LGA1700',89,'UHD 730',25,'自带核显，满足文档和视频会议需求','同时开很多大型应用时，4 核余量有限。'],
 ['124f','英特尔 酷睿 i5-12400F',545,72,79,'6 核 12 线程','LGA1700',117,'',0,'六核处理器，给独立显卡留出预算','没有核显，显示器要接在独立显卡上。'],
 ['124','英特尔 酷睿 i5-12400',805,72,85,'6 核 12 线程','LGA1700',117,'UHD 730',25,'六核兼顾多开网页、表格和网课','核显仅适合轻量图形任务。'],
 ['134f','英特尔 酷睿 i5-13400F',690,79,85,'10 核 16 线程','LGA1700',148,'',0,'10 核兼顾游戏、语音和后台应用','没有核显，必须配独显，满载时要注意散热。'],
 ['144','英特尔 酷睿 i5-14400',1190,81,91,'10 核 16 线程','LGA1700',148,'UHD 730',26,'多核心适合大型表格和多任务办公','旧批次主板可能需要更新 BIOS 才能开机。'],
 ['750','AMD 锐龙 5 7500F',735,83,82,'6 核 12 线程','AM5',88,'',0,'游戏响应快，AM5 平台方便后续升级','没有核显，需要独显才能输出画面。'],
 ['860','AMD 锐龙 5 8600G',1050,74,90,'6 核 12 线程','AM5',88,'Radeon 760M',48,'自带较强核显，办公之余能玩轻量网游','核显依赖内存带宽，建议使用两条内存。'],
 ['870','AMD 锐龙 7 8700G',1550,78,94,'8 核 16 线程','AM5',88,'Radeon 780M',53,'八核搭配较强核显，轻度修图更从容','后续升级高端独显时，扩展带宽会有限制。'],
 ['960','AMD 锐龙 5 9600X',1180,89,91,'6 核 12 线程','AM5',88,'Radeon Graphics',28,'单核性能出色，适合高帧率网游','基础核显适合亮机办公，重度多线程不如八核。'],
 ['970','AMD 锐龙 7 9700X',1820,93,97,'8 核 16 线程','AM5',88,'Radeon Graphics',28,'八核适合编译、多任务和游戏直播','基础核显性能有限，游戏仍建议搭配独显。'],
 ['980','AMD 锐龙 7 9800X3D',3260,99,92,'8 核 16 线程','AM5',162,'Radeon Graphics',28,'大缓存有利于高刷游戏的帧率稳定','常规办公不容易体现大缓存的优势，价格偏高。']
]){
 add('cpu','c'+id,name,p,g,o,`${cores} · ${socket} · ${ig||'无核显'}`,why,con,{socket,power,ig,iv,alias:'CPU '+(socket!=='LGA1700'?'Ryzen AMD R'+name.match(/锐龙 (\d)/)[1]:'Intel 酷睿'),url:socket==='AM5'?ryzen:null});
}
for(const [id,name,p,g,o,socket,ddr,tier,why,con,slug] of [
 ['am','微星 A520M-A PRO',289,66,71,'AM4',4,1,'匹配入门 AM4 核显平台，降低装机开销','无板载 Wi-Fi，老主板需核实 BIOS 版本。','A520M-A-PRO'],
 ['h','微星 PRO H610M-E DDR4',375,68,77,'LGA1700',4,1,'紧凑入门主板，保留更多预算给处理器','内存和硬盘扩展位少，适合基础配置。','PRO-H610M-E-DDR4'],
 ['b','微星 PRO B760M-A WIFI DDR4',685,86,90,'LGA1700',4,2,'自带无线网络，沿用实惠的 DDR4 内存','无法使用 DDR5 内存，未来换平台可能需换内存。','PRO-B760M-A-WIFI-DDR4'],
 ['v','微星 PRO B760M-A WIFI',765,90,91,'LGA1700',5,2,'支持 DDR5 和 Wi-Fi，扩展方便','同名主板也有 DDR4 版，下单要认准 DDR5。','PRO-B760M-A-WIFI'],
 ['m','微星 B650M BOMBER WIFI',635,86,87,'AM5',5,1,'AM5 入门平台，支持 DDR5 和无线网络','内存插槽较少，升级容量时可能需整套换掉。','B650M-BOMBER-WIFI'],
 ['a','微星 PRO B650M-A WIFI',885,94,93,'AM5',5,2,'四条内存插槽，为后续扩容留足空间','搭配新款锐龙时需核对出厂 BIOS 版本。','PRO-B650M-A-WIFI']
])add('board','b'+id,name,p,g,o,`${socket} · DDR${ddr} · M-ATX`,why,con,{socket,ddr,tier,alias:'MSI motherboard',url:'https://www.msi.com/Motherboard/'+slug+'/Specification'});
for(const [ddr,size,p,g,o] of [[4,16,595,74,79],[4,32,1130,89,93],[4,64,2240,90,96],[5,16,1270,78,82],[5,32,2280,95,96],[5,64,4450,96,99]]){
 const f=ddr===4?3200:5600;
 add('ram','r'+ddr+size,`金士顿 FURY Beast ${size}GB DDR${ddr}`,p,g,o,`DDR${ddr}-${f} · ${size/2}GB × 2 · 台式机`,size===16?'双通道起步，日常使用成本更低':size===32?'双通道大容量，多开程序不易卡顿':'大容量适合虚拟机和大型工程文件',size===16?'大型游戏和浏览器同时打开时可能不够用。':size===32?'频率取决于主板、处理器及内存设置，默认可能降频。':'普通用途很难用满，除非有重度多开需求。',{ddr,size,alias:'RAM Kingston 骇客神条 '+size+'G'});
}
for(const [id,name,p,g,o,size,why,con] of [
 ['25','金士顿 NV2 250GB',239,48,62,250,'满足系统和基础文档存储，压低初装成本','系统更新后剩余空间很少，建议尽快扩容。'],
 ['5','铠侠 EXCERIA G2 500GB',399,66,75,500,'控制初装成本，系统和常用软件够用','安装几个大型游戏就可能接近满盘。'],
 ['1','西数 WD Blue SN580 1TB',695,85,88,1000,'容量和速度均衡，兼顾系统和常用文件','持续写入大量文件时速度会有波动。'],
 ['2','雷克沙 NM790 2TB',1260,96,95,2000,'多装几款大型游戏，也能留出更新空间','长时间传输大文件时要注意硬盘散热。'],
 ['4','雷克沙 NM790 4TB',2560,98,98,4000,'适合大型游戏库、视频与本地项目归档','单盘容量再大也需要备份重要文件。']
])add('ssd','s'+id,name,p,g,o,`M.2 2280 · NVMe · PCIe ${size===500?3:4}.0`,why,con,{size,alias:'SSD 存储 硬盘 固态 '+(size===250?'Kingston':size===500?'KIOXIA':size===1000?'西部数据 Western Digital':'Lexar')});
for(const [w,name,p,grade] of [[450,'海盗船 CV450',225,'铜牌'],[550,'微星 MAG A550BN',285,'铜牌'],[650,'微星 MAG A650BN',359,'铜牌'],[750,'微星 MAG A750GL PCIE5',515,'金牌'],[850,'微星 MAG A850GL PCIE5',629,'金牌'],[1000,'微星 MPG A1000G PCIE5',925,'金牌']])
 add('psu','p'+w,name+' '+w+'W',p,w>=750?96:w>=550?87:75,w>=750?89:85,`额定 ${w}W · 80 PLUS ${grade} · ATX`,w>=750?'金牌全模组，方便走线与独显供电':w>=550?'覆盖主流显卡的供电需求，成本适中':'满足基础主机供电，控制总价',w<750?'升级高功耗显卡前，请核对额定功率和供电线数量。':'必须使用该型号原配模组线，避免混用其他电源线材。',{w,alias:w===450?'PSU Corsair 供电':'PSU MSI 供电'});
for(const [id,name,p,g,o,h,level,why,tip,slug] of [
 ['x','利民 AX120 R SE',79,79,83,148,1,'单塔风冷，结构简单、占用空间小','长时间满载时，风扇转速和噪声会上升。','assassin-x-120-refined-se'],
 ['p','利民 PA120 SE',159,93,94,155,2,'双塔风冷，长时间高负载更从容','前风扇可能遮挡高马甲内存，需确认安装高度。','peerless-assassin-120-se'],
 ['s','利民 PS120 SE',199,97,95,154,3,'七热管双塔，适合高负载处理器','占用主板上方空间较大，请核对内存避让。','phantom-spirit-120-se']
])add('cool','t'+id,name,p,g,o,`风冷 · 高 ${h}mm · AM4 / AM5 / LGA1700`,why,tip,{h,level,alias:'thermalright 风扇 散热',url:'https://www.thermalright.com/product/'+slug+'/'});
for(const [id,name,p,g,o,len,h,why,con,url] of [
 ['d','九州风神 MATREXX 40',155,76,86,320,165,'体积紧凑，适合桌下空间有限的环境','基础版风扇较少，搭独显建议补充前置进风。','https://www.deepcool.com/products/Cases/fulltowercases/Matrexx-40-Airflow-Micro-ATX-Case/2021/11876.shtml'],
 ['l','君主 AIR 100 LITE',249,87,90,330,161,'网孔前面板，兼顾体积和进风','装长显卡或高塔散热器时，内部空间会较紧。','https://www.montechpc.com/air-100-lite'],
 ['b','君主 AIR 903 BASE',339,96,88,400,180,'大面积网孔和宽敞风道，利于显卡散热','体积较大，网孔设计也更容易听到风扇声。','https://www.montechpc.com/air-903-base']
]) add('box','x'+id,name,p,g,o,`支持 M-ATX · 显卡 ≤ ${len}mm · 风冷 ≤ ${h}mm`,why,con,{len,h,url,alias:'case 机柜 '+(id==='d'?'deepcool':'montech')});
