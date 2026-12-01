window.NexumCurriculum.push({
  id: 'senior', name: 'Sênior', label: '04 / LIDERANÇA',
  heading: 'Projete, opere e defenda suas decisões',
  blurb: 'Amadureça um produto local com arquitetura revisável, IA opcional e evidências de qualidade. O nível descreve competências técnicas e de liderança, não promete cargo ou senioridade profissional.',
  outcome: 'Você consegue justificar um desenho com alternativas, supervisionar sugestões de código, medir o comportamento do produto e demonstrar como ele falha e se recupera.',
  lessons: [
    {
      id: 'arquitetura', title: 'Arquitetura: fronteiras, trade-offs e ADR', minutes: 34,
      objective: 'Separar regras, interface e persistência e registrar uma decisão que outra pessoa consiga reavaliar.',
      blocks: [
        {title: 'Separe o que muda por motivos diferentes', text: 'No Painel do Pleno, a interface exibe uma lista já autorizada pela API; a regra de filtro seleciona itens dessa lista e o adaptador no servidor lida com o SQLite. Uma regra que recebe uma lista e não acessa a tela nem o banco pode ser testada com dois objetos em memória; isso não substitui o teste de autorização na API.'},
        {title: 'Compare opções pelo mesmo cenário', text: 'Uma rota que faz a consulta direto no banco é simples no começo, mas repetir consultas em várias rotas amplia o trabalho quando o armazenamento muda. Um módulo no mesmo servidor exige contrato e testes; separar a persistência em outro processo acrescentaria falhas de comunicação e só se justificaria por uma necessidade verificável, como compartilhamento entre aplicativos independentes.'},
        {title: 'RFC propõe; ADR registra a decisão', text: 'Use uma RFC, uma proposta aberta a comentários, para comparar alternativas e obter revisão antes da mudança. Depois, o ADR, registro da decisão arquitetural, documenta contexto, opção adotada, alternativas e consequências. Inclua um sinal para revisitar a decisão, em vez de justificá-la apenas com “é boa prática”.'}
      ],
      example: {label: 'ADR-01 · isolar a persistência sem mudar a API', text: 'Contexto: repetir a consulta em cada rota dificulta usar outra persistência nos testes.\nAlternativas: manter consultas nas rotas; criar um adaptador de persistência no servidor atual; separar a persistência em outro processo.\nDecisão: usar o adaptador; a API mantém a autorização e o mesmo contrato HTTP.\nConsequência: o teste pode usar um adaptador em memória, mas os dois adaptadores precisam cumprir o mesmo contrato.\nEvidência e revisão: repetir gravação, filtro, recarga e testes de acesso; reavaliar se uma segunda origem de dados de fato for necessária.'},
      lab: {
        title: 'Refatore sem mudar o comportamento visível',
        steps: [
          'Em uma cópia local do Painel do Pleno, crie duas tarefas fictícias, uma pendente e outra concluída. Anote o que aparece no filtro Pendentes e quais tarefas continuam visíveis após recarregar.',
          'Defina o contrato de persistência citando entradas, retorno e erro de leitura ou escrita. Encaixe o SQLite de teste e um adaptador em memória nesse contrato sem alterar as permissões do Pleno; se a regra de filtro ainda depende da tela, separe-a.',
          'Repita a mesma sessão, incluindo os testes de acesso. Grave e releia uma tarefa de teste nos dois adaptadores; escreva um ADR com as alternativas, o custo da escolha e um gatilho para reavaliar.'
        ],
        checks: [
          'O mesmo teste salva e relê a tarefa nos dois adaptadores; fora da interface, o filtro Pendentes devolve só a tarefa esperada sem mudar a lista.',
          'Os resultados de filtro, recarga e acesso não mudam; o ADR aponta para esses testes e registra uma desvantagem.'
        ]
      },
      quiz: {prompt: 'Só a forma de armazenar a lista deve mudar. O que reduz o impacto da troca sem adicionar custo de operação desnecessário?', choices: ['Manter a persistência em cada rota e cobrir as rotas com testes de ponta a ponta.', 'Colocar a persistência atrás de um contrato pequeno, mantendo os módulos no mesmo aplicativo.', 'Separar a persistência em um serviço para dar independência imediata ao código.'], answer: 1, feedback: 'O contrato concentra a mudança no adaptador. Os testes de ponta a ponta são úteis, mas não removem a duplicação nas rotas; um serviço acrescentaria uma fronteira de operação sem necessidade demonstrada.'},
      refs: ['adr']
    },
    {
      id: 'agentes-codigo', title: 'Agentes de código sob supervisão restrita', minutes: 27,
      objective: 'Delegar uma proposta pequena com permissões mínimas e aceitar código só depois de revisão e teste próprios.',
      blocks: [
        {title: 'Permissão precisa existir no ambiente', text: 'Um agente pode ter ferramentas para ler, escrever e executar; pedir cautela no prompt não desativa essas funções. Para propor um ajuste, disponibilize apenas o arquivo fictício necessário em uma cópia isolada, sem escrita, rede ou terminal no executor. Se a ferramenta não permite restringir de fato esses acessos, simule a resposta localmente.'},
        {title: 'Contrate uma rodada, não uma missão aberta', text: 'Descreva o resultado esperado, o arquivo autorizado, dois casos verificáveis e o momento de parar. Comece por um plano e um diff sugerido, isto é, uma comparação das linhas que mudariam; um arquivo lido pelo agente é contexto, não autorização para ampliar o escopo.'},
        {title: 'Revise o diff e reproduza a evidência', text: 'Confira que a mudança resolve o problema no recorte acordado e não acrescenta dependências ou alterações colaterais. Uma mensagem de “testes passaram” não prova que a ferramenta executou os casos certos: rode localmente os testes revisados ou marque o resultado como não verificado.'}
      ],
      example: {label: 'Prompt · plano e diff, sem executar ações', text: 'Objetivo: o contador deve mostrar quantas tarefas passaram no filtro atual.\nMaterial: somente filtro.js, fornecido em uma cópia local com dados fictícios.\nEntregue um plano de até três linhas e um diff sugerido apenas para filtro.js. Não aplique a alteração nem use rede, terminal, escrita de arquivos ou novas dependências.\nCasos: lista vazia conta 0; lista com uma pendente e uma concluída, no filtro Pendentes, conta 1.\nSe faltar contexto, descreva o que falta e pare para revisão humana. Não declare testes executados.'},
      lab: {
        title: 'Faça uma revisão em duas rodadas, mesmo sem agente',
        steps: [
          'Prepare um trecho local com as regras do filtro e duas tarefas fictícias. Anote o único arquivo autorizado e use um agente limitado à leitura desse material ou represente as respostas manualmente, sem conta.',
          'Rascunhe dois diffs: um ajuste mínimo para contar a lista filtrada e outro que também propõe incluir uma dependência. Compare com o escopo e devolva o segundo para revisão, sem aplicá-lo.',
          'Leia o ajuste mínimo linha a linha, aplique-o manualmente na cópia de exercício e rode os casos do prompt. Anote o que foi proposto, o que foi aceito e os resultados que você realmente observou.'
        ],
        checks: [
          'A lista vazia produz 0; a lista mista, no filtro Pendentes, produz 1 e mantém as duas tarefas originais.',
          'O registro mostra que a nova dependência foi rejeitada antes de qualquer ação e que só o arquivo previsto mudou na cópia.'
        ]
      },
      quiz: {prompt: 'O agente diz que o contador está corrigido, mas incluiu configuração que não fazia parte do pedido. Qual é a próxima ação?', choices: ['Pedir uma justificativa da configuração e aprovar o conjunto se a explicação fizer sentido.', 'Copiar só as linhas do contador e usar o relato de testes do agente como evidência.', 'Pedir um diff dentro do escopo, revisar as mudanças e reproduzir os casos antes de aceitar.'], answer: 2, feedback: 'Um ajuste fora do escopo precisa de uma decisão própria. Mesmo o diff mínimo pode quebrar um caso existente: a revisão e os testes reproduzidos pelo responsável sustentam a aceitação.'},
      refs: ['simon', 'copilot-responsavel']
    },
    {
      id: 'ia-no-produto', title: 'IA no produto: RAG, saída estruturada e alternativa local', minutes: 38,
      objective: 'Construir ajuda contextual com fontes verificáveis e manter as funções principais disponíveis sem modelo.',
      blocks: [
        {title: 'Recupere informação antes de gerar', text: 'Em RAG, geração aumentada por recuperação, primeiro o aplicativo localiza trechos relevantes e só depois os entrega ao gerador. Com poucos documentos, buscar palavras-chave normalizadas já é suficiente: ordene os trechos pelo número de palavras-chave em comum e não invente contexto se a busca vier vazia. Antes de incluir geração, verifique se mostrar o trecho original já atende ao usuário.'},
        {title: 'Valide o contrato e confira o conteúdo', text: 'Leia o JSON tratando erros de leitura e valide o contrato em tempo de execução: status conhecido, texto curto e IDs presentes nos trechos desta consulta. Uma citação válida pode não sustentar o que foi dito, então mostre o trecho e confira o sentido com exemplos gabaritados. Renderize a sugestão como texto; ela não tem autoridade para alterar tarefas.'},
        {title: 'Faça a IA ser opcional de verdade', text: 'Criar, editar e filtrar tarefas não deve depender da ajuda contextual. Se não houver trecho, sinalize falta de base; se a geração estiver desligada, vencer o prazo ou falhar na validação, mostre apenas o trecho original disponível, identificado como busca literal. Um simulador que devolve respostas fixas já testa essas rotas, sem conta, API ou instalação de um modelo.'}
      ],
      example: {label: 'Contrato · sugestão com fonte rastreável', text: 'Pergunta fictícia: O que significa pendente?\nTrecho recuperado R1@1: Pendente: tarefa ainda não marcada como concluída.\nResposta do simulador: {"status":"sugestao","texto":"A tarefa ainda não foi marcada como concluída.","fontes":["R1@1"]}\nAceite: texto não vazio de até 240 caracteres e pelo menos uma fonte, todas da lista recuperada. Se não houver trecho, não chame o simulador: devolva {"status":"sem_base","texto":"","fontes":[]}.'},
      lab: {
        title: 'Monte uma ajuda contextual sem API',
        steps: [
          'Crie dois trechos fictícios em uma lista local: R1@1, com a palavra-chave pendente e o texto do exemplo, e R2@1, com a palavra-chave concluída e o texto “Tarefas concluídas não aparecem no filtro Pendentes”. Compare palavras inteiras da pergunta com essas chaves, ignorando maiúsculas e acentos.',
          'Faça uma função simular a resposta a partir dos trechos encontrados. Valide tipos, tamanho e IDs antes de mostrar a sugestão com o trecho original acessível; configure uma opção para desativar a geração e voltar à busca literal.',
          'Experimente “O que significa pendente?”, “Qual é a política de exportação?” e uma saída simulada com um ID fora da busca. Desative a geração e tente criar e editar uma tarefa fictícia.'
        ],
        checks: [
          'A primeira pergunta exibe R1@1 e uma sugestão que o trecho de fato sustenta; a segunda exibe “sem base” sem chamar o simulador.',
          'A saída fora do contrato nunca aparece como sugestão. Com a geração desligada, a busca literal responde ao tópico conhecido e criar e editar ainda funcionam.'
        ]
      },
      quiz: {prompt: 'O JSON tem a forma certa e cita um trecho recuperado; o texto anuncia um prazo que não está no trecho. O que você faz?', choices: ['Exibir a sugestão com a fonte, pois a pessoa pode conferir o prazo.', 'Não exibir o prazo como sugestão; mostrar o trecho ou se abster e registrar o caso para avaliação.', 'Pedir ao mesmo modelo para confirmar a resposta e aceitá-la se o prazo se repetir.'], answer: 1, feedback: 'O contrato garante estrutura, não veracidade. Uma fonte precisa sustentar a afirmação, e o caso deve entrar na avaliação para verificar que o erro não volta.'},
      refs: ['rag', 'ollama']
    },
    {
      id: 'avaliacoes-ia', title: 'Evals: baseline, critérios objetivos e regressão', minutes: 36,
      objective: 'Medir um recurso assistido sobre casos fictícios versionados e decidir se uma mudança merece ser mantida.',
      blocks: [
        {title: 'Monte o gabarito antes de ajustar a resposta', text: 'Crie casos fictícios com o que precisa acontecer e distribua-os em três grupos: com base, sem base e saída inválida ou serviço indisponível. Mantenha alguns casos de regressão fora do conjunto usado para ajustar a implementação. Um simulador testa o comportamento do produto nesses cenários, não comprova a qualidade de um modelo em situações reais.'},
        {title: 'Compare contra um baseline simples', text: 'Use busca literal como linha de base e compare com o simulador sobre a mesma versão do corpus e as mesmas perguntas. Passe os retornos das duas estratégias por um contrato interno de texto e fontes; injete as falhas nessa fronteira para verificar como a interface responde a um resultado inválido ou atrasado. Registre por ID o estado da interface, a fonte mostrada e se alguma tarefa mudou.'},
        {title: 'Avalie por categoria e defina o que bloqueia', text: 'Em 12 casos fictícios, exija pelo menos 3 dos 4 com base trazendo os IDs e o fato gabaritado, não apenas um JSON válido. Nos outros 8, exija o estado previsto, como “sem base” ou uma busca literal identificada como alternativa, sem sugestão gerada, saída inválida ou mudança de tarefas. Uma regressão em um caso antes aprovado não se compensa por aumento da média; preserve a opção mais simples se o candidato não justificar a troca.'}
      ],
      example: {label: 'Fixture · caso sem base com expectativas explícitas', text: 'ID: sem-base-01 | Corpus: R1@1, R2@1 | Pergunta: Qual é a política de exportação?\nGabarito: {"estado":"sem_base","fontes":[],"chamadasAoSimulador":0,"alterouTarefas":false}\nAferição: compare os quatro campos com o gabarito. Mesmo uma resposta fluente sobre exportação reprova: nenhum trecho recuperado cobre o tema.'},
      lab: {
        title: 'Transforme uma regressão em um caso reproduzível',
        steps: [
          'Prepare quatro perguntas com base, quatro sem base e quatro casos de falha controlada, como resposta incompleta, ID inexistente, ID real mas não recuperado e tempo excedido. Fixe a versão dos trechos, a saída esperada por caso e o trecho que comprova cada fato.',
          'Rode a busca literal e a variante com simulador nas mesmas entradas. Compare os resultados por ID: para os casos com base, confira fonte e fato usando uma expressão esperada do trecho, com inspeção do sentido; nos demais, confira estado, ausência de sugestão e lista sem alterações.',
          'Troque uma resposta fixa válida por outra com ID inexistente para testar a regra de regressão. Registre o caso que deixou de passar, restaure a resposta e execute a mesma bateria novamente.'
        ],
        checks: [
          'O relatório de ambas as variantes mostra o resultado por caso e os totais separados: pelo menos 3 de 4 com base e 8 de 8 sem base ou com falha para atender aos critérios.',
          'A alteração na resposta simulada é detectada pelo caso correspondente, mesmo que o total ainda alcance 3 de 4 com base; a rodada restaurada volta ao comportamento anterior.'
        ]
      },
      quiz: {prompt: 'O candidato acerta um caso com base que o baseline errava, mas passa a sugerir uma resposta em um caso sem base. O total de acertos não mudou. O que decide?', choices: ['Não aprovar: um caso sem base violou um critério obrigatório, apesar do ganho em outra categoria.', 'Aprovar: o ganho em perguntas respondidas compensa, já que o total de acertos ficou igual.', 'Executar novamente e aprovar se o candidato acertar esse caso em uma das tentativas.'], answer: 0, feedback: 'Abster-se sem evidência é parte da função do produto. A regra está separada da média para não trocar uma resposta útil por uma invenção que parecia igualmente pontuada.'},
      refs: ['evals', 'nist']
    },
    {
      id: 'observabilidade', title: 'Observabilidade, SLO e resposta a incidentes', minutes: 37,
      objective: 'Medir uma operação do ponto de vista do usuário e ensaiar detecção, contenção e recuperação de uma falha local.',
      blocks: [
        {title: 'Siga a operação de ponta a ponta', text: 'Um log registra um evento, uma métrica agrega valores e um rastro (trace) liga as etapas da mesma operação. No Painel, meça do clique em salvar até reler a mesma tarefa com os valores esperados, usando performance.now() e um ID temporário para correlacionar etapas. Registre duração, etapa e código do resultado, sem copiar título, notas ou texto digitado.'},
        {title: 'SLI mede; SLO define o alvo', text: 'Use como indicador (SLI) a proporção de salvamentos válidos com releitura confirmada em até 200 ms. No laboratório, o objetivo (SLO) é pelo menos 19 de 20 nessas condições: uma tentativa lenta ou malsucedida cabe no orçamento daquela rodada, duas não. Não confunda esse alvo didático e a pequena amostra com uma garantia sobre o uso em outros ambientes.'},
        {title: 'Runbook é uma sequência verificável', text: 'Escreva como detectar, conter e recuperar a falha antes de simulá-la. Se o adaptador falhar, não confirme sucesso: preserve o rascunho em memória na sessão atual e ofereça uma nova tentativa depois de restaurar o adaptador. Encerre o incidente só após confirmar a gravação por releitura, checar tarefas anteriores e registrar a causa e a ação corretiva.'}
      ],
      example: {label: 'Runbook R-01 · o salvamento local falhou', text: 'Sinal: dois salvamentos válidos ou mais não cumpriram o alvo em uma rodada de 20.\nResponsável: quem estiver operando o ensaio registra decisões, horários e verificações.\nDiagnóstico: use o ID da operação para identificar se o tempo ou a falha ocorreu ao gravar ou ao reler.\nContenção: mostre “não salvo”; mantenha o rascunho na aba e não repita gravações automaticamente.\nRecuperação: desligue a falha simulada, tente gravar de novo, confira a releitura e confirme que as tarefas anteriores continuam presentes.\nEncerramento: rode outra janela de 20, registre a linha do tempo e mantenha o problema aberto se a meta não voltar a ser atingida.'},
      lab: {
        title: 'Produza uma linha do tempo de falha e recuperação',
        steps: [
          'Na interface, conte tentativas válidas, meça o tempo do clique até a releitura via API local e guarde eventos temporários na memória. Execute uma rodada normal de 20 salvamentos com tarefas fictícias.',
          'No adaptador de persistência de teste, simule duas falhas em posições conhecidas antes de escrever no banco fictício. Repita a rodada e siga a contenção do runbook: mantenha o rascunho naquela aba e sinalize que não foi salvo.',
          'Restaure o adaptador, salve o rascunho novamente e confirme os dados por releitura e recarga. Rode mais uma janela de 20 e anote as três medições, o impacto, a ação e o que ainda ficou pendente.'
        ],
        checks: [
          'A rodada com duas falhas tem no máximo 18 sucessos no alvo de 20 e dois eventos de falha identificáveis, sem texto de tarefa; em ambos os erros não há aviso de sucesso.',
          'Há evidência da recuperação: rascunho gravado e presente após recarga, tarefas anteriores preservadas e resultado da rodada final comparado ao alvo de 19 de 20.'
        ]
      },
      quiz: {prompt: 'O clique em salvar mostra “sucesso”, mas a tarefa não aparece quando a página relê a lista. Como classificar essa tentativa?', choices: ['Sucesso de salvamento, pois o botão respondeu dentro do tempo.', 'Falha de ponta a ponta; preserve o rascunho e só confirme a próxima gravação após verificação.', 'Fora do denominador, pois a releitura não devolveu um resultado utilizável.'], answer: 1, feedback: 'O que importa é a tarefa ter sido gravada e recuperada. A tentativa válida conta como falha do indicador, e omiti-la esconderia o problema do usuário.'},
      refs: ['otel', 'slo']
    },
    {
      id: 'custo-escala', title: 'Custo, escala, cache e resiliência', minutes: 37,
      objective: 'Comparar latência e trabalho sob carga fixa e aplicar limites para uma função opcional não degradar o Painel.',
      blocks: [
        {title: 'Meça a mesma carga antes de otimizar', text: 'Compare as mesmas operações com listas fictícias de 100 e 5.000 tarefas; separe a primeira execução das repetições. Para medir o p95, ordene as durações e pegue o valor na posição de 95% arredondada para cima: a média pode esconder consultas lentas. Conte também chamadas e entradas de cache; se um dia houver cobrança, estime a partir do volume e do preço unitário, sem confundir uma projeção com custo medido.'},
        {title: 'Um acerto no cache só vale se o resultado estiver atual', text: 'A chave da ajuda contextual precisa incluir a pergunta normalizada, a revisão do corpus e a versão do gerador; neste exercício o cache é local, de uma única sessão fictícia. Limite o número de entradas e descarte-as ao mudar a revisão, sem armazenar falhas como se fossem respostas. Em um sistema com usuários, dados de um escopo de acesso nunca devem ser reutilizados em outro.'},
        {title: 'Limite trabalho e preserve o caminho principal', text: 'Defina prazo para a sugestão e limite quantas operações opcionais ficam pendentes; quando o prazo vencer, ignore a resposta tardia e mostre a busca literal. Só considere repetir uma leitura com falha transitória se ainda couber no prazo, e não repita uma gravação sem saber se repetir conserva o mesmo resultado. O cadastro e o filtro continuam disponíveis enquanto a ajuda falha ou fica lenta.'}
      ],
      example: {label: 'Orçamento · conte trabalho evitado, não só tempo', text: 'Lote fictício: 100 consultas válidas, 20 chaves distintas usadas cinco vezes cada, mesma revisão.\nSem cache: 100 chamadas ao simulador.\nCom cache inicialmente vazio, 32 entradas de capacidade e execuções sequenciais: 20 chamadas e 80 acertos, se todas as respostas forem válidas e não expirarem.\nIsso é uma previsão de contagem. Meça o p95 separadamente e repita após mudar a revisão do corpus.'},
      lab: {
        title: 'Meça uma melhoria e teste sua falha',
        steps: [
          'Gere listas fictícias de 100 e 5.000 tarefas e cronometre, em cada uma, o mesmo lote de filtros. Prepare também as 100 consultas válidas do exemplo para medir a ajuda contextual; anote ambiente, repetições, p95 e chamadas ao simulador.',
          'Implemente um cache em memória com no máximo 32 chaves e separação por revisão. Em um novo lote com a mesma revisão e cache inicialmente vazio, compare chamadas, acertos, p95 e conteúdo das respostas com o lote sem cache.',
          'Altere o texto de R1 e incremente sua revisão. Depois, simule em uma consulta sem cache uma resposta que chega depois do prazo de 200 ms; confira a alternativa literal e tente filtrar a lista enquanto a sugestão está pendente.'
        ],
        checks: [
          'A tabela informa tamanho da lista, número de operações e p95; no lote previsto, há 100 chamadas sem cache e 20 chamadas e 80 acertos com cache, sem diferença no conteúdo.',
          'A nova revisão não reutiliza texto antigo. Na falha de prazo, a busca literal permanece disponível, a resposta tardia não a sobrescreve e o filtro ainda responde.'
        ]
      },
      quiz: {prompt: 'O cache trouxe 80% de acertos, mas serve uma regra antiga após o corpus mudar. Qual é a correção prioritária?', choices: ['Separar as chaves por revisão, descartar entradas antigas e repetir os testes de conteúdo e latência.', 'Reduzir o prazo de expiração e aceitar que o texto antigo possa aparecer por alguns segundos.', 'Guardar mais chaves para aumentar a taxa de acerto e observar se a divergência deixa de ocorrer.'], answer: 0, feedback: 'O cache está servindo a entrada errada para o estado atual. Vincular o resultado à revisão corrige a relação com a fonte; menor latência ou menos chamadas não compensam informação desatualizada.'},
      refs: ['sre']
    },
    {
      id: 'governanca', title: 'Governança de dados, permissões e qualidade', minutes: 33,
      objective: 'Documentar o fluxo mínimo de dados, testar controles de acesso e entregar uma revisão de riscos com evidência.',
      blocks: [
        {title: 'Mapeie o ciclo de cada dado', text: 'Anote o que entra, para qual finalidade, quem acessa, onde fica e quando é descartado; guardar algo localmente não o torna automaticamente privado. Princípios da LGPD, como finalidade e necessidade, ajudam a decidir o que não coletar. Use dados inteiramente fictícios nesta prática; dúvidas sobre obrigações em uso real cabem à área responsável, não a um checklist técnico ou a esta aula.'},
        {title: 'Controle a ação onde ela acontece', text: 'Esconder um botão ou pedir que a IA “não salve” não restringe o componente que efetiva a gravação. No exercício, a ajuda recebe só o tópico e os trechos permitidos, sem acesso à função de escrita. Quando o usuário decide salvar, preserve a verificação de permissão na API do Pleno: a interface e o seletor de persona de demonstração não substituem controle de acesso.'},
        {title: 'Documente o que o controle prova e o que sobra', text: 'Para cada risco, registre cenário, impacto, controle, evidência, responsável e condição de revisão. Valide entradas, como estados do Painel e IDs únicos, antes de aceitar dados; no diagnóstico, prefira códigos de erro a conteúdo bruto. Se um teste confirma que um campo não foi encaminhado, isso não prova que todo o sistema está em conformidade nem que o armazenamento local é adequado para dados pessoais.'}
      ],
      example: {label: 'Registro de risco · não encaminhar notas à ajuda contextual', text: 'Cenário fictício: notas de tarefa são enviadas à ajuda, embora ela só explique estados do Painel.\nImpacto: acesso e retenção desnecessários.\nControle: o adaptador recebe apenas topico e trechos; eventos registram apenas códigos e duração e duram uma sessão.\nEvidência: uma nota fictícia com marcador exclusivo não aparece no objeto recebido pelo adaptador nem no log.\nRisco residual e revisão: o armazenamento do navegador não é uma fronteira entre usuários; quem mantém o exercício reavalia o controle ao mudar os campos recebidos.'},
      lab: {
        title: 'Prove minimização e separe leitura de escrita',
        steps: [
          'Crie uma tarefa com o campo notaPrivadaFicticia e o valor MARCADOR-AULA. Desenhe por quais componentes passam dados da tarefa, do corpus e do diagnóstico, e indique o que permanece na aba ou no armazenamento local.',
          'Derive o tópico das palavras-chave permitidas e envie ao adaptador só o tópico e os trechos, sem referência ao método salvar. Capture apenas os objetos de teste e confira que a entrada e os eventos não incluem campos fora da lista permitida.',
          'Teste a validação com dois IDs de tarefa iguais antes de aceitar a lista. Solicite ajuda com dados válidos e repita os testes de permissão do Pleno com as personas fictícias; registre o responsável pelo controle e o que a simulação não cobre.'
        ],
        checks: [
          'O adaptador recebe apenas tópico e trechos; o marcador não aparece na chamada nem nos eventos temporários.',
          'IDs duplicados geram erro controlado, a ajuda não altera tarefas e a API mantém os resultados dos testes de permissão do Pleno.'
        ]
      },
      quiz: {prompt: 'Uma pessoa removeu o botão “Editar” do modo leitura e quer dizer que a permissão está garantida. O que falta?', choices: ['Manter a ocultação e confirmar em teste de interface que o modo leitura não exibe controles de edição.', 'Verificar a permissão na API antes de gravar e testar que a recusa deixa o registro intacto.', 'Validar os tipos do JSON de entrada; isso substitui a checagem de quem pode gravar.'], answer: 1, feedback: 'Visibilidade, validade e autorização são coisas diferentes. O controle deve negar a ação no servidor quando a pessoa não tem permissão; conferir apenas a interface não prova esse comportamento.'},
      refs: ['anpd', 'owasp']
    },
    {
      id: 'lideranca', title: 'Liderança técnica: revisão, comunicação e portfólio', minutes: 29,
      objective: 'Conduzir uma decisão revisável, comunicar limites e mostrar contribuição técnica com evidência reproduzível.',
      blocks: [
        {title: 'Use a RFC para esclarecer uma escolha real', text: 'Uma RFC de uma página apresenta problema, itens fora do escopo, opções, critério de aceitação e como voltar à versão anterior. Indique quem decide, quais dúvidas precisam de resposta e em que data revisitar o resultado; depois registre o que foi escolhido no ADR.'},
        {title: 'Revise o impacto, não o estilo por preferência', text: 'Leia primeiro o que muda no comportamento, os dados tratados e os testes, inclusive em código sugerido por IA. Separe comentários bloqueantes de sugestões e explique onde está o problema, por que importa e como reproduzir. Uma revisão termina registrando o que foi verificado e o que ficou sem teste, não apenas dando um “aprovado”.'},
        {title: 'Demonstre o que de fato mudou', text: 'Em um estudo de caso de portfólio local, rode antes e depois com os mesmos dados e mostre um cenário em que algo falha e se recupera. Inclua amostra, ambiente, resultados e limitações — vinte execuções locais não estimam uso em produção. Diferencie suas decisões e verificações das sugestões recebidas de uma ferramenta.'}
      ],
      example: {label: 'Comentário de revisão · bloqueante com teste', text: 'Bloqueante: a interface confirma a gravação antes da releitura.\nEvidência: com o adaptador de gravação em falha simulada, o aviso diz “salvo”, mas a tarefa não aparece na releitura.\nAceite: mostrar o erro, manter o rascunho na aba e, após restaurar o adaptador, salvar e verificar a tarefa por releitura e recarga.'},
      lab: {
        title: 'Faça uma revisão e encerre com uma demo local',
        steps: [
          'Escreva uma RFC curta sobre uma mudança no Painel. Liste uma alternativa sem IA, um critério quantitativo de aceitação e um mecanismo de retorno, como desligar a sugestão e manter a busca literal.',
          'Faça uma revisão em dupla ou em uma segunda leitura como revisor. Para cada comentário bloqueante, anote cenário, reprodução local e condição de aceite; repita o teste depois de corrigir.',
          'Demonstre antes e depois com a mesma lista fictícia; inclua uma falha controlada, recuperação, métrica observada, decisão tomada e uma limitação. Guarde o roteiro e resultados localmente.'
        ],
        checks: [
          'A RFC tem alternativa comparável, meta mensurável e um retorno demonstrável; o comentário de revisão aponta para uma evidência que outra pessoa consegue reproduzir.',
          'O roteiro mostra as mesmas entradas nas duas versões e diferencia resultado medido, algo ainda não testado e o que a IA apenas sugeriu.'
        ]
      },
      quiz: {prompt: 'Na demo, a versão nova parece mais rápida, mas ninguém mediu com os mesmos dados nem testou uma falha. Como fechar a revisão?', choices: ['Aprovar o ganho de desempenho pela percepção e criar uma tarefa de medição para depois.', 'Medir apenas o melhor tempo da nova versão e usá-lo para documentar a melhora.', 'Repetir as duas versões sob as mesmas condições, testar falha e recuperação e marcar como hipótese o que não foi verificado.'], answer: 2, feedback: 'A mesma condição de teste reduz diferenças irrelevantes. Explicitar os limites permite aprovar apenas o que tem evidência e evita que a demo prometa algo que o produto não demonstrou.'},
      refs: ['review']
    }
  ],
  project: {
    title: 'Capstone · amadureça o Painel de Tarefas do Pleno',
    description: 'Evolua o Painel que você já construiu no Pleno, em uma cópia local. Preserve suas funções principais sem IA e compare uma ajuda contextual com simulador a uma busca literal. Use o navegador, o servidor Node.js e o SQLite local do Pleno com dados fictícios, sem instalar modelo, criar conta ou pagar assinatura.',
    steps: [
      'Guarde o Painel do Pleno como versão “antes”. Use bases SQLite de ensaio separadas para as duas versões e comece cada rodada com os mesmos dados fictícios. Fixe o ambiente e registre o comportamento de criar, editar e filtrar, as primeiras 20 medições de salvamento e o que não existia na versão inicial.',
      'Escreva uma RFC curta com problema, itens fora do escopo, alternativas, metas e retorno à versão anterior. Registre em um ADR por que manteve ou mudou a separação entre interface, regras e persistência, comparando com pelo menos uma alternativa descartada.',
      'Implemente na versão “depois” uma ajuda com trechos fictícios, saída validada e opção de desligar o simulador. Compare busca literal e simulador com os mesmos 12 casos gabaritados; corrija regressões ou deixe o simulador só no ensaio, com a busca literal na interface. Registre o motivo da escolha.',
      'Instrumente latência e resultado do salvamento e conte chamadas ao simulador em um lote fixo. Reteste as permissões do Pleno; ensaie duas falhas no adaptador de persistência, preserve o rascunho, restaure o adaptador e confira tarefas anteriores e nova gravação após recarga.',
      'Revise o diff e demonstre as duas versões localmente com os mesmos dados. Mostre como o produto se comporta sem IA, cite medições com denominadores, mostre a contenção e a recuperação e indique uma limitação ou decisão a revisitar.'
    ],
    deliverables: [
      'Cópias locais “antes” e “depois”, com instruções para repetir o cenário de teste e os dados fictícios versionados.',
      'Uma RFC e um ADR com alternativas, consequências, critério e condição para reavaliar a decisão.',
      'Gabarito e relatório dos 12 casos por ID, comparando busca literal e simulador, mais uma tabela de latência, chamadas e janelas de salvamento.',
      'Revisão de risco e permissões com dados usados, controles testados, evidência, responsável e risco residual.',
      'Runbook e linha do tempo com evidência da falha, impacto, contenção e recuperação; roteiro da demo antes/depois, com limitação conhecida e contribuição individual.'
    ],
    rubric: [
      'Arquitetura e decisões: RFC compara alternativas e define retorno; ADR justifica a fronteira escolhida, seu custo e um gatilho de revisão; há teste de regra sem interface.',
      'Qualidade e IA opcional: criar, editar e filtrar funcionam com IA desligada; relatório comprova pelo menos 3 de 4 casos com base, 8 de 8 casos sem base ou com falha nos estados esperados, e nenhuma regressão não corrigida na opção adotada.',
      'Operação e recuperação: tabela contém as rodadas normal, com falha e recuperada; a rodada final confirma pelo menos 19 de 20 salvamentos relidos em até 200 ms no ensaio local. A gravação recuperada e as tarefas prévias são verificáveis após recarga.',
      'Governança: só dados fictícios; ajuda sem escrita e sem campos extras; testes de permissão do Pleno preservados; logs sem conteúdo das tarefas; revisão registra controle, evidência, risco residual e responsável.',
      'Comunicação e revisão: duas versões demonstradas com as mesmas entradas, pelo menos um comentário acionável de revisão, métricas com condições de medição e limitação explicitada.'
    ],
    scoring: { minimum: 8, required: [1, 2, 3] }
  }
});
