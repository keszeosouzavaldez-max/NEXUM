/* NEXUM: transformar um protótipo em um projeto que outra pessoa consegue revisar. */
window.NexumCurriculum.push({
  id: 'junior', name: 'Júnior', label: '02 / CONSTRUÇÃO',
  heading: 'Entregue um projeto que outra pessoa pode manter',
  blurb: 'Do backlog ao Git; pratique depuração, testes e uma entrega reproduzível.',
  outcome: 'Você consegue entregar uma mudança pequena com documentação, histórico, testes e instruções para rodar ou publicar.',
  lessons: [
    {
      id: 'escopo-mvp', title: 'Da ideia ao MVP: escopo, fluxos e critérios', minutes: 24,
      objective: 'Traduzir a ideia em entregas pequenas, avaliáveis e ordenadas pelo valor para a pessoa usuária.',
      blocks: [
        {title: 'Comece pelo trabalho que precisa ser feito', text: '“Quero um app de produtividade” não é um problema definido. Observe o momento em que alguém perde uma tarefa ou precisa saber o que falta. Escolha uma pessoa e uma ação principal, depois liste o que resolvê-la exige.'},
        {title: 'Separe caso normal e exceções', text: 'Um fluxo tem início, ação e resultado, mas também estados vazios e erros. Escreva critérios no formato Dado / Quando / Então. Eles guiam o pedido à IA, a revisão do código e a conversa sobre o que significa pronto.'},
        {title: 'Resista a adicionar antes de validar', text: 'Um MVP testa se a solução ajuda, não se você consegue usar todas as ferramentas. Recorte itens como contas, pagamento ou recursos de IA que não atendam ao objetivo inicial. Meça uma tarefa concluída ou uma observação de uso, não só cliques.'}
      ],
      example: {label: 'Critério de aceitação · filtro de pendências', text: 'Dado um painel com 1 tarefa aberta e 1 concluída,\nquando eu escolher o filtro Pendentes,\nentão só a aberta aparece e o contador total não muda.\nDado que todas estão concluídas, mostre um estado vazio claro.'},
      lab: {title: 'Escreva o briefing de uma funcionalidade', steps: ['Anote o problema, para quem existe e o que ficará fora do primeiro ciclo.', 'Desenhe a tela vazia, a tela com itens e um erro de entrada em papel ou no Penpot.', 'Escreva critérios para adicionar e filtrar tarefas. Se possível, peça a alguém para seguir o fluxo sem instrução oral.'], checks: ['Cada critério descreve algo que pode ser demonstrado.', 'Ao menos uma função foi excluída com justificativa.']},
      quiz: {prompt: 'Qual requisito ajuda mais a testar um filtro?', choices: ['O filtro deve ser moderno.', 'O filtro deve ter inteligência artificial.', 'Com um item pendente e outro concluído, o filtro Pendentes mostra apenas o primeiro.'], answer: 2, feedback: 'A terceira resposta define dados de partida, ação e saída visível. Ela pode ser usada em uma revisão ou teste automático.'},
      refs: ['mdn', 'fullstack']
    },
    {
      id: 'git-github', title: 'Git e GitHub: histórico, diff, branches e pull request', minutes: 33,
      objective: 'Isolar uma alteração, revisar o que será salvo e documentar evidências de teste.',
      blocks: [
        {title: 'Git é histórico; GitHub é colaboração', text: 'Git registra versões no seu computador. Um repositório remoto facilita compartilhar e colaborar, mas um commit local só chega lá quando você envia. Antes de trabalhar, veja em qual pasta e branch está e se já existem mudanças.'},
        {title: 'Leia antes de gravar', text: 'Stage é a seleção do que vai no próximo commit. Compare git diff com git diff --staged, adicione arquivos explicitamente e nomeie a mudança pelo resultado. Use .gitignore para arquivos gerados ou não compartilháveis; ignorar um arquivo não remove algo já registrado.'},
        {title: 'Pull request é conversa sobre uma mudança', text: 'Na descrição, inclua o motivo, o que muda, como testar e um risco. Se aparecer um conflito, leia os dois lados e combine as intenções conscientemente; rode os testes de novo. Se um segredo entrou no histórico, revogue-o e siga o processo da equipe, sem presumir que apagar o arquivo resolve.'}
      ],
      example: {label: 'Terminal · primeiro commit em uma pasta de prática', text: 'git init\ngit status --short --branch\ngit add index.html\ngit diff --staged\ngit commit -m "Create task panel page"\ngit switch -c tarefa/filtro\ngit log --oneline -3\n\n# Se o Git pedir identidade, configure nome/e-mail para este repositório.'},
      lab: {title: 'Registre duas versões que você consegue explicar', steps: ['Numa pasta nova com sua cópia do painel, inicialize o Git e registre a página base.', 'Em uma branch de prática, altere apenas um arquivo e examine git diff antes e depois de adicionar ao stage.', 'Escreva uma descrição de PR com antes/depois, como testar e um limite; pode salvar como Markdown sem criar conta.'], checks: ['O histórico distingue a base da melhoria.', 'O diff não contém senhas, dados reais ou arquivos não relacionados.']},
      quiz: {prompt: 'Você quer ver exatamente o conteúdo que irá para o próximo commit. Qual comando ajuda?', choices: ['git diff --staged', 'git log --oneline', 'git status, sem olhar o conteúdo'], answer: 0, feedback: 'O diff do stage mostra mudanças selecionadas linha a linha; status mostra principalmente nomes e estados dos arquivos.'},
      refs: ['git', 'video-git', 'review']
    },
    {
      id: 'javascript-pratico', title: 'JavaScript: funções, dados e código em partes', minutes: 30,
      objective: 'Separar regra de negócio, armazenamento e interface para facilitar mudança e teste.',
      blocks: [
        {title: 'Funções com entrada e saída claras', text: 'Uma função que recebe um array de tarefas e devolve só as pendentes é fácil de testar. Ela não precisa do DOM nem saber como os dados chegaram. Separe cálculo de efeitos, como gravar em disco ou mexer na interface.'},
        {title: 'Defina o formato dos dados', text: 'Escolha como representar uma tarefa e quais campos são obrigatórios. Use nomes claros e defina se uma operação muta um objeto ou devolve outro. TypeScript pode ajudar a detectar inconsistências no código, mas não valida sozinho um JSON vindo de fora.'},
        {title: 'Não empilhe abstrações cedo', text: 'Um projeto pequeno pode ter só os arquivos de tela, estilos e dados. Separe quando consegue nomear uma responsabilidade e testar sem carregar o resto. Antes de aceitar uma refatoração gerada, confira se o comportamento anterior continua.'}
      ],
      example: {label: 'JavaScript · função independente do navegador', text: 'function filtrarTarefas(tarefas, filtro) {\n  if (filtro === "pendentes") return tarefas.filter(t => !t.concluida);\n  if (filtro === "concluidas") return tarefas.filter(t => t.concluida);\n  return tarefas.slice();\n}\n\nconst exemplo = [{ titulo: "Ler", concluida: false }];\nconsole.log(filtrarTarefas(exemplo, "concluidas")); // []'},
      lab: {title: 'Extraia a regra do filtro', steps: ['Identifique o trecho do painel que escolhe o que renderizar.', 'Use uma função que recebe tarefas e filtro, sem ler diretamente o HTML.', 'Chame a função com lista vazia, lista mista e lista concluída. Anote os resultados esperados antes de rodar.'], checks: ['É possível testar o filtro sem abrir a página.', 'Mudar o filtro não altera a lista original.']},
      quiz: {prompt: 'Qual desenho torna o filtro mais simples de testar?', choices: ['Misturar cálculo, gravação e atualização do HTML numa função grande.', 'Passar os dados como entrada e devolver os itens correspondentes.', 'Manter só a lista filtrada e descartar os outros itens do estado.'], answer: 1, feedback: 'Entradas e saídas explícitas permitem testar a regra isoladamente, sem efeitos colaterais nem dependência da tela.'},
      refs: ['javascript', 'typescript']
    },
    {
      id: 'depuracao', title: 'Depuração: da mensagem de erro à causa', minutes: 28,
      objective: 'Reproduzir um defeito, inspecionar o estado e corrigir o menor passo possível.',
      blocks: [
        {title: 'Escreva uma reprodução pequena', text: 'Descreva versão, passos, resultado esperado e resultado observado. Leia a primeira mensagem relevante e o arquivo/linha da pilha. “Não funciona” não distingue um caminho errado, uma regra errada ou um problema de ambiente.'},
        {title: 'Inspecione no lugar certo', text: 'Use Console para erros, Elementos para a estrutura e estilos, Rede para arquivos e requisições, e pontos de parada para olhar variáveis antes de um erro. Uma hipótese vale mais se você disser o que esperava encontrar e como saberia que estava errado.'},
        {title: 'Corrija com teste de regressão', text: 'Mostre a evidência à IA com um trecho mínimo e sem dados sensíveis. Peça diagnóstico e alternativas, não uma reescrita inteira. Depois da correção, rode o teste que falhava e um fluxo vizinho que já funcionava.'}
      ],
      example: {label: 'Relato de bug · formato para reproduzir', text: 'Passos: abrir o painel vazio, digitar três espaços e pressionar Enter.\nEsperado: indicar título obrigatório e manter a lista vazia.\nObservado: contador passou a 1.\nEvidência: a validação ocorre antes de normalizar com trim().\nPedido: proponha a menor mudança e um teste para não regressar.'},
      lab: {title: 'Investigue um problema na sua cópia local', steps: ['Use uma cópia do painel. Mude temporariamente o seletor do formulário no JavaScript para um ID inexistente.', 'Veja o erro no Console e confirme na aba Elementos qual ID o HTML usa.', 'Ajuste só o seletor e teste envio vazio e envio válido. Anote o diagnóstico em quatro linhas.'], checks: ['O relato permite reproduzir o erro sem adivinhação.', 'A primeira falha desaparece e os dois fluxos voltam a funcionar.']},
      quiz: {prompt: 'O console diz que o alvo de addEventListener é null. O que conferir primeiro?', choices: ['O número de tarefas no armazenamento.', 'Se o servidor está em um plano pago.', 'Se o elemento existe com esse seletor quando o script é executado.'], answer: 2, feedback: 'Um seletor incorreto ou um script que roda antes de o DOM existir pode retornar null. Verifique a evidência antes de alterar a arquitetura.'},
      refs: ['devtools', 'mdn']
    },
    {
      id: 'testes-basicos', title: 'Testes: prove o comportamento, não a aparência', minutes: 30,
      objective: 'Escrever um teste unitário para uma regra e um checklist manual para a interface.',
      blocks: [
        {title: 'Comece pela regra que pode quebrar', text: 'Um teste unitário verifica uma parte pequena com entrada conhecida. Use um caso normal, um limite e um caso inválido. Teste o resultado observável, não o nome de cada variável temporária.'},
        {title: 'Faça o teste falhar por um motivo útil', text: 'Rode o teste contra uma versão sem a correção e veja se falha pelo comportamento esperado. Corrija e rode novamente. Se passa com o comportamento errado, a asserção não prova o que você pensava.'},
        {title: 'Combine testes, não persiga só cobertura', text: 'Um teste de função não mostra se a lista atualiza ao clicar. Faça um roteiro manual com teclado, celular, recarregamento e campo inválido. Se usar IA para gerar testes, compare cada asserção com a especificação, porque o teste pode copiar o mesmo erro da implementação.'}
      ],
      example: {label: 'Node.js · salve como titulo.test.cjs e rode node --test titulo.test.cjs', text: 'const { test } = require("node:test");\nconst assert = require("node:assert/strict");\nconst tituloValido = texto => texto.trim().length > 0;\n\ntest("não aceita só espaços", () => {\n  assert.equal(tituloValido("   "), false);\n});\ntest("aceita um título preenchido", () => {\n  assert.equal(tituloValido(" Ler "), true);\n});'},
      lab: {title: 'Registre um red/green local', steps: ['Com Node.js instalado, salve e rode o exemplo fornecido.', 'Na cópia do teste, retire apenas trim() da função; veja qual caso falha. Restaure e verifique o verde.', 'Adapte um segundo teste à regra de filtro e registre os testes manuais da página.'], checks: ['Você consegue mostrar uma falha legítima e o resultado depois da correção.', 'Pelo menos um teste manual cobre uma coisa que o teste de função não cobre.']},
      quiz: {prompt: 'Uma suíte tem muitos testes que passam. Como decidir se eles ajudam?', choices: ['Ver se os casos falham quando o comportamento importante está errado.', 'Contar as linhas de teste e aprovar se forem mais do que as do projeto.', 'Olhar só a palavra PASS sem ler casos e asserções.'], answer: 0, feedback: 'A qualidade vem de testes que detectam regressões relevantes. Muitos testes que repetem a implementação não substituem casos úteis.'},
      refs: ['tests', 'kent']
    },
    {
      id: 'interfaces', title: 'Interfaces que funcionam além do caso feliz', minutes: 25,
      objective: 'Especificar estados, projetar feedback acessível e testar a jornada em telas diferentes.',
      blocks: [
        {title: 'Trate os estados como parte do produto', text: 'Para cada área, decida o que aparece sem dados, com dados ou após um erro. Quando há espera, informe o que está acontecendo sem bloquear a leitura desnecessariamente. A interface deve oferecer uma próxima ação possível, não um código interno de erro.'},
        {title: 'Projete para toque, teclado e contraste', text: 'Controles nativos, foco visível, rótulos e ordem lógica resolvem problemas que uma animação não resolve. Prefira feedback curto perto da ação e não use cor como único sinal. Respeite movimento reduzido quando houver animações.'},
        {title: 'Valide com uma tarefa realista', text: 'Dê a uma pessoa a meta “encontre só o que falta estudar”, sem dizer onde clicar. Anote em qual estado ela hesita e faça uma melhoria de cada vez. Em uma sessão sem outra pessoa, use teclado e modo móvel para simular restrições básicas.'}
      ],
      example: {label: 'Especificação · mensagens que orientam', text: 'Vazio: “Nenhuma tarefa ainda. Adicione uma para começar.”\nFiltro sem resultados: “Nenhuma tarefa pendente. Ver todas as tarefas.”\nErro ao salvar: “A alteração ficou nesta sessão, mas não foi salva após recarregar.”\nSucesso: “Tarefa adicionada.” Não mover o foco sem necessidade.'},
      lab: {title: 'Teste a jornada inteira com teclado', steps: ['Adicione, conclua e filtre uma tarefa usando apenas Tab, Espaço e Enter.', 'Em uma tela estreita, compare um título curto e outro com 80 caracteres.', 'Crie um estado vazio útil e revise contraste, foco e a mensagem de erro.'], checks: ['Nenhuma ação depende de passar o mouse ou de identificar só uma cor.', 'A pessoa sabe como sair do filtro vazio sem adivinhar.']},
      quiz: {prompt: 'O filtro não encontrou itens. Qual resposta de interface é mais útil?', choices: ['Desaparecer com a lista sem mostrar nada.', 'Dizer por que está vazia e oferecer voltar a ver todas as tarefas.', 'Abrir um modal de erro que não explica o filtro.'], answer: 1, feedback: 'Vazio não é necessariamente erro. Um estado específico ajuda a pessoa a entender onde está e o que pode fazer.'},
      refs: ['w3c', 'vitals']
    },
    {
      id: 'dependencias', title: 'Frameworks, pacotes e ambientes: adicione só o necessário', minutes: 25,
      objective: 'Distinguir runtime, framework, pacote e build e justificar uma dependência antes de instalar.',
      blocks: [
        {title: 'Mapeie as ferramentas do projeto', text: 'O navegador executa JavaScript da interface; Node.js pode executar testes, ferramentas ou um servidor. Um framework organiza a aplicação; um bundler ou ferramenta de build prepara arquivos para entrega. Não é obrigatório usar um framework para um formulário com poucas ações.'},
        {title: 'Confira origem, licença e reprodução', text: 'Antes de aceitar um pacote sugerido, confirme a existência e o nome no registro ou no site oficial. Veja manutenção, licença, versões e necessidade. Em projetos npm, preserve package.json e o arquivo de lock no Git; em ambiente limpo, npm ci instala a partir do lock quando ambos estão em sincronia.'},
        {title: 'Separe configuração pública de segredo', text: 'Configurações públicas podem ir ao cliente; uma API key privada fica no servidor, não em arquivo incluído no build estático. Uma variável de ambiente usada no código do navegador pode acabar no bundle. Reveja o comando e o diff antes de deixar um agente instalar dependências.'}
      ],
      example: {label: 'Registro de decisão · manter JavaScript puro', text: 'Necessidade: filtrar uma lista de tarefas estática.\nOpções: funções nativas do JavaScript ou instalar biblioteca de estado.\nDecisão: funções nativas, porque há um único estado e uma tela.\nRever se: houver múltiplas telas com regras compartilhadas e repetição mensurável.'},
      lab: {title: 'Faça um inventário pequeno', steps: ['Liste as ferramentas usadas para editar, rodar e testar seu painel.', 'Compare uma tarefa feita com JavaScript nativo e uma biblioteca que promete a mesma coisa.', 'Registre por que adicionaria ou não a biblioteca; se já usa dependências, reveja o lock e documente a versão de runtime.'], checks: ['Você consegue explicar o papel de cada ferramenta sem misturar navegador e servidor.', 'O README separa requisito obrigatório de alternativa opcional.']},
      quiz: {prompt: 'Onde deve ficar uma chave privada de API usada por um site?', choices: ['No arquivo JavaScript enviado ao navegador se o repositório for privado.', 'Em uma variável do build que o código do navegador lê.', 'No ambiente do servidor que chama o serviço, sem enviá-la ao cliente.'], answer: 2, feedback: 'Código e configuração entre o servidor estático e o navegador são inspecionáveis. Sigilo do repositório não torna o bundle secreto.'},
      refs: ['vite', 'node', 'owasp']
    },
    {
      id: 'deploy', title: 'Deploy de site estático: prévia, HTTPS e rollback', minutes: 28,
      objective: 'Preparar uma entrega verificável localmente e entender as decisões antes de publicar.',
      blocks: [
        {title: 'Distinga repositório, build e site', text: 'O repositório guarda código. O artefato é o conjunto de arquivos entregáveis: pode ser HTML, CSS e JS direto ou uma pasta produzida por build. A hospedagem serve esse artefato em uma URL; código privado no Git não implica URL privada.'},
        {title: 'Teste a entrega em ambiente limpo', text: 'Abra uma cópia nova e confirme caminhos relativos, texto, funções com teclado e ausência de valores privados. Se usar um servidor local, restrinja ao loopback. Publicar é opcional: verifique visibilidade, cobrança e requisitos de conta antes de usar um provedor.'},
        {title: 'Tenha uma versão conhecida para voltar', text: 'Registre qual commit ou versão corresponde à prévia validada. Se algo quebrar, restaure a versão anterior do artefato ou reverta a mudança em um commit novo. Confira a URL final via HTTPS e repita os fluxos mais importantes; não suponha que deploy bem-sucedido significa produto correto.'}
      ],
      example: {label: 'Checklist · prévia local antes de publicar', text: '# Se tiver Python 3, na pasta do site:\npython -m http.server 8000 --bind 127.0.0.1\n# Abra http://127.0.0.1:8000 e finalize com Ctrl+C.\n\nConfirme: HTML abre, CSS/JS carregam, não há segredos,\nformulário funciona no teclado; anote commit e versão de volta.'},
      lab: {title: 'Empacote uma entrega que outra pessoa pode abrir', steps: ['Faça uma cópia limpa ou clone local do seu projeto e siga só o README.', 'Teste a versão entregue no celular simulado e em uma recarga, com dados fictícios.', 'Identifique a versão anterior e escreva passos de volta para uma entrega quebrada. Se quiser hospedar, confira os planos oficiais primeiro.'], checks: ['Uma pessoa consegue rodar a versão entregue a partir do README.', 'O plano de volta aponta para uma versão identificável e tem um teste de verificação.']},
      quiz: {prompt: 'O repositório é privado. O que isso diz sobre a URL publicada?', choices: ['Nada por si só; é preciso checar a visibilidade da própria hospedagem.', 'A URL só pode ser vista pelo dono do repositório.', 'As pessoas podem acessar a página, mas não inspecionar seu JavaScript.'], answer: 0, feedback: 'Controle de acesso no Git e controle de acesso na hospedagem são coisas diferentes. O navegador recebe os arquivos que a hospedagem publica.'},
      refs: ['pages', 'cloudflare']
    }
  ],
  project: {
    title: 'Painel de Tarefas — versão de portfólio',
    description: 'Transforme o painel local em um projeto revisável. Implemente filtro, estado vazio, armazenamento local e testes sem adicionar conta ou backend. Uma prévia local é suficiente para a entrega.',
    steps: ['Escreva um briefing com critérios e compare a versão atual com o que pretende mudar.', 'Implemente uma mudança por branch e use diff para revisar o código. Teste regra, teclado e tela estreita.', 'Crie uma prévia limpa, registre o commit e mostre em um README como conferir a entrega e voltar uma versão.'],
    deliverables: ['Repositório Git local com commits pequenos e uma descrição de PR.', 'Testes de regras com node:test, roteiro manual e evidência do estado vazio.', 'README com como abrir, limitações e procedimento de rollback da prévia.'],
    rubric: ['O filtro e a persistência funcionam mesmo após recarregar a página, quando permitida a gravação no navegador.', 'Há um teste automatizado que captura pelo menos um caso inválido.', 'O diff explica uma alteração por vez e não carrega segredos, arquivos gerados ou dados reais.', 'Outra pessoa pode rodar a prévia e testar pelo teclado usando apenas o README.']
  }
});
