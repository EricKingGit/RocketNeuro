# AZ-104 · Qualidade do banco e como estudar

**Revisão de 21/12/2026.** Use o banco para aprender a justificar escolhas. Ele tem bom alcance temático e um viés importante de redação. A nota de treino isolada pode superestimar o preparo.

## O que entrou

Foram adaptados 215 itens do [AZ-104 Trainer de cpowell202](https://github.com/cpowell202/az104-trainer). O projeto declara questões originais alinhadas aos objetivos públicos e traz [licença MIT](https://github.com/cpowell202/az104-trainer/blob/main/LICENSE). O projeto é independente da Microsoft. Preservamos os enunciados em inglês, os dois contextos de caso, alternativas, explicações e referências. O RocketNeuro acrescentou pistas literais, interpretação e frases de memorização em português. As respostas múltiplas exigem o conjunto completo. Nas questões de associação e ordenação, cada linha recebe uma escolha.

As cópias em [fontes](fontes) têm hashes Git conferidos antes da extração. O conversor [app/az104.py](../../app/az104.py) lê os dados como literais sem executar o programa de terceiros. A referência técnica é o [guia de habilidades da Microsoft](https://learn.microsoft.com/pt-br/credentials/certifications/resources/study-guides/az-104), com objetivos de 17/04/2026.

| Domínio | Total | Com nota | Discussão |
|---|---:|---:|---:|
| Identidades e governança | 53 | 48 | 5 |
| Armazenamento | 47 | 42 | 5 |
| Computação | 44 | 40 | 4 |
| Redes virtuais | 43 | 39 | 4 |
| Monitoramento e recuperação | 28 | 26 | 2 |
| Total | 215 | 195 | 20 |

O banco tem 215 enunciados distintos por comparação textual. T207 a T215 usam dois estudos de caso. A distribuição do banco não reproduz exatamente os pesos do guia. O recorte para versões anteriores do RocketNeuro inclui as 174 escolhas únicas e 4 escolhas múltiplas pontuadas. As outras 17 questões com nota exigem várias linhas de resposta.

## Seleção de fontes

- [MicrosoftLearning](https://github.com/MicrosoftLearning/AZ-104-MicrosoftAzureAdministrator) oferece exercícios de portal, úteis para verificar procedimentos e ampliar a trilha. A Microsoft não publica ali os gabaritos desta coleção.
- [ChrisMunnPS](https://github.com/ChrisMunnPS/AZ104Exam) descreve 214 questões. Não identifiquei autorização de redistribuição suficiente na revisão do repositório.
- [QuizPlay](https://github.com/quizplay-io/quiz-player-quizzes-az-104-question-set-2) declara geração por IA e licença AGPL. Mantive esse material fora da distribuição.
- [AZ-104 Exam Simulator](https://github.com/nguyenviettung7691/az-104-exam-simulator) trouxe 615 registros na versão consultada. Há conteúdo atribuído a terceiros, campos truncados e sinais de classificação incorreta por domínio. Não foi incorporado.
- [AZ-104 Cert Buddy](https://github.com/timothywarner-org/az104-cert-buddy) oferece um fluxo de geração de questões. O banco incorporado usa uma versão fixa e inspecionável.

## O que foi conferido

A triagem percorreu os enunciados e respostas. A verificação técnica contra documentação foi por amostragem. Há 25 itens com referências selecionadas especificamente para conferência no conversor. Os outros podem conter erros ou referências que ficaram desatualizadas. O fato de um item pontuar no aplicativo não constitui validação independente do gabarito.

- Em [T39](https://learn.microsoft.com/en-us/troubleshoot/azure/virtual-machines/windows/move-resources-resource-locks-blocking-move), a resposta da fonte presume falha automática ao mover para um grupo com CanNotDelete. A documentação distingue esse caso de ReadOnly.
- Em [T62](https://learn.microsoft.com/en-us/azure/storage/blobs/archive-rehydrate-overview), a alta prioridade pode acelerar a reidratação. Ainda existe a possibilidade de exceder uma hora.
- Em [T95](https://learn.microsoft.com/rest/api/storageservices/create-user-delegation-sas), atualizamos a premissa que restringia a delegação a blobs. O suporte se estende a outros serviços em versões compatíveis. A tarefa testa o modo de assinatura.
- Em [T100](https://learn.microsoft.com/en-us/azure/azure-resource-manager/resource-group-template-functions-string#uniquestring), uma entrada fixa gera um valor repetível. Não há garantia de exclusividade global.
- T191 tinha opções duplicadas em uma associação. A interface oferece dois tipos de cofre, reutilizáveis nas quatro linhas.
- Em [T200](https://learn.microsoft.com/en-us/azure/site-recovery/azure-to-azure-tutorial-enable-replication), outra região compatível também serve para o cofre do Site Recovery, desde que esteja fora da origem.

As discussões sem nota são T3, T4, T6, T38, T39, T54, T60, T62, T74, T78, T96, T100, T107, T117, T159, T168, T169, T175, T189 e T200. Para ver a ressalva específica, abra **Questões**, filtre os itens sem nota e revele a resposta.

## O que pode induzir ao erro

Entre as 174 questões pontuadas de escolha única com quatro alternativas, excluindo os empates de cada regra, a alternativa mais longa acerta 97/155 (62,6%), a mais curta acerta 16/144 (11,1%) e a que compartilha mais palavras com o enunciado acerta 49/76 (64,5%). A terceira regra só conseguiu desempatar 76 das 174. Os resultados descrevem este banco. O aplicativo embaralha alternativas, mas o comprimento continua visível.

Na ordem original desses 174 itens, o segundo lugar concentra 117 respostas. Não memorize letras. Nenhuma palavra aparece na maioria das respostas corretas. Mesmo a palavra inglesa mais frequente, “the”, aparece em apenas 24. Os termos técnicos Azure, policy e VNet aparecem, respectivamente, em 15, 10 e 10. A contagem usa termos alfanuméricos distintos em minúsculas por resposta.

| Pista literal | Tradução útil | Decisão para memorizar |
|---|---|---|
| T72 · without giving st1 a private IP | Sem dar IP privado à conta | Endpoint de serviço e regra de rede. |
| T161 · through a private IP | Com IP privado | Endpoint privado. Repare na preposição. |
| T81 · Deleted blobs | Um objeto foi apagado | Exclusão reversível de blob. |
| T82 · entire container | Foi o contêiner inteiro | Ative a proteção de contêiner. |
| T192 · backs it up | É backup de uma VM | Cofre na região da VM. |
| T200 · Site Recovery | É recuperação de desastre entre regiões | Cofre fora da origem. |

A expressão “private IP” aparece em dois enunciados pontuados de escolha única com decisões diferentes. O contraste é útil para revisão, mas dois exemplos não sustentam uma regra estatística. Confira as diferenças entre [acesso por sub-rede](https://learn.microsoft.com/en-us/azure/storage/common/storage-network-security-virtual-networks) e [endpoint privado](https://learn.microsoft.com/en-us/azure/storage/common/storage-private-endpoints), e entre [exclusão de blob e contêiner](https://learn.microsoft.com/en-us/azure/storage/blobs/soft-delete-container-overview).

Tente primeiro responder sem ver as alternativas. Depois de corrigir, explique qual condição mudaria a decisão. Pratique esse contraste no laboratório. No dia seguinte, revise os erros e os acertos marcados como dúvida. Para uma referência externa, use a [avaliação oficial](https://learn.microsoft.com/pt-br/credentials/certifications/azure-administrator/).
