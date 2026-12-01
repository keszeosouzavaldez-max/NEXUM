window.NexumCurriculum.push({
  id: 'pleno', name: 'Pleno', label: '03 / ENGENHARIA',
  heading: 'Construa, teste e evolua um sistema completo',
  blurb: 'Parta de HTML, CSS e JavaScript, Git, depuração, testes básicos e deploy estático. Evolua um único Painel de Tarefas com API, banco e controles de acesso no seu computador. O caminho principal não exige cadastro, assinatura nem assistente de IA.',
  outcome: 'Você consegue executar o painel do zero, explicar os contratos e as permissões, provar os fluxos com testes e voltar a uma versão anterior sem perder as tarefas.',
  lessons: [
    {
      id: 'api-http', title: 'HTTP, JSON e estados da rede', minutes: 38,
      objective: 'Ler uma troca HTTP no navegador e tratar sucesso, lista vazia, erro e tempo limite de formas distintas.',
      blocks: [
        {title: 'Leia a conversa inteira', text: 'Na aba Rede, o método diz qual operação foi solicitada, a rota identifica o recurso, o status descreve o resultado e os cabeçalhos trazem metadados. No painel, GET /api/tarefas retorna 200 com uma lista JSON; uma lista vazia também é um resultado bem-sucedido.'},
        {title: 'Nem todo retorno do fetch é sucesso', text: 'O fetch resolve sua promessa mesmo se o servidor responder 404 ou 503; o código precisa checar response.ok ou o status. Depois, verifique o tipo e o formato do corpo: um 200 com HTML ou um JSON sem o campo tarefas não cumpre o contrato.'},
        {title: 'Dê uma saída para cada estado', text: 'Mostre carregamento enquanto aguarda e use mensagens diferentes para lista vazia, falha de rede, resposta inválida e tempo limite. Um limite cancela a espera do cliente, mas não prova que o servidor interrompeu o trabalho. No painel, ofereça nova tentativa para a leitura; se um cadastro expirou, consulte a lista antes de enviar de novo.'}
      ],
      example: {label: 'JavaScript · ler o contrato do painel com um limite de espera', text: `async function lerTarefas(cenario = '') {
  const consulta = cenario ? '?' + new URLSearchParams({ cenario }) : '';
  const resposta = await fetch('/api/tarefas' + consulta, {
    signal: AbortSignal.timeout(1200)
  });
  if (!resposta.ok) {
    throw Object.assign(new Error('Resposta HTTP ' + resposta.status), {
      name: 'ErroHttp', status: resposta.status
    });
  }
  const tipo = (resposta.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (tipo !== 'application/json') throw new DOMException('Esperava JSON', 'RespostaInvalida');
  const dados = await resposta.json();
  if (!Array.isArray(dados?.tarefas)) {
    throw new DOMException('Esperava o campo tarefas como lista', 'RespostaInvalida');
  }
  return dados.tarefas;
}`},
      lab: {
        title: 'Faça a mesma tela responder a seis condições',
        steps: [
          'Na pasta painel-tarefas, use Node.js 24 LTS e crie server.mjs com node:http. Sirva public/index.html e public/app.js por rotas fixas na porta 3000, vinculada a 127.0.0.1. Em GET /api/tarefas, devolva Content-Type: application/json e {"tarefas":[{"id":1,"donoId":1,"titulo":"Planejar sprint","status":"pendente"}]}. Inicie com node server.mjs.',
          'No servidor fictício, faça a mesma rota aceitar a consulta cenario: vazio devolve 200 com {"tarefas":[]}; indisponivel devolve 503; invalido devolve 200 com {"itens":[]}; lento espera 2 segundos antes de responder. Use controles na tela para chamar o exemplo com e sem esses valores.',
          'Mostre “Carregando…” antes da chamada e renderize as tarefas em ul com itens li, ou “Nenhuma tarefa” no sucesso. Diferencie TimeoutError, ErroHttp, resposta inesperada (RespostaInvalida ou SyntaxError) e falha de rede. Pare o servidor com a página aberta e peça nova leitura; remova os cenários da rota quando ela passar a usar o serviço real.'
        ],
        checks: [
          'A aba Rede mostra 200 tanto no caso com dados quanto no caso vazio; a tela mostra “Planejar sprint” no primeiro e “Nenhuma tarefa” no segundo.',
          'O modo lento sai de “Carregando…” para tempo limite; 503, formato inesperado e rede desligada têm mensagens distintas. Ao recuperar o servidor, uma nova leitura volta a exibir a tarefa.'
        ]
      },
      quiz: {prompt: 'A resposta para GET /api/tarefas veio com 503. Como o cliente deve tratar o resultado?', choices: ['Tratar como falha de conexão: o fetch rejeita sempre que o status não é 2xx.', 'Ler o status, mostrar indisponibilidade e oferecer nova tentativa da leitura.', 'Retornar uma lista vazia para que a página não mostre erro.'], answer: 1, feedback: 'O 503 é uma resposta HTTP, não uma ausência de resposta. Transformá-lo em lista vazia esconderia uma falha e faria o usuário pensar que perdeu suas tarefas.'},
      refs: ['http', 'fetch']
    },
    {
      id: 'backend', title: 'Backend: contratos antes de CRUD', minutes: 45,
      objective: 'Definir como criar, consultar, alterar e excluir tarefas, incluindo validação no servidor e respostas de erro consistentes.',
      blocks: [
        {title: 'Separe transporte de regra de negócio', text: 'O manipulador HTTP interpreta rota, método e JSON; o serviço valida a operação e chama o repositório, que hoje guarda tarefas em memória. Assim, trocar o armazenamento por SQL não exige mudar a resposta que a página consome.'},
        {title: 'Descreva o resultado de cada operação', text: 'POST cria uma tarefa e responde 201 com o objeto criado e Location apontando para sua rota; GET consulta sem alterar os dados. PATCH muda só campos declarados no contrato e responde 200 com o resultado; DELETE bem-sucedido responde 204 sem corpo. Não chame response.json() para um 204.'},
        {title: 'Valide na fronteira do servidor', text: 'O formulário melhora a experiência, mas o servidor precisa rejeitar valores e campos que não aceita, inclusive donoId enviado pelo cliente. Diferencie JSON malformado (400), conteúdo que não é JSON onde ele é exigido (415) e um JSON válido com campos inválidos (422). Envie um código de erro estável e uma mensagem curta, sem expor detalhes internos.'}
      ],
      example: {label: 'Contrato HTTP · criar uma tarefa a partir da base fictícia inicial', text: `POST /api/tarefas
Content-Type: application/json

{"titulo":"Rever plano"}

201 Created
Location: /api/tarefas/3
Content-Type: application/json

{"tarefa":{"id":3,"donoId":1,"titulo":"Rever plano","status":"pendente"}}`},
      lab: {
        title: 'Troque as respostas simuladas por um CRUD em memória',
        steps: [
          'Use um Map com as tarefas fictícias “Planejar sprint” (id 1, dono 1) e “Rever notas” (id 2, dono 2), ambas pendentes, e gere os novos IDs no servidor. Implemente GET e POST em /api/tarefas, mais GET, PATCH e DELETE em /api/tarefas/:id. Use {tarefas} para a lista, {tarefa} para um item, 404 para ID inexistente e 204 sem corpo ao excluir.',
          'Valide a entrada antes de editar: POST aceita só titulo como texto; aplique trim e exija 1 a 120 caracteres no resultado. PATCH aceita só status, com pendente ou concluida. Por enquanto, atribua criações a Ana (dono 1) no serviço; troque esse valor pela sessão na aula de acesso. Retorne erros como {"erro":{"codigo":"TITULO_INVALIDO","mensagem":"Informe um título de 1 a 120 caracteres."}}, com código e mensagem adequados ao caso.',
          'Ligue ao serviço o campo “Título da tarefa”, o botão “Criar tarefa” e as ações de concluir e excluir com confirmação. Atualize a lista após confirmação do servidor e preserve o texto digitado se o cadastro falhar. Registre num README as rotas e os corpos esperados para não alterar o contrato sem perceber.'
        ],
        checks: [
          'Na aba Rede, criar mostra 201 e Location; consultar esse endereço mostra a tarefa, concluir mostra 200 com status concluida e excluir mostra 204 sem corpo seguido de 404 ao consultar o item.',
          'Enviar um título vazio por um teste HTTP local devolve 422 com o código esperado; a lista não ganha uma tarefa, nem aparece sucesso na interface.'
        ]
      },
      quiz: {prompt: 'O painel recebeu 204 ao excluir uma tarefa. Qual é a melhor ação do cliente?', choices: ['Ler o JSON da resposta para confirmar que existe um campo tarefa.', 'Repetir a exclusão para confirmar que o servidor processou a primeira.', 'Atualizar ou recarregar a lista sem tentar interpretar um corpo JSON.'], answer: 2, feedback: 'O 204 confirma sucesso sem conteúdo. Tentar analisar um corpo vazio criaria um erro artificial depois de uma operação bem-sucedida.'},
      refs: ['fullstack', 'http']
    },
    {
      id: 'banco-sql', title: 'SQL: modelo, consultas e migrações', minutes: 52,
      objective: 'Persistir tarefas em SQLite, aplicar restrições no banco e evoluir o esquema sem recriar a base.',
      blocks: [
        {title: 'Modele as relações e os limites', text: 'Uma pessoa pode ser dona de várias tarefas; cada tarefa precisa de uma pessoa existente. A chave estrangeira impede registros órfãos e CHECK limita o status; mantenha a validação na API para dar mensagens úteis antes de gravar. No SQLite, confirme que chaves estrangeiras estão habilitadas em cada conexão.'},
        {title: 'Escreva consultas que expliquem a intenção', text: 'Escolha as colunas retornadas e ordene explicitamente, porque sem ORDER BY a ordem não é garantida. Use parâmetros vinculados para valores usados em WHERE e INSERT, separando dados da instrução SQL. Um índice pode ajudar filtros frequentes, mas ocupa espaço e aumenta trabalho nas escritas: consulte o plano antes de acumular índices.'},
        {title: 'Trate o esquema como código versionado', text: 'Uma migração tem ordem, arquivo revisável e registro de aplicação; dados fictícios de teste são carregados por um seed separado. Aplique cada migração e seu registro na mesma transação, revertendo em conjunto se houver erro. Verifique uma base vazia e uma cópia da versão anterior antes de considerar a migração pronta.'}
      ],
      example: {label: 'SQLite · primeira migração do painel', text: `CREATE TABLE usuarios (
  id INTEGER PRIMARY KEY,
  nome TEXT NOT NULL,
  papel TEXT NOT NULL CHECK (papel IN ('colaborador', 'supervisor'))
);
CREATE TABLE tarefas (
  id INTEGER PRIMARY KEY,
  dono_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
  titulo TEXT NOT NULL CHECK (length(trim(titulo)) BETWEEN 1 AND 120),
  status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'concluida'))
);`},
      lab: {
        title: 'Faça as tarefas sobreviverem a um reinício',
        steps: [
          'Salve o exemplo como migrations/001-inicial.sql. Em db.mjs, use DatabaseSync de node:sqlite, habilite PRAGMA foreign_keys = ON antes das transações e crie schema_migrations (versao como chave primária). Adicione os comandos migrate e seed com caminho do banco; crie data/ e mantenha essa pasta fora do Git.',
          'Execute node db.mjs migrate data/painel.sqlite e node db.mjs seed data/painel.sqlite numa base nova. Semeie Ana (id 1, colaborador), Beto (id 2, supervisor) e as duas tarefas da aula anterior. No servidor, aceite --db com padrão data/painel.sqlite; troque o Map por consultas preparadas e converta dono_id em donoId na resposta.',
          'Conclua “Planejar sprint”, feche o servidor e copie a base para data/ensaio.sqlite. Crie migrations/002-filtros.sql com CREATE INDEX idx_tarefas_dono_status ON tarefas(dono_id, status) e execute migrate nessa cópia. Compare EXPLAIN QUERY PLAN para WHERE dono_id = ? AND status = ? ORDER BY id antes e depois do índice. Rode migrate mais uma vez e inicie node server.mjs --db data/ensaio.sqlite.'
        ],
        checks: [
          'Depois de migrar e reiniciar, “Planejar sprint” ainda está concluída. A migração 002 aparece uma vez em schema_migrations mesmo após reaplicação, e a quantidade de tarefas permanece a mesma.',
          'Em uma base fictícia de teste, tentar gravar uma tarefa associada a um dono inexistente gera erro de chave estrangeira e não acrescenta uma linha.'
        ]
      },
      quiz: {prompt: 'O painel já tem tarefas salvas e precisa de um índice novo. Como alterar o esquema?', choices: ['Criar uma migração numerada, aplicar a uma cópia e conferir os registros antes de usar a versão nova.', 'Alterar só a migração inicial: bancos existentes usarão o arquivo atualizado no próximo restart.', 'Recriar todas as tabelas e executar o seed de novo para uniformizar os ambientes.'], answer: 0, feedback: 'O banco registra quais migrações já executou; editar a primeira não atualiza as bases existentes. Uma migração nova permite testar o caminho real de atualização sem trocar dados por fixtures.'},
      refs: ['sql', 'sqlite']
    },
    {
      id: 'identidade-acesso', title: 'Identidade, permissões e segurança por linha', minutes: 55,
      objective: 'Separar autenticação de autorização e aplicar, no servidor e no banco, regras verificáveis para dois perfis fictícios.',
      blocks: [
        {title: 'Identidade não é permissão', text: 'Autenticação verifica a identidade; autorização decide o que aquela identidade pode fazer com cada recurso. O seletor de Ana e Beto deste laboratório apenas simula um login e serve para testar sessões, não para provar a identidade de pessoas reais. Não publique o modo de demonstração.'},
        {title: 'A regra mora atrás da tela', text: 'Ana, colaboradora, lê apenas suas tarefas; Beto, supervisor, lê todas, mas ambos só editam e excluem as próprias. O servidor obtém usuário e papel da sessão válida, atribui o dono na criação e limita as escritas a esse dono. Ocultar um botão ajuda na interface, mas não substitui a restrição em cada rota.'},
        {title: 'RLS é outra camada de defesa', text: 'O SQLite não tem Row-Level Security: neste projeto o serviço controla quais linhas entram nas consultas. No PostgreSQL, RLS avalia políticas dentro do banco além das permissões concedidas ao papel; em UPDATE, USING restringe a linha atual e WITH CHECK valida a linha que resultaria da mudança. Valide com papéis restritos em uma base fictícia, não com o administrador nem com o dono da tabela.'}
      ],
      example: {label: 'PostgreSQL opcional · RLS somente para leitura de tarefas fictícias', text: `-- Recorte para uma base isolada com as duas tarefas fictícias já semeadas.
-- nexum_ana e nexum_beto são papéis restritos de teste, não donos da tabela.
ALTER TABLE tarefas ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON tarefas TO nexum_ana, nexum_beto;
CREATE POLICY ler_tarefas_demo ON tarefas
  FOR SELECT TO nexum_ana, nexum_beto
  USING ((current_user = 'nexum_ana' AND dono_id = 1)
         OR current_user = 'nexum_beto');
-- Este exemplo não concede escrita. O caminho principal permanece no SQLite.`},
      lab: {
        title: 'Prove as permissões de Ana, Beto e de um visitante',
        steps: [
          'Abra o modo de demonstração com node server.mjs --demo, só no loopback; sem a opção, a rota de sessão demo retorna 404. Crie “Entrar como Ana” e “Entrar como Beto”: POST /api/sessao-demo aceita só o perfil fictício escolhido. Gere um identificador aleatório com node:crypto, guarde a sessão no servidor com validade de 30 minutos e envie o cookie com HttpOnly, SameSite=Strict e Path=/. Invalide a sessão anterior na troca de perfil e no logout (DELETE na mesma rota), removendo o cookie no logout.',
          'Exija sessão válida nas rotas de tarefas e valide o cabeçalho Origin das escritas contra a origem local configurada. Limite as leituras ao perfil e filtre PATCH e DELETE com WHERE id = ? AND dono_id = ?, sem aceitar papel ou dono no corpo. Use 401 sem sessão, 404 para recurso ausente ou não visível e 403 quando o perfil pode ler a tarefa, mas não alterá-la.',
          'Com uma base semeada, escreva verificações HTTP locais para listar como visitante, Ana e Beto, concluir uma tarefa própria e confirmar que a política impede Beto de editar a tarefa de Ana. Se já tiver PostgreSQL local, crie uma base isolada com as mesmas duas tarefas fictícias, aplique o exemplo como mantenedor e compare o SELECT dos dois papéis de teste sem privilégios de dono. É uma prática opcional.'
        ],
        checks: [
          'Sem sessão, a lista responde 401; Ana vê só “Planejar sprint”, não vê “Rever notas” em consulta individual (404) e pode concluir sua tarefa.',
          'Beto vê os dois registros. A verificação local de edição sobre a tarefa de Ana recebe 403 e uma leitura posterior confirma que a linha manteve o status anterior.'
        ]
      },
      quiz: {prompt: 'Beto consegue ler a tarefa de Ana. Qual regra impede que ele edite a tarefa?', choices: ['Omitir o botão Editar quando a tarefa aparecer no navegador de Beto.', 'Verificar a sessão e condicionar a escrita no servidor à propriedade da linha, sem usar o dono informado pelo cliente.', 'Aceitar a atualização de qualquer usuário com sessão, já que a identidade foi verificada.'], answer: 1, feedback: 'O servidor tem a regra confiável e a consulta aplica essa regra à linha. Login válido não dá todas as permissões; a visibilidade do botão é apenas um reflexo da política.'},
      refs: ['rls', 'owasp']
    },
    {
      id: 'testes-integracao', title: 'Testes de integração e de ponta a ponta', minutes: 48,
      objective: 'Verificar o contrato HTTP com o banco real do projeto e a experiência de uso num navegador local.',
      blocks: [
        {title: 'Teste a fronteira que pode quebrar', text: 'Um teste unitário pode verificar se um título é válido; um teste de integração confirma que rota, regra e consulta concordam sobre o mesmo título. Suba o servidor em uma porta livre com SQLite em memória, aplique as migrações reais, use sessões fictícias e compare status e efeito persistido na base do teste.'},
        {title: 'No navegador, observe a jornada', text: 'Um teste de ponta a ponta prova que um clique, uma requisição e a atualização da interface formam um fluxo completo. Localize elementos pelo rótulo ou papel acessível e espere a condição ficar verdadeira, em vez de depender de pausas arbitrárias ou de classes de CSS.'},
        {title: 'Teste repetível é teste útil', text: 'Comece com dados conhecidos, não com tarefas de uma execução anterior nem com o banco de trabalho aberto. Um teste de acesso precisa verificar a ausência de efeito após uma negativa, e não apenas o código 403. No relatório, indique qual cenário falhou e em que camada foi observado.'}
      ],
      example: {label: 'Playwright · Ana cria uma tarefa pela interface', text: `import { test, expect } from '@playwright/test';

test('Ana cria uma tarefa', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Entrar como Ana' }).click();
  await page.getByLabel('Título da tarefa').fill('Revisar backlog');
  await page.getByRole('button', { name: 'Criar tarefa' }).click();
  const tarefa = page.getByRole('listitem').filter({ hasText: 'Revisar backlog' });
  await expect(tarefa).toBeVisible();
});`},
      lab: {
        title: 'Monte uma suíte para o Painel de Tarefas local',
        steps: [
          'Extraia uma função que configure o servidor com banco e modo demo injetáveis. Com node:test, use uma base :memory: migrada e semeada e escute em 127.0.0.1 na porta 0 (o sistema escolhe a porta) em cada caso; encerre o servidor e feche o banco ao terminar. Teste 201 com gravação, 422 sem gravação, 401 sem sessão e 403 sem alteração. Para escritas válidas, envie a origem local esperada e o cookie da sessão fictícia.',
          'Crie package.json com npm init -y se ainda não existir, instale com npm install -D @playwright/test, guarde o package-lock.json e baixe o Chromium com npx playwright install chromium. Em playwright.config.mjs, use testDir: "e2e", use.baseURL no loopback na porta 3001 e webServer com port: 3001, reuseExistingServer: false e command: "node server.mjs --demo --port 3001 --db :memory: --seed". Implemente --port e --seed; aplique as migrações e o seed antes de escutar no teste.',
          'Adapte o exemplo para também concluir a tarefa e confirmar o estado após recarregar. Rode node --test test/integration.test.mjs e npx playwright test --workers=1. Mude temporariamente o rótulo “Criar tarefa” numa cópia local para observar a falha do teste de interface e restaure o rótulo original.'
        ],
        checks: [
          'O teste de integração registra 201 seguido de leitura da nova tarefa, e 403 seguido de leitura da linha original sem alteração.',
          'O teste no Chromium prova criação e conclusão mesmo após recarregar, falha com o rótulo trocado e volta a passar com ele restaurado; o arquivo data/painel.sqlite não é aberto pela suíte.'
        ]
      },
      quiz: {prompt: 'O serviço guarda a tarefa corretamente, mas o botão não dispara o envio. Qual teste documenta melhor esse defeito?', choices: ['Um teste unitário que valida a função de normalização de títulos.', 'Um teste de integração que envia POST diretamente e recebe 201.', 'Um teste no navegador que preenche o formulário, clica no botão e espera a tarefa aparecer.'], answer: 2, feedback: 'Só a jornada no navegador passa pelo evento do botão e pela atualização da página. O POST direto prova o contrato da API, mas não que a interface o acionou.'},
      refs: ['tests', 'playwright']
    },
    {
      id: 'ci-cd', title: 'CI/CD: verificação, prévia e rollback', minutes: 46,
      objective: 'Montar um pipeline local que bloqueia versões com falhas, gera um pacote identificado e permite ensaiar promoção e reversão.',
      blocks: [
        {title: 'Automatize a decisão de continuar', text: 'CI, ou integração contínua, reúne verificações executáveis para cada mudança; rodar um script no próprio computador é suficiente para ensaiar a sequência. Entrega contínua prepara uma versão publicável sem exigir publicação automática. Use a mesma versão do Node, o lockfile e códigos de saída para evitar uma aprovação subjetiva.'},
        {title: 'Prévia não é o ambiente ativo', text: 'Empacote o commit que passou nos testes, dê ao arquivo um identificador e execute a prévia em outra pasta e outra porta. Use nela uma base fictícia separada; o teste de prévia não deve alterar as tarefas da versão ativa. Antes de promover, confirme a versão, a tela e uma leitura autenticada.'},
        {title: 'Reverter o app não reverte o banco', text: 'Guarde a última versão funcional e seus comandos de execução para não depender de reconstruir arquivos às pressas. Antes de alterar o esquema, planeje uma migração compatível com a versão anterior e ensaie a recuperação em uma cópia. Restaurar uma cópia antiga por cima da base ativa pode descartar gravações posteriores.'}
      ],
      example: {label: 'Terminal Bash · gerar o pacote só depois das verificações', text: `# Rode da raiz de uma cópia limpa do commit candidato; releases/ fica fora do Git.
# Pré-requisito: Chromium instalado para o Playwright.
npm ci && npm run verify && mkdir -p releases &&
git archive --format=zip --output="releases/$(git rev-parse --short HEAD).zip" HEAD`},
      lab: {
        title: 'Ensaie duas versões sem publicar o painel',
        steps: [
          'Crie scripts test:integracao e test:e2e no package.json com os comandos da aula anterior. Em verify, encadeie node --check server.mjs, npm run test:integracao e npm run test:e2e com &&. Ignore data/, node_modules/, releases/ e relatórios de teste no Git; gere o pacote com o exemplo a partir de uma cópia limpa, sem segredos nem banco versionado.',
          'Empacote a versão A e depois a versão B com rótulo visível diferente e esquema compatível. Extraia B em outra pasta, instale as dependências se necessário e rode o servidor com --demo --port 3100 e --db apontando para uma base fictícia própria, já migrada e semeada. Com A ainda na porta 3000, confira B no navegador e registre o commit e uma leitura autenticada.',
          'Crie uma tarefa em A e anote seu título. Pare A e inicie B com --demo --port 3000, apontando --db para o caminho absoluto do mesmo arquivo de A, sem rodar o seed de novo. Depois pare B e reinicie A sobre esse arquivo, sem restaurá-lo. Registre o passo a passo; automação hospedada é opcional e não deve publicar o modo demo.'
        ],
        checks: [
          'Com um teste deliberadamente vermelho em um commit de ensaio, o comando termina com erro e não produz um novo pacote. O candidato que passa gera um ZIP com o identificador do commit.',
          'A prévia em 3100 mostra o rótulo de B com base separada. A porta 3000 mostra B após a promoção e volta a A após o rollback; o login fictício e a tarefa criada antes da troca continuam funcionando em A.'
        ]
      },
      quiz: {prompt: 'A versão nova mudou o esquema e a revisão falhou. Qual é a primeira medida antes de voltar ao pacote anterior?', choices: ['Confirmar, com o ensaio e a documentação da migração, se a versão anterior consegue usar o esquema atual.', 'Trocar o pacote e assumir que o banco retorna ao esquema antigo com a troca.', 'Restaurar a cópia anterior imediatamente para garantir que o esquema combine com o pacote.'], answer: 0, feedback: 'Aplicação e banco têm ciclos diferentes. Confirme compatibilidade e impacto nas gravações para não converter uma falha do aplicativo em perda de dados.'},
      refs: ['actions']
    },
    {
      id: 'qualidade-web', title: 'Qualidade web: acessibilidade e desempenho', minutes: 42,
      objective: 'Melhorar o fluxo de tarefas com teclado, mensagens acessíveis e medições comparáveis em tela pequena.',
      blocks: [
        {title: 'A interface tem de funcionar sem mouse', text: 'Use botões e campos nativos com rótulos visíveis e garanta que o foco apareça sobre o fundo, inclusive em temas escuros. Ao excluir um item, leve o foco a um controle equivalente da lista ou ao seu título se ela ficar vazia. Identifique status por texto, não só por cor.'},
        {title: 'Mudanças precisam ser percebidas', text: 'Mantenha uma região de status já presente na página e atualize seu texto quando uma tarefa for criada ou salva. Ao sinalizar erro de campo, associe a mensagem ao campo e deixe claro como corrigir. Se houver animações, respeite prefers-reduced-motion e não faça o sucesso depender de um efeito visual.'},
        {title: 'Meça antes de otimizar', text: 'LCP mede quando o maior conteúdo visível é renderizado, INP mede a capacidade de resposta às interações e CLS registra deslocamentos inesperados do layout. No laboratório, compare o mesmo fluxo, a mesma base e o mesmo perfil do navegador antes e depois de uma mudança. Medidas locais orientam o diagnóstico, mas não representam usuários reais.'}
      ],
      example: {label: 'HTML · formulário operável e retorno anunciado', text: `<form id="nova-tarefa">
  <label for="titulo">Título da tarefa</label>
  <input id="titulo" name="titulo" required aria-describedby="ajuda-titulo">
  <p id="ajuda-titulo">Até 120 caracteres.</p>
  <button type="submit">Criar tarefa</button>
</form>
<p id="estado" role="status"></p>`},
      lab: {
        title: 'Passe pelo mesmo fluxo com menos barreiras',
        steps: [
          'Abra o painel com largura de 320 px e percorra entrada, cadastro, conclusão e exclusão usando Tab, Shift+Tab e Enter. Registre a ordem do foco e inspecione os rótulos na árvore de acessibilidade ou em um leitor de tela. Anote onde a confirmação ou o erro não chega a quem não pode depender da cor.',
          'Aplique o formulário e atualize o nó de status via textContent com “Tarefa criada.” após 201. Corrija foco pós-exclusão, contraste de texto e estado de foco, associação dos erros aos campos e qualquer rolagem horizontal do fluxo principal. Repita os passos com movimento reduzido ativado no navegador.',
          'Na aba Desempenho, grave três carregamentos da lista como Ana, numa base de ensaio com 200 tarefas fictícias dela, com as mesmas configurações de cache e dispositivo. Escolha LCP ou CLS e anote a mediana. Mude só uma coisa ligada ao traço, como reservar espaço para um aviso que desloca a lista no carregamento; repita as três medições e anote valor, unidade, diferença e próxima hipótese.'
        ],
        checks: [
          'O fluxo principal funciona a 320 px por teclado, a ação de excluir não perde o foco e a região de status expõe “Tarefa criada.” sem depender da cor ou de animação.',
          'O registro inclui três amostras antes e três depois nas mesmas condições e permite calcular as duas medianas. Mesmo se não houver ganho, é possível ver qual hipótese foi testada e o que medir em seguida.'
        ]
      },
      quiz: {prompt: 'O formulário recebeu 201 e mudou apenas de cor. Qual ajuste comunica melhor o resultado?', choices: ['Usar um tom verde mais saturado, sem alterar o HTML.', 'Atualizar a região de status já presente com o texto “Tarefa criada.” e manter a indicação visível.', 'Mover o foco para o começo da página sempre que uma tarefa for criada.'], answer: 1, feedback: 'O texto visível não depende da percepção de cor, e a região de status pode anunciar a atualização sem interromper a navegação por teclado.'},
      refs: ['w3c', 'vitals']
    },
    {
      id: 'seguranca-privacidade', title: 'Privacidade e segurança desde o desenho', minutes: 49,
      objective: 'Minimizar os dados do painel, reforçar suas fronteiras e revisar mudanças e dependências antes de liberar uma versão.',
      blocks: [
        {title: 'Dados têm finalidade e prazo', text: 'Para demonstrar tarefas, bastam nomes fictícios, papéis, dono, título e status; endereço, telefone e e-mail não ajudam a cumprir o objetivo. Documente onde a base, a sessão e os logs ficam e quando deixam de ser necessários. Não registre cookies ou corpos de requisição e não coloque dados de clientes, trabalho ou credenciais em testes ou prompts.'},
        {title: 'Uma proteção em cada fronteira', text: 'Limite o tamanho dos corpos recebidos, aceite só os campos previstos e verifique origem e sessão antes de alterar dados. Use parâmetros vinculados no SQLite e textContent para exibir títulos como texto, sem interpretá-los como HTML. Evite cache de respostas privadas com Cache-Control: no-store e mantenha o login fictício restrito à demonstração local.'},
        {title: 'Revise o código, não a confiança no autor', text: 'Leia o diff seguindo a requisição da tela até o banco: confirme quem pode acessar, qual dado sai e o que ocorre quando falha. Em cada nova dependência, confira a necessidade, a origem, a licença e as mudanças no lockfile; alertas de vulnerabilidade ajudam a priorizar, mas não provam ausência de problemas. Se a IA escrever código ou apoiar a revisão, valide as observações em testes defensivos locais antes de aceitar o trecho.'}
      ],
      example: {label: 'Prompt opcional · roteiro de revisão de um diff com dados fictícios', text: `Revise este diff do Painel de Tarefas, sem usar dados de pessoas reais.
Para cada achado, aponte arquivo e linha e descreva quem pode acessar qual dado.
Separe o que está comprovado, o que é hipótese e o que não foi avaliado.
Sugira a menor correção e um teste defensivo local com as personas fictícias.
Confira campos liberados, logs, dependências e lockfile. Não adicione pacotes nem publique nada.`},
      lab: {
        title: 'Faça a revisão final antes de empacotar',
        steps: [
          'No README, faça um inventário com campo, finalidade, local e prazo: as tarefas ficam em SQLite no computador; a sessão fictícia expira em 30 minutos ou no logout; logs do laboratório usam apenas campos como rota, status e duração. Mantenha bases, logs e arquivos de configuração local fora do Git e não reutilize bases reais.',
          'No servidor, aplique limite de 8 KiB durante a leitura do corpo JSON e retorne 413 sem processar o conteúdo excedente. Revise a lista de campos permitidos, a origem nas escritas, o escopo das consultas e o uso de textContent. Aplique no-store a respostas autenticadas e de sessão, e confirme que a rota demo não funciona quando o servidor inicia sem --demo.',
          'Faça a revisão do diff por conta própria ou com o roteiro opcional, usando apenas trechos sem dados sensíveis. Revise package-lock.json e a árvore com npm ls --all; consulte npm audit se houver acesso ao registro, sem aplicar correções forçadas automaticamente. Registre decisões, rode npm run verify e guarde a evidência da revisão junto da versão.'
        ],
        checks: [
          'Com a suíte local, JSON bem formado acima de 8 KiB retorna 413 sem criar registro, uma edição fora da política continua negada e o login fictício não funciona sem --demo.',
          'Um log de criação e um log de erro não contêm título, cookie ou corpo; a revisão anota a finalidade das dependências e quais alertas ou limites precisam de acompanhamento, inclusive se a consulta ao registro não foi possível.'
        ]
      },
      quiz: {prompt: 'O npm audit não apontou alertas e o diff gerado pela IA parece correto. O que ainda precisa ser feito antes de liberar o pacote?', choices: ['Liberar: a auditoria cobre as dependências e o autor já conferiu o código gerado.', 'Rodar apenas os testes de interface porque o lockfile faz o restante da revisão.', 'Revisar a lógica e a exposição de dados no diff, conferir as mudanças de dependências e repetir as verificações defensivas.'], answer: 2, feedback: 'A auditoria sinaliza problemas conhecidos nas dependências. Ela não prova que a autorização, os logs ou a política de retenção do painel estão corretos.'},
      refs: ['anpd', 'review']
    }
  ],
  project: {
    title: 'Projeto Pleno · Painel de Tarefas full-stack local',
    description: 'Entregue uma interface em HTML, CSS e JavaScript, uma API Node.js e persistência em SQLite no mesmo computador. Ana e Beto são personas fictícias e o seletor só existe no modo demo local, não é login de produção. Instale as ferramentas locais e use o pipeline no terminal; banco ou automação hospedados são alternativas e não são necessários para nenhuma entrega.',
    steps: [
      'Sirva a interface e a API na mesma origem, no loopback. Documente os formatos da lista, item e erro, implemente o CRUD e mostre carregamento, lista vazia, falhas e tempo limite.',
      'Crie as migrações SQLite e o seed separado de Ana e Beto, com uma tarefa de exemplo para cada um. Demonstre que os registros sobrevivem a reinício e à migração do índice na cópia de ensaio.',
      'Implemente sessão demo com expiração e logout e faça cumprir a matriz: Ana só lê suas tarefas; Beto lê todas; ambos alteram ou excluem apenas as próprias. Use parâmetros SQL e confira decisões de acesso pelas respostas e pelas linhas armazenadas.',
      'Automatize os testes HTTP e de navegador com bases fictícias separadas. Demonstre um teste que falha quando uma regra observável deixa de ser cumprida e volta a passar após a correção.',
      'Empacote dois commits verificados, execute uma prévia com base separada e ensaie promoção e rollback na porta estável sem apagar ou restaurar a base ativa.',
      'Repita o fluxo a 320 px e por teclado; registre uma comparação de desempenho. Finalize com inventário de dados, retenção, revisão do diff e decisão sobre cada dependência nova.'
    ],
    deliverables: [
      'Código e README com requisito de Node.js, comandos de instalação, migração, seed, execução local e testes; contrato HTTP e matriz de acesso das duas personas.',
      'Duas migrações SQL versionadas e seed sintético separado, sem arquivos do banco ou segredos no repositório.',
      'Suíte HTTP e Playwright, lockfile e comando npm run verify, com resultados anotados de casos permitidos, negados e regressão.',
      'Registro de dois artefatos identificados, prévia e rollback com a tarefa preservada na mesma base; instruções para repetir o ensaio.',
      'Checklist de teclado e acessibilidade, medições comparáveis e revisão de código, privacidade, logs e dependências.'
    ],
    rubric: [
      'Execução: a partir do README e de uma base nova, é possível migrar, semear, usar o CRUD e confirmar persistência após reinício sem criar conta em serviço externo.',
      'Controle de acesso: sessão ausente recebe 401, Ana não lê linhas de Beto e Beto não altera linhas de Ana; cada negativa de escrita deixa os registros intactos. O modo demo não funciona sem a opção explícita.',
      'Verificação: a suíte isolada prova o contrato HTTP e pelo menos um fluxo no navegador. Uma falha bloqueia a criação de um novo pacote; os testes não abrem a base de trabalho.',
      'Entrega: a prévia usa outro banco; a reversão comprovada restaura o código anterior sem perder a tarefa do ensaio e sem presumir reversão do esquema.',
      'Qualidade e responsabilidade: o fluxo funciona com teclado e tela estreita, as medições são reproduzíveis e o inventário explica por que cada dado existe. Não há dados reais, cookies nos logs nem dependências novas sem justificativa.'
    ]
  }
});
