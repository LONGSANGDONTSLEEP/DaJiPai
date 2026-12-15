using System;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Diagnostics;
using System.Text;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
[assembly:AssemblyTitle("搭机派")]
[assembly:AssemblyProduct("搭机派 · 电脑选购助手")]
[assembly:AssemblyVersion("1.0.0.0")]
static class Entry {
 internal static string Dir=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"Data");
 internal static byte[] Bytes(string name){
  using(var s=Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
  using(var m=new MemoryStream()){s.CopyTo(m);return m.ToArray();}
 }
 static void Unpack(string resource,string path){
  byte[] b=Bytes(resource);
  if(File.Exists(path)){
   byte[] old=File.ReadAllBytes(path); if(old.Length==b.Length){int j=0;while(j<old.Length&&old[j]==b[j])j++;if(j==old.Length)return;}
  }
  File.WriteAllBytes(path,b);
 }
 [STAThread] static void Main(){
  Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
  try{
   Directory.CreateDirectory(Dir);
   Unpack("app.html",Path.Combine(Dir,"index.html"));
   Unpack("LICENSE.txt",Path.Combine(Dir,"WebView2-LICENSE.txt"));
   Unpack("NOTICE.txt",Path.Combine(Dir,"WebView2-NOTICE.txt"));
   Unpack("WebView2Loader.dll",Path.Combine(Dir,"WebView2Loader.dll"));
   AppDomain.CurrentDomain.AssemblyResolve+=(s,e)=>{
    var name=new AssemblyName(e.Name).Name;
    if(name=="Microsoft.Web.WebView2.Core"||name=="Microsoft.Web.WebView2.WinForms")return Assembly.Load(Bytes(name+".dll"));
    return null;
   };
   Run();
  } catch(Exception ex){Fallback(ex);}
 }
 [System.Runtime.CompilerServices.MethodImpl(System.Runtime.CompilerServices.MethodImplOptions.NoInlining)]
 static void Run(){Application.Run(new MainWindow());}
 public static void Fallback(Exception e){
  try{File.WriteAllText(Path.Combine(Dir,"startup.log"),e.ToString());}catch{}
  try{Process.Start(new ProcessStartInfo(Path.Combine(Dir,"index.html")){UseShellExecute=true});}
  catch{MessageBox.Show("打开失败，请双击文件夹中的「搭机派网页版.html」。\n"+e.Message,"搭机派");}
 }
}
class MainWindow:Form {
 WebView2 web;
 public MainWindow(){
  Text="搭机派 · 电脑选购助手";Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
  BackColor=Color.FromArgb(244,246,250);StartPosition=FormStartPosition.CenterScreen;
  float dpi;using(var g=CreateGraphics())dpi=g.DpiX/96f;
  var s=Screen.PrimaryScreen.WorkingArea;
  Width=Math.Min((int)(1400*dpi),s.Width);Height=Math.Min((int)(990*dpi),s.Height);
  MinimumSize=new Size(Math.Min((int)(870*dpi),s.Width),Math.Min((int)(620*dpi),s.Height));
  if(s.Width<1320*dpi||s.Height<930*dpi)WindowState=FormWindowState.Maximized;
  Shown+=Ready;
 }
 async void Ready(object sender,EventArgs e){
  try{
   CoreWebView2Environment.SetLoaderDllFolderPath(Entry.Dir);
   web=new WebView2{Dock=DockStyle.Fill,DefaultBackgroundColor=BackColor};Controls.Add(web);
   var environment=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Entry.Dir,"Profile"));
   await web.EnsureCoreWebView2Async(environment);
   var core=web.CoreWebView2;
   core.Settings.AreDefaultContextMenusEnabled=false;
   core.Settings.IsStatusBarEnabled=false;
   core.Settings.AreDevToolsEnabled=false;
   core.Settings.IsZoomControlEnabled=true;
   core.Settings.AreBrowserAcceleratorKeysEnabled=false;
   core.Settings.IsWebMessageEnabled=true;
   core.Settings.IsSwipeNavigationEnabled=false;
   core.Settings.AreHostObjectsAllowed=false;
   core.SetVirtualHostNameToFolderMapping("dajipai.example",Entry.Dir,CoreWebView2HostResourceAccessKind.Deny);
   var url="https://dajipai.example/index.html";
   core.NavigationStarting+=(s,x)=>{if(!String.Equals(x.Uri,url,StringComparison.OrdinalIgnoreCase))x.Cancel=true;};
   core.NewWindowRequested+=(s,x)=>{
    x.Handled=true;Uri addr;
    if(x.IsUserInitiated&&Uri.TryCreate(x.Uri,UriKind.Absolute,out addr)&&addr.Scheme=="https"){
     try{Process.Start(new ProcessStartInfo(addr.AbsoluteUri){UseShellExecute=true});}
     catch{core.PostWebMessageAsString("无法打开默认浏览器");}
    }
   };
   core.WebMessageReceived+=(s,x)=>{
    if(!String.Equals(x.Source,url,StringComparison.OrdinalIgnoreCase))return;
    string msg=x.TryGetWebMessageAsString();
    int category; if(msg.StartsWith("rank:")&&int.TryParse(msg.Substring(5),out category))ReadRank(category);
    if(msg.StartsWith("export\n")&&msg.Length<50000)BeginInvoke((Action)(()=>Save(msg.Substring(7))));
   };
   core.Navigate(url);web.Focus();
  }catch(Exception ex){if(!IsDisposed){Entry.Fallback(ex);Close();}}
 }
 bool reading;
 async void ReadRank(int category){
  string[] paths={"https://www.jd.com/phb/key_6702da7c0416db3b876.html","https://www.jd.com/phb/key_670754868691250c2c7.html","https://www.jd.com/phb/key_6709197efdec5565822.html","https://www.jd.com/phb/key_670b07c68451f65adc4.html","https://www.jd.com/phb/key_670a00c81b7b500cdd4.html","https://www.jd.com/phb/key_6701d669f9d288e4e27.html","https://www.jd.com/phb/key_670cf335be83db01b06.html","https://www.jd.com/phb/key_6707cb59d0aaab37598.html"};
  if(reading||category<0||category>=paths.Length)return;
  reading=true;
  string message="jdRank:"+category;
  try{
   System.Net.ServicePointManager.SecurityProtocol=(System.Net.SecurityProtocolType)0;
   var req=(System.Net.HttpWebRequest)System.Net.WebRequest.Create(paths[category]);
   req.AllowAutoRedirect=false;
   req.AutomaticDecompression=System.Net.DecompressionMethods.GZip|System.Net.DecompressionMethods.Deflate;
   using(var timeout=new System.Threading.CancellationTokenSource(15000))
   using(timeout.Token.Register(req.Abort))
   using(var res=await req.GetResponseAsync())
   using(var reader=new StreamReader(res.GetResponseStream(),Encoding.UTF8)){
    var html=await reader.ReadToEndAsync();
    var re=new System.Text.RegularExpressions.Regex(@"TOP<br><span>(\d+)</span>[\s\S]*?href=""https://item\.jd\.com/(\d+)\.html"" title=""([^""]+)""",System.Text.RegularExpressions.RegexOptions.None,TimeSpan.FromSeconds(1));
    foreach(System.Text.RegularExpressions.Match m in re.Matches(html)){
     string title=System.Net.WebUtility.HtmlDecode(m.Groups[3].Value).Replace('\t',' ').Replace('\n',' ').Replace('\r',' ');
     message+="\n"+m.Groups[1].Value+"\t"+m.Groups[2].Value+"\t"+title.Substring(0,Math.Min(130,title.Length));
    }
   }
  }catch(Exception){message="jdRank:"+category;}
  finally{reading=false;}
  if(!IsDisposed&&!web.IsDisposed&&web.CoreWebView2!=null)web.CoreWebView2.PostWebMessageAsString(message);
 }
 void Save(string text){
  using(var dlg=new SaveFileDialog()){
   dlg.Filter="文本清单 (*.txt)|*.txt";dlg.DefaultExt="txt";dlg.AddExtension=true;
   dlg.FileName="搭机派-选购清单-"+DateTime.Now.ToString("yyyyMMdd-HHmm")+".txt";
   dlg.InitialDirectory=Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
   if(dlg.ShowDialog(this)!=DialogResult.OK)return;
   try{File.WriteAllText(dlg.FileName,text,new UTF8Encoding(true));web.CoreWebView2.PostWebMessageAsString("清单已导出");}
   catch(Exception ex){MessageBox.Show(this,"保存失败，请选择其他位置。\n"+ex.Message,"搭机派");}
  }
 }
}

