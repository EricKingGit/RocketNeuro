"""Gera o HTML independente e os pacotes para Windows. Execute na raiz com python app/gerar.py."""
from conteudo import *
from protecao import check_files
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
from time import localtime
import gzip
import argparse,base64,hashlib,struct,subprocess,os,urllib.request,re
APP=ROOT/'app';WORK=ROOT/'work';OUT=ROOT/'entregas'
VER='1.0.4402.50'
URL=f'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/{VER}/microsoft.web.webview2.{VER}.nupkg'
DIGEST='ce932a5fc2e49a050839434eec3d31f8ff0b7cb8e2ffcc79cb541b256f4b1f2b'
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def identity_libs():
    files={}
    notices=[]
    for spec in js(APP/'windows/nuget.json'):
        name=spec['id'].lower()
        ver=spec['version']
        pkg=name+'.'+ver+'.nupkg'
        src=Path.home()/'.nuget/packages'/name/ver/pkg
        if not src.exists():src=WORK/pkg
        if not src.exists():urllib.request.urlretrieve('https://api.nuget.org/v3-flatcontainer/'+name+'/'+ver+'/'+pkg,src)
        if sha(src)!=spec['sha256']:raise ValueError('Pacote NuGet divergente: '+name)
        with ZipFile(src) as z:
            files[Path(spec['dll']).name]=z.read(spec['dll'])
            notices.append(spec['id']+' '+ver+' https://www.nuget.org/packages/'+spec['id']+'/'+ver)
            for entry in z.namelist():
                if entry.upper() in ('LICENSE.TXT','THIRD-PARTY-NOTICES.TXT'):
                    files['licencas/'+spec['id']+'-'+entry]=z.read(entry)
    notices.append('Microsoft.Identity.Client and Microsoft.IdentityModel.Abstractions: MIT, Copyright (c) Microsoft Corporation. All rights reserved.')
    files['licencas/Dependencias-Microsoft.txt']=('\n'.join(notices)+'\n\n').encode('utf8')+files['licencas/System.Text.Json-LICENSE.TXT']
    return files
def icon_frames():
    """Usa os mesmos PNGs do executável no navegador, sem dependências gráficas."""
    ico=(APP/'windows'/'RocketNeuro.ico').read_bytes()
    _,kind,count=struct.unpack_from('<HHH',ico)
    if kind!=1:raise ValueError('Ícone do RocketNeuro inválido.')
    frames={}
    for i in range(count):
        width,length,offset=struct.unpack_from('<B7xII',ico,6+16*i)
        frames[width or 256]=ico[offset:offset+length]
    return frames

def visual_studio(web,logo):
    folder=web/'visual'
    shell='<style>'+read(folder/'editor.css')+'</style>'+read(folder/'shell.html')
    parts=['const visualLabs=(()=>{','const shell='+dumps(shell)]
    parts.extend(read(folder/name) for name in ('projeto.js','integracao.js','ia.js'))
    parts.extend(['function mount(document,bridge){',read(folder/'editor.js').replace('__VISUAL_LOGO__',logo),
                  read(folder/'prints.js'),read(folder/'comandos.js'),'}','return {init,storeCourse,editor,open,clean,progress}','})()'])
    return '\n'.join(parts)

def workshops(web,logo):
    folder=web/'pratica'
    shell='<style>'+read(folder/'estilo.css')+'</style>'+read(folder/'shell.html').replace('__SINAPSE__',logo)
    engine=read(folder/'motor.js').replace('__SCENARIOS__','\n'.join(read(p) for p in sorted((folder/'missoes').glob('*.js'))))
    return (read(folder/'base.js').replace('__WORKSHOP_CATALOG__',dumps(js(folder/'catalogo.json')))
            .replace('__WORKSHOP_SHELL__',dumps(shell))
            .replace('__EDITOR__',read(folder/'editor.js'))
            .replace('__WORKSHOP_SAMPLE__',dumps(js(folder/'Central-de-servicos.rocketneuro')['exam']['labs'][0]))
            .replace('__AZ400__',read(folder/'devops.js')).replace('__ENGINE__',engine))

def render(dataset):
    web=APP/'web'
    # Os dois módulos só são carregados na leitura de PDF. Mantemos o HTML portátil.
    source=read(web/'index.html')
    assets=web/'rocket'
    def uri(name,mime):
        return 'data:'+mime+';base64,'+base64.b64encode((assets/name).read_bytes()).decode('ascii')
    styles='\n'.join(read(web/x) for x in ['style.css','temas.css','documentos.css','laboratorios.css','rocket.css','formatos.css','referencias.css','simulado.css','conquistas.css'])
    images=''.join(f'--{p.stem}:url({uri(p.name,"image/webp")});' for p in sorted(assets.glob('*.webp')))
    source=source.replace('__CSS__',styles.replace('__FONT__',uri('manrope.ttf','font/ttf'))+'\n:root{'+images+'}')
    notices=[ROOT/'LICENSE',assets/'Manrope-OFL.txt',assets/'Lucide-LICENSE.txt',APP/'vendor/pdfjs/LICENSE']
    source=source.replace('__NOTICES__','\n'.join(read(p) for p in notices))
    atlas=web/'atlas'
    atlas_js='const atlasUI=(()=>{\n'+'\n'.join(read(atlas/x) for x in ('catalogo.js','estrelas.js','planeta.js','bercario.js','passagens.js','trilha.js','telas.js','exploracao.js','navegacao.js'))+'\n})();'
    atlas_js=atlas_js.replace('__NEBULAS__',dumps(['data:image/webp;base64,'+base64.b64encode((atlas/f'bercario-{n}.webp').read_bytes()).decode('ascii') for n in range(4)]))
    atlas_js=atlas_js.replace('__DISKS__',dumps(['data:image/webp;base64,'+base64.b64encode((atlas/f'disk-{n}.webp').read_bytes()).decode('ascii') for n in range(4)]))
    for token,pattern,prefix in [('__COAST__','land-{}.bin',''),('__SKINS__','atlas-{}.webp','data:image/webp;base64,')]:
        atlas_js=atlas_js.replace(token,dumps({n:prefix+base64.b64encode((atlas/pattern.format(n)).read_bytes()).decode('ascii') for n in range(1,8)}))
    source=source.replace('__ROCKET__',read(web/'rocket.js').replace('__ROCKET_ICONS__',read(assets/'icons.json')).replace('__ATLAS__',atlas_js))
    atlas_css='\n'.join(read(atlas/x) for x in ('atlas.css','exploracao.css','estrelas.css','trilha.css'))
    source=source.replace('</main>','</main><template id="atlasTheme"><style>'+atlas_css+'</style></template>')
    source=source.replace('__SINAPSE__',uri('sinapse.svg','image/svg+xml'))
    frames=icon_frames()
    for size in (16,32,256):
        image=base64.b64encode(frames[size]).decode('ascii')
        source=source.replace(f'__ICON_{size}__','data:image/png;base64,'+image)
    source=source.replace('__MANAGER__','\n'.join(read(web/x) for x in ['bancos.js','importar-formatos.js','referencias.js','editor-formatos.js','gerenciar.js','documentos.js']))
    content=js(web/'conteudo-idiomas.json')
    for exam in dataset['exams']:
        folder=CERT/exam['id']
        if (folder/'variacoes.json').exists():
            target=content[exam['id']]
            target['exhibitSets'],translated=variations(folder,1)
            for q in translated:
                assert q['id'] not in target['qs']
                target['qs'][q['id']]={k:q[k] for k in ('text','rows','clues','meaning','result','memo','take')}
        extra=CERT/exam['id']/'cenarios.en-US.json'
        if not extra.exists():continue
        additions=js(extra)
        target=content[exam['id']]
        originals={q['id']:q for q in exam['qs'] if q.get('exhibitSet')}
        assert originals.keys()==additions['qs'].keys()
        assert {s['name'] for s in exam['exhibitSets']}=={s['name'] for s in additions['exhibitSets']}
        lessons={q['tema']:target['qs'][q['id']]['take'] for q in exam['qs'] if q['id'] in target['qs']}
        for key,variant in additions['qs'].items():
            original=originals[key]
            assert [(len(o),k) for _,o,k in original['rows']]==[(len(o),k) for _,o,k in variant['rows']],key
            assert all(v in variant['text'] for _,v in variant['clues'])
            variant['take']=lessons[original['tema']]
        target['qs'].update(additions['qs'])
        target['exhibitSets']=additions['exhibitSets']
    languages=read(web/'idiomas.js').replace('__LABELS__',dumps(js(web/'en-US.json'))).replace('__CONTENT__',dumps(content))
    medals=read(web/'medalhas.js').replace('__MEDAL_SKIN__',uri('p0.webp','image/webp'))
    source=source.replace('__JS__','\n'.join([languages,read(web/'estudo.js'),read(web/'formatos.js'),read(web/'simulado.js'),medals,read(web/'conquistas.js')]))
    source=source.replace('__LABS__','\n'.join([read(CERT/'AZ-104/laboratorios.js'),
        visual_studio(web,uri('sinapse.svg','image/svg+xml'))+';',
        workshops(web,uri('sinapse.svg','image/svg+xml')),
        *(read(web/p) for p in ['laboratorios.js','cenarios.js','atlas-labs.js','trilhas.js','revisao.js'])]))
    for token,file in [('__PDFMAIN__','pdf.min.mjs'),('__PDFWORKER__','pdf.worker.min.mjs')]:
        source=source.replace(token,base64.b64encode((APP/'vendor/pdfjs'/file).read_bytes()).decode())
    source=source.replace('__ACTIONS__',read(web/'acoes.js')).replace('__DATA__',dumps(dataset))
    scripts=re.findall(r'<script>(.*?)</script>',source,re.S)
    if len(scripts)!=2:raise ValueError('Verifique os scripts da página antes de liberar o pacote.')
    hashes=[base64.b64encode(hashlib.sha256(s.encode('utf8')).digest()).decode('ascii') for s in scripts]
    return source.replace('__HASHES__'," ".join(f"'sha256-{v}'" for v in hashes),1)
def native(html):
    nu=WORK/'webview2.nupkg'
    if not nu.exists():urllib.request.urlretrieve(URL,nu)
    if sha(nu)!=DIGEST:raise ValueError('Verifique a versão do SDK de WebView2 e o SHA-256.')
    deps=['lib/net462/Microsoft.Web.WebView2.Core.dll','lib/net462/Microsoft.Web.WebView2.WinForms.dll','runtimes/win-x64/native/WebView2Loader.dll','LICENSE.txt','NOTICE.txt']
    with ZipFile(nu) as z:
        files={Path(item).name:z.read(item) for item in deps}
    files.update(identity_libs())
    files['licencas/PDF.js-5.6.205-Apache-2.0.txt']=(APP/'vendor/pdfjs/LICENSE').read_bytes()
    for name,b in files.items():
        if name.endswith('.dll'):(WORK/name).write_bytes(b)
    csc=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
    sdk=Path(os.environ['ProgramFiles(x86)'])/'Windows Kits/10/UnionMetadata'
    contracts=sorted(sdk.glob('10.*/Windows.winmd'))
    if not contracts:raise RuntimeError('Instale o Windows 10 SDK com UnionMetadata.')
    resource=WORK/'RocketNeuro.Page.gz'
    resource.write_bytes(gzip.compress(html,compresslevel=9,mtime=0))
    refs=['/r:'+str(contracts[-1]),'/resource:work\\RocketNeuro.Page.gz,RocketNeuro.Page.gz,private']
    refs+=['/r:System.Net.Http.dll','/r:System.Web.Extensions.dll','/r:System.Runtime.dll','/r:System.Runtime.WindowsRuntime.dll','/r:System.Runtime.InteropServices.WindowsRuntime.dll','/r:work\\Microsoft.Identity.Client.dll','/r:work\\Microsoft.IdentityModel.Abstractions.dll']
    subprocess.run([str(csc),*refs,'/nologo','/codepage:65001','/optimize+','/target:winexe','/platform:x64','/win32icon:app\\windows\\RocketNeuro.ico','/win32manifest:app\\windows\\RocketNeuro.manifest','/out:work\\RocketNeuro.exe','/r:System.Windows.Forms.dll','/r:System.Drawing.dll','/r:work\\Microsoft.Web.WebView2.Core.dll','/r:work\\Microsoft.Web.WebView2.WinForms.dll','app\\windows\\Conector.cs','app\\windows\\RocketNeuro.cs'],cwd=ROOT,check=True)
    return {'RocketNeuro.exe':(WORK/'RocketNeuro.exe').read_bytes(),**{(name if name.endswith('.dll') or name.startswith('licencas/') else 'licencas/WebView2-'+name):v for name,v in files.items()}}
def hostgator(html):
    rules=read(APP/'hosting/hostgator.htaccess')
    redirect=('RewriteCond %{HTTPS} !=on\n'
              'RewriteRule ^ https://app.rocketneuro.iarossi.tech%{REQUEST_URI} [R=301,L,NE]')
    if '\n'+redirect+'\n' not in '\n'.join(line.strip() for line in rules.splitlines()):
        raise ValueError('Confira o redirecionamento HTTPS do aplicativo em app/hosting/hostgator.htaccess.')
    # Lista explícita e permissões de leitura para extração no cPanel.
    site=OUT/'RocketNeuro-web.zip'
    temp=site.with_suffix('.tmp')
    files={'index.html':html,'.htaccess':rules.encode('utf8')}
    with ZipFile(temp,'w',ZIP_DEFLATED,compresslevel=8) as z:
        for name,content in files.items():
            entry=ZipInfo(name,localtime()[:6])
            entry.create_system=3
            entry.external_attr=0o100644<<16
            z.writestr(entry,content,compress_type=ZIP_DEFLATED,compresslevel=8)
    with ZipFile(temp) as z:
        if z.namelist()!=list(files):
            raise ValueError('Lista de arquivos inválida no ZIP web.')
        for entry in z.infolist():
            if entry.create_system!=3 or entry.external_attr>>16!=0o100644:
                raise ValueError(f'{entry.filename}: esperado arquivo Unix regular 0644.')
            if z.read(entry)!=files[entry.filename]:
                raise ValueError(f'Conteúdo diferente no ZIP web: {entry.filename}')
    temp.replace(site)
    print(site,sha(site),site.stat().st_size)

def create(html_only=False,make_zip=False,web_zip=False):
    dataset=catalog()
    htmlfile=render(dataset)
    if 'contosoA' in htmlfile or any(q['bank']=='A' for e in dataset['exams'] for q in e['qs']):
        raise ValueError('Material particular detectado. Geração cancelada.')
    html=htmlfile.encode('utf8')
    check_files({'index.html':html,'.htaccess':(APP/'hosting/hostgator.htaccess').read_bytes()})
    web=OUT/'web'
    web.mkdir(exist_ok=True)
    (web/'index.html').write_bytes(html)
    if web_zip:return hostgator(html)
    if html_only:return
    from az104 import portable
    from formatos import sample,reference_sample
    banks={'Formatos.rocketneuro':sample(dataset).encode(),'AZ-104.rocketneuro':portable().encode(),
           'Referencias.rocketneuro':reference_sample(dataset).encode(),
           'Central-de-servicos.rocketneuro':(APP/'web/pratica/Central-de-servicos.rocketneuro').read_bytes()}
    check_files(banks)
    for name,content in banks.items():(OUT/name).write_bytes(content)
    win=native(html)

    edition=dataset['edition']
    dest=OUT/edition;dest.mkdir(parents=True,exist_ok=True)
    files={'LICENSE.txt':(ROOT/'LICENSE').read_bytes(),**win}
    contents=[]
    for t in dataset['exams']:
        files['licencas/'+t['id']+'-MIT.txt']=('\n'.join(x[1] for x in t['links'] if x[1].startswith('https://github.com'))+'\n\n'+t['license']).encode('utf-8-sig')
        contents.append(t['id']+' com '+str(len(t['qs']))+' questões, sendo '+str(sum(bool(q.get('amb')) for q in t['qs']))+' discussões sem nota.')
    notice='Cada pessoa deve usar o próprio perfil do Windows.'
    files['ROTEIRO-AZ-104.md']=read(CERT/'AZ-104/ROTEIRO.md').replace('\n','\r\n').encode('utf-8-sig')
    files['CONECTORES.txt']=read(ROOT/'CONECTORES.txt').replace('\n','\r\n').encode('utf-8-sig')
    files['LEIA-ME.txt']=('RocketNeuro 1.13.0 | '+edition+'\n'+notice+'\n\n'+read(APP/'leia-me.txt')+'\n\n'+'\n'.join(contents)).replace('\n','\r\n').encode('utf-8-sig')
    check_files(files)
    ordered=sorted(files.items(),key=lambda pair:pair[0]!='RocketNeuro.exe')
    for path,b in ordered:
        target=dest/path
        # As bibliotecas do WebView2 podem estar em uso. Preserve arquivos idênticos.
        if target.is_file() and target.read_bytes()==b:continue
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_bytes(b)
    print(dest,contents)
    if make_zip:
        hostgator(html)
        path=OUT/'RocketNeuro-win-x64.zip'
        with ZipFile(path,'w',ZIP_DEFLATED,compresslevel=8) as z:
            for key,b in files.items():z.writestr('RocketNeuro/'+key,b)
        with ZipFile(path) as z:assert z.testzip() is None
        print(path,sha(path),path.stat().st_size)
if __name__=='__main__':
    parser=argparse.ArgumentParser(description='Gera o RocketNeuro para Windows ou navegador.')
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--html',action='store_true',help='Gerar só a versão web, sem compilar o executável.')
    mode.add_argument('--zip',action='store_true',help='Gerar os pacotes de distribuição para Windows e web.')
    mode.add_argument('--web-zip',action='store_true',help='Gerar apenas o pacote web para a HostGator.')
    args=parser.parse_args()
    WORK.mkdir(exist_ok=True);OUT.mkdir(exist_ok=True)
    create(html_only=args.html,make_zip=args.zip,web_zip=args.web_zip)
