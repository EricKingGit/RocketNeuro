# Até onde confiar nas notas do RocketNeuro?

[Revisão da AZ-104 de 21/12/2026](certificacoes/AZ-104/AVALIACAO.md) · 215 itens, 20 com ressalvas e análise dos atalhos de redação.

**Parecer de 19/12/2026** · AB-100 e AI-103

O [Exam-Prep da AB-100](https://github.com/eugnmueller-87/Exam-Prep/blob/main/server/questions-seed.ts) é útil para encontrar temas que merecem revisão. Eu daria pouco peso à nota isolada. Até uma regra que ignora o enunciado consegue acertar quatro de cada cinco questões nesse banco. Para avaliar seu preparo, compare como você resolve **cenários inéditos** em fontes diferentes e tente justificar cada decisão antes de ver as opções.

## 1. Um teste que dispensa conhecimento do assunto

Para comparar os bancos, selecionei apenas as questões de resposta única com quatro opções. Para cada regra, contei acertos sobre o gabarito registrado e excluí empates. É por isso que os denominadores mudam. Um palpite aleatório entre quatro opções tem expectativa de 25%.

| Banco | Itens comparáveis | Opção mais longa | Opção mais curta | Mais palavras em comum com a pergunta |
|---|---:|---:|---:|---:|
| AB-100 · Exam-Prep | 239 | **193/234 · 82,5%** | 12/233 · 5,2% | **116/166 · 69,9%** |
| AB-100 · autorais revisadas | 48 de 60 | 10/40 · 25,0% | 10/42 · 23,8% | 11/28 · 39,3% |
| AI-103 · [Practice Exam](https://github.com/sefstratiou-ai/ai-103-practice-exam) | 99 de 226 | 41/95 · 43,2% | 34/92 · 37,0% | 21/64 · 32,8% |

**O que engana.** A opção longa domina o Exam-Prep. Na amostra autoral, esse atalho erra 30 de 40 vezes. Repetir palavras também perde força fora do Exam-Prep. Mesmo dentro dele, 73 de 239 questões empatam na contagem de termos compartilhados. Os 69,9% se aplicam somente aos 166 desempates.

**O que o teste não mede.** Extensão em caracteres e quantidade de palavras distintas em comum são pistas de redação. Os testes ignoram sentido, dificuldade e fidelidade ao produto. Incluem os gabaritos de itens separados para discussão. Os recortes de AI-103 excluem código, matrizes e outros formatos. As 48 questões autorais de resposta única foram revisadas após a primeira medição para reduzir o viés de comprimento. Esse resultado é um controle editorial interno, sem validação externa.

## 2. Qualidade do Exam-Prep da AB-100

| Critério | O que foi verificado | Consequência |
|---|---|---|
| Estrutura | 239 enunciados distintos após normalização, cada um com quatro alternativas distintas, índice válido e explicação preenchida | É possível importar e corrigir os itens. Questões distintas ainda podem cobrar o mesmo conceito. |
| Posição | O gabarito de origem tem A em 73, B em 146, C em 20 e D em zero | O RocketNeuro embaralha as alternativas. O tamanho continua visível. |
| Redação | As corretas têm em média 94,4 caracteres e as demais, 47,8 | No recorte de 209 com nota, a opção mais longa ainda acerta 168/205, ou 82,0%. |
| Formato | Todas as 239 são de escolha única | As 60 autorais acrescentam 12 de múltipla seleção. Ainda faltam outros formatos na AB-100. |
| Conferência | 15 verificações conceituais dirigidas com documentação e um recálculo | A seleção foi intencional. Não é possível estimar a taxa de erro de todo o banco a partir desses 16 casos. |
| Triagem | 30 questões ficaram disponíveis para discussão sem nota | A triagem inclui ambiguidades, dependências de versão e alternativas imprecisas. Ser sinalizada não prova que a resposta está errada. Os demais 209 gabaritos continuam sendo os da fonte. |

As 16 verificações e as 30 ressalvas se sobrepõem em quatro itens. O aplicativo permite abrir ambos os conjuntos em **Material → Revisão do Exam-Prep**. Os identificadores e as fontes estão em [revisao.json](certificacoes/AB-100/revisao.json). A cópia analisada do banco tem identificador Git `c567a09aac63ca0084c9b698687658608a45b978`.

### Três casos que valem uma revisão

- **E48 · Período de retorno.** O benefício bruto é de €240 mil por ano. Com €50 mil de operação, a economia líquida fica em €190 mil. O prazo é 200 ÷ 190 × 12 = **12,63 meses**. A própria explicação chega a esse resultado e seleciona 10 meses por proximidade. Guarde a fórmula. A alternativa exata está ausente.
- **E122 · Latência.** O volume de solicitações permaneceu estável. Só esse dado não permite localizar a demora na busca, no modelo ou em outra ferramenta. Compare a duração de cada etapa. Veja [observabilidade no Foundry](https://learn.microsoft.com/en-us/azure/foundry/concepts/observability).
- **E161 e E162 · Residência de dados.** A região do recurso é apenas uma das informações necessárias. Verifique o tipo de implantação e onde ocorre o processamento, conforme a [documentação da Microsoft](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/how-to/deployment-types).

## 3. Cobertura dos temas da AB-100

Usei a classificação dos próprios bancos e as faixas do [guia da Microsoft](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ab-100) para a atualização em inglês anunciada para [11 de janeiro de 2027](https://learn.microsoft.com/en-us/credentials/certifications/exams/ab-100/). Confira a data aplicável ao idioma da sua prova. A distribuição por grandes áreas não atesta cobertura de cada habilidade.

| Área | Guia | Exam-Prep completo | Autorais | Treino combinado com nota |
|---|---:|---:|---:|---:|
| Planejar | 35–40% | 81 · 33,9% | 24 · 40% | 97 · 36,1% |
| Desenhar | 30–35% | 88 · 36,8% | 21 · 35% | 97 · 36,1% |
| Implantar | 20–25% | 70 · 29,3% | 15 · 25% | 75 · 27,9% |
| **Total** | | **239** | **60** | **269** |

Use **Treinar → Comparar em 20 questões** para fazer uma rodada com 10 autorais e 10 do Exam-Prep. São 8 de planejamento, 7 de desenho e 5 de implantação. A seleção prioriza inéditas em cada grupo. Os resultados de cada fonte aparecem separados. O sorteio geral dá prioridade às revisões vencidas.

## 4. Como avaliar o que você realmente aprendeu

1. Em **Treinar**, selecione **Ainda não vistas** e **Pensar antes de ver as opções**. Escolha uma fonte por vez.
2. Diga em voz alta qual requisito muda a decisão. Se precisou do tamanho ou do formato da opção para decidir, use **Chutei ou tive dúvida**.
3. Confira o trecho destacado, seu sentido em português e a resposta. Explique por que a segunda opção mais plausível falha. Refaça uma questão parecida de outro banco antes de repetir a original.
4. Em **Revisão**, compare a taxa geral com **Acertos de primeira sem dúvida** por banco. Esse segundo indicador só considera a primeira exposição em perguntas com alternativas. Questões vistas primeiro como cartão ficam fora. Um acerto por chute entra no denominador, mas não conta como acerto seguro.
5. Compare temas semelhantes na [avaliação oficial do AI Skills Navigator](https://aiskillsnavigator.microsoft.com/pt-br/credentials/cert-c8cd10e21263eb422163f34e3672bc61b015f187af7467ca6355b4c3f02cd88a?search=ab-100), que exige login. Se a dificuldade aparece ali e desaparece ao repetir o banco, refaça o raciocínio em cenários novos.

### Uma associação que vale mais que o tamanho da alternativa

| Trecho em inglês | Significado | Resposta no cenário |
|---|---|---|
| P31 · *discover the tools* | O agente consulta o catálogo de ferramentas de um servidor | [MCP](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agent-extend-action-mcp) |
| P32 · *delegate an entire task* + *independent agent* | Um agente especialista recebe a tarefa completa e decide como executá-la | [A2A](https://learn.microsoft.com/en-us/microsoft-copilot-studio/add-agent-agent-to-agent) |

**Para lembrar** — MCP oferece ferramentas. A2A delega a outro agente. A palavra *agent* sozinha aparece nos dois contextos.

## 5. Limites da avaliação

Não há resultados de uma turma, testes independentes de todas as respostas nem dados de desempenho real no exame. Por isso, não atribuí uma nota de qualidade de 0 a 10 nem uma probabilidade de aprovação. Com dados voluntários de vários participantes seria possível examinar, por questão, a taxa de acerto inicial, as alternativas que ninguém escolhe e a relação entre o acerto no item e o desempenho nas demais questões. O RocketNeuro mantém os dados individuais no computador e não coleta resultados da equipe.

Os cálculos são reproduzíveis em [app/conteudo.py](app/conteudo.py) e [testes/qualidade.py](testes/qualidade.py). As palavras compartilhadas são sequências de letras de a a z e dígitos, em minúsculas, contadas uma vez por texto. As opções têm os espaços externos removidos para a contagem de caracteres.
