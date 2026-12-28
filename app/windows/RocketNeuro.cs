using System;
using System.Text;
using System.IO;
using System.IO.Compression;
using System.Drawing;
using System.Windows.Forms;
using System.Diagnostics;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
using System.Reflection;
[assembly: AssemblyTitle("RocketNeuro")]
[assembly: AssemblyDescription("Treinos individuais de certificação")]
[assembly: AssemblyVersion("1.13.0.0")]
[assembly: AssemblyProduct("RocketNeuro")]
internal sealed partial class RocketNeuro : Form {
    const string Home = "https://estudo.rocketneuro.invalid/RocketNeuro.html";
    readonly bool testing;
    readonly WebView2 browser = new WebView2();
    readonly string userFolder;
    int step;
    RocketNeuro(bool test) {
        testing=test;
        Text="RocketNeuro · Estudo individual";
        Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        Size=new Size(1260,865);
        MinimumSize=new Size(720,530);
        StartPosition=FormStartPosition.CenterScreen;
        if(test){ShowInTaskbar=false;Opacity=0;}
        userFolder=test?Path.Combine(Path.GetTempPath(),"RocketNeuroQA",Guid.NewGuid().ToString("N")):Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"RocketNeuro","Perfil");
        BackColor=Color.FromArgb(9,15,29);
        browser.DefaultBackgroundColor=BackColor;
        browser.Dock=DockStyle.Fill;
        Controls.Add(browser);
        Shown+=Launch;
    }
    static byte[] LoadPage(){
        using(var resource=typeof(RocketNeuro).Assembly.GetManifestResourceStream("RocketNeuro.Page.gz")){
            if(resource==null)throw new InvalidDataException("Interface ausente no executável.");
            using(var gzip=new GZipStream(resource,CompressionMode.Decompress))
            using(var page=new MemoryStream()){
                gzip.CopyTo(page);
                return page.ToArray();
            }
        }
    }
    async void Launch(object sender, EventArgs e){
        try{
            var page=LoadPage();
            Directory.CreateDirectory(userFolder);
            CoreWebView2Environment env=await CoreWebView2Environment.CreateAsync(null,userFolder);
            await browser.EnsureCoreWebView2Async(env);
            var web=browser.CoreWebView2;
            web.Settings.AreDevToolsEnabled=false;
            web.Settings.AreDefaultContextMenusEnabled=false;
            web.Settings.IsStatusBarEnabled=false;
            web.Settings.AreHostObjectsAllowed=false;
            web.Settings.IsWebMessageEnabled=true;
            web.WebMessageReceived+=ReceiveConversion;
            FormClosing+=(s,args)=>EndAI();
            // Preserve a origem do perfil anterior sem servir arquivos da pasta do usuário.
            web.AddWebResourceRequestedFilter(Home,CoreWebView2WebResourceContext.Document,CoreWebView2WebResourceRequestSourceKinds.Document);
            web.WebResourceRequested+=(s,a)=>{
                if(a.Request.Uri!=Home || a.Request.Method!="GET"){
                    a.Response=env.CreateWebResourceResponse(null,403,"Forbidden","Cache-Control: no-store");
                    return;
                }
                a.Response=env.CreateWebResourceResponse(new MemoryStream(page,false),200,"OK",
                    "Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\nContent-Security-Policy: frame-ancestors 'none'");
                if(testing)LogTest("Interface embutida carregada.");
            };
            web.NavigationStarting+=(s,a)=>{ if(a.Uri!=Home){a.Cancel=true;} };
            web.NewWindowRequested+=(s,a)=>{
                a.Handled=true;
                Uri uri;
                if(a.IsUserInitiated && Uri.TryCreate(a.Uri,UriKind.Absolute,out uri) && uri.Scheme=="https" && string.IsNullOrEmpty(uri.UserInfo) && uri.IsDefaultPort){
                    string[] allowed={"learn.microsoft.com","microsoftlearning.github.io","github.com","docs.github.com","aiskillsnavigator.microsoft.com","platform.claude.com"};
                    if(Array.IndexOf(allowed,uri.Host)>=0){
                        try{Process.Start(new ProcessStartInfo(uri.AbsoluteUri){UseShellExecute=true});}
                        catch{MessageBox.Show("Não foi possível abrir o navegador.","RocketNeuro");}
                    }
                }
            };
            web.PermissionRequested+=(s,a)=>{a.State=CoreWebView2PermissionState.Deny;};
            web.DownloadStarting+=(s,a)=>{
                a.Handled=true;
                if(testing)LogTest("Download "+Path.GetFileName(a.ResultFilePath));
                if(!a.DownloadOperation.Uri.StartsWith("blob:https://estudo.rocketneuro.invalid/")){a.Cancel=true;return;}
                string name=Path.GetFileName(a.ResultFilePath);
                string ext=Path.GetExtension(name).ToLowerInvariant();
                if(ext!=".json" && ext!=".rocketneuro" && ext!=".csv"){a.Cancel=true;return;}
                if(testing){a.ResultFilePath=Path.Combine(userFolder,"Teste"+ext);return;}
                var pending=a.GetDeferral();
                BeginInvoke(new Action(delegate {
                    try{
                        using(var save=new SaveFileDialog()){
                            string kind=ext==".rocketneuro"?"Prova RocketNeuro":ext==".csv"?"Modelo CSV":"Backup RocketNeuro";
                            save.Filter=kind+" (*"+ext+")|*"+ext;
                            save.FileName=name;
                            save.DefaultExt=ext.Substring(1);
                            if(save.ShowDialog(this)==DialogResult.OK && Path.GetExtension(save.FileName).Equals(ext,StringComparison.OrdinalIgnoreCase))a.ResultFilePath=save.FileName;
                            else a.Cancel=true;
                        }
                    }catch(Exception){a.Cancel=true;}
                    finally{pending.Complete();}
                }));
            };
            web.NavigationCompleted+=Ready;
            web.Navigate(Home);
        }catch(Exception ex){Problem(ex.Message);}
    }
    async void Ready(object sender,CoreWebView2NavigationCompletedEventArgs evt){
        if(!evt.IsSuccess){Problem(evt.WebErrorStatus.ToString());return;}
        if(!testing)return;
        try {
            var web=browser.CoreWebView2;
            if(!await WaitFor(web,"!!document.querySelector('#atlasView')?.shadowRoot?.querySelector('.gal')")){Problem("Inicialização incompleta.");return;}
            if(step==0){
                // O teste entre dispositivos fornece um JSON exportado pelo navegador.
                string backupSample=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"amostra-backup.json");
                if(File.Exists(backupSample)){
                    if(new FileInfo(backupSample).Length>8*1024*1024){Problem("Backup de teste muito grande.");return;}
                    string payload=Convert.ToBase64String(File.ReadAllBytes(backupSample));
                    await web.ExecuteScriptAsync(@"(async()=>{
                        backup();
                        const bytes=Uint8Array.from(atob('"+payload+@"'),c=>c.charCodeAt(0));
                        await importDb({files:[new File([bytes],'backup.json')]});
                        const q=byCode.get('AI-103').scored[0];
                        window.restoredWebBackup=pin(q)&&weak(q)&&state(q).hits===1;
                        $('popup').close();
                    })()");
                    if(!await WaitFor(web,"window.restoredWebBackup===true")){Problem("Falha ao restaurar o backup web.");return;}
                    LogTest("Backup web restaurado no Windows.");
                }
                string labCheck=await web.ExecuteScriptAsync(@"(()=>{
                    pickExam(2);labs();
                    if(document.querySelectorAll('.lessonLink').length!==12)return false;
                    openLab(7,1);
                    ['snet-app','10.24.0.128/26'].forEach((v,i)=>{
                        let f=$('labF'+i);f.value=v;labChanged(f);
                    });
                    checkLab();
                    const ok=labPass(az104.lessons[7],1)&&!!$('labNext');
                    pickExam(0);return ok;
                })()");
                if(labCheck!="true"){Problem("Falha na configuração da sub-rede.");return;}
                LogTest("Trilha AZ-104 e sub-rede verificadas.");
                string sample=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"amostra-ocr.pdf");
                if(File.Exists(sample)&&new FileInfo(sample).Length<1000000){
                    await web.ExecuteScriptAsync(@"(async()=>{
                        try{
                            beginDocument();
                            const binary=Uint8Array.from(atob('"+Convert.ToBase64String(File.ReadAllBytes(sample))+@"'),v=>v.charCodeAt(0));
                            await selectDoc(new File([binary],'Amostra.pdf'));
                            await extractDocument();
                            $('docCode').value='TESTE-OCR';
                            await convertDocument();
                            const ok=docFlow.ocr===1&&docFlow.found.length===1&&docFlow.found[0].item.correct.join(',')==='1';
                            window.ocrCheck=ok?'ok':'Leitura ou gabarito divergente. '+$('docMessage').innerText;
                            home();
                        }catch(e){window.ocrCheck=String(e)}
                    })()");
                    if(!await WaitFor(web,"!!window.ocrCheck")){Problem("OCR não respondeu.");return;}
                    string checkedText=await web.ExecuteScriptAsync("window.ocrCheck");
                    if(checkedText!="\"ok\""){Problem(checkedText);return;}
                    LogTest("OCR local e alternativa B verificados.");
                }
            }
            // Uma ação de download por página, sem depender de vários downloads automáticos.
            if(step==1||step==2){
                if(!await WaitFor(web,"labPass(az104.lessons[7],1)")){Problem("Progresso do laboratório ausente.");return;}
                bool backup=step==1;
                await web.ExecuteScriptAsync(backup?"exportDb()":"saveDownload('Modelo-RocketNeuro.csv',csvTemplate,'text/csv')");
                if(!await WaitForFile(backup?".json":".csv",backup?"records":"Gabarito")){Problem(backup?"Falha de backup":"Falha de CSV");return;}
                step++;web.Reload();return;
            }
            string result=await web.ExecuteScriptAsync(step==0?
                @"(()=>{const q=exams[0].scored[0];run([q],'quiz');session.answers=q.rows.map(r=>r[2]);confirmPick(false);return document.querySelectorAll('.bridge mark').length>0&&state(q).hits===1&&exams.length>=2})()":
                @"(()=>{let ok=state(exams[0].scored[0]).hits===1;pickExam(1);quick();return ok&&!!document.querySelector('#reveal')&&cert.id==='AI-103'})()");
            if(result!="true"){Problem("Teste da interface falhou.");return;}
            if(step++==0){
                await web.ExecuteScriptAsync(@"(function(){
                  const b={id:'QA-001',titulo:'Teste',revision:1,qs:[{id:'C1',text:'Teste de exportação',options:['X','Y'],correct:[0]}]};
                  persistBank(b.id,b).then(()=>{exportBank(b.id);setTheme('light')});
                })()");
                if(!await WaitFor(web,"library.has('QA-001')")){Problem("Falha de persistência");return;}
                if(!await WaitForFile(".rocketneuro","QA-001")){Problem("Falha de exportação");return;}
                web.Reload();return;
            }
            if(!await WaitFor(web,"byCode.has('QA-001') && document.documentElement.dataset.theme==='light'")){Problem("Prova ou tema ausente");return;}
            Environment.ExitCode=0;Close();
        }catch(Exception ex){Problem(ex.Message);}
    }
    async System.Threading.Tasks.Task<bool> WaitFor(CoreWebView2 web,string code){
        for(int n=0;n<140;n++){
            if(await web.ExecuteScriptAsync(code)=="true")return true;
            await System.Threading.Tasks.Task.Delay(70);
        }
        return false;
    }
    async System.Threading.Tasks.Task<bool> WaitForFile(string ext,string pattern){
        string path=Path.Combine(userFolder,"Teste"+ext);
        for(int n=0;n<140;n++){
            try{if(File.Exists(path)&&File.ReadAllText(path).Contains(pattern))return true;}catch(IOException){}
            await System.Threading.Tasks.Task.Delay(70);
        }
        return false;
    }
    void LogTest(string msg){
        if(testing)try{File.AppendAllText(Path.Combine(userFolder,"teste.log"),msg+Environment.NewLine);}catch(IOException){}
    }
    void Problem(string msg){
        LogTest(msg);
        Environment.ExitCode=2;
        if(!testing)MessageBox.Show("O aplicativo precisa do Microsoft Edge WebView2 Runtime e de todos os arquivos do ZIP.\n\n"+msg,"RocketNeuro",MessageBoxButtons.OK,MessageBoxIcon.Information);
        Close();
    }
    [STAThread] static void Main(string[] args){
        bool test=args.Length==1&&args[0]=="--verificar";
        if(test)Environment.ExitCode=3;
        Application.EnableVisualStyles();Application.SetCompatibleTextRenderingDefault(false);
        try{Application.Run(new RocketNeuro(test));}
        catch(Exception ex){Environment.ExitCode=4;if(!test)MessageBox.Show("Extraia todos os arquivos do ZIP antes de executar o programa.\n"+ex.Message,"RocketNeuro");}
    }
}
