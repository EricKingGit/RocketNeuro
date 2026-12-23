// Cenários autorais. A ordem dos campos faz parte do formato dos rascunhos locais.
const az104=(()=>{
 const guide='https://learn.microsoft.com/pt-br/credentials/certifications/resources/study-guides/az-104';
 const labs='https://microsoftlearning.github.io/AZ-104-MicrosoftAzureAdministrator/';
 const domains=[
  ['Identidades e governança','20–25%','Atribuir acesso, exigir etiquetas e proteger recursos.','Aprofunde usuários externos, SSPR, licenças, custos e grupos de gerenciamento.'],
  ['Armazenamento','15–20%','Escolher redundância, retenção e acesso aos dados.','Pratique SAS, firewall, replicação, Azure Files e AzCopy.'],
  ['Computação','20–25%','Preparar máquinas, publicar aplicações e parametrizar Bicep.','Pratique conjuntos de dimensionamento, contêineres, ACR e exportação ARM.'],
  ['Redes virtuais','15–20%','Dimensionar sub-redes, avaliar regras e interligar redes.','Revise Bastion, endpoints privados, rotas, DNS e balanceamento.'],
  ['Monitoramento e recuperação','10–15%','Criar alertas acionáveis e configurar a proteção de uma VM.','Pratique consultas de logs, Network Watcher, restauração e Site Recovery.']
 ];
 const docs='https://learn.microsoft.com/pt-br/azure/';
 const course=(id,domain,title,minutes,intro,steps)=>({id,domain,title,minutes,intro,steps});
 const task=(name,path,goal,fields,clue,meaning,memo,doc,simulate)=>({name,path,goal,fields,clue,meaning,memo,url:new URL(doc,docs).href,simulate});
 const field=(name,answer,choices='',test=null)=>({name,answer:String(answer),options:choices&&choices!=='#'?choices.split('|'):null,number:choices==='#',test});
 const number=(label,n,test)=>field(label,n,'#',test);
 const roles='Contributor|Storage Blob Data Reader|Owner|Reader|Storage Blob Data Contributor|Virtual Machine Contributor';
 const scopes='Assinatura|Grupo de recursos|Conta de armazenamento|Contêiner|Máquina virtual';
 const regions='East US|West Europe|Brazil South';
 const toggle='Ativado|Desativado';
 const matchInt=(x,a,b)=>/^\d+$/.test(x)&&Number(x)>=a&&Number(x)<=b;
 const access=(rg,team)=>task('Função e escopo',rg+' / Access control (IAM)',
  'Dê a '+team+' somente leitura da configuração de todos os recursos atuais e futuros de '+rg+'. Não inclua outros grupos nem acesso ao conteúdo dos blobs.',
  [field('Membro',team,team+'|Operações|Todos os usuários'),field('Função', 'Reader',roles),field('Escopo no recurso indicado','Grupo de recursos',scopes)],
  'all resources in this resource group','A permissão deve alcançar os filhos deste grupo, com o menor escopo possível.','Reader vê a configuração. A herança começa no escopo escolhido.','role-based-access-control/scope-overview');
 const lock=rg=>task('Bloqueio de exclusão',rg+' / Locks',
  'Proteja '+rg+' e os recursos nele contra exclusão no plano de controle. A equipe autorizada precisa continuar alterando as configurações.',
  [field('Objeto do bloqueio',rg,'Assinatura|'+rg+'|Somente vm-01'),field('Tipo de bloqueio','CanNotDelete','Nenhum|ReadOnly|CanNotDelete')],
  'prevent deletion but allow changes','Bloqueie a exclusão e preserve a edição. O bloqueio é herdado e não impede apagar dados dentro de um blob.','CanNotDelete impede excluir. ReadOnly também impede editar.','azure-resource-manager/management/lock-resources');
 const redundancy=(account,geo)=>task('Redundância da conta',account+' / Data management / Redundancy',
  'Configure esta nova conta GPv2 Standard com gravação síncrona entre zonas na região primária. '+(geo?'Exija também cópia em outra região e leitura direta da réplica secundária antes de um failover.':'Os dados precisam ficar só na região primária.'),
  [field('Replicação',geo?'RA-GZRS':'ZRS','LRS|GRS|RA-GRS|ZRS|GZRS|RA-GZRS'),field('Camada padrão para blobs de bloco','Hot','Cool|Hot|Cold')],
  geo?'read the secondary before failover':'across zones in a single region','Z indica zonas, G acrescenta outra região e RA permite ler a secundária. O acesso aos dados desta aplicação é frequente.','Z para zonas, G para geografia, RA para leitura da réplica.','storage/common/storage-redundancy',
  v=>({'LRS':'Uma localização na região primária.',ZRS:'Várias zonas na região primária.',GRS:'Região primária local e cópia geográfica.','RA-GRS':'Primária local e cópia geográfica legível.',GZRS:'Zonas na primária e cópia geográfica.','RA-GZRS':'Zonas na primária e cópia geográfica legível.'}[v[0]]||'Selecione uma réplica para visualizar a distribuição.'));
 const recovery=(account,n,m)=>task('Retenção de exclusões',account+' / Data protection',
  'Recupere blobs individuais apagados por exatamente '+n+' dias. Se o contêiner inteiro for apagado, mantenha a recuperação por '+m+' dias. Configure as duas proteções.',
  [field('Soft delete de blobs','Ativado',toggle),number('Dias para blobs',n),field('Soft delete de contêineres','Ativado',toggle),number('Dias para contêineres',m)],
  'entire container','Um contêiner e um blob são objetos diferentes. Configure as duas janelas.','A proteção do blob não substitui a do contêiner.','storage/blobs/soft-delete-container-overview');
 const dataRole=(team,container)=>task('Leitura dos dados',container+' / Access control (IAM)',
  'O grupo '+team+' usa o SDK com Microsoft Entra ID. Permita listar e ler apenas os blobs de '+container+', um contêiner de relatórios. Não permita escrita nem acesso aos demais contêineres.',
  [field('Identidade',team,'Aplicativo de carga|'+team+'|Todos os usuários'),field('Função', 'Storage Blob Data Reader',roles),field('Escopo', 'Contêiner',scopes)],
  'read blob data','O SDK precisa ler dados usando uma identidade, sem chave de conta. A função Reader comum cobre o plano de controle.','Para ler o conteúdo, procure Data Reader no serviço certo.','storage/blobs/assign-azure-role-data-access');
 const release=(app,slot,variable)=>task('Configuração do slot',app+' / Deployment slots / '+slot,
  'Prepare o slot '+slot+' para receber a nova versão. O valor da variável '+variable+' deve continuar no ambiente de testes depois da troca. Não faça a troca ainda.',
  [field('Nome do slot',slot),field('Variável específica do slot',variable,variable+'|APP_VERSION|BUILD_ID'),field('Deployment slot setting','Ativado',toggle)],
  'remain in staging after the swap','A configuração precisa ficar vinculada ao ambiente quando o código mudar de lugar.','O código troca, a configuração marcada fica.','app-service/deploy-staging-slots');
 const disks=(vm,gb,lun)=>task('Disco de dados',vm+' / Disks',
  'Anexe à VM, compatível com armazenamento premium, um novo disco gerenciado de '+gb+' GiB no LUN '+lun+'. Use Premium SSD v1. Preserve o disco de sistema.',
  [field('Operação','Adicionar disco de dados','Alterar disco do SO|Adicionar disco de dados|Alterar disco temporário'),field('Tipo','Premium SSD','Standard HDD|Premium SSD|Standard SSD'),number('Capacidade em GiB',gb),number('LUN livre',lun)],
  'attach a managed data disk','A operação adiciona um volume persistente. O LUN identifica a posição no barramento.','O disco de dados entra ao lado do sistema. Depois do anexo, prepare o volume no sistema operacional.','virtual-machines/disks-types');
 const groups=(id,mail)=>task('Destino da notificação','Azure Monitor / Alerts / Action groups',
  'Prepare o grupo de ações '+id+' para enviar um e-mail a '+mail+' quando for acionado.',
  [field('Nome do grupo',id),field('Canal','E-mail','Webhook|SMS|E-mail'),field('Destino',mail)],
  'notify the on-call team','O grupo de ações define quem recebe a notificação e por qual canal.','A regra detecta. O grupo de ações avisa.','azure-monitor/alerts/action-groups');
 const cpu=(vm,n,minutes,group)=>task('Regra de métrica','Azure Monitor / Alerts / Alert rules',
  'Na '+vm+', avise '+group+' quando a média de CPU na janela de '+minutes+' minutos superar '+n+'%. Use um limite estático.',
  [field('Recurso',vm,'vm-dev|'+vm+'|vm-batch'),field('Sinal','Percentage CPU','Disk Read Bytes|Percentage CPU|Network In Total'),field('Agregação','Average','Maximum|Average|Minimum'),field('Operador','Greater than','Greater than or equal to|Less than|Greater than'),number('Limite em %',n),number('Janela em minutos',minutes),field('Grupo de ações',group,'ag-finops|'+group+'|Nenhum')],
  'average CPU exceeds','Uma média acima do limite exclui o valor exatamente igual. Janela é o período agregado.','Average usa a janela inteira. Maximum basta um pico.','azure-monitor/alerts/alerts-create-metric-alert-rule',
  v=>{
   let points=[60,85,100,80,75],m={Maximum:100,Minimum:60,Average:80}[v[2]];
   if(!m||!v[3]||!v[4])return 'Amostra de CPU na janela · '+points.join('%, ')+'%';
   const fire=v[3]==='Greater than'?m>+v[4]:v[3]==='Less than'?m<+v[4]:m>=+v[4];
   return 'Teste de CPU · '+points.join(', ')+' → '+v[2]+' '+m+'% → condição '+(fire?'atingida':'não atingida')
  });
 const backup=(vm,region,hour,days)=>task('Política de backup',vm+' / Backup',
  'Use o cofre dos Serviços de Recuperação na região da VM ('+region+'). A política Standard deve produzir um backup diário às '+hour+' UTC, com retenção diária de '+days+' dias.',
  [field('Região do cofre',region,regions),field('Frequência','Diária','Semanal|Diária'),field('Início UTC',hour,'01:00|03:00|22:00'),number('Retenção em dias',days)],
  'daily recovery points','Uma agenda define quando copiar. A retenção define por quanto tempo restaurar.','Guarde no cofre da região da VM e separe frequência de retenção.','backup/backup-azure-vms-introduction');
 function size(v){
   const m=/^10\.24\.(\d{1,3})\.(\d{1,3})\/(2[4-9])$/.exec(v);
   if(!m||+m[1]>255||+m[2]>255)return null;
   const total=2**(32-Number(m[3]));
   if(+m[2]%total)return null;
   return {zone:+m[1],first:+m[2],total,usable:total-5}
 }
 function subnet(zone,count,prefix){
   const rg='10.24.'+zone+'.';
   return task('Dimensionar sub-rede','vnet-core / Subnets',
    'Na faixa '+rg+'0/24, o bloco '+rg+'0/26 já está ocupado. Crie snet-app com o menor bloco livre para '+count+' endereços utilizáveis. Pode escolher qualquer posição válida.',
    [field('Nome','snet-app'),field('Prefixo IPv4 em CIDR',rg+'64/'+prefix,'',x=>{
     const c=size(x);return c&&c.zone===zone&&c.first>=64&&c.usable>=count&&c.total/2-5<count
    })],
    'smallest available subnet','O Azure reserva cinco endereços por sub-rede. Some cinco à demanda, arredonde para uma potência de dois e alinhe o início do bloco.','Conte as reservas antes de escolher o prefixo.','virtual-network/virtual-networks-faq',
    v=>{
     const c=size(v[1]);if(!c)return 'Informe a rede no formato IPv4/prefixo com o bloco alinhado (/24 a /29).';
     return 'De 10.24.'+c.zone+'.'+c.first+' até .'+(c.first+c.total-1)+' · '+c.usable+' IPs utilizáveis'+(c.zone!==zone?' · Fora da faixa':c.first<64?' · Sobreposição com o bloco reservado':' · Bloco livre')
    })
 }
 const nsg=(source,port,deny)=>task('Regra de entrada','nsg-api / Inbound security rules',
  'Na sub-rede da API, permita apenas novas conexões TCP de '+source+' à porta '+port+'. A única regra personalizada existente nega toda a entrada na prioridade '+deny+'. Mantenha a negação para os demais fluxos. O destino é a sub-rede inteira.',
  [field('Origem IPv4 em CIDR',source),field('Protocolo','TCP','Any|UDP|TCP'),number('Porta de destino',port),field('Ação','Allow','Deny|Allow'),number('Prioridade',deny-10,v=>matchInt(v,100,deny-1))],
  'before the deny rule','O NSG para na primeira correspondência. Entre 100 e 4096, o menor número tem precedência. A outra prioridade já está ocupada.','O menor número decide primeiro. Restrinja também a origem.','virtual-network/network-security-groups-overview',
  v=>{
    const p=+v[4];if(!matchInt(v[4],100,4096)||p===deny)return 'Regra existente · '+deny+' Deny all inbound. Escolha uma prioridade livre.';
    return (p<deny?'1. Nova regra '+p+' → 2. Deny '+deny:'1. Deny '+deny+' → 2. Nova regra '+p)+(p>deny?' · Nova regra sem efeito':'')
  });
 const lessons=[
 course('iam',0,'Delegar acesso sem dar permissões extras',6,'O time de auditoria precisa consultar o ambiente de vendas. Prepare o grupo antes de atribuir o acesso.',[
  task('Grupo de segurança','Microsoft Entra ID / Groups',
   'Crie o grupo de segurança Leitores-Vendas. A equipe vai gerenciar a associação manualmente. Adicione Lia como membro, sem torná-la proprietária.',
   [field('Nome do grupo','Leitores-Vendas'),field('Tipo','Security','Microsoft 365|Security'),field('Associação','Assigned','Dynamic User|Assigned|Dynamic Device'),field('Papel de Lia','Member','Owner|Member')],
   'manually maintain membership','A associação não depende de uma regra de atributos. O grupo terá membros definidos pela equipe.','Assigned é manual. Dynamic calcula os membros.','../entra/fundamentals/how-to-manage-groups'),
  access('rg-vendas','Leitores-Vendas')
 ]),
 course('guard',0,'Exigir etiquetas e evitar exclusões',6,'Uma auditoria encontrou recursos sem centro de custo. Novas implantações devem cumprir a regra e o grupo de produção precisa de proteção.',[
  task('Atribuição de política','Azure Policy / Assignments',
   'Em rg-prod, impeça a criação de recursos que aceitem tags sem a chave CostCenter. O valor pode variar. Não aplique a exigência ao próprio grupo.',
   [field('Escopo','rg-prod','Assinatura|rg-prod|rg-dev'),field('Definição','Require a tag on resources','Require a tag on resource groups|Require a tag on resources|Inherit a tag from the resource group'),field('Nome da tag','CostCenter'),field('Enforcement','Default','DoNotEnforce|Default')],
   'deny creation without a tag','A regra precisa avaliar recursos, e a imposição deve estar ativa. Atribuição com efeito Deny não preenche retroativamente as tags.','Policy controla o que pode ser implantado. RBAC controla quem pode agir.','governance/policy/samples/built-in-policies#tags'),
  lock('rg-prod')
 ]),
 course('replica',1,'Manter blobs disponíveis e recuperáveis',6,'O catálogo de produtos recebe leituras frequentes. Escolha a camada de acesso e proteja o conteúdo contra exclusões.',[
  redundancy('stcatalogo104',false),recovery('stcatalogo104',14,30)
 ]),
 course('blob',1,'Restringir um contêiner privado',5,'O time de análise consulta relatórios em produção. Bloqueie leitura anônima e conceda somente o acesso necessário.',[
  task('Acesso anônimo','strelatorios104 / Configuration',
   'Bloqueie acesso anônimo em toda a conta, mesmo que alguém tente abrir um dos contêineres. Mantenha o endpoint público disponível para clientes autenticados de todas as redes.',
   [field('Allow Blob anonymous access','Desativado',toggle),field('Public network access','Todas as redes','Todas as redes|Redes selecionadas|Desativado')],
   'anonymous blob access','A rede define por onde se chega. A configuração da conta restringe a leitura sem autenticação.','Chegar ao endpoint é diferente de ler o conteúdo.','storage/blobs/anonymous-read-access-configure'),
  dataRole('Análise','relatorios')
 ]),
 course('vm',2,'Implantar uma VM com armazenamento',7,'O serviço de faturamento precisa de uma nova VM em East US. Os tamanhos mostram vCPUs e GiB de memória, nessa ordem. Considere os tamanhos e as zonas informados disponíveis.',[
  task('Tamanho e localização','Virtual machines / Create',
   'Crie vm-fat-01 em East US na zona 2. Use o menor tamanho da lista que ofereça pelo menos 4 vCPUs e 16 GiB de memória.',
   [field('Nome','vm-fat-01'),field('Região','East US',regions),field('Disponibilidade','Zona 2','Conjunto de disponibilidade|Zona 1|Zona 2|Zona 3'),field('Tamanho','D4s_v5 · 4 / 16','D8s_v5 · 8 / 32|D2s_v5 · 2 / 8|D4s_v5 · 4 / 16')],
   'in availability zone 2','Escolha uma zona específica e atenda aos dois mínimos de capacidade. Um conjunto de disponibilidade não seleciona uma zona.','Região contém zonas. O tamanho define CPU e memória.','virtual-machines/availability'),
  disks('vm-fat-01',128,0)
 ]),
 course('app',2,'Publicar com um ambiente de teste',6,'A aplicação app-vendas está no plano Basic. A equipe quer validar a próxima versão antes de enviá-la para produção.',[
  task('Plano do App Service','app-vendas / App Service plan',
   'Ajuste o plano para a menor camada da lista que suporte deployment slots. Preserve uma instância por enquanto.',
   [field('Operação','Scale up','Scale out|Scale up'),field('Camada','Standard','Basic|Premium|Free|Standard'),number('Instâncias',1)],
   'enable staging slots','A funcionalidade depende da camada. Aumentar o número de instâncias na mesma camada não libera slots.','Scale up muda o plano. Scale out muda a quantidade.','app-service/deploy-staging-slots'),
  release('app-vendas','staging','DB_HOST')
 ]),
 course('bicep',2,'Parametrizar uma implantação em Bicep',7,'Em vez de copiar um arquivo por ambiente, preencha os trechos de uma definição Bicep. A prévia é local e não executa código.',[
  task('Parâmetro regional','main.bicep / Parameters',
   'Declare um parâmetro chamado location do tipo texto. Seu valor padrão deve ser a localização do grupo de recursos atual. Escreva a expressão Bicep sem aspas.',
   [field('Nome do parâmetro','location'),field('Tipo','string','bool|array|string|int'),field('Expressão padrão','resourceGroup().location','',x=>x.replace(/\s/g,'')==='resourceGroup().location')],
   'default to the resource group location','A função resourceGroup() retorna o grupo do contexto atual. Leia a propriedade location.','O padrão entra quando quem implanta omite o valor.','azure-resource-manager/bicep/parameters',
   v=>'param '+(v[0]||'___')+' '+(v[1]||'___')+' = '+(v[2]||'___')),
  task('Propriedades do recurso','main.bicep / Microsoft.Storage/storageAccounts',
   'Preencha a definição de uma conta GPv2 Standard com redundância local. Para a localização, use o parâmetro location como referência, sem fixar a região.',
   [field('Expressão de localização','location'),field('kind','StorageV2','BlobStorage|FileStorage|StorageV2'),field('sku.name','Standard_LRS','Standard_ZRS|Standard_LRS|Premium_LRS')],
   'reference the parameter','Referencie o identificador sem aspas. Um literal de texto fixaria a região.','kind identifica o tipo de conta. sku.name inclui a redundância.','azure-resource-manager/bicep/quickstart-create-bicep-use-visual-studio-code',
   v=>"location: "+(v[0]||'___')+"\nkind: '"+(v[1]||'___')+"'\nsku: { name: '"+(v[2]||'___')+"' }")
 ]),
 course('subnet',3,'Planejar uma rede sem sobreposição',7,'A rede de aplicações precisa acomodar novos hosts. Os demais blocos do ambiente já estão reservados.',[
  task('Espaço de endereços','Virtual networks / Address space',
   'Crie vnet-core na região Brazil South. A faixa da VNet deve cobrir exatamente de 10.24.0.0 a 10.24.255.255 em um único prefixo CIDR.',
   [field('Nome','vnet-core'),field('Região','Brazil South',regions),field('Espaço IPv4 em CIDR','10.24.0.0/16')],
   'one address space','Os dois primeiros octetos são fixos. Cada octeto representa oito bits.','Dois octetos fixos dão um prefixo /16.','virtual-network/virtual-networks-faq'),
  subnet(0,28,26)
 ]),
 course('rules',3,'Avaliar o tráfego de uma API',8,'Uma regra bloqueia chamadas de uma rede parceira. Crie uma exceção precisa e teste um segundo fluxo independente.',[
  nsg('10.8.1.0/24',443,220),
  task('Teste de conectividade','Network Watcher / IP flow verify',
   'Outra VM, vm-interna, recebeu uma conexão TCP de 10.5.0.4:51000 para 10.24.1.4:443. Monte a consulta de entrada do ponto de vista dessa VM.',
   [field('Direção','Inbound','Outbound|Inbound'),field('IP local','10.24.1.4'),number('Porta local',443),field('IP remoto','10.5.0.4'),number('Porta remota',51000),field('Protocolo','TCP','UDP|TCP')],
   'from the perspective of the VM','Na entrada, o destino é o endereço local. A origem usa uma porta temporária. IP flow verify indica a regra aplicável ao fluxo.','Local é a VM, remoto é o outro lado.','network-watcher/ip-flow-verify-overview')
 ]),
 course('peering',3,'Conectar redes virtuais',7,'As VNets hub (10.30.0.0/16) e filial (10.40.0.0/16) não se sobrepõem. Não há gateway, VPN ou dispositivo de trânsito neste cenário.',[
  task('Emparelhamento','hub / Peerings',
   'Habilite comunicação privada direta entre hub e filial nas duas direções, sem usar gateway remoto. Considere que as regras de segurança permitem o tráfego.',
   [field('hub → filial','Ativado',toggle),field('filial → hub','Ativado',toggle),field('Usar gateway remoto','Desativado',toggle)],
   'both virtual networks','O emparelhamento precisa dos dois vínculos. O portal pode criá-los juntos. Gateway remoto é uma configuração separada.','Confira os dois lados antes de investigar rotas.','virtual-network/virtual-network-manage-peering',
   v=>'Estado dos vínculos · '+(['Sem vínculo','Initiated','Connected'][v.slice(0,2).filter(x=>x==='Ativado').length])),
  task('Terceira rede','filial / Peerings',
   'A rede dados (10.50.0.0/16) já está emparelhada com hub. A filial precisa falar diretamente com dados por peering. Escolha o par que falta e configure os sentidos.',
   [field('Par de redes','filial e dados','hub e filial|filial e dados|hub e dados'),field('Sentidos','Ambos','Ambos|Somente ida|Somente volta')],
   'direct connection without transit','Um emparelhamento não transfere automaticamente a conectividade a um terceiro par de redes.','Peering não é transitivo. Conecte o par que precisa conversar.','virtual-network/virtual-network-peering-overview')
 ]),
 course('monitor',4,'Alertar sobre CPU sustentada',7,'A equipe de plantão quer receber alertas quando a carga se mantiver alta. Um pico isolado não deve disparar a notificação.',[
  groups('ag-plantao','plantao@example.org'),cpu('vm-fat-01',80,5,'ag-plantao')
 ]),
 course('vault',4,'Proteger uma VM com Azure Backup',6,'Uma VM de geração 1 com segurança Standard em East US deve ter pontos de recuperação diários. Selecione o cofre adequado e configure uma política de backup.',[
  task('Cofre de recuperação','Backup Center / Vaults',
   'Crie rsv-vendas na região da VM para o backup nativo de uma máquina virtual Azure. Escolha o tipo de cofre apropriado.',
   [field('Nome','rsv-vendas'),field('Tipo de cofre','Recovery Services vault','Key Vault|Backup vault|Recovery Services vault'),field('Região','East US',regions)],
   'back up an Azure virtual machine','O backup desta VM usa um cofre dos Serviços de Recuperação na mesma região que a carga.','A VM e o cofre compartilham a região.','backup/backup-create-recovery-services-vault'),
  backup('vm-fat-01','East US','03:00',30)
 ])
 ];
 const final=course('caso',-1,'Entrada em produção da loja',25,
 'Você assume o ambiente de uma loja que será publicada hoje. A VM usa segurança Standard e aceita a política Standard de backup. Configure os oito recursos. Cada tarefa tem seu próprio estado inicial.',[
  access('rg-loja','Auditores'),redundancy('stloja104',true),dataRole('Compras','pedidos'),disks('vm-loja',256,2),
  subnet(3,25,27),nsg('10.16.2.0/24',8443,170),cpu('vm-loja',90,15,'ag-loja'),backup('vm-loja','Brazil South','22:00',14)
 ]);
 // Cada tarefa é autossuficiente quando aberta diretamente ou através da revisão.
 for(const lesson of [...lessons,final])for(const t of lesson.steps){
  if(t.name==='Redundância da conta')t.goal+=' Os blobs de bloco têm acesso frequente. Escolha a camada padrão adequada.';
 }
 // O roteiro externo é complementar. As tarefas e os valores locais são autorais.
 const official={
  group:'01-Manage_Entra_ID_Identities',iam:'02a_Manage_Subscriptions_and_RBAC_Entra',
  guard:'02b-Manage_Governance_via_Azure_Policy',replica:'07-Manage_Azure_storage',
  vm:'08-Manage_Virtual_Machines',app:'09a-Implement_Web_Apps',
  bicep:'03b-Manage_Azure_Resources_by_Using_ARM_Templates',subnet:'04-Implement_Virtual_Networking',
  peering:'05-Implement_Intersite_Connectivity',monitor:'11-Implement_Monitoring',vault:'10-Implement_Data_Protection'
 };
 const practice={
  iam:[
   'No Microsoft Entra ID, abra Grupos e crie o grupo. Confira Lia em Membros e verifique que o nome dela não aparece em Proprietários.',
   'Abra o grupo de recursos, entre em Controle de acesso (IAM) e adicione a atribuição. Em Verificar acesso, procure o grupo e confirme a herança ao consultar uma VM filha.'
  ],
  guard:[
   'Em Azure Policy, selecione o escopo, procure a definição e informe o parâmetro de etiqueta. Confira a imposição na atribuição. Compare uma nova implantação sem a etiqueta com uma que a inclua.',
   'Localize Bloqueios no grupo de recursos. Ao abrir os bloqueios de um recurso filho, identifique a origem herdada. Não é preciso tentar apagar o recurso.'
  ],
  replica:[
   'Escolha a redundância na criação da conta. Confira o painel Redundância e verifique se há região secundária. Em Configuração, confira a camada padrão.',
   'Em Proteção de dados, localize as duas opções de exclusão reversível. Compare os períodos salvos. Em um ambiente de teste, procure a opção de exibir itens excluídos.'
  ],
  blob:[
   'Na conta, confira a opção de acesso anônimo aos blobs em Configuração. Depois confira Rede. Um endpoint acessível não torna o conteúdo público.',
   'No contêiner, abra Controle de acesso (IAM). Atribua a função de dados ao grupo. Confira o escopo da atribuição e se não existem permissões adicionais herdadas.'
  ],
  vm:[
   'Na criação da VM, compare região, opção de disponibilidade, zona e tamanho. Confira a memória e os núcleos na tabela de tamanhos antes de revisar.',
   'Na VM, abra Discos e localize Discos de dados. Crie e anexe o novo disco. Depois de salvar, confira o LUN e a capacidade sem alterar o disco do sistema.'
  ],
  app:[
   'No plano, abra a opção de alterar a camada de preço. Compare as funcionalidades disponíveis e confirme o número de instâncias na configuração de escala horizontal.',
   'No aplicativo, localize Slots de implantação. Abra o slot de teste e, em Variáveis de ambiente, confira a marca de configuração específica do slot antes de qualquer troca.'
  ],
  bicep:[
   'No editor de Bicep, diferencie o tipo do parâmetro e a expressão do valor padrão. Compare a resolução do nome com e sem um valor fornecido na implantação.',
   'Na definição da conta, procure location, kind e sku. Confira as alterações previstas em uma prévia what-if antes de implantar. O RocketNeuro não executa o template.'
  ],
  subnet:[
   'Em Redes virtuais, abra a configuração de endereços IP. Compare o início e o fim do espaço reservado com as outras redes que pretende conectar.',
   'Adicione uma sub-rede no espaço disponível. Confirme o endereço inicial, o tamanho do bloco e a quantidade de IPs utilizáveis. Um /27 oferece 27 endereços utilizáveis e um /26 oferece 59.'
  ],
  rules:[
   'Na entrada do NSG, compare origem, protocolo, destino e prioridades. Confira a associação à sub-rede e as regras de segurança efetivas da interface de destino.',
   'No Network Watcher, identifique a VM e a interface antes de informar as duas pontas da conexão. A verificação indica a decisão e a regra aplicável. Ela não testa se o processo do servidor está ouvindo.'
  ],
  peering:[
   'Em Emparelhamentos da rede de origem, confira os vínculos local e remoto e o acesso entre redes. O estado esperado é Connected dos dois lados.',
   'Confira os pares diretamente conectados a partir da filial. Em uma interface da filial, use as rotas efetivas para procurar o prefixo da rede de dados.'
  ],
  monitor:[
   'Em Monitor, abra Alertas e Grupos de ações. Confira o canal e o destinatário na lista de notificações. Aqui no RocketNeuro, o e-mail é fictício e nada é enviado.',
   'Na regra, confira o escopo, a condição da métrica e o grupo de ações. Compare janela de agregação e frequência de avaliação. Um valor igual ao limite não dispara a condição estrita.'
  ],
  vault:[
   'Localize os cofres dos Serviços de Recuperação e compare a região do cofre com a localização da VM. Confira o tipo de carga antes de escolher a política.',
   'Na VM, abra Backup, escolha o cofre e confira a política. Revise o fuso da agenda e o prazo de retenção. Depois de um trabalho bem-sucedido, procure o ponto de recuperação.'
  ]
 };
 for(const l of lessons)l.steps.forEach((t,i)=>{
  const key=l.id==='iam'&&i===0?'group':({blob:'replica',rules:'subnet'}[l.id]||l.id);
  t.practice=practice[l.id][i];
  t.related=labs+'Instructions/Labs/LAB_'+official[key]+'.html'
 });
 return {domains,lessons,final,guide,labs}
})();
