/* Aprofundamentos opcionais: sínteses originais, com prática sem conta ou API. */
window.NexumDossiers = {
  themes: {
    qualidade: 'Qualidade na prática',
    sistemas: 'Sistemas confiáveis',
    ia: 'IA que dá para verificar'
  },
  lessons: [
    {
      id:'testes-oraculo', theme:'qualidade', level:'junior', minutes:35,
      title:'Testes que encontram o requisito errado',
      objective:'Revise um patch sugerido pela IA quando o teste do caso feliz passa, mas o contrato não foi preservado.',
      keywords:'oráculo teste metamórfico propriedades invariantes cobertura contraexemplo filtro diff revisão regressão',
      prerequisites:['testes-basicos','javascript-pratico'],
      blocks:[
        {title:'Não peça a confirmação para o mesmo código', text:'Um teste precisa de um oráculo: um critério independente para saber se o resultado está certo. Se a IA gera o filtro e depois copia a lógica do filtro nos testes, ambos podem concordar com a regra errada. Antes de ler o patch, escreva a regra em termos do negócio: o filtro de concluídas deve devolver todas e apenas as concluídas, na ordem original, sem mexer na lista.'},
        {title:'Quando calcular a saída inteira é difícil', text:'Um teste metamórfico compara duas execuções ligadas por uma mudança conhecida. Se eu acrescentar uma tarefa pendente, a lista de concluídas não muda. Se eu acrescentar uma concluída no fim, seu ID aparece no fim da saída. Essas relações vêm do contrato, não da implementação. Se o produto ordenasse por prazo, a regra sobre a última posição não valeria.'},
        {title:'Propriedade não é a mesma coisa que mais exemplos', text:'No teste por propriedades, um gerador produz entradas variadas e o teste verifica uma regra geral sobre elas. Variar dados pode descobrir combinações que ninguém escreveu à mão. Quando falhar, reduza a entrada ao menor contraexemplo que ainda falha e guarde-o como regressão. Ferramentas como fast-check ajudam nessa redução; o exercício abaixo não depende delas.'},
        {title:'Como revisar um diff com evidência', text:'Combine um exemplo com saída esperada explícita, uma relação metamórfica, uma verificação de que a entrada não foi alterada e um teste da jornada no navegador. Cobertura de linhas não diz se a asserção protege a regra certa. Uma propriedade também pode ser fraca: retornar sempre a lista vazia passa no teste de que nenhuma pendente aparece.'}
      ],
      example:{label:'Contraexemplo que o caso feliz não pega', text:`Cenário fictício · filtro de concluídas
X = [T1 pendente, T2 concluída, T3 pendente]
Resultado do contrato: filtrar(X) → [T2]

Patch A: selecionar as concluídas
Patch B: selecionar as concluídas e manter só a primeira
Ambos devolvem [T2] para X.

Y = X + [T4 pendente]  → contrato: [T2]
Z = X + [T5 concluída] → contrato: [T2, T5]
Patch B para Z → [T2]; a tarefa T5 sumiu.
Contraexemplo mínimo: duas concluídas, nenhuma pendente.`},
      lab:{title:'Construa uma revisão que reprova o patch B',steps:[
        'Em papel ou no editor, escreva as saídas do contrato para X, Y, Z e para a lista vazia antes de comparar os patches.',
        'Execute o filtro em ambas as listas na versão candidata, ou faça a simulação à mão. Separe os casos em que a saída muda dos casos em que deve permanecer igual.',
        'No Painel de Tarefas, crie duas tarefas fictícias, conclua ambas e alterne o filtro. Confira se o número e a ordem das tarefas batem com a regra especificada.',
        'Escreva uma nota de revisão com entrada mínima, resultado observado, resultado esperado e um teste que impediria a volta do defeito.'
      ],checks:[
        'Y produz [T2] e Z produz [T2, T5]. Duas concluídas são suficientes para mostrar que manter só a primeira viola o contrato.',
        'A nota explica por que nem “nenhum item incorreto” nem um caso com uma única tarefa verificam que todas as concluídas aparecem.'
      ]},
      quiz:{prompt:'A IA escreve um filtro e seus testes com a mesma função. Qual evidência acrescenta mais independência?',choices:['Gerar mais testes copiando a mesma função.','Comparar uma lista de duas concluídas com as duas saídas esperadas a partir do contrato.','Confirmar apenas que a execução não lança erro.'],answer:1,feedback:'A saída esperada vem da regra do produto, não da função avaliada. Isso permite detectar um erro compartilhado pela implementação e por testes derivados dela.'},
      refs:['fastcheck-propriedades','artigo-metamorfico','review']
    },
    {
      id:'foco-estados', theme:'qualidade', level:'junior', minutes:35,
      title:'Acessibilidade quando a tela muda',
      objective:'Decida quando manter o foco, quando movê-lo e como testar o que um leitor de tela percebe nos caminhos de sucesso e erro.',
      keywords:'foco teclado leitor de tela a11y acessibilidade wcag aria regiao viva formulario modal erro status assíncrono',
      prerequisites:['interfaces','qualidade-web'],
      blocks:[
        {title:'Atualizar a tela não é sempre mudar de contexto', text:'Se uma tarefa foi salva e a pessoa pode continuar no mesmo lugar, não roube o foco para anunciar sucesso. Mantenha uma região de status presente no HTML e atualize seu texto com algo como “Tarefa Revisar rótulos adicionada”. O papel status permite o anúncio por tecnologias assistivas sem levar o teclado para lá. Evite anunciar cada item ou cada atualização intermediária.'},
        {title:'Quando é a navegação que precisa orientar', text:'Se o envio encontrou vários erros, um resumo com links para os campos pode ser o primeiro lugar lógico para o foco. Mantenha a mensagem também perto do campo e associe-a com aria-describedby; marque aria-invalid quando houver erro. O resumo com foco é um padrão do GOV.UK, não uma regra de que todo erro deva tomar o foco. Evite duplicar o anúncio por dois mecanismos sem testar.'},
        {title:'Em um diálogo, a pessoa entrou em outro contexto', text:'Ao abrir um diálogo modal, o foco vai para um elemento útil nele; o restante da página fica inativo. Tab e Shift+Tab permanecem no diálogo, e Escape normalmente fecha. Ao fechar, volte ao elemento que abriu o diálogo se ele ainda existir. Se a ação removeu esse elemento, escolha um destino lógico, como a próxima tarefa ou o título da lista.'},
        {title:'O que a inspeção automática não sabe', text:'Encontrar rótulos no HTML é útil, mas não prova que a ordem do teclado ajuda a terminar a tarefa ou que a mensagem chegou no momento certo. Teste sucesso, erro, retorno e ações repetidas sem mouse. Se tiver leitor de tela, anote navegador, leitor e sequência realmente ouvida. Um ensaio local é evidência de um fluxo, não certificação de acessibilidade.'}
      ],
      example:{label:'Contrato de interação para revisar antes de gerar a tela', text:`Ação                  | Foco esperado           | Informação percebida
Salvar com sucesso    | Continua no formulário | “Tarefa adicionada” em role="status"
Enviar com dois erros | Resumo de erros         | Links para campos com mensagem associada
Abrir confirmação     | Dentro do diálogo       | Nome do diálogo e ações disponíveis
Fechar sem mudar nada | Controle que abriu      | O teclado volta ao ponto de origem

<label for="titulo">Título</label>
<input id="titulo" aria-invalid="true" aria-describedby="erro-titulo">
<p id="erro-titulo">Digite um título para a tarefa.</p>
<!-- Presente antes do resultado; atualize o texto ao salvar. -->
<p id="status-tarefa" role="status"></p>`},
      lab:{title:'Faça um ensaio de navegação sem mouse',steps:[
        'Abra o Painel de Tarefas abaixo. Use Tab, Shift+Tab e Enter para criar uma tarefa fictícia. Anote o foco antes e depois, o texto de confirmação e como voltaria ao campo.',
        'Tente enviar um título vazio. Anote se a validação é do navegador ou do app. Não confunda a mensagem nativa desse campo com o exemplo de resumo para vários erros.',
        'Se disponível, repita com o leitor de tela do sistema. Sem leitor, confira o papel da região de status pelo inspetor, mas marque a parte de anúncios como não testada.',
        'Escreva a linha adicional do contrato para o caso em que um diálogo exclui a tarefa que continha o botão de abertura. Defina como retomar o fluxo sem perder a posição.'
      ],checks:[
        'O registro separa onde o foco ficou do que foi anunciado. Não marca a experiência com leitor como verificada se utilizou apenas o inspetor.',
        'O caso de exclusão prevê um destino que ainda existe; o caso de sucesso não depende de cor, ícone ou foco movido para avisar.'
      ]},
      quiz:{prompt:'Salvar uma tarefa não leva a outra tela. A pessoa continuará digitando. Qual é o primeiro desenho a testar?',choices:['Mover o foco para o aviso em todas as gravações.','Indicar sucesso apenas trocando a cor do botão.','Manter o foco no fluxo e atualizar uma região de status com texto útil.'],answer:2,feedback:'Status comunica o resultado sem interromper quem continua no formulário. Mover o foco é uma decisão distinta, indicada quando a pessoa precisa se orientar em outro contexto.'},
      refs:['wcag-status','govuk-resumo-erros','aria-dialogo']
    },
    {
      id:'timeout-idempotencia', theme:'sistemas', level:'pleno', minutes:40,
      title:'A resposta sumiu. A gravação aconteceu?',
      objective:'Entenda o timeout depois do commit e desenhe retentativas que não multiplicam os efeitos de uma mesma intenção.',
      keywords:'idempotência idempotency key retry timeout retentativa commit duplicação transação backoff jitter POST resposta perdida',
      prerequisites:['api-http','backend','banco-sql'],
      blocks:[
        {title:'Timeout é o que o cliente viu', text:'Depois do tempo limite, o cliente só sabe que não recebeu confirmação. O servidor pode nem ter visto a solicitação, pode estar processando ou pode já ter gravado. Repetir um POST comum com o mesmo título pode criar duas tarefas. HTTP chama de idempotente o método cujo efeito pretendido se mantém ao repeti-lo; o status da segunda resposta não precisa ser idêntico.'},
        {title:'Identifique a intenção, não só os dados', text:'Gere uma chave nova por intenção de criar uma tarefa e reutilize-a nas retentativas daquela intenção. Duas tarefas de mesmo título podem ser legítimas e ter chaves distintas. No servidor, associe a chave ao escopo autenticado e à operação, guarde os parâmetros relevantes e o resultado. Mesma chave com parâmetros diferentes é conflito no contrato do laboratório, não uma atualização nem uma criação silenciosa.'},
        {title:'A corrida acontece antes da resposta', text:'Duas requisições podem chegar juntas. Consultar a chave e, só depois, gravar sem proteção permite que ambas a vejam disponível. Para um único banco, use unicidade no escopo e transação que torne a mutação e seu registro de conclusão coerentes. Uma chamada concorrente precisa aguardar ou receber um estado de processamento previsto. Um efeito fora do banco não herda essa garantia: terá de ser coordenado e deduplicado do outro lado.'},
        {title:'Defina onde termina a garantia', text:'Dê à chave uma janela maior que as retentativas que você se propõe a aceitar. Depois disso, uma repetição muito tardia pode não ser reconhecida: mostre estado desconhecido e use conciliação em vez de insistir. Limite tentativas, faça esperas crescentes com pequena aleatoriedade e escolha uma camada para repetir. Isso controla carga; não torna uma gravação segura por si só.'}
      ],
      example:{label:'Rastro fictício: a mesma intenção chega duas vezes', text:`t0 · cliente → criar tarefa “Revisar” · chave K17 · espaço A
t1 · banco → grava T42 + resultado da chave K17 na mesma transação
t2 · resposta se perde; cliente observa timeout
t3 · cliente → mesma intenção, título, chave e espaço
t4 · servidor → retorna T42 já criada, sem nova gravação

Mesma chave + título “Planejar” no espaço A → conflito.
Mesmo título + chave K18 no espaço A      → nova intenção.
Mesma chave no espaço B autorizado        → escopo separado.
Sem deduplicação, o rastro acima poderia criar T42 e T43.`},
      lab:{title:'Compare o efeito, não o número de chamadas',experiment:'retentativas',steps:[
        'Antes de rodar o simulador, anote quantas tarefas ficam salvas se a resposta sumir depois de gravar e o cliente repetir a chamada.',
        'Execute o cenário de resposta perdida nos dois modos. Compare quantidade de gravações e IDs; não conte timeout como gravação desfeita.',
        'Teste “Dois pedidos, uma chave” e depois “Mesma chave em outro espaço”, assumindo que os dois espaços são autorizados no ensaio.',
        'Registre seu contrato de retentativa: escopo, reação a colisão de intenção, o que o cliente faz diante de estado desconhecido e quando parar de repetir.'
      ],checks:[
        'Resposta perdida gera duas gravações sem deduplicação e apenas uma com o contrato de chave. Na segunda chamada protegida volta o mesmo ID.',
        'Dentro do mesmo escopo, um título diferente e a mesma chave dão conflito; em dois escopos autorizados, a mesma chave não confunde resultados.',
        'A nota distingue a simulação sequencial da prova de concorrência no banco e não promete execução exatamente uma vez de ponta a ponta.'
      ]},
      quiz:{prompt:'A primeira chamada para criar tarefa venceu o prazo. Qual retentativa pertence à mesma intenção?',choices:['Enviar os mesmos parâmetros, no mesmo escopo, com a mesma chave e dentro da janela prevista.','Sempre gerar chave nova quando a resposta não chegar.','Repetir sem limite porque todo timeout prova que nada foi gravado.'],answer:0,feedback:'A chave liga as chamadas à mesma intenção. Uma chave nova representa outro pedido; o timeout não prova que a gravação falhou.'},
      refs:['http-idempotente','aws-deduplicacao','aws-retentativas']
    },
    {
      id:'migracao-compativel', theme:'sistemas', level:'pleno', minutes:45,
      title:'Mude o esquema sem quebrar versões antigas',
      objective:'Monte um plano que funciona quando abas, clientes e dados ainda não foram atualizados juntos.',
      keywords:'expand migrate contract expandir migrar contrair mudança de esquema backfill rollback service worker aba antiga atualização PWA compatibilidade',
      prerequisites:['banco-sql','ci-cd'],
      blocks:[
        {title:'Atualizar código não atualiza quem já abriu o app', text:'Uma aba antiga, um app offline ou um cliente externo pode continuar enviando o contrato anterior. O navegador também pode ter um service worker novo instalado, ainda aguardando os clientes antigos fecharem. A estratégia de cache mantém arquivos compatíveis entre si, mas não migra o banco nem converte os dados locais por você.'},
        {title:'Expanda as leituras e escritas antes de trocar a forma', text:'Para trocar concluida, um booleano, por situacao, comece com apenas pendente e feita. Defina uma representação canônica durante cada fase. No exemplo, o servidor traduz as duas entradas para o mesmo registro e devolve a projeção esperada por cada cliente. Se ambos os campos chegarem com sentidos incompatíveis, recuse a gravação. Não deixe cada aba manter sua versão dos dados sem coordenação.'},
        {title:'Migrar é mais do que preencher células', text:'O preenchimento retroativo (backfill) deve ser reexecutável, não deve apagar alterações novas e precisa lidar com interrupções. Em banco real, atualize em lotes com condição que não sobrescreva linhas já migradas e com uma forma de retomar. Depois confira, além das contagens, se IDs, estados e restrições batem por registro. Teste escrita antiga seguida de leitura nova e o inverso enquanto os clientes coexistem.'},
        {title:'Contrair é uma decisão que exige evidência', text:'Remova a forma antiga só quando o produtor, os consumidores e a janela de rollback não precisarem mais dela. Para clientes que poderiam voltar meses depois, pode ser necessário um contrato versionado ou uma política explícita de fim de suporte, não só “não apareceu no log hoje”. Reverta o código em uma cópia com dados já migrados antes de prometer retorno seguro; cópia de segurança sem teste de restauração não é prova.'}
      ],
      example:{label:'Matriz de compatibilidade · tarefas fictícias T10 e T11', text:`Antes: T10 {concluida: false}; T11 {concluida: true}
Mapa: false ↔ pendente; true ↔ feita.

Fase         Cliente antigo     Cliente novo                 Evidência
Expandir     lê/grava booleano  lê/grava os 2 estados        ambos veem o mesmo registro
Migrar       ainda suportado    lê dados migrados           repetir sem sobrescrever
Contrair     retirar o legado   lê/grava situacao            retirada comprovada + recuperação

T10 atualizado para feita pelo cliente antigo → cliente novo lê feita.
T11 atualizado para pendente pelo cliente novo → cliente antigo lê false.
Interromper cópia depois de T10 e retomar → mesmos IDs, 2 registros.
Não introduzir “em revisão” enquanto o booleano não puder representá-lo.`},
      lab:{title:'Ensaie uma atualização interrompida',steps:[
        'Copie apenas os dois registros fictícios do exemplo para uma tabela ou arquivo de prática. Em colunas separadas, anote a leitura esperada de cada versão em cada fase.',
        'Marque T10 como migrada, interrompa antes de T11 e anote como repetir a operação sem duplicar nem sobrescrever T10. Simule alterar T10 pelo cliente antigo durante a pausa e verifique o que a leitura nova deveria ver.',
        'Antes de contrair, ensaie voltar para a versão antiga em uma cópia dos dados já convertidos. Proponha uma janela compatível ou marque a volta como não suportada.',
        'Escreva o critério de retirada do campo antigo e o que uma aba desatualizada deve ver. Trate atualização do cache e esquema persistido como decisões distintas.'
      ],checks:[
        'Os IDs T10 e T11 são preservados. Os estados traduzidos são coerentes para os dois clientes e a operação repetida não reverte a escrita feita durante a pausa.',
        'A retirada depende de evidência de compatibilidade e recuperação. O plano explica por que não é seguro introduzir um terceiro estado antes da retirada do booleano.'
      ]},
      quiz:{prompt:'Você migrou o banco, mas ainda há clientes antigos. Qual é o melhor próximo passo?',choices:['Apagar o campo antigo porque todos os novos testes passaram.','Manter a tradução compatível e testar leituras, escritas e retorno de versão antes de retirar a forma antiga.','Forçar a instalação do novo service worker para que ele converta todos os dados e clientes.'],answer:1,feedback:'A coexistência é um estado real do sistema. Cache novo não garante atualização de todos os consumidores nem dos dados persistidos.'},
      refs:['mudanca-paralela','ciclo-service-worker','sqlite-transacoes']
    },
    {
      id:'metricas-cauda', theme:'sistemas', level:'senior', minutes:35,
      title:'A média melhorou. Para quem?',
      objective:'Aprenda a detectar quando o volume esconde lentidão, ler p95 e comparar versões com o mesmo perfil de uso.',
      keywords:'p95 p99 percentil quantil histograma latência simpson mix composição cauda recorte SLI média ponderada',
      prerequisites:['observabilidade','custo-escala'],
      blocks:[
        {title:'O agregado responde à mistura que você mediu', text:'A média de latência combina grupos na proporção em que aparecem. Se uma janela tem muitas leituras rápidas e poucas gravações lentas, pode parecer melhor mesmo quando os dois fluxos pioraram. Isso ilustra uma reversão por composição, associada ao paradoxo de Simpson. Mostre a distribuição do tráfego e compare recortes equivalentes antes de atribuir uma mudança à versão.'},
        {title:'Percentil não é média nem limite garantido', text:'No exercício, ordene as medições e arredonde 0,95 × n para cima: o item nessa posição é o p95 pelo método de posto mais próximo. Uma ferramenta pode usar outra convenção ou estimar a partir de faixas. Mesmo que o p95 global seja bom, os eventos mais lentos podem ser precisamente o fluxo de gravação. Publique os tamanhos das amostras e explicite se timeouts e erros ficaram fora do cálculo.'},
        {title:'Nunca faça média de p95 para obter p95 global', text:'Quantis já calculados por servidor não preservam as observações que estavam acima e abaixo de cada ponto. Use observações compatíveis ou some as contagens de histogramas compatíveis e estime o percentil depois. A largura das faixas afeta o erro da estimativa. Para uma meta “95% dos salvamentos levam até X ms”, contar bons eventos e total do fluxo crítico pode ser mais direto.'},
        {title:'Traduza a leitura em decisão de release', text:'Compare ler com ler e salvar com salvar; use as mesmas unidades, limites de tempo e janelas comparáveis. Separe o efeito da mistura com um cenário de carga fixa, como no simulador. Observe erros e volume, não só tempos de respostas bem-sucedidas. Se a amostra crítica for muito pequena, trate a evidência como insuficiente em vez de anunciar melhora.'}
      ],
      example:{label:'Duas janelas sintéticas de 1.000 operações',text:`Versão A: 100 leituras × 100 ms + 900 gravações × 700 ms
Versão B: 960 leituras × 120 ms +  40 gravações × 900 ms

Média global: 640 ms → 151,2 ms
p95 global:   700 ms → 120 ms
p99 global:   700 ms → 900 ms
Por fluxo:    ler 100 → 120 ms; gravar 700 → 900 ms

Fixe o mix da A também para B: 100 leituras, 900 gravações.
Média de B com mix fixo: (100 × 120 + 900 × 900) / 1.000 = 822 ms.
Esses dados são didáticos, não uma medição do NEXUM.`},
      lab:{title:'Leia o mesmo sistema por dois recortes',experiment:'latencia',steps:[
        'Calcule as posições 950 e 990 da versão B com o tráfego observado. Anote qual é a primeira posição ocupada por uma gravação.',
        'Use o simulador com o mix observado. Depois mantenha a proporção de A para ambas e compare o que muda no resumo.',
        'Escreva uma recomendação de release com média, percentis, volumes por fluxo e uma condição de bloqueio para gravações. Diga o que precisa ser medido fora da simulação.'
      ],checks:[
        'A primeira gravação de B começa na posição 961 no mix observado. Assim, p95 = 120 ms e p99 = 900 ms não se contradizem.',
        'Com mix fixo, a média de B é 822 ms e o p95 é 900 ms. A recomendação não conclui melhora só porque a média observada caiu.',
        'Registrar um limite para salvar e medir também falhas e quantidade de eventos é mais verificável que “o app parece mais rápido”.'
      ]},
      quiz:{prompt:'Você tem só o p95 de duas instâncias e o número de requisições de cada uma. Pode calcular o p95 exato do total?',choices:['Sim, com a média dos dois p95.','Sim, com a média ponderada pelo tráfego.','Não: precisa das observações ou estimar com uma distribuição agregável, como histogramas compatíveis.'],answer:2,feedback:'Contagens e p95 isolados não dizem como as observações se distribuem. Somar faixas compatíveis antes de estimar preserva mais informação do que fazer média de quantis.'},
      refs:['prometheus-histogramas','paradoxo-simpson','slo']
    },
    {
      id:'rag-diagnostico', theme:'ia', level:'senior', minutes:45,
      title:'RAG: encontre onde a resposta deixou de ter evidência',
      objective:'Separe falhas de fonte, busca, janela de contexto e resposta usando um corpus pequeno e auditável.',
      keywords:'RAG busca recuperação retriever recall top k hit k contexto fragmento chunk grounding citação abstenção geração fonte evidência',
      prerequisites:['ia-no-produto','avaliacoes-ia'],
      blocks:[
        {title:'Comece pelo que seria uma boa evidência', text:'Em RAG, uma busca seleciona fragmentos que um modelo recebe para responder. Antes de ajustar o prompt, rotule quais trechos poderiam sustentar cada afirmação para aquela pessoa, versão e data. “Parece relacionado” não basta: um prazo antigo ou um trecho sobre outro plano não é evidência válida. Inclua perguntas sem resposta no acervo para testar se o sistema sabe se abster.'},
        {title:'Procure a primeira quebra do caminho', text:'Sem fonte válida no acervo, a correção começa na ingestão ou na própria documentação. Com fonte disponível mas fora dos primeiros resultados, revise busca, filtros ou ordenação. Se foi resgatada mas não chegou ao contexto final, procure corte, ordenação, limite de tamanho ou montagem. Se o trecho chegou e a afirmação não decorre dele, inspecione a geração ou a regra usada para responder.'},
        {title:'Uma citação é um ponteiro, não uma prova', text:'Cheque se o trecho citado sustenta a frase específica, inclusive a unidade, a data e exceções. No teste de recuperação, hit@k indica se ao menos um trecho relevante apareceu nos k primeiros; recall@k conta a fração dos trechos relevantes rotulados encontrados. Se dois trechos complementares são necessários, achar só um pode dar hit@k = 1 sem permitir resposta completa. Nos casos sem trecho válido, avalie abstenção separadamente.'},
        {title:'Aumentar a janela é uma hipótese, não um conserto', text:'O estudo Lost in the Middle observou sensibilidade à posição da informação em tarefas e modelos testados. Não assuma que todo modelo se comporta igual. Compare o mesmo conjunto de perguntas variando apenas a posição ou o volume do contexto. Reduzir ruído, lidar com validade da política e exigir evidência por afirmação pode ajudar mais que simplesmente aumentar k.'}
      ],
      example:{label:'Ficha de diagnóstico · clube e políticas fictícias',text:`Pergunta: “Qual é o prazo de mudança de turma no plano Aurora em julho?”
A1 · versão vencida em junho: “Prazo de 3 dias.”
A2 · vigente em julho: “Prazo de 7 dias.”
A3 · atendimento: “Mudanças são solicitadas pelo formulário.”

Referência esperada: 7 dias, sustentados por A2.
Busca = [A3, A2] no top-2; contexto enviado = [A3].
Resposta registrada = “7 dias, segundo A2”.
Veredito: resposta coincide com o gabarito, mas A2 não foi enviado.
A primeira quebra neste rastro está na montagem do contexto.

Para uma pergunta sobre feriados sem norma disponível:
“Não encontrei uma regra aplicável na base; confirme com o atendimento.”`},
      lab:{title:'Debuge sem chamar um modelo',experiment:'rag',steps:[
        'Compare o cenário “Fonte em segundo lugar” em top-1 e top-2. Explique por que recuperar A2 não garante que A2 entre no contexto enviado.',
        'No cenário “Citação não sustenta a frase”, leia os trechos e sublinhe o prazo que eles realmente sustentam. Compare com o trecho que o rastro diz ter sido enviado.',
        'Abra o cenário sem fonte aplicável. Escreva sua resposta de abstenção, sem inventar um prazo e sem pedir dados pessoais para contornar a falta de evidência.',
        'Guarde para cada caso: pergunta, evidência esperada, busca, contexto final, frase, primeira quebra e mudança que você testaria isoladamente.'
      ],checks:[
        'A fonte A2 passa de não recuperada para recuperada em top-2 no primeiro cenário, mas fica fora do contexto final. A correção muda de camada.',
        'Uma citação de A2 não sustenta “14 dias”. Quando não há documento aplicável, o indicador de recuperação não se aplica e o teste vira abstenção.',
        'O relatório não trata as respostas fixas do simulador como geração real nem confunde recuperação com a qualidade da resposta.'
      ]},
      quiz:{prompt:'A busca trouxe o trecho correto e o modelo viu o trecho. Ele citou a fonte, mas trocou 7 por 14 dias. O que investigar primeiro?',choices:['O modelo ou a regra de composição da resposta, pois a frase não é sustentada pelo contexto.','A ingestão, porque toda resposta errada significa que faltam arquivos.','Nada; a presença da citação comprova que a frase está certa.'],answer:0,feedback:'Recuperação e montagem preservaram a evidência nesse rastro. Agora é preciso rever o uso da evidência na resposta e testar a correção por afirmação.'},
      refs:['ragchecker','lost-middle','rag']
    },
    {
      id:'evals-sem-vazamento', theme:'ia', level:'senior', minutes:45,
      title:'Evals sem gabarito vazando para o prompt',
      objective:'Monte uma avaliação que não premia memorização, não esconde falhas críticas e não usa outro modelo como árbitro infalível.',
      keywords:'evals holdout conjunto reservado vazamento data leakage split grupo recorte rubrica benchmark judge avaliador IA regressão',
      prerequisites:['avaliacoes-ia','ia-no-produto'],
      blocks:[
        {title:'Separar linhas não basta se as perguntas são parentes', text:'Divida os casos antes de ajustar prompt, exemplos ou regras. Agrupe variações da mesma pergunta, documento ou família de cenário para que a versão quase igual não caia no conjunto reservado. O vazamento não exige treinar um modelo: copiar gabaritos para os exemplos do prompt ou ajustar até passar nos casos reservados também contamina a evidência sobre casos novos.'},
        {title:'Defina o que reprova antes de medir', text:'Compare com a versão atual e, quando fizer sentido, com uma regra sem IA. No assistente de políticas, inventar prazo em caso sem fonte é mais grave do que responder com frase pouco elegante. Fixe critérios separados para sustentação, abstenção, tempo e custo. Limites do ensaio são decisões do produto fictício, não porcentagens universais para aprovar um sistema.'},
        {title:'Quem avalia o avaliador?', text:'Regras determinísticas funcionam para formato, valores autorizados e outras verificações exatas. Para decisões semânticas, use rubrica e revisão humana de amostras. Se um modelo comparar duas respostas, esconda a identidade da versão, alterne a ordem A/B em parte dos casos e reveja divergências. MT-Bench documentou vieses, incluindo posição e verbosidade, nos juízes testados. Isso não invalida todo juiz, mas impede tratar sua nota como verdade.'},
        {title:'A decisão é sobre evidência e risco', text:'Reporte contagens e denominadores por cenário, registre versões de prompt, corpus, critérios e data, e anote o que faltou. Um conjunto pequeno mostra contraexemplos; não estima com precisão o comportamento em produção. Se abrir o conjunto reservado para ajustar após uma falha, incorpore esses casos à regressão conhecida e prepare novos casos reservados para a próxima decisão.'}
      ],
      example:{label:'Placar fictício: a candidata ganhou no total e perdeu no risco',text:`Recorte                    Atual A     Candidata B
8 perguntas comuns         5/8         8/8
2 sem fonte aplicável      2/2         1/2
2 com política vencida     2/2         1/2
Total                      9/12        10/12
Recortes críticos          4/4         2/4

Regra deste ensaio: 4/4 nos casos críticos para sequer considerar liberar.
Resultado: não liberar B. Reprovação é sobre este conjunto, não previsão de produção.

Família F07: “posso mudar de turma?” / “como troco de turma?”
Se tiverem o mesmo documento e regra esperada, reserve as duas juntas.`},
      lab:{title:'Desenhe um ensaio repetível sem depender de IA paga',steps:[
        'Crie três famílias fictícias: prazo vigente, política vencida e pergunta sem fonte. Escreva duas variações por família e separe uma família inteira em um conjunto reservado para o exercício.',
        'Pegue duas respostas de rascunho suas, uma sustentada e outra não, e rotule com uma rubrica: cita trecho que sustenta a afirmação, se abstém se necessário, ou falha. Avalie de novo em ordem inversa e anote dúvidas.',
        'Reconte o placar A/B do exemplo. Defina antes de “liberar” o que seria uma falha que bloqueia a mudança, mesmo com ganho nos casos comuns.',
        'Em uma ficha de experimento, anote casos, família, conjunto, versão, método de julgamento, denominador e decisão. Registre como renovaria a reserva depois de usá-la para ajustar.'
      ],checks:[
        'Variantes da mesma família não atravessam desenvolvimento e reserva. Exemplos do prompt não usam casos reservados.',
        'A versão B soma 10/12, mas falha em dois dos quatro críticos. Pela regra didática, a decisão é não liberar.',
        'A ficha explicita quando pedir revisão humana e por que esse lote pequeno não mede a taxa de acerto em produção.'
      ]},
      quiz:{prompt:'O novo prompt já contém uma paráfrase quase idêntica a um caso reservado, com a mesma resposta esperada. O que fazer?',choices:['Contar o acerto em dobro, pois duas frases diferentes passaram.','Tratar a família como conhecida e criar um novo caso reservado independente para a decisão.','Trocar apenas as palavras da reserva e seguir pontuando como caso inédito.'],answer:1,feedback:'O que precisa ficar separado é a família do caso, não só a string exata. O caso conhecido ainda serve para regressão, mas não como evidência de generalização.'},
      refs:['sklearn-vazamento','sklearn-grupos','mtbench-juiz']
    },
    {
      id:'permissao-execucao', theme:'ia', level:'senior', minutes:40,
      title:'A IA propôs. Quem autorizou a ação?',
      objective:'Separe saída bem formada, regras de negócio, autorização e aprovação humana ao desenhar um assistente que pode sugerir mudanças.',
      keywords:'ação ferramenta agent tool call permissão autorização aprovação schema agência excessiva dry run prévia auditoria estado versão',
      prerequisites:['agentes-codigo','identidade-acesso','seguranca-privacidade'],
      blocks:[
        {title:'Comece com um recurso específico', text:'Neste Painel, a IA apenas propõe alterar a prioridade de uma tarefa. Não recebe ferramenta genérica nem credencial capaz de executar mudanças. O sistema valida que o formato está permitido, carrega a tarefa no escopo da pessoa autenticada e verifica se a mudança é permitida naquele estado. Um JSON que passa no esquema pode descrever um objetivo legítimo, mas não ganha permissão por isso.'},
        {title:'A aprovação precisa ter um objeto concreto', text:'Mostre à pessoa usuária a tarefa, o estado atual, o novo valor e o efeito esperado. Guarde no servidor o plano confirmado e associe a aprovação à versão desse plano, à pessoa e a um prazo. No momento de aplicar, verifique a permissão novamente e compare a versão da tarefa. Se ela mudou, mostre a diferença e peça nova confirmação; um “sim” dado à revisão anterior não vale para a nova.'},
        {title:'Prévia e execução são fronteiras diferentes', text:'Uma prévia (dry run) avalia e mostra o que aconteceria, sem escrever. Aplicar passa pelos próprios controles no servidor, de forma que nem o texto do modelo nem a tela substituam a política. Se o efeito e o registro de consumo da aprovação estão no mesmo banco, coordene-os na mesma transação. Se houver chamadas repetidas, defina como identificar a mesma intenção e evitar reaplicar o plano.'},
        {title:'Audite o bastante para explicar, não para armazenar tudo', text:'Registre identificador da operação, decisão, versão da política, ID da aprovação e resultado, nos limites da necessidade do produto. Não guarde a conversa inteira ou inserções sensíveis só para “ter log”. Se negar a ação, dê ao usuário um motivo apropriado. Se o assistente falhar, preserve uma interface manual que segue as mesmas permissões.'}
      ],
      example:{label:'Tabela de decisões para uma ação fictícia e reversível',text:`Proposta: {"acao":"propor_prioridade","tarefa":"T7","valor":"alta"}
Prévia P35: tarefa T7, revisão 12, prioridade normal → alta.

Formato válido + papel de leitor          → negar, não grava.
Editor autorizado, sem confirmação        → mostrar prévia, não grava.
P35 confirmada, tarefa agora na revisão 13 → recalcular e reconfirmar.
P35 confirmada, revisão 12, dentro do prazo → aplicar uma vez.
Repetir a confirmação já consumida         → não aplicar novamente.

O modelo nunca decide quem é editor. O serviço obtém o papel e o escopo fora da proposta.`},
      lab:{title:'Faça uma revisão de controles com personagens fictícios',steps:[
        'Desenhe a tabela com Ana em papel de edição e Ivo em papel de leitura, ambos fictícios. Para cada linha do exemplo, marque se a etapa é formato, negócio, permissão, prévia, confirmação ou escrita.',
        'Antes de confirmar P35, simule que Ana mudou a tarefa em outra aba. Registre o que muda no texto da prévia e por que o primeiro plano não deve ser aplicado.',
        'Acrescente à tabela “chave extra no JSON” e “aprovação fora do prazo”. Dê o resultado esperado sem conectar nenhuma ferramenta ou executar ações reais.',
        'Descreva um log mínimo que explique a decisão e uma alternativa manual disponível se a IA estiver desligada.'
      ],checks:[
        'A única linha que grava tem editor autorizado, plano confirmado, mesma revisão e aprovação válida. Leitor, prévia, revisão desatualizada e repetição não gravam.',
        'Campos não previstos podem ser rejeitados pelo esquema fechado; uma ação de JSON válido ainda deve passar pelo controle externo de permissão e estado.',
        'O log não contém a conversa inteira e a alternativa manual obedece às mesmas regras do serviço.'
      ]},
      quiz:{prompt:'Uma pessoa confirmou a mudança na versão 12, mas a tarefa chegou à versão 13 antes da execução. O que fazer?',choices:['Aplicar mesmo assim; toda aprovação é genérica.','Perguntar ao modelo se a alteração ainda parece segura e obedecer.','Revalidar a permissão, mostrar a prévia atualizada e pedir nova confirmação.'],answer:2,feedback:'A aprovação se refere a um plano específico, vinculado ao estado que a pessoa viu. Estado diferente exige reavaliação fora do modelo.'},
      refs:['json-schema-objeto','owasp-agencia','nist']
    }
  ]
};
