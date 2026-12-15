# 搭机派 · DaJiPai

按预算和用途挑选台式机与笔记本电脑。支持本地报价、保存方案、对比和导出。

[下载 Windows x64 便携版](https://github.com/LONGSANGDONTSLEEP/DaJiPai/releases/latest/download/DaJiPai-Portable-x64.zip) · [版本记录](https://github.com/LONGSANGDONTSLEEP/DaJiPai/releases)

解压至可写目录，双击 **搭机派便携版.exe**。需要 .NET Framework 4.8 和 Edge WebView2 Runtime。退出后连同 Data 一起移动。离线网页版的配置保存在浏览器中。

## v1.3.0 京东榜单

在推荐页或硬件库打开「京东榜单」，点商品名直达京东。2026-12-15 读取八类公开排行榜各前十项，保留原榜位。51 个商品可按对应型号或系列配单。其余仅提供商品链接。榜位不等同于成交件数，具体价格、优惠资格以京东结算为准。

Windows 版点「刷新本榜」可直接读取对应公开页，不需要提供登录凭据。刷新仅当前会话有效，失败保留旧榜。未关联的新商品只显示链接，不自动推断兼容性。网页版使用内置快照。

[显卡](https://www.jd.com/phb/key_6702da7c0416db3b876.html) · [CPU](https://www.jd.com/phb/key_670754868691250c2c7.html) · [主板](https://www.jd.com/phb/key_6709197efdec5565822.html) · [内存](https://www.jd.com/phb/key_670b07c68451f65adc4.html) · [SSD](https://www.jd.com/phb/key_670a00c81b7b500cdd4.html) · [电源](https://www.jd.com/phb/key_6701d669f9d288e4e27.html) · [散热](https://www.jd.com/phb/key_670cf335be83db01b06.html) · [机箱](https://www.jd.com/phb/key_6707cb59d0aaab37598.html)

## 行情和适配

- 台式机提供 38 款处理器、31 款独显及核显选项、22 款主板、18 种内存、23 款 SSD、17 款电源、9 款散热器和 10 款机箱。
- 主板按平台、处理器系列、供电分档和内存代际初筛。搭配策略比厂家支持范围更保守。点击主板详情核实完整 CPU 型号和最低 BIOS，软件无法判断商家所售批次的固件。
- 默认每天查询[电脑报价网](https://diannaobaojia.com/)八类未税渠道参考价，非最终售价。按北京时间 11 时切换同步周期，可手动刷新或关闭自动更新。只发送类别与分页参数。有效缓存限当天和前一天，缺少匹配时标明估价。显卡按芯片和显存分组取中间档，尺寸仍需核实。
- 点击配件详情前往京东，手动记录同一商品的新品标价、券后价并选择采用，次日失效。软件不会读取京东账号或自动领券。选择京东价会移除该项原自填价，重新自填可覆盖。整元预算向上取整。
- 升级前退出旧程序，保留原 Data 目录，替换 EXE。已保存方案保留历史报价。

## 同预算选配

38 款 CPU、31 款独显和核显选项。每页六套，点击卡片切换清单。优先展示预算 90%–100% 内不同的处理器与显卡搭配。主板、内存、存储、散热、电源或机箱不同也计作不同方案。

默认包含明确标注的二手件，支持切换至新品。固定的配件优先保留。改价、固定配件或筛选后可选数量会变化。

价格为离线估算，参考[国内渠道行情](https://xingdong168.com/archives/1113)、[内存和固态行情](https://xingdong168.com/archives/1068)与[显卡价格监测](https://www.aistest.cn/)。散片、盒装、二手和零售渠道报价有差异。下单前请核对到手价、具体型号、BIOS 和安装空间。

## 开发与测试

在 Windows x64 安装 Node.js 22，运行 PowerShell 脚本 `./build.ps1`。首次构建需联网下载 WebView2 SDK。运行 `node test.js` 检查兼容性和默认报价下 2,000–25,000 元的逐元覆盖。

[使用说明](使用说明.txt) · [开发与资料](开发与资料.md)
