using System;
using System.Collections.Generic;
using System.Net.Http;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using System.Drawing;
using Microsoft.Identity.Client;
using Microsoft.Web.WebView2.Core;
using Windows.Media.Ocr;
using Windows.Graphics.Imaging;
using Windows.Storage.Streams;
using Map = System.Collections.Generic.Dictionary<string,object>;

// Comunicação exclusiva com a janela local. Credenciais e tokens nunca vão para o HTML.
internal sealed partial class RocketNeuro {
    const int MaxMessage=11000000;
    static readonly JavaScriptSerializer Json=new JavaScriptSerializer {MaxJsonLength=MaxMessage,RecursionLimit=32};
    static readonly string[] Permissions={
        "https://graph.microsoft.com/Sites.Read.All","https://graph.microsoft.com/Mail.Read",
        "https://graph.microsoft.com/People.Read.All","https://graph.microsoft.com/OnlineMeetingTranscript.Read.All",
        "https://graph.microsoft.com/Chat.Read","https://graph.microsoft.com/ChannelMessage.Read.All",
        "https://graph.microsoft.com/ExternalItem.Read.All"
    };
    static readonly HttpClient Cloud=Client(false),Local=Client(true);
    static HttpClient Client(bool local) {
        return new HttpClient(new HttpClientHandler {AllowAutoRedirect=false,UseCookies=false,UseProxy=!local}) {
            MaxResponseContentBufferSize=2000000,Timeout=TimeSpan.FromMinutes(3)
        };
    }
    sealed class Friendly : Exception { public Friendly(string message):base(message){} }
    static string Str(Map m,string key){
        object v;return m!=null&&m.TryGetValue(key,out v)?v as string??"":"";
    }
    static object[] ListField(Map m,string key){
        object v;return m!=null&&m.TryGetValue(key,out v)?v as object[]??new object[0]:new object[0];
    }
    CancellationTokenSource currentAI;
    string loginSecret,provider,modelName;
    int callsLeft;
    bool busyAI,visionSession;
    void EndAI(){
        var c=currentAI;currentAI=null;
        if(c!=null){c.Cancel();c.Dispose();}
        loginSecret=provider=modelName=null;callsLeft=0;visionSession=false;
    }
    internal static async Task<string> Recognize(string image){
        if(image.Length<32||image.Length>10000000)throw new Friendly("A imagem excede o limite do OCR.");
        OcrEngine engine=OcrEngine.TryCreateFromUserProfileLanguages();
        if(engine==null)throw new Friendly("Instale um idioma com reconhecimento de texto nas configurações do Windows.");
        using(var stream=new InMemoryRandomAccessStream()){
            using(var writer=new DataWriter(stream)){
                writer.WriteBytes(Convert.FromBase64String(image));
                await System.WindowsRuntimeSystemExtensions.AsTask<uint>(writer.StoreAsync());writer.DetachStream();
            }
            stream.Seek(0);
            var decoder=await System.WindowsRuntimeSystemExtensions.AsTask<BitmapDecoder>(BitmapDecoder.CreateAsync(BitmapDecoder.PngDecoderId,stream));
            if(decoder.PixelWidth>2600||decoder.PixelHeight>2600)throw new Friendly("Imagem grande demais para o OCR.");
            using(var bmp=await System.WindowsRuntimeSystemExtensions.AsTask<SoftwareBitmap>(decoder.GetSoftwareBitmapAsync(BitmapPixelFormat.Bgra8,BitmapAlphaMode.Premultiplied))){
                var result=await System.WindowsRuntimeSystemExtensions.AsTask<OcrResult>(engine.RecognizeAsync(bmp));
                var lines=new StringBuilder();
                foreach(var line in result.Lines)lines.AppendLine(line.Text);
                return lines.ToString();
            }
        }
    }
    static string LabelOf(string p){
        switch(p){
          case "openai":return "OpenAI";
          case "anthropic":return "Claude · Anthropic";
          case "m365":return "Microsoft 365 Copilot · Prévia";
          case "ollama":return "Ollama · 127.0.0.1";
          default: throw new Friendly("Escolha um provedor disponível.");
        }
    }
    async Task StartConnection(string p,string model,int count,CancellationToken cancel,bool vision){
        if(vision&&(p!="ollama"||count>16))throw new Friendly("A análise de capturas requer o Ollama local e até 16 telas.");
        var title=LabelOf(p);
        bool microsoft=p=="m365",local=p=="ollama";
        if(count<1||count>250||(!microsoft&&(!Regex.IsMatch(model,@"^[a-zA-Z0-9_.:/-]{1,90}$")||
           (local&&model.ToLowerInvariant().Contains("cloud")))))throw new Friendly("Confira o modelo e o tamanho da conversão.");
        string value=null,tenant=null;
        using(var dlg=new Form()){
            dlg.Icon=this.Icon;
            dlg.Text=vision?"RocketNeuro · Autorizar capturas":"RocketNeuro · Autorizar conversão";
            dlg.Font=new Font("Segoe UI",10);dlg.AutoScaleMode=AutoScaleMode.Dpi;
            dlg.StartPosition=FormStartPosition.CenterParent;dlg.FormBorderStyle=FormBorderStyle.FixedDialog;
            dlg.MaximizeBox=dlg.MinimizeBox=dlg.ShowInTaskbar=false;
            dlg.ClientSize=new Size(565,microsoft?457:315);dlg.BackColor=Color.FromArgb(17,27,46);dlg.ForeColor=Color.WhiteSmoke;
            var intro=new Label{Text=title,Font=new Font("Segoe UI",15,FontStyle.Bold),Left=20,Top=16,Width=525,Height=38};
            var message=new Label{Left=22,Top=64,Width=520,Height=microsoft?155:100};
            message.Text="Lotes de texto previstos · "+count+". "+(microsoft?
                "O texto será enviado ao Microsoft Graph beta. É preciso ter licença Microsoft 365 Copilot e um aplicativo público autorizado pela organização. A API exige acesso delegado a sites, e-mail, pessoas, transcrições, chats, canais e itens externos. Confira o consentimento no navegador. Use apenas para avaliação.":local?
                "O texto vai para o servidor Ollama neste computador. Use um modelo instalado localmente. O RocketNeuro não baixa modelos.":"O texto será enviado à API de "+title+" e pode gerar cobrança. Informe sua própria chave de API. Ela será usada apenas nesta conversão e não será salva no aplicativo.");
            if(vision)message.Text="O RocketNeuro enviará "+count+" captura(s) e o objetivo ao Ollama em 127.0.0.1, uma tela por vez. Confirme que as imagens não contêm senhas ou informações privadas e que o modelo é local.";
            var keyLabel=new Label{Left=22,Top=microsoft?218:163,Width=515,Height=24,Text=microsoft?"ID do aplicativo no Microsoft Entra (cliente)":local?"Modelo local":"Chave de API · "+model};
            var input=new TextBox{Left=22,Top=keyLabel.Top+27,Width=515,MaxLength=512,UseSystemPasswordChar=!microsoft&&!local,ReadOnly=local,Text=local?model:""};
            var directory=new TextBox{Left=22,Top=327,Width=515,MaxLength=36};
            if(microsoft)dlg.Controls.AddRange(new Control[]{new Label{Left=22,Top=300,Width=515,Text="ID do diretório da organização (locatário)"},directory});
            var ok=new Button{Text=vision?"Analisar capturas":microsoft?"Entrar e converter":"Converter",Width=180,Height=38,Left=357,Top=dlg.ClientSize.Height-60,BackColor=Color.FromArgb(165,212,255),ForeColor=Color.FromArgb(8,27,65),FlatStyle=FlatStyle.Flat};
            var back=new Button{Text="Cancelar",Width=110,Height=38,Left=227,Top=ok.Top,DialogResult=DialogResult.Cancel,FlatStyle=FlatStyle.Flat};
            ok.Click+=(s,e)=>{
                Guid g;value=input.Text.Trim();tenant=directory.Text.Trim();
                if(microsoft?(!Guid.TryParseExact(value,"D",out g)||!Guid.TryParseExact(tenant,"D",out g)):(!local&&!Regex.IsMatch(value,@"^[!-~]{12,512}$"))){
                    MessageBox.Show(dlg,microsoft?"Informe os dois IDs no formato GUID.":"Confira a chave de API.","RocketNeuro");return;
                }
                dlg.DialogResult=DialogResult.OK;
            };
            dlg.AcceptButton=ok;dlg.CancelButton=back;
            dlg.Controls.AddRange(new Control[]{intro,message,keyLabel,input,ok,back});
            if(dlg.ShowDialog(this)!=DialogResult.OK)throw new Friendly("Conversão cancelada. Nenhum texto foi enviado.");
            input.Clear();
        }
        if(microsoft){
            var client=Microsoft.Identity.Client.PublicClientApplicationBuilder.Create(value)
             .WithAuthority("https://login.microsoftonline.com/"+tenant).WithRedirectUri("http://localhost").Build();
            var auth=await client.AcquireTokenInteractive(Permissions).WithUseEmbeddedWebView(false).ExecuteAsync(cancel);
            value=auth.AccessToken;
        }
        cancel.ThrowIfCancellationRequested();provider=p;loginSecret=local?"":value;modelName=model;callsLeft=count;visionSession=vision;
    }
    internal static async Task<string> AnalyzeScreen(string model,string instructions,string source,string image,CancellationToken token){
        if(!Regex.IsMatch(model,@"^[a-zA-Z0-9_.:/-]{1,90}$")||model.ToLowerInvariant().Contains("cloud"))
            throw new Friendly("Escolha um modelo de visão local.");
        if(source.Length==0||source.Length>6000||instructions.Length>4800||image.Length<32||image.Length>2400000)
            throw new Friendly("Revise o tamanho do objetivo e da captura.");
        if(!image.StartsWith("iVBORw0KGgo")&&!image.StartsWith("/9j/"))throw new Friendly("Captura incompatível.");
        var body=new {model=model,system=instructions,prompt=source,images=new[]{image},stream=false,format="json",options=new {num_ctx=8192,temperature=0,num_predict=2200}};
        var answer=await Post(Local,"http://127.0.0.1:11434/api/generate",body,"ollama","",token);
        var result=Str(answer,"response");
        if(result.Length==0||result.Length>80000||Str(answer,"done_reason")=="length")
            throw new Friendly("Análise incompleta. Recorte a tela ou simplifique o objetivo.");
        return result;
    }
    internal static async Task<string> Ask(HttpClient http,string p,string model,string secret,string instructions,string source,string tz,CancellationToken token,bool visual){
        if(source.Length==0||source.Length>30000||instructions.Length>4800)throw new Friendly("O lote excede o limite de texto.");
        const string graph="https://graph.microsoft.com/beta/copilot/conversations";
        string endpoint;object body;
        if(p=="openai"){
            endpoint="https://api.openai.com/v1/responses";
            body=new {model=model,store=false,instructions=instructions,input=source,max_output_tokens=13000,text=new {format=new {type="json_object"}}};
        }else if(p=="anthropic"){
            endpoint="https://api.anthropic.com/v1/messages";
            body=new {model=model,system=instructions,max_tokens=11000,messages=new[]{new {role="user",content=source}}};
        }else if(p=="ollama"){
            endpoint="http://127.0.0.1:11434/api/generate";
            if(visual&&model.StartsWith("qwen3",StringComparison.OrdinalIgnoreCase))
                body=new {model=model,system=instructions,prompt=source,stream=false,format="json",think=false,options=new {num_ctx=16384,temperature=0.2}};
            else
                body=new {model=model,system=instructions,prompt=source,stream=false,format="json",options=new {num_ctx=16384}};
        }else if(p=="m365"){
            Map convo=await Post(http,graph,new {},p,secret,token);
            string id=Str(convo,"id");
            if(id.Length<1||id.Length>500||id=="."||id=="..")throw new Friendly("O Microsoft Graph não iniciou a conversa.");
            endpoint=graph+"/"+Uri.EscapeDataString(id)+"/chat";
            body=new {message=new {text=instructions+"\n\n"+source},locationHint=new {timeZone=tz},contextualResources=new {webContext=new {isWebEnabled=false}}};
        }else throw new Friendly("Provedor inválido.");
        var answer=await Post(http,endpoint,body,p,secret,token);
        var output=new StringBuilder();
        if(p=="openai"){
            if(Str(answer,"status")=="incomplete")throw new Friendly("A resposta foi interrompida. Diminua o lote ou a quantidade de questões.");
            foreach(var m in ListField(answer,"output"))foreach(var part in ListField(m as Map,"content"))
                if(Str(part as Map,"type")=="output_text")output.Append(Str(part as Map,"text"));
        }else if(p=="anthropic"){
            if(Str(answer,"stop_reason")=="max_tokens")throw new Friendly("A resposta foi cortada. Tente menos questões.");
            foreach(var part in ListField(answer,"content"))if(Str(part as Map,"type")=="text")output.Append(Str(part as Map,"text"));
        }else if(p=="m365"){
            foreach(var m in ListField(answer,"messages")){
                if(Str(m as Map,"@odata.type").EndsWith("copilotConversationResponseMessage")){
                    output.Clear();output.Append(Str(m as Map,"text"));
                }
            }
        }else output.Append(Str(answer,"response"));
        if(output.Length==0)throw new Friendly("O provedor não retornou texto. Verifique a política da conta ou o conteúdo.");
        return output.ToString();
    }
    static async Task<Map> Post(HttpClient http,string endpoint,object body,string p,string secret,CancellationToken token){
        using(var request=new HttpRequestMessage(HttpMethod.Post,endpoint)){
            if(p=="anthropic"){request.Headers.Add("x-api-key",secret);request.Headers.Add("anthropic-version","2023-06-01");}
            else if(p!="ollama")request.Headers.Authorization=new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer",secret);
            request.Content=new StringContent(Json.Serialize(body),Encoding.UTF8,"application/json");
            using(var response=await http.SendAsync(request,token)){
                int n=(int)response.StatusCode;
                if(!response.IsSuccessStatusCode){
                    string issue=n==401?"Confira a credencial.":n==403?"Confira licença e permissões.":n==429?"Limite ou saldo insuficiente. Aguarde e confira a cota.":n==404?"Confira o modelo ou a disponibilidade do serviço.":"Verifique o acesso ao modelo e o tamanho do lote.";
                    throw new Friendly(LabelOf(p)+" · HTTP "+n+". "+issue);
                }
                return Json.DeserializeObject(await response.Content.ReadAsStringAsync()) as Map;
            }
        }
    }

    async void ReceiveConversion(object sender, CoreWebView2WebMessageReceivedEventArgs evt){
        if(evt.Source!=Home||browser.CoreWebView2.Source!=Home)return;
        string id="",error=null,value="",action="";bool lockTaken=false;
        try{
            string raw=evt.WebMessageAsJson;
            if(raw.Length>MaxMessage)return;
            Map msg=Json.DeserializeObject(raw) as Map;
            id=Str(msg,"task");action=Str(msg,"action");
            if(!Regex.IsMatch(id,@"^doc\d{1,12}$"))return;
            if(action=="end"){ EndAI();return; }
            if(busyAI)throw new Friendly("Há outra operação em andamento.");
            busyAI=true;lockTaken=true;
            if(action=="ocr"){
                value=await Recognize(Str(msg,"image"));
            }else if(action=="connect"&&!testing){
                EndAI();
                currentAI=new CancellationTokenSource();
                int count;
                if(!int.TryParse(Str(msg,"count"),out count))throw new Friendly("Confira o número de lotes.");
                // Sai do evento do WebView antes de abrir a janela nativa.
                await Task.Yield();
                if(currentAI==null)return;
                await StartConnection(Str(msg,"provider"),Str(msg,"model"),count,currentAI.Token,Str(msg,"purpose")=="screenshots");
                value="ok";
            }else if(action=="vision"&&visionSession&&!testing&&currentAI!=null&&provider=="ollama"&&callsLeft>0){
                callsLeft--;
                value=await AnalyzeScreen(modelName,Str(msg,"instructions"),Str(msg,"source"),Str(msg,"image"),currentAI.Token);
                if(callsLeft==0)EndAI();
            }else if(action=="ask"&&!visionSession&&!testing&&currentAI!=null&&provider!=null&&callsLeft>0){
                callsLeft--;
                value=await Ask(provider=="ollama"?Local:Cloud,provider,modelName,loginSecret,Str(msg,"instructions"),Str(msg,"source"),Str(msg,"zone"),currentAI.Token,Str(msg,"purpose")=="visual");
                if(callsLeft==0)EndAI();
            }else throw new Friendly("Ative o conector para esta conversão.");
        }catch(Friendly ex){error=ex.Message;}
        catch(OperationCanceledException){error="Conversão cancelada ou tempo de espera esgotado.";}
        catch(MsalException){error="O Microsoft Entra não concluiu o login. Confira os IDs, a permissão do aplicativo e o redirecionamento http://localhost.";}
        catch(HttpRequestException){error="Falha de conexão. Verifique o serviço selecionado e sua rede.";}
        catch(Exception){error=action=="ocr"?"O Windows não conseguiu reconhecer a imagem. Verifique os idiomas de OCR instalados.":"Não foi possível concluir esta operação. Confira a configuração e tente novamente.";}
        finally{if(lockTaken)busyAI=false;}
        if(error!=null&&lockTaken&&action!="ocr")EndAI();
        if(!IsDisposed&&browser.CoreWebView2!=null&&browser.CoreWebView2.Source==Home)
            browser.CoreWebView2.PostWebMessageAsJson(Json.Serialize(new {task=id,error=error,value=value}));
    }
}
