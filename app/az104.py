"""Normaliza somente literais de dados. Não interpreta ou executa scripts do repositório."""
import ast, hashlib, json, re, collections
from pathlib import Path
P=Path(__file__).resolve().parents[1]/'certificacoes/AZ-104'
source='https://github.com/cpowell202/az104-trainer'
guide='https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104'
groups=[('id','Identidades e governança','20–25%'),('st','Armazenamento','15–20%'),('cp','Computação','20–25%'),('nw','Redes virtuais','15–20%'),('mn','Monitoramento e recuperação','10–15%')]
def raw():
    data=[]
    for i,digest in enumerate(['1a05ce36d46b2266e26d121ea107980c307f93a8','c3921a2bfbf5d625042ec4cf97a76b9b3892b543'],1):
        b=(P/f'fontes/data{i}.js.txt').read_bytes().replace(b'\r\n',b'\n')
        assert hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()==digest
        text=b.decode()
        docs=dict(re.findall(r"^const (L_\w+)='([^']+)';",text,re.M))
        for m in re.finditer(r'^([SMXYOD])\((.*?)\);(?=\s*(?:\n|$))',text,re.S|re.M):
            args=m[2]
            for k in re.findall(r'\bL_[A-Z0-9_]+\b',args):
                if k in docs:args=args.replace(k,repr(docs[k]))
            args=re.sub(r'(?<=[\[,])true\b','True',args)
            args=re.sub(r'(?<=[\[,])false\b','False',args)
            try:row=ast.literal_eval('['+args+']')
            except Exception:
                print(len(data),args[-220:]);raise
            data.append([m[1],*row,None])
    cases=ast.literal_eval(re.sub(r'\b(id|title|bg|qs):',r"'\1':",text.split('window.CASES=')[1].split(';\nwindow.CASES.forEach')[0]))
    for c in cases:
        for t,q,o,a,e in c['qs']:
            data.append(['S' if t=='single' else 'M',None,q,o,a,e,guide,c['id']])
    return data,cases


# Pausar a nota quando a afirmação é ambígua, temporal ou não estabelece resposta única.
review={
 3:'O enunciado não fornece o erro nem o inventário de licenças. Localização de uso é uma hipótese.',
 4:'Há suites com direito a licenciamento em grupo. Confira o plano contratado antes de generalizar P1 como mínimo.',
 6:'A janela de recuperação do usuário é de 30 dias. Confirme licenças e associações restauradas no ambiente.',
 38:'O limite de tags tem exceções por tipo de recurso. Faltou indicar o tipo.',
 39:'O gabarito atribui falha automática a CanNotDelete. A Microsoft indica que esse bloqueio normalmente não impede a movimentação. ReadOnly no grupo é um cenário diferente.',
 54:'Resiliência não tem uma única ordem. GRS acrescenta outra região e ZRS dá redundância síncrona entre zonas na primária.',
 60:'A tarifa mínima depende também do tipo de conta e da operação. O exemplo presume GPv2 e cobrança por uso.',
 62:'Alta prioridade pode levar menos de uma hora em condições favoráveis. O prazo não é garantido.',
 74:'O caminho depende do tipo de proteção e das permissões. A exceção de rede por si só não autoriza a operação.',
 78:'Há etapas independentes. A sequência apresentada é uma possibilidade de implantação.',
 96:'A ordem textual de propriedades de um objeto JSON é uma convenção. Dependências definem a ordem de implantação.',
 100:'uniqueString é repetível para as mesmas entradas, mas não garante exclusividade global.',
 107:'O SLA depende dos discos, da arquitetura e dos termos vigentes. Confira o contrato aplicável.',
 117:'Recursos dependentes não precisam necessariamente estar no mesmo grupo dentro de uma assinatura. Confirme as dependências da movimentação específica.',
 159:'O requisito de sub-rede pressupõe implantação dedicada nova. O SKU Developer usa infraestrutura compartilhada.',
 168:'A sonda avalia a integridade em separado. O pacote do cliente não passa por uma sonda como etapa intermediária.',
 169:'A regra padrão AllowAzureLoadBalancerInBound normalmente permite a sonda. Confira se há um bloqueio de maior prioridade e a porta efetivamente sondada.',
 175:'A criação de alguns componentes e a configuração do dispositivo podem ocorrer em ordens diferentes.',
 189:'Recursos de mapa e suas dependências estão sujeitos a mudanças. Verifique o recurso disponível no ambiente.',
 200:'O cofre não pode estar na região de origem. A região de destino é uma opção, mas outra região compatível também pode servir.'
}
verified={
 9:'entra/identity/authentication/tutorial-enable-sspr',
 33:'azure/azure-resource-manager/management/lock-resources',
 34:'azure/azure-resource-manager/management/lock-resources',
 35:'azure/azure-resource-manager/management/lock-resources',
 39:'troubleshoot/azure/virtual-machines/windows/move-resources-resource-locks-blocking-move',
 41:'azure/azure-resource-manager/management/move-resource-group-and-subscription',
 52:'azure/storage/common/storage-redundancy',53:'azure/storage/common/storage-redundancy',
 54:'azure/storage/common/storage-redundancy',55:'azure/storage/common/storage-redundancy',
 62:'azure/storage/blobs/archive-rehydrate-overview',81:'azure/storage/blobs/soft-delete-blob-overview',
 82:'azure/storage/blobs/soft-delete-container-overview',95:'rest/api/storageservices/create-user-delegation-sas',
 100:'azure/azure-resource-manager/resource-group-template-functions-string',
 130:'azure/app-service/deploy-staging-slots',131:'azure/app-service/deploy-staging-slots',
 138:'azure/virtual-network/virtual-networks-faq',139:'azure/virtual-network/virtual-networks-faq',
 141:'azure/virtual-network/virtual-network-peering-overview',
 149:'azure/virtual-network/network-security-groups-overview',150:'azure/virtual-network/network-security-groups-overview',
 155:'azure/network-watcher/ip-flow-verify-overview',192:'azure/backup/backup-create-recovery-services-vault',
 200:'azure/site-recovery/azure-to-azure-tutorial-enable-replication'
}
def write(name,value):
    (P/name).write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
def make():
    data,cases=raw()
    notes=[l.split('|') for l in (P/'pistas.txt').read_text(encoding='utf8').splitlines()]
    assert len(data)==len(notes)==215
    bycase={c['id']:c for c in cases}
    topics={i:t for i,t,w in groups}
    qs=[]
    for n,(row,note) in enumerate(zip(data,notes),1):
        kind,d,text,*values,ex,url,case=row
        idx,clue,meaning,memo=note
        memo=memo.replace('\\n','\n')
        assert int(idx)==n
        extra={}
        if case:
            d=['nw','nw','id','cp','id','st','st','st','cp'][n-207]
            c=bycase[case]
            lines=[s.strip() for s in re.split(r'(?<!\d)\b\d+\. ',c['bg'][2][1]) if s.strip()]
            j=[0,1,2,3,4,0,1,2,3][n-207]
            clue=lines[j]
            text=c['title']+' · '+text
            extra.update(context=True,section=case)
            url={207:141,210:106,213:53,215:128}.get(n,url)
            if isinstance(url,int):url=data[url-1][-2]
            if n in [208,209,211,212,214]:url=data[{208:158,209:26,211:14,212:63,214:68}[n]-1][-2]
            clues=[['cas2_0',clue]]
        else:
            p=text.lower().index(clue.lower())
            clues=[['text',text[p:p+len(clue)]]]
        if kind in 'SM':
            opts,key=values
            rows=[['',opts,[key] if kind=='S' else key]]
        elif kind=='Y':
            prompts,keys=values
            rows=[[s,['Yes','No'],[0 if a else 1]] for s,a in zip(prompts,keys)]
        elif kind=='X':
            prompts,options,keys=values
            opts=list(dict.fromkeys(options))
            rows=[[s,opts,[opts.index(options[a])]] for s,a in zip(prompts,keys)]
        elif kind=='O':
            opts,keys=values
            rows=[[f'Step {i+1}',opts,[opts.index(s)]] for i,s in enumerate(keys)]
        elif kind=='D':
            rows=[[s,opts,[a]] for s,opts,a in values[0]]
        if n==95:
            rows[0][0]='Signed using a user delegation key obtained through Entra credentials:'
            ex='A user delegation SAS uses a user delegation key. Service SAS can refer to a stored access policy. An account SAS can span services.'
            extra.update(fix=True,note='Atualização do RocketNeuro. A delegação de usuário também atende outros serviços nas versões compatíveis da API.')
        if n==191:extra.update(fix=True,note='As opções idênticas de cofre foram consolidadas. Pode repetir a mesma resposta em várias linhas.')
        if n in verified:
            url='https://learn.microsoft.com/en-us/'+verified[n]
            extra.update(checked=True)
        assert url.startswith('https://learn.microsoft.com/'),url
        result=' + '.join(o[i] for _,o,idxs in rows for i in idxs) if len(rows)==1 else 'Confira abaixo a resposta de cada etapa.'
        if n in review:
            extra.update(amb=True,warning=True,note='Gabarito da fonte mantido apenas para comparação.')
            result=review[n]
        item=dict(id='T'+str(n),bank='T',tema=topics[d],text=text,form=dict(S='single',M='multi',X='match',O='order',D='hotspot',Y='matrix')[kind],rows=rows,take=ex,src=[['Microsoft Learn',url]],clues=clues,meaning=meaning,result=result,memo=memo,**extra)
        for label,options,correct in rows:assert len(options)==len(set(options)) and len(options)>len(correct)>0 and all(0<=i<len(options) for i in correct),n
        qs.append(item)
    assert len(set(q['text'] for q in qs))==len(qs)
    for c in cases:
        for q in qs:
            if q.get('section')==c['id']: assert q['clues'][0][1] in c['bg'][2][1]
    t=dict(id='AZ-104',titulo='Microsoft Azure Administrator',grupos=groups,
           sobre='215 questões de estudo da comunidade adaptadas do projeto AZ-104 Trainer. As pistas, interpretações e frases em português foram preparadas no RocketNeuro. A Microsoft não é autora deste simulado.',
           meta=f'{len(qs)-len(review)} itens com nota e {len(review)} discussões. A conferência técnica foi por amostragem. As referências permitem verificar o contexto e as mudanças dos serviços. Pratique também os 12 laboratórios.',
           links=[['Guia da AZ-104',guide],['AZ-104 Trainer · MIT',source],['Laboratórios oficiais','https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/']],
           license=(P/'fontes/LICENSE').read_text(encoding='utf8'),cases={c['id']:dict(title=c['title'],tabs=[dict(label=k,content=[v]) for k,v in c['bg']]) for c in cases})
    write('trilha.json',t);write('questoes.json',qs)
    print('AZ-104',len(qs),'ressalvas',len(review),collections.Counter(q['tema'] for q in qs))
if __name__=='__main__':make()

def portable():
    """Pacote compacto de escolha única e múltipla em formato RocketNeuro v1."""
    exam=json.loads((P/'trilha.json').read_text(encoding='utf8'))
    qs=[]
    for q in json.loads((P/'questoes.json').read_text(encoding='utf8')):
        if q.get('amb') or q['form'] not in ('single','multi'):continue
        text=q['text']
        if q.get('section'):
            case=exam['cases'][q['section']]
            text='\n'.join(t['label']+' · '+t['content'][0] for t in case['tabs'])+'\n'+text
        _,options,correct=q['rows'][0]
        clues=[v for k,v in q['clues']]
        assert all(x in text for x in clues)
        qs.append(dict(id=q['id'],tema=q['tema'],text=text,options=options,correct=correct,
                      clues=clues,meaning=q['meaning'],result=q['result'],memo=q['memo'],
                      take=q['take']+'\n'+q['src'][0][1]))
    assert len(qs)==178
    return json.dumps(dict(format='RocketNeuro',version=1,exam=dict(id='AZ-104-COMPACT',revision=1,
        titulo='Microsoft Azure Administrator · Edição compacta',
        sobre='178 questões do AZ-104 Trainer com pistas em português para estudo individual. O RocketNeuro já inclui o banco completo.',
        license=source+'\n\n'+exam['license'],qs=qs)),ensure_ascii=False)
