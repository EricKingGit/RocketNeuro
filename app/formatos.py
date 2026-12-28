"""Ajustes editoriais sobre as fontes preservadas, aplicados na montagem do catálogo."""
import base64, json
from pathlib import Path

SERIES = {
    96: 'secure-agent-rollout', 218: 'multilingual-contact-center',
    221: 'secure-rag-ingestion', 224: 'governed-media-release',
}
SOURCE = 'https://learn.microsoft.com/en-us/azure/role-based-access-control/check-access'
CREDIT = 'Microsoft · Azure Docs · CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/'

def portal(q, name, boxes, answer, text, clue):
    path=Path(__file__).resolve().parents[1]/'certificacoes/AZ-104/fontes'/name
    img='data:image/png;base64,'+base64.b64encode(path.read_bytes()).decode()
    q.update(form='area', image=img, credit=CREDIT, text=text, clues=[['text',clue]],
             regions=[coords for label,*coords in boxes],
             rows=[['',[label for label,*coords in boxes],[answer]]],result=boxes[answer][0])
    q['src'].append(['Microsoft Learn · Azure portal',SOURCE])

# Uma aplicação de preenchimento por banco autoral, sem mudar as opções ou as chaves.
BLANKS = {
    'AB-100': ('P18', 'ROI = (180 000 − 120 000) / 120 000 = ___', 'ROI = (180 000 − 120 000) / 120 000 = ___'),
    'AZ-305': ('A3', 'Aplicar a regra de MFA em ___', 'Apply the MFA rule in ___'),
    'AZ-400': ('D5', 'Impor os critérios de merge com ___', 'Enforce merge requirements with ___'),
    'AZ-401': ('G4', 'Arquivo de instruções do repositório → ___', 'Repository instructions file → ___'),
    'GH-900': ('H6', 'Registrar o defeito em ___', 'Track the bug in ___'),
    'SFPC': ('S4', 'Responsável pela ordenação do Product Backlog → ___', 'Accountable for Product Backlog ordering → ___')
}

def adapt(exam):
    items={q['id']:q for q in exam['qs']}
    if exam['id'] in BLANKS:
        key,pt,en=BLANKS[exam['id']]
        q=items[key]
        q['form']='dropdown'
        q['rows'][0][0]=en if q['bank']=='P' else pt
    if exam['id']=='AI-103':
        for first,series in SERIES.items():
            for n in range(first, first+3):
                items[f'B{n}']['series']=series
    if exam['id']!='AZ-104':return
    exam['license']+='\n\nrg-overview.png, rg-access-control.png · '+CREDIT+'\n'+SOURCE
    portal(items['T17'],'rg-access-control.png',[
        ('View my access',27,36,14,5),('Check access',27,50,13,6),
        ('Add role assignment',28,79,18,5),('View',64,79,9,5),
        ('Role assignments',37,21,12,6),('Roles',49,21,6,6)],1,
        'You are on the IAM page for example-group. Select the button to check the role assignments of another user at this scope.',
        'role assignments of another user')
    portal(items['T181'],'rg-overview.png',[
        ('Overview',1,26,25,7),('Activity log',1,33,25,6.5),
        ('Access control (IAM)',1,39.5,25,6.5),('Tags',1,46,25,6.5),
        ('Resource visualizer',1,52.5,25,6.5),('Events',1,59,25,6.5),
        ('Settings',1,65.5,25,6.5),('Cost Management',1,72,25,6.5),
        ('Monitoring',1,78.5,25,6.5),('Automation',1,85,25,6.5),
        ('Help',1,91.5,25,7)],1,
        'Who deleted a VM in example-group yesterday? Select the entry in the left menu to investigate.',
        'Who deleted')
    for n,statement,clue,key in [
        (34,'A Contributor opens Access keys on st1. Will the portal display both storage account keys?', 'opens Access keys',1),
        (35,'The team applies a CanNotDelete lock to the VNet. Can administrators still change its configuration while preventing accidental deletion?', 'CanNotDelete',0)]:
        items[f'T{n}'].update(form='decision',series='resource-locks',
            intro='Storage account st1 has a ReadOnly lock. A separate production VNet must remain editable but protected against deletion.',
            text=statement, clues=[['text',clue]],rows=[['',['Yes','No'],[key]]],result=['Yes','No'][key])
    for _,options,_ in items['T201']['rows']:
        options.append('Clean up a test failover')
    items['T143'].update(form='hotspot',rows=[
        ['Hub VNet',['Allow gateway transit','Use remote gateways','Disable gateway transit'],[0]],
        ['Spoke VNets',['Allow gateway transit','Use remote gateways','Disable remote gateways'],[1]]])

def sample(dataset):
    """Exemplo importável. A prova de demonstração tem histórico próprio."""
    az=next(e for e in dataset['exams'] if e['id']=='AZ-104')
    items={q['id']:q for q in az['qs']}
    qs=[]
    for key in ['T105','T201','T181','T17','T34','T35']:
        q=items[key]
        item={k:q[k] for k in ('id','form','tema','text','rows','intro','series','image','regions','credit','meaning','memo','result') if k in q}
        item.update(clues=[s for field,s in q['clues'] if field=='text'],
                    take=q['take']+'\n'+'\n'.join(url for label,url in q['src']))
        qs.append(item)
    exam=dict(id='DEMO-FORMATOS',titulo='Quatro formatos · AZ-104',revision=1,
              sobre='Exemplos adaptados do AZ-104 Trainer. Imagens do Microsoft Learn.',
              license=az['license'],qs=qs)
    return json.dumps(dict(format='RocketNeuro',version=2,exam=exam),ensure_ascii=False)

def reference_sample(dataset):
    """Duas questões autorais sobre o mesmo grupo de recursos, com capturas licenciadas."""
    az=next(e for e in dataset['exams'] if e['id']=='AZ-104')
    items={q['id']:q for q in az['qs']}
    name='Portal do Azure · example-group'
    tabs=[dict(label=label,image=items[key]['image'],alt=alt,credit=CREDIT)
          for key,label,alt in [
              ('T181','Visão geral','Grupo example-group com a conta storage001122 em East US.'),
              ('T17','Controle de acesso','Painel IAM de example-group com as opções View my access e Check access.')]]
    qs=[
        dict(id='C1',tema='Recursos do Azure',exhibitSet=name,
             text='A equipe precisa registrar a localização de storage001122 no inventário. Qual região consta no portal?',
             options=['Central US','East US','West US','Brazil South'],correct=[1],
             clues=['localização de storage001122'],memo='Na visão geral, localize o recurso pelo nome e leia a coluna Location.',
             take='A linha de storage001122 mostra East US. A localização é a do recurso selecionado.'),
        dict(id='C2',tema='Permissões do Azure',exhibitSet=name,form='decision',
             text='Você precisa conferir as atribuições de função de uma colega em example-group. A opção View my access atende ao pedido?',
             options=['Sim','Não'],correct=[1],clues=['de uma colega'],
             memo='View my access mostra seu próprio acesso. Para outra pessoa, use Check access.',
             take='Abra Controle de acesso e procure Check access para consultar as atribuições da colega no grupo.')]
    exam=dict(id='DEMO-ABAS',titulo='Abas de referência · Azure',revision=1,
              license='Questões autorais do RocketNeuro. Capturas originais de '+CREDIT+'\n'+SOURCE,
              exhibitSets=[dict(name=name,tabs=tabs)],qs=qs)
    return json.dumps(dict(format='RocketNeuro',version=3,exam=exam),ensure_ascii=False)
