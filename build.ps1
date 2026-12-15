$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
if(!(Test-Path .\build\sdk\lib\net462)){
 New-Item -ItemType Directory -Force -Path .\build | Out-Null
 Invoke-WebRequest 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.3351.48/microsoft.web.webview2.1.0.3351.48.nupkg' -OutFile .\build\wv.zip
 if((Get-FileHash .\build\wv.zip).Hash -ne 'AD98E9D951361E62B6EDC137273EC1787242C5C28539C1A101F98A1E07D060F9'){throw 'Wrong SDK'}
 Expand-Archive -LiteralPath .\build\wv.zip -DestinationPath .\build\sdk -Force
}
node build.js
if($LASTEXITCODE -ne 0){throw 'JS build failed'}
Add-Type -AssemblyName System.Drawing
$bm=[Drawing.Bitmap]::new(128,128)
$gr=[Drawing.Graphics]::FromImage($bm)
$gr.SmoothingMode='AntiAlias'
$path=[Drawing.Drawing2D.GraphicsPath]::new()
$path.AddArc(0,0,68,68,180,90)
$path.AddArc(59,0,68,68,270,90)
$path.AddArc(59,59,68,68,0,90)
$path.AddArc(0,59,68,68,90,90)
$path.CloseFigure()
$brush=[Drawing.Drawing2D.LinearGradientBrush]::new([Drawing.Point]::new(0,0),[Drawing.Point]::new(128,128),[Drawing.Color]::CornflowerBlue,[Drawing.Color]::FromArgb(33,63,230))
$gr.FillPath($brush,$path)
function Add-IconFace($color,$points){
 $list=for($i=0;$i -lt $points.Length;$i+=2){[Drawing.Point]::new($points[$i],$points[$i+1])}
 $gr.FillPolygon($color,[Drawing.Point[]]$list)
}
Add-IconFace ([Drawing.Brushes]::White) @(64,18,106,42,64,65,22,42)
Add-IconFace ([Drawing.Brushes]::LightBlue) @(22,52,59,73,59,109,22,88)
Add-IconFace ([Drawing.Brushes]::White) @(106,52,69,73,69,109,106,88)
$ic=[Drawing.Icon]::FromHandle($bm.GetHicon())
$stream=[IO.File]::Create("$PSScriptRoot\build\app.ico")
$ic.Save($stream);$stream.Dispose();$ic.Dispose();$gr.Dispose();$bm.Dispose()
$fw='C:\Windows\Microsoft.NET\Framework64\v4.0.30319'
$lib='build\sdk\lib\net462\Microsoft.Web.WebView2'
& "$fw\csc.exe" /nologo /codepage:65001 /target:winexe /platform:x64 /optimize+ /out:搭机派便携版.exe /win32icon:build\app.ico /win32manifest:src\app.manifest /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:"$lib.Core.dll" /r:"$lib.WinForms.dll" "/res:${lib}.Core.dll,Microsoft.Web.WebView2.Core.dll" "/res:${lib}.WinForms.dll,Microsoft.Web.WebView2.WinForms.dll" /res:build\sdk\runtimes\win-x64\native\WebView2Loader.dll,WebView2Loader.dll /res:搭机派网页版.html,app.html /res:build\sdk\LICENSE.txt,LICENSE.txt /res:build\sdk\NOTICE.txt,NOTICE.txt src\Host.cs
if($LASTEXITCODE -ne 0){throw 'Compilation failed'}
Get-Item .\搭机派便携版.exe


