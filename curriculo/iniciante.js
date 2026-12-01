/* NEXUM: primeiro contato com IA e com a web. */
window.NexumCurriculum = window.NexumCurriculum || [];
window.NexumCurriculum.push({
  id: 'iniciante', name: 'Iniciante', label: '01 / FUNDAMENTOS',
  heading: 'Saia do chat para o primeiro projeto',
  blurb: 'Aprenda a pedir, verificar e criar. Seu primeiro resultado roda no próprio navegador.',
  outcome: 'Você consegue explicar as limitações de uma IA, escrever um pedido verificável e editar uma página que responde a um clique.',
  lessons: [
    {
      id: 'fundamentos-ia', title: 'O que a IA sabe — e o que ela só parece saber', minutes: 18,
      objective: 'Diferenciar geração, busca e fonte de verdade e decidir como conferir uma resposta.',
      blocks: [
        {title: 'Um modelo não é uma biblioteca', text: 'Um modelo de linguagem gera respostas a partir de padrões que aprendeu e do contexto que recebeu. Pode ajudar a reescrever um texto ou explicar um conceito, mas uma resposta convincente não prova que o fato, a citação ou a versão da ferramenta existem.'},
        {title: 'Escolha pelo tipo de entrega', text: 'Para rascunhar ou comparar alternativas, um chat pode bastar. Para datas, preços e comandos atuais, abra a documentação ou a fonte original; uma ferramenta com busca ajuda a encontrá-la, não a substitui. Para resultados que precisam ser exatos e repetíveis, prefira uma regra, planilha ou teste.'},
        {title: 'Contexto é finito; dados têm dono', text: 'Texto e código ocupam espaço na janela de contexto. Dê só o que ajuda a tarefa, de preferência um exemplo curto e fictício. Não mande senhas, registros de clientes ou materiais restritos para uma ferramenta sem autorização.'}
      ],
      example: {label: 'Prompt · separar fato de hipótese', text: 'Explique em linguagem simples a diferença entre um site estático e uma aplicação com servidor.\nSepare fatos verificáveis de recomendações.\nQuando citar uma ferramenta, diga o que preciso conferir na documentação e não invente URLs.'},
      lab: {title: 'Cheque uma explicação em duas fontes', steps: ['Peça ou escreva uma explicação curta sobre como uma página chega ao navegador.', 'Sublinhe três afirmações que poderiam estar erradas e compare cada uma com o guia da MDN.', 'Reescreva a explicação indicando as fontes e o que não pôde confirmar.'], checks: ['Há pelo menos uma fonte que você abriu, não só uma URL fornecida pela IA.', 'Uma afirmação não confirmada foi corrigida, removida ou marcada como incerta.']},
      quiz: {prompt: 'Uma resposta traz o preço atual de uma ferramenta. Qual é a melhor conferência?', choices: ['Consultar a página oficial de planos e anotar a data.', 'Pedir a mesma resposta a outro modelo e aceitar se coincidir.', 'Usar o preço porque o modelo citou o nome da ferramenta.'], answer: 0, feedback: 'Dois modelos podem repetir o mesmo erro. Para preço e disponibilidade, a informação oficial datada permite verificar e atualizar.'},
      refs: ['microsoft-ia', 'google-glossario', 'mdn']
    },
    {
      id: 'prompts', title: 'Prompts que viram resultados verificáveis', minutes: 23,
      objective: 'Montar um pedido com objetivo, contexto, limites, formato e critério de aceitação.',
      blocks: [
        {title: 'Defina o resultado antes de pedir', text: '“Faça um site bonito” não diz para quem ele serve nem o que precisa funcionar. Dê contexto suficiente, a ação principal e um exemplo de saída. Um critério observável — “ao pressionar Enter, a tarefa aparece” — evita que a conversa vire uma sequência de adjetivos.'},
        {title: 'Trabalhe em partes pequenas', text: 'Peça primeiro um plano curto e valide as suposições. Em seguida peça uma parte e teste antes de passar à próxima. Quanto menor a mudança, mais fácil reler o resultado e descobrir o que causou uma quebra.'},
        {title: 'Use exemplos sem confundir regra e dado', text: 'Exemplos de entrada e saída ajudam quando o formato importa. Identifique-os como exemplos e diga o que deve acontecer fora do caso feliz. Para código, peça que a IA indique os arquivos alterados, como testar e o que não foi verificado.'}
      ],
      example: {label: 'Template · pedido que cabe em uma revisão', text: 'Objetivo: uma página para organizar três tarefas de estudo.\nPúblico: uma pessoa que usa celular e teclado.\nFormato: index.html com HTML, CSS e JS, sem dependências.\nCritérios: adicionar título não vazio, marcar como concluído e atualizar contador.\nFora do escopo: login, servidor, compartilhamento.\nAntes do código: descreva a abordagem; depois, dê três passos de teste.'},
      lab: {title: 'Compare dois pedidos, não duas opiniões', steps: ['Comece com “faça uma lista de tarefas”.', 'Reescreva usando o template e acrescente um caso de entrada vazia.', 'Compare duas respostas ou avalie dois rascunhos usando a mesma lista de critérios.'], checks: ['Seu pedido declara um limite e um caso de erro.', 'Você explica uma melhoria com base em um teste, não em aparência.']},
      quiz: {prompt: 'A IA acrescentou login embora você só precisasse de uma lista local. O próximo pedido deve…', choices: ['Pedir novamente “um site melhor”.', 'Explicitar que login está fora do escopo e isolar a lista como primeira entrega.', 'Aceitar a implementação para não perder o trabalho já feito.'], answer: 1, feedback: 'Escopo explícito diminui retrabalho. Um recorte pequeno pode ser revisado e testado sem herdar complexidade desnecessária.'},
      refs: ['microsoft-prompt', 'openai-prompt']
    },
    {
      id: 'pesquisa-estudos', title: 'Estude com um tutor, não com um gabarito', minutes: 24,
      objective: 'Usar IA para praticar recuperação de memória, diagnosticar dúvidas e confirmar fontes.',
      blocks: [
        {title: 'Tente antes de pedir a explicação', text: 'Explique o conceito com suas palavras sem consultar o material. Peça à IA que faça uma pergunta por vez e dê primeiro uma pista. Compare a correção com o material da aula: a IA também pode corrigir errado.'},
        {title: 'Leia a fonte, não só o resumo', text: 'Para estudar um tutorial, identifique a autoria, a data e a versão de software. Se o resumo se referir a um trecho que você não achou, trate-o como não confirmado. Em trabalhos, cite o texto que você de fato leu.'},
        {title: 'Transforme a dúvida em um exercício', text: 'Depois de entender um exemplo, mude o cenário e tente resolvê-lo sem ajuda. Uma explicação sobre listas pode virar a tarefa de estruturar uma agenda. A prova de aprendizado é conseguir adaptar, não copiar a resposta original.'}
      ],
      example: {label: 'Prompt · tutor de JavaScript', text: 'Quero aprender funções em JavaScript. Me faça uma pergunta curta, espere minha tentativa e ofereça uma pista antes da solução. Depois de eu responder, sugira um exercício parecido com dados diferentes. Não invente citações.'},
      lab: {title: 'Crie uma sessão de estudo de 20 minutos', steps: ['Escolha um tema do guia JavaScript e escreva o que já sabe em três linhas.', 'Crie duas perguntas e tente respondê-las antes de consultar o guia ou o tutor.', 'Faça um exercício novo e anote o erro que não quer repetir amanhã.'], checks: ['Há uma tentativa anterior à solução.', 'Você consegue resolver uma variação com uma entrada diferente.']},
      quiz: {prompt: 'Qual evidência mostra melhor que você aprendeu a usar funções?', choices: ['Copiar um exemplo que já funciona.', 'Pedir quinze explicações sobre o mesmo conceito.', 'Criar e testar uma variação do exercício com entradas diferentes.'], answer: 2, feedback: 'Transferir o conceito para outro caso força você a entender o comportamento, em vez de apenas reconhecer o exemplo.'},
      refs: ['javascript', 'cs50']
    },
    {
      id: 'ia-no-trabalho', title: 'Use IA no trabalho sem expor o que não deve', minutes: 23,
      objective: 'Escolher uma tarefa de baixo risco, minimizar os dados e revisar o impacto.',
      blocks: [
        {title: 'Escolha uma tarefa e um indicador', text: 'Use IA onde uma primeira versão acelera o trabalho, como criar pautas ou organizar ideias. Compare a versão assistida com o processo atual por tempo e correções necessárias. Enviar antes de conferir troca minutos economizados por risco de erro.'},
        {title: 'Traga a estrutura, não a base de dados', text: 'Em vez de colar atas, conversas ou listas de clientes, use dados sintéticos e descreva o formato. Tirar nomes não basta se a combinação de detalhes ainda identifica alguém. Para material interno, siga a política da organização e a ferramenta homologada.'},
        {title: 'Torne a revisão humana explícita', text: 'Peça que a resposta separe decisões registradas, pendências e hipóteses. Valide responsáveis, valores e prazos antes de circular. Não delegue decisões sensíveis ao modelo; ele pode ajudar a organizar evidências, sem assumir responsabilidade.'}
      ],
      example: {label: 'Prompt · transformar notas fictícias em ações', text: 'Classifique estas notas de exemplo em DECISÃO, AÇÃO e DÚVIDA: “Validar o layout até sexta; prazo de lançamento em aberto”. Liste responsável e data só quando estiverem nas notas. Use “não informado” em vez de completar lacunas.'},
      lab: {title: 'Monte um fluxo de pauta a partir de dados fictícios', steps: ['Crie cinco notas fictícias contendo uma data, uma dúvida e uma pendência sem dono.', 'Use o prompt para produzir a lista de ações ou aplique suas regras manualmente.', 'Compare linha por linha com as notas e registre onde precisou corrigir.'], checks: ['O rascunho não inventa datas nem pessoas.', 'Há um passo humano antes de qualquer envio ou uso da informação.']},
      quiz: {prompt: 'Você quer testar um resumo de casos de clientes em um chat pessoal. O que fazer?', choices: ['Enviar arquivos reais, tirando só o título do arquivo.', 'Criar casos sintéticos e seguir a política interna para qualquer teste com dados reais.', 'Enviar só um caso real, porque o volume é pequeno.'], answer: 1, feedback: 'Um único registro pode ser sensível. Dados sintéticos preservam o aprendizado técnico sem expor informação de pessoas ou da empresa.'},
      refs: ['anpd', 'nist']
    },
    {
      id: 'vibe-coding', title: 'Vibe coding: planeje, gere, leia, teste, repita', minutes: 24,
      objective: 'Escolher o tipo de assistência adequado e executar uma iteração pequena com evidência.',
      blocks: [
        {title: 'O que muda com IA', text: 'Vibe coding descreve a criação por diálogo com um modelo: você orienta, a ferramenta propõe código e você reage ao resultado. É útil para descobrir o que se quer construir. Para algo que outras pessoas vão usar, leia o que mudou e assuma o dever de testar e manter.'},
        {title: 'Chat, editor ou construtor?', text: 'O chat é bom para entender conceitos e pedir trechos; um editor com assistente enxerga arquivos e sugere mudanças; um construtor visual acelera a prévia, mas tem limites de plano e portabilidade. Use o modo de menor alcance capaz de resolver a tarefa.'},
        {title: 'Decida o que sobe de versão', text: 'Comece com um botão que funciona, não com uma plataforma inteira. Salve uma versão conhecida, peça uma mudança e compare o resultado. Se não consegue explicar o que mudou nem reproduzir o teste, você ainda não terminou a iteração.'}
      ],
      example: {label: 'Prompt · uma alteração de cada vez', text: 'No painel local, acrescente somente um contador de tarefas pendentes.\nMantenha o formulário e o armazenamento como estão.\nMostre onde o valor é calculado, como o teste manual deve ser feito e quais arquivos mudam.\nNão instale novas bibliotecas.'},
      lab: {title: 'Melhore uma página existente sem reconstruí-la', steps: ['Abra o Painel de Tarefas de exemplo e anote o que já funciona.', 'Em uma cópia, faça uma melhoria pequena: mude um rótulo ou destaque o contador. Pode pedir ajuda a um chat ou usar o código do exemplo.', 'Recarregue e repita os testes de adicionar e concluir uma tarefa.'], checks: ['Você identifica o trecho específico que mudou.', 'A função principal continua funcionando depois da alteração.']},
      quiz: {prompt: 'O protótipo está bonito, mas não sabemos o que o assistente mudou. O que vem antes de compartilhar?', choices: ['Ler as mudanças e demonstrar os fluxos e os erros esperados em uma cópia local.', 'Compartilhar com dados reais para ter feedback mais rápido.', 'Adicionar mais recursos e revisar tudo de uma vez no final.'], answer: 0, feedback: 'Um resultado visual não mostra comportamento nem exposição de dados. Rever cada alteração reduz o custo de localizar problemas.'},
      refs: ['vibe-google', 'ibict-1', 'lovable-guia']
    },
    {
      id: 'kit-inicial', title: 'Prepare seu kit: pasta, editor e navegador', minutes: 25,
      objective: 'Criar uma página local, reconhecer caminhos e abrir as ferramentas de inspeção.',
      blocks: [
        {title: 'Comece sem instalar um mundo de ferramentas', text: 'Um editor de texto e um navegador bastam para a primeira página; um editor de código ajuda a ver arquivos, sintaxe e erros. Crie uma pasta só para o projeto e confirme que o arquivo termina em .html, não em .html.txt.'},
        {title: 'Pasta e arquivo são seu ponto de partida', text: 'No editor, abra a pasta inteira. Um caminho relativo como ./styles.css é resolvido a partir do arquivo que o referencia. Se o estilo não aparecer, confirme nome, extensão e maiúsculas antes de reescrever o CSS.'},
        {title: 'Local não significa publicado', text: 'Abrir index.html mostra uma página local. Um servidor de desenvolvimento cria um endereço localhost, que não é um deploy público. Para testar só no computador, vincule o servidor a 127.0.0.1; no celular, use primeiro a simulação de tela do navegador.'}
      ],
      example: {label: 'HTML · primeiro arquivo local', text: '<!doctype html>\n<html lang="pt-BR">\n<head><meta charset="utf-8"><title>Meu primeiro site</title></head>\n<body><h1>Meu painel de tarefas</h1><p>Funciona no meu navegador.</p></body>\n</html>'},
      lab: {title: 'Abra, mude e inspecione', steps: ['Crie uma pasta e salve o exemplo como index.html. Abra-o no navegador.', 'Mude o título principal no editor, salve e recarregue a página.', 'Abra as ferramentas do navegador e encontre o elemento h1 na aba Elementos ou Inspector.'], checks: ['Você vê o texto novo depois de recarregar.', 'Você consegue apontar a diferença entre o arquivo de origem e a árvore de elementos no navegador.']},
      quiz: {prompt: 'Um arquivo abriu como texto puro ao invés de página. Qual verificação é mais útil primeiro?', choices: ['Instalar um framework.', 'Verificar o nome e a extensão real do arquivo.', 'Publicar para o servidor corrigir a extensão.'], answer: 1, feedback: 'Se o arquivo foi salvo como .txt, o navegador não o interpreta como página HTML. Não é necessário adicionar ferramentas para corrigir isso.'},
      refs: ['mdn', 'devtools']
    },
    {
      id: 'html-css', title: 'HTML e CSS: estrutura, leitura e responsividade', minutes: 26,
      objective: 'Estruturar formulário e lista com HTML semântico e adaptar o layout a telas estreitas.',
      blocks: [
        {title: 'HTML comunica propósito', text: 'Use títulos em ordem lógica, listas para itens e botão para ações. Uma label associada pelo for ao id do input dá nome ao campo e amplia a área clicável. Prefira controles nativos a uma div com clique: teclado e leitores de tela já reconhecem seu papel.'},
        {title: 'CSS define a apresentação, não a regra', text: 'Classes organizam estilos que se repetem. O layout deve acomodar texto longo, zoom e telas menores; use largura fluida, quebra de linha e limites proporcionais. Não esconda o foco do teclado para limpar o visual.'},
        {title: 'Teste antes de polir', text: 'Use Tab para percorrer links e botões e observe se a ordem faz sentido. Reduza a tela no modo responsivo e procure texto cortado, áreas pequenas para tocar e rolagem horizontal. Cor é reforço; escreva também “concluída” ou use um controle com estado.'}
      ],
      example: {label: 'HTML · formulário com rótulo e botão nativo', text: '<form id="tarefa">\n  <label for="titulo">Nome da tarefa</label>\n  <input id="titulo" name="titulo" maxlength="80" required>\n  <button type="submit">Adicionar tarefa</button>\n</form>\n<ul id="tarefas" aria-label="Tarefas cadastradas"></ul>'},
      lab: {title: 'Faça a primeira tela do painel', steps: ['Acrescente o formulário e a lista ao HTML da aula anterior; ponha CSS em uma tag style ou arquivo separado.', 'No CSS, limite a largura do conteúdo e deixe o formulário quebrar em linhas numa tela estreita.', 'Navegue só com Tab e teste a página com zoom ou no emulador móvel.'], checks: ['O campo tem rótulo reconhecível e recebe foco pelo teclado.', 'A interface permanece legível e sem rolagem horizontal em cerca de 360 px.']},
      quiz: {prompt: 'Como criar um campo com nome acessível?', choices: ['Usar só o placeholder no campo.', 'Colocar um ícone e explicar sua função no rodapé.', 'Associar uma label visível ao id do input.'], answer: 2, feedback: 'Uma label visível continua disponível ao digitar e fornece um nome aos mecanismos de acessibilidade.'},
      refs: ['mdn', 'video-html', 'w3c']
    },
    {
      id: 'javascript-estado', title: 'JavaScript: evento, estado e atualização da tela', minutes: 30,
      objective: 'Transformar uma entrada em um item da lista e entender o ciclo da interface.',
      blocks: [
        {title: 'O evento aciona uma regra', text: 'Ao enviar o formulário, o navegador emite submit. JavaScript pode impedir o envio padrão e ler o valor atual. Use trim para tratar espaços e não aceite um título vazio só porque alguns caracteres foram digitados.'},
        {title: 'Estado e tela não são a mesma coisa', text: 'Represente uma tarefa como objeto com título e estado de conclusão. A lista em memória é o estado; a tela reflete esse estado. Renderizar outra vez a partir dos dados evita que contador e itens discordem.'},
        {title: 'Persista só o que pode morar no navegador', text: 'localStorage guarda texto por origem e pode falhar se o navegador restringir armazenamento. Use JSON para serializar, trate falhas e explique que não há sincronização. Insira texto digitado com textContent, não como HTML interpretável.'}
      ],
      example: {label: 'JavaScript · entrada em estado', text: 'const tarefas = [];\nconst titulo = "  Revisar HTML  ".trim();\nif (titulo) tarefas.push({ titulo, concluida: false });\nconst pendentes = tarefas.filter(tarefa => !tarefa.concluida);\nconsole.log(pendentes.length); // 1'},
      lab: {title: 'Faça o painel reagir à primeira tarefa', steps: ['Rode o exemplo no console do seu próprio painel e mude a entrada para só espaços.', 'No seu formulário, ligue o evento submit ao acréscimo de uma tarefa. Para montar o item, crie um elemento li e atribua textContent.', 'Abra o Painel de Tarefas de referência e compare onde ele valida, guarda dados e redesenha a interface.'], checks: ['Um envio vazio não cria item e um título válido aparece na lista.', 'Você consegue descrever a sequência evento → validação → estado → tela.']},
      quiz: {prompt: 'Onde deve nascer a contagem de pendências?', choices: ['No comprimento da lista de dados após filtrar os itens não concluídos.', 'No valor do contador anterior mais um, independentemente do que aconteceu.', 'No número de letras do título da tarefa.'], answer: 0, feedback: 'Derivar a contagem do estado reduz a chance de desencontro após marcações, remoções ou recarga.'},
      refs: ['javascript', 'storage', 'curso-js']
    }
  ],
  project: {
    title: 'Painel de Tarefas — primeira versão',
    description: 'Crie uma página local para organizar tarefas de estudo. Use o painel do NEXUM como demonstração ou como ponto de partida. Não precisa de conta, servidor ou assinatura.',
    steps: ['Descreva uma pessoa usuária e três ações: adicionar, concluir e ver pendências.', 'Crie ou adapte os três arquivos da demonstração. Identifique onde ficam o formulário, os dados e os estilos.', 'Teste uma entrada vazia, uma tarefa concluída e a página no celular. Registre o que mudou e por quê.'],
    deliverables: ['Uma página que abre no navegador e aceita tarefas fictícias.', 'Um README curto com como abrir, três testes manuais e o que não está no escopo.'],
    rubric: ['Uma pessoa consegue adicionar uma tarefa válida e marcar como concluída pelo teclado.', 'Um título vazio não entra e o contador acompanha o estado da lista.', 'A tela é legível em largura de celular; não há senhas ou dados reais no projeto.', 'Você explica uma mudança que fez sem depender da explicação do chat.']
  }
});
