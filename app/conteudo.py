"""Monta os cadernos sem executar os scripts das fontes."""
import json,re
from formatos import adapt
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
CERT=ROOT/'certificacoes'
def read(p):return p.read_text(encoding='utf-8-sig')
def js(p):return json.loads(read(p))
def dumps(o):return json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def config(path):return js(path/'trilha.json')
def lines(path):return [s.strip().split('|') for s in read(path).splitlines() if s.strip() and not s.startswith('#')]
def hints(path):
    pairs={k:(seq,meaning,result,memo) for k,seq,meaning,result,memo in lines(path)}
    assert len(pairs)==len(lines(path))
    return pairs
def link(t,key):
    if key=='conta':return []
    name,url=t['refs'][key]
    return [[name,url if url.startswith('https:') else 'https://learn.microsoft.com/en-us/'+url]]
def attach(q,hint,phrases):
    seq,meaning,result,memo=hint
    q['clues']=[phrases[int(i)-1] for i in seq]
    q.update(meaning=meaning,result=result,memo=memo.replace('\\n','\n'))
    return q
def ab(path):
    t=config(path);t['qs']=[];t['cases']={}
    def group(n):return next(g[1] for g in t['grupos'] if n<=g[0])
    lookup=hints(path/'pistas.txt')
    for k,ref,topic,question,right,b,c,d,why,_ in lines(path/'questoes.txt'):
        choices=right.split('^')
        text=question.replace('*','')
        q=dict(id='P'+str(int(k)),bank='P',tema=group(int(k)),cue=topic,text=text,form='single' if len(choices)==1 else 'multi',rows=[['',choices+[b,c,d],list(range(len(choices)))]],take=why,src=link(t,ref))
        phrases=[['text',m.group(1)] for m in re.finditer(r'\*([^*]+)\*',question)]
        t['qs'].append(attach(q,lookup[k],phrases))
    bank=js(path/'exam-prep.json');review=js(path/'revisao.json')
    notes={k:(frag,meaning,memo) for k,frag,meaning,memo in lines(path/'pistas-E.txt')}
    t['refs'].update(review['fontes'])
    t['links'].append(['Banco Exam-Prep · código-fonte',bank['source']])
    for n,raw in enumerate(bank['questoes'],1):
        k='E'+str(n);warn=review['discussao'].get(k,'');frag,meaning,memo=notes[k];text=raw['question'];a=text.lower().index(frag.lower())
        el=review['verificados'].get(k)
        right=raw['correctIndex']
        q=dict(id=k,bank='E',tema={'plan':group(1),'design':group(25),'deploy':group(46)}[raw['domain']],cue=raw['subtopic'],text=text,form='single',rows=[['',raw['options'],[right]]],take=raw['explanation'],src=link(t,el or 'guide'),amb=bool(warn),warning=warn,level=raw['difficulty'],checked=bool(el),clues=[['text',text[a:a+len(frag)]]],meaning=meaning,result=raw['options'][right] if not warn else warn,memo=memo)
        t['qs'].append(q)
    t['sobre']=t['sobre'].replace('A distribuição','A distribuição dessas 60 questões')+' O banco complementar tem 239 questões de Eugen Müller. As respostas desse banco são as da fonte, com ressalvas indicadas separadamente.'
    t['license']=bank['license'];t['audit']=review['verificados']
    del t['refs']
    return t
def ai(path):
    t=config(path)
    bank=js(path/'questoes.json')
    guide=hints(path/'pistas-B.txt')
    ids={q['id'] for q in bank['qs']}
    if ids!=set(guide) or any(q['bank']!='B' or not re.fullmatch(r'B[0-9]+',q['id']) for q in bank['qs']):
        raise ValueError('AI-103: confira os IDs do banco B e das pistas.')
    if 'contosoA' in bank['cases'] or any(not ids.issuperset(q['rel']) for q in bank['qs']):
        raise ValueError('AI-103: referência externa ao banco B.')
    t['cases']=bank['cases']
    t['license']=read(path/'LICENSE')
    t['qs']=[attach(q,guide[q['id']],q.pop('phrases')) for q in bank['qs']]
    return t
def diagnostico(qs):
    """Regras de superfície em questões de escolha única com quatro opções."""
    def tokens(s):
        return set(re.findall('[a-z0-9]+',s.lower()))
    result={}
    for q in qs:
        if q['form']!='single' or len(q['rows'])!=1:continue
        _,options,ans=q['rows'][0]
        if len(options)!=4 or len(ans)!=1:continue
        stat=result.setdefault(q['bank'],dict(n=0,long=[0,0],short=[0,0],echo=[0,0],pos=[0,0,0,0]))
        stat['n']+=1
        stat['pos'][ans[0]]+=1
        stem=tokens(q['text'])
        lengths=[len(t.strip()) for t in options]
        for name,values in [('long',lengths),('short',[-v for v in lengths]),('echo',[len(stem & tokens(t)) for t in options])]:
            if values.count(max(values))==1:
                stat[name][0]+=int(values.index(max(values))==ans[0])
                stat[name][1]+=1
    return result
def atlas_bank(path):
    t=config(path)
    t.update(cases={},dias=[],lessons=[],qs=[],license=read(ROOT/'LICENSE'))
    attribution=path/'LICENSE-lab.txt'
    if attribution.exists():
        t['license']+='\n\nAdaptação do laboratório · MIT\n'+read(attribution)
    for line in read(path/'questoes.txt').splitlines():
        if not line.strip():continue
        if line.startswith('# '):
            tema,lesson,exercise=line[2:].split('|')
            t['lessons'].append([tema,lesson,exercise])
            continue
        key,marked,answer,b,c,d,why,memo=line.split('|')
        before,clue,after=marked.split('*')
        options=[answer,b,c,d]
        assert len(set(options))==4 and all(options) and clue and why
        pos=(int(key[1:])*3+len(tema))%4
        options.insert(pos,options.pop(0))
        t['qs'].append(dict(id=key,bank='R',tema=tema,text=before+clue+after,form='single',
            rows=[['',options,[pos]]],clues=[['text',clue]],meaning=why,
            result=answer,memo=memo.replace('\\n','\n'),take=lesson,src=t['links'][:2]))
    if (path/'cenarios.json').exists():
        extra=js(path/'cenarios.json')
        t['exhibitSets']=extra['exhibitSets']
        names={s['name'] for s in t['exhibitSets'] if s['tabs']}
        assert len(names)==len(t['exhibitSets'])
        lessons={name:lesson for name,lesson,_ in t['lessons']}
        for q in extra['qs']:
            clue=q.pop('clue')
            assert clue in q['text'] and q['exhibitSet'] in names
            answer='\n'.join((label+' → ' if label else '')+' + '.join(opts[k] for k in keys)
                             for label,opts,keys in q['rows'])
            q.update(bank='R',clues=[['text',clue]],meaning=q.pop('why'),result=answer,
                     take=lessons[q['tema']],src=[['Documentação técnica',q.pop('src')]])
            t['qs'].append(q)
    assert len({q['text'] for q in t['qs']})==len(t['qs'])
    return t

def variations(path, language=0):
    """Um só gabarito para as duas versões de cada cenário autoral."""
    sets,questions=[],[]
    guide='https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/'+path.name.lower()
    for case in js(path/'variacoes.json'):
        name=case['name']
        tabs=case['tabs'][language]
        assert len(tabs)>=2 and len({tab['label'] for tab in tabs})==len(tabs)
        for tab in tabs:
            if 'table' in tab:
                assert len({len(row) for row in tab['table']})==1,name
        title=case['title'][language]
        sets.append(dict(name=name,title=title,tabs=tabs))
        for item in case['questions']:
            before,clue,after=item['text'][language].split('*')
            options=[pair[language] for pair in (item.get('choices') or case['choices'])]
            keys=item['answer']
            assert clue.strip() and len(set(options))==len(options)>=2,item['id']
            if 'labels' in item:
                assert len(item['labels'])==len(keys)
                rows=[[label[language],options,[key]] for label,key in zip(item['labels'],keys)]
                form='matrix' if len(options)==2 else 'dropdown'
            else:
                rows=[['',options,keys]]
                form='multi' if len(keys)>1 else 'single'
            result='\n'.join((label+' → ' if label else '')+' + '.join(opts[k] for k in indices)
                             for label,opts,indices in rows)
            memo=item['memo'][language] if 'memo' in item else f'{title} · {clue} → {result}'
            questions.append(dict(id=item['id'],tema=item.get('topic',case['topic']),bank='R',
                form=form,exhibitSet=name,text=before+clue+after,rows=rows,clues=[['text',clue]],
                meaning=item['why'][language],memo=memo,result=result,
                take=(item.get('lesson') or case['lesson'])[language],
                src=[['Microsoft Learn · '+path.name,url] for url in item.get('sources',[guide])]))
    assert len(set(s['name'] for s in sets))==len(sets)
    assert len({q['text'] for q in questions})==len(questions),path
    return sets,questions

def catalog():
    exams=[]
    for p in sorted(CERT.glob('*/trilha.json')):
        path=p.parent
        if path.name=='AI-103':t=ai(path)
        elif path.name=='AB-100':t=ab(path)
        elif (path/'questoes.txt').exists():t=atlas_bank(path)
        else:
            t=config(path)
            t['qs']=js(path/'questoes.json')
            t.setdefault('cases',{});t.setdefault('dias',[]);t.setdefault('license','')
        adapt(t)
        if (path/'variacoes.json').exists():
            t['exhibitSets'],extra=variations(path)
            t['qs'].extend(extra)
        if 'practiceWeights' in t:
            weights=t['practiceWeights']
            assert sum(weights.values())==100 and min(weights.values())>0
            assert set(weights)=={q['tema'] for q in t['qs'] if not q.get('amb')},t['id']
        keys=set()
        for q in t['qs']:
            assert re.fullmatch('[A-Z]+[0-9]+',q['id']) and q['id'] not in keys
            keys.add(q['id'])
            assert all(q.get(k) for k in ['memo','clues','result','meaning','text','rows','tema']),q['id']
            for label,options,idx in q['rows']:
                assert idx and len(set(idx))==len(idx) and all(0<=i<len(options) for i in idx),q['id']
            for src,url in q['src']:assert url.startswith('https://')
        t['metrics']=diagnostico(t['qs'])
        t['metricsScored']=diagnostico([q for q in t['qs'] if not q.get('amb')])
        exams.append(t)
    return {'edition':'Equipe','exams':exams}
if __name__=='__main__':
    for t in catalog()['exams']:
        print(t['id'],len(t['qs']),sum(not q.get('amb') for q in t['qs']))
