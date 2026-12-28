// Integração opcional. Lê o pedido do teste pela entrada padrão e usa a mesma
// função nativa que o WebView invoca após a confirmação do usuário.
using System;
using System.IO;
using System.Text;
using System.Reflection;
using System.Threading;
using System.Threading.Tasks;
internal static class VisaoLocal {
 static string ReadText(){return Encoding.UTF8.GetString(Convert.FromBase64String(Console.ReadLine()));}
 public static int Main(){
    try{
        var exe=Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"RocketNeuro.exe");
        var type=Assembly.LoadFrom(exe).GetType("RocketNeuro");
        var method=type.GetMethod("AnalyzeScreen",BindingFlags.NonPublic|BindingFlags.Static);
        string model=ReadText(),instructions=ReadText(),source=ReadText(),image=Console.ReadLine();
        var task=(Task<string>)method.Invoke(null,new object[]{model,instructions,source,image,CancellationToken.None});
        Console.OutputEncoding=new UTF8Encoding(false);
        Console.Write(task.GetAwaiter().GetResult());
        return 0;
    }catch(Exception e){Console.Error.WriteLine(e.Message);return 1;}
 }
}
