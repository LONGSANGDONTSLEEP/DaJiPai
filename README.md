# 搭机派 · DaJiPai

按预算和用途挑选台式机与笔记本电脑。支持本地报价、保存方案、对比和导出。

[下载 Windows x64 便携版](https://github.com/LONGSANGDONTSLEEP/DaJiPai/releases/latest/download/DaJiPai-Portable-x64.zip) · [版本记录](https://github.com/LONGSANGDONTSLEEP/DaJiPai/releases)

解压至可写目录，双击 **搭机派便携版.exe**。需要 .NET Framework 4.8 和 Edge WebView2 Runtime。退出后连同 Data 一起移动。离线网页版的配置保存在浏览器中。

## 同预算选配

36 款 CPU、30 款独显和核显选项。每页六套，点击卡片切换清单。优先展示预算 90%–100% 内不同的处理器与显卡搭配。主板、内存、存储、散热、电源或机箱不同也计作不同方案。

默认包含明确标注的二手件，支持切换至新品。固定的配件优先保留。改价、固定配件或筛选后可选数量会变化。

价格为离线估算，参考[国内渠道行情](https://xingdong168.com/archives/1113)、[内存和固态行情](https://xingdong168.com/archives/1068)与[显卡价格监测](https://www.aistest.cn/)。散片、盒装、二手和零售渠道报价有差异。下单前请核对到手价、具体型号、BIOS 和安装空间。

## 开发与测试

在 Windows x64 安装 Node.js 22，运行 PowerShell 脚本 `./build.ps1`。首次构建需联网下载 WebView2 SDK。运行 `node test.js` 检查兼容性和默认报价下 2,000–25,000 元的逐元覆盖。

[使用说明](使用说明.txt) · [开发与资料](开发与资料.md)
