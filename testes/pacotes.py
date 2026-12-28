"""Confere o pacote público e a ausência de conteúdo particular. Não executa o HTML."""
from pathlib import Path
import gzip, hashlib, json, sys, zipfile
from collections import Counter
BASE=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(BASE/'app'))
from conteudo import catalog,read,dumps
from formatos import reference_sample
from gerar import render,identity_libs,icon_frames
OUT=BASE/'entregas'
expected_files={'RocketNeuro.exe','Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll',
  'LEIA-ME.txt','ROTEIRO-AZ-104.md','CONECTORES.txt','licencas/AZ-104-MIT.txt','licencas/AB-100-MIT.txt','licencas/AI-103-MIT.txt','licencas/WebView2-LICENSE.txt','licencas/WebView2-NOTICE.txt'}
atlas_codes=['AZ-305','AZ-400','AZ-401','GH-900','SFPC']
expected_files.update('licencas/'+code+'-MIT.txt' for code in atlas_codes)
expected_files.update(identity_libs())
expected_files.add('LICENSE.txt')
expected_files.add('licencas/PDF.js-5.6.205-Apache-2.0.txt')
def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
def check():
    data=catalog()
    assert read(OUT/'Referencias.rocketneuro')==reference_sample(data)
    ed=data['edition']
    package=OUT/'RocketNeuro-win-x64.zip'
    folder=OUT/ed
    actual={p.relative_to(folder).as_posix() for p in folder.rglob('*') if p.is_file()}
    assert actual==expected_files,actual.symmetric_difference(expected_files)
    if '--zip' in sys.argv:
        with zipfile.ZipFile(OUT/'RocketNeuro-web.zip') as site:
            assert site.namelist()==['index.html','.htaccess'] and site.testzip() is None
            assert all(entry.create_system==3 and entry.external_attr>>16==0o100644 for entry in site.infolist())
            assert site.read('.htaccess')==read(BASE/'app/hosting/hostgator.htaccess').encode('utf8')
            assert site.read('index.html')==(OUT/'web/index.html').read_bytes()
        with zipfile.ZipFile(package) as z:
            assert z.testzip() is None
            assert sorted(z.namelist())==sorted('RocketNeuro/'+n for n in expected_files)
            for name in expected_files:
                assert z.read('RocketNeuro/'+name)==(folder/name).read_bytes(),name
        print(package.name,digest(package))
    for code in ['AI-103','AB-100','AZ-104']:
        license=(folder/'licencas'/(code+'-MIT.txt')).read_bytes()
        assert b'Permission is hereby granted' in license and b'Copyright' in license
    html=read(OUT/'web/index.html')
    exe=(folder/'RocketNeuro.exe').read_bytes()
    page=(BASE/'work/RocketNeuro.Page.gz').read_bytes()
    assert page in exe and gzip.decompress(page)==html.encode('utf8')
    assert html.encode('utf8') not in exe
    assert not any(p.lower().endswith(('.htm','.html','.gz')) for p in actual)
    assert read(BASE/'LICENSE')==read(folder/'LICENSE.txt') and read(BASE/'LICENSE') in html
    assert html==render(data)
    frames=icon_frames()
    assert sorted(frames)==[16,20,24,32,40,48,64,96,128,256]
    exe=(folder/'RocketNeuro.exe').read_bytes()
    for size,png in frames.items():
        assert png.startswith(b'\x89PNG\r\n\x1a\n') and png in exe,size
    assert '__ICON_' not in html and '__SINAPSE__' not in html
    assert 'window.rocketNeuroReady' in html and '__PDFMAIN__' not in html and 'function convertDocument()' in html
    assert '__LABS__' not in html and 'function openLab(' in html and 'const az104=' in html
    payload=json.JSONDecoder().raw_decode(html.split('const DATA=',1)[1])[0]
    assert payload==data
    exams={x['id']:x for x in payload['exams']}
    ab,ai,az=exams['AB-100'],exams['AI-103'],exams['AZ-104']
    assert len(az['qs'])==315 and len(az['cases'])==2 and len({q['id'] for q in az['qs']})==315
    assert sum(bool(q.get('amb')) for q in az['qs'])==20
    assert az['metricsScored']['T']['long']==[95,152] and 'The AZ-104 Trainer authors' in az['license']
    assert 'function generateLab()' in html and 'function cleanExercises(' in html
    assert Counter(q['bank'] for q in ab['qs'])=={'P':60,'E':239,'R':100}
    assert Counter(q['bank'] for q in ai['qs'])=={'B':226,'R':100}
    assert sum(bool(q.get('amb')) for q in ai['qs'])==0
    assert len(ab['audit'])==16 and sum(bool(q.get('amb')) for q in ab['qs'])==30
    assert ab['metrics']['P']['long']==[10,39]
    assert ab['metrics']['E']['long']==[193,234] and ab['metrics']['E']['echo']==[116,166]
    assert ab['metricsScored']['E']['long']==[168,205]
    assert ai['metrics']['B']['long']==[41,95]
    assert 'contosoA' not in html and 'IA103_Questoes_de_Estudo' not in html
    assert not any(q['bank']=='A' for e in exams.values() for q in e['qs'])
    assert len(ai['cases'])==7
    assert {q['id'] for q in ai['qs'] if q['bank']=='B'}=={'B'+str(n) for n in range(1,227)}
    assert sum(len(e['qs']) for e in exams.values())==1222
    assert sum(len([q for q in e['qs'] if not q.get('amb')]) for e in exams.values())==1172
    assert Counter(q['bank'] for q in az['qs'])=={'T':215,'R':100}
    for exam in ab,ai,az:
        items=[q for q in exam['qs'] if q['bank']=='R']
        assert [q['id'] for q in items]==[f'R{i}' for i in range(1,101)]
        assert len({q['text'] for q in items})==100
        assert all(not q.get('amb') and q['clues'][0][1] in q['text'] for q in items)
        assert {q['tema'] for q in items}==set(exam['practiceWeights'])
        assert {q['exhibitSet'] for q in items}=={s['name'] for s in exam['exhibitSets']}
        assert all(len(s['tabs'])>=2 for s in exam['exhibitSets'])
    assert [q['form'] for q in az['qs'] if q['id'] in ('R1','R2','R3','R4','R5')]==[
        'dropdown','single','multi','dropdown','matrix']
    devops=exams['AZ-400']
    assert [q['id'] for q in devops['qs']]==['D'+str(n) for n in range(1,121)]
    assert len(devops['exhibitSets'])==20
    assert Counter(q['exhibitSet'] for q in devops['qs'][20:])=={s['name']:5 for s in devops['exhibitSets']}
    for code in atlas_codes:
        assert all(q["bank"]=="R" and q["src"] for q in exams[code]["qs"])
        assert len(exams[code]["lessons"])>=4
    print(ed,'OK',len(expected_files),'arquivos')
if __name__=='__main__':
    from az104 import portable
    assert read(OUT/'AZ-104.rocketneuro')==portable()
    check()
