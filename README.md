# 搭机派 · DaJiPai

根据预算和用途挑选台式机配置与笔记本电脑。可在本地调整报价、保存方案并导出清单。内置价格和性能评分仅供参考。

## 下载与使用

从 [Releases](https://github.com/LONGSANGDONTSLEEP/DaJiPai/releases) 下载 `DaJiPai-Portable-x64.zip`，解压到可写目录，双击 **搭机派便携版.exe**。Windows x64 需具备 .NET Framework 4.8 和 Edge WebView2 Runtime。

退出程序后，将整个目录连同 `Data` 一起复制。旧版数据不会自动导入。也可以直接用浏览器打开压缩包内的 HTML 文件，网页版数据保存在当前浏览器中。

## 开发

在 Windows x64 上安装 Node.js 22，使用 PowerShell 运行 `./build.ps1`。首次构建需要联网获取 WebView2 SDK。运行 `node test.js` 测试计算逻辑。

详见[使用说明](使用说明.txt)和[开发与资料](开发与资料.md)。
