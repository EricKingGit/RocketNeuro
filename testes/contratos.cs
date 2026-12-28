using System;
using System.IO;
using System.Threading;
using System.Threading.Tasks;
using System.Net;
using System.Net.Http;
using System.Reflection;
using Microsoft.Identity.Client;
internal sealed class Contratos:HttpMessageHandler{
 string provider;
 int calls;
 static Type source=Assembly.LoadFrom(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"RocketNeuro.exe")).GetType("RocketNeuro");
 static Task<string> Run(string method,params object[] args){
    return (Task<string>)source.GetMethod(method,BindingFlags.Static|BindingFlags.NonPublic).Invoke(null,args);
 }
 static void Check(bool ok){if(!ok)throw new Exception("Contrato inesperado");}
 protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage req,CancellationToken token){
    string text=await req.Content.ReadAsStringAsync(),res="";
    string url=req.RequestUri.AbsoluteUri;
    calls++;
    Check(!text.Contains("MOCK-KEY"));
    if(provider=="m365"&&calls==1){
      Check(url=="https://graph.microsoft.com/beta/copilot/conversations");
      res="{\"id\":\"teste\"}";
    }else{
      Check(text.Contains("arquivoSintetico"));
      switch(provider){
        case "m365":
          Check(url.EndsWith("/teste/chat")&&text.Contains("\"isWebEnabled\":false"));
          res="{\"messages\":[{\"@odata.type\":\"#microsoft.graph.copilotConversationResponseMessage\",\"text\":\"ok\"}]}";break;
        case "openai":
          Check(url=="https://api.openai.com/v1/responses"&&text.Contains("\"store\":false")&&req.Headers.Authorization.Parameter=="MOCK-KEY");
          res="{\"output\":[{\"type\":\"message\",\"content\":[{\"type\":\"output_text\",\"text\":\"ok\"}]}]}";break;
        case "anthropic":
          Check(url=="https://api.anthropic.com/v1/messages"&&req.Headers.Contains("x-api-key")&&req.Headers.Contains("anthropic-version"));
          res="{\"content\":[{\"type\":\"text\",\"text\":\"ok\"}]}";break;
        case "ollama":
          Check(url=="http://127.0.0.1:11434/api/generate"&&req.Headers.Authorization==null);
          Check(text.Contains("\"think\":false")==text.Contains("qwen3:8b"));
          res="{\"response\":\"ok\"}";break;
      }
    }
    return new HttpResponseMessage(HttpStatusCode.OK){Content=new StringContent(res)};
 }
 public static int Main(string[] args){
   try{
     foreach(string p in new []{"openai","anthropic","m365","ollama"}){
        var handler=new Contratos{provider=p};
        using(var client=new HttpClient(handler)){
          string res=Run("Ask",client,p,"mock","MOCK-KEY","JSON","arquivoSintetico","UTC",CancellationToken.None,false).GetAwaiter().GetResult();
          Check(res=="ok"&&handler.calls==(p=="m365"?2:1));Console.WriteLine(p+" HTTP simulado OK");
        }
     }
     using(var local=new HttpClient(new Contratos{provider="ollama"})){
       Check(Run("Ask",local,"ollama","qwen3:8b","","JSON","arquivoSintetico","UTC",CancellationToken.None,true).GetAwaiter().GetResult()=="ok");
       Console.WriteLine("Qwen3 para editor visual OK");
     }
     var msal=PublicClientApplicationBuilder.Create(Guid.NewGuid().ToString()).WithAuthority("https://login.microsoftonline.com/"+Guid.NewGuid().ToString()).WithRedirectUri("http://localhost").Build();
     Check(msal.AcquireTokenInteractive(new[]{"https://graph.microsoft.com/Sites.Read.All"}).WithUseEmbeddedWebView(false)!=null);
     Console.WriteLine("MSAL configurado sem login");
     if(args.Length>0){
        string text=Run("Recognize",Convert.ToBase64String(File.ReadAllBytes(args[0]))).GetAwaiter().GetResult();
        Check(text.Length>30);Console.WriteLine("OCR Windows: "+text.Length+" caracteres");
        if(args.Length>1)File.WriteAllText(args[1],text);
     }
     return 0;
   }catch(Exception ex){Console.Error.WriteLine(ex);return 1;}
 }
}