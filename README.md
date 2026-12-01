# NEXUM

Formação aberta e prática em IA, vibe coding e engenharia de software. A página inicial tem cartas de missão, trilhas rápidas e laboratório de prompts. A **Academia** (`academia.html`) organiza quatro níveis em um leitor de aulas, com exemplos copiáveis, exercícios, quizzes, projetos, guia de ferramentas, glossário e fontes externas. O índice de **Dossiês práticos** (`academia.html#dossies`) reúne aprofundamentos opcionais.

## Edição pública

[Abra o NEXUM na web](https://keszeosouzavaldez-max.github.io/NEXUM/), publicado pelo GitHub Pages a partir da branch `main`. O domínio `nexum.com` já é usado por outra empresa. Nesta edição é possível instalar o app, salvar o progresso e usar offline após a primeira visita com conexão.

O script `scripts/prepare-publish.cjs` existe para hospedagens que exigem pacote próprio (rotas sem `.html`, fontes incorporadas). No GitHub Pages, a publicação é feita enviando a branch `main`; a capa `assets/nexum-share.jpg` e os metadados Open Graph ficam na home e na Academia, com as URLs absolutas deste endereço.

## Executar e instalar o app offline

Para prévia local, com Python 3, execute na raiz do projeto:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

1. Abra `http://127.0.0.1:8000/` no navegador. O app precisa ser servido por **HTTPS** ou por **HTTP no loopback** (`localhost` ou `127.0.0.1`). Abrir `index.html` diretamente (`file://`) permite ler o site, mas não instala o app nem o cache offline. O servidor de prévia é apenas local; não o exponha na rede.
2. Em **Usar offline**, aguarde **Pronto para uso offline**. O navegador salva a formação inteira de uma vez, inclusive as aulas ainda não abertas.
3. No Chrome ou Edge, use **Instalar NEXUM** quando disponível, o ícone na barra de endereço ou a opção do menu. No Android, procure **Instalar app** ou **Adicionar à tela inicial**. No Safari do iPhone/iPad, use **Compartilhar → Adicionar à Tela de Início**; abra o app pelo ícone uma vez com conexão e aguarde **Pronto para uso offline**. Sem opção de instalar, reabra o mesmo endereço na aba: o cache também funciona sem instalar.
4. Para verificar, encerre o servidor de prévia com **Ctrl+C**, reabra o app ou o endereço e visite uma aula ainda não aberta. Confira o glossário, responda a um quiz e abra um laboratório. Use o mesmo navegador, perfil, endereço e porta; abrir outra origem não transfere o cache nem o progresso.

**Disponível offline:** página inicial, Academia, aulas, dossiês e seus simuladores, projetos, quizzes, glossário, índice de referências, progresso, gerador de prompts e laboratórios de navegador. **Fora do cache:** YouTube, sites e ferramentas externas. A simulação HTTP roda no navegador; o modo HTTP real do exemplo pede o servidor local separado da porta 3000.

O site não requer backend, API nem dependências de execução. As fontes DM Sans e Space Grotesk estão em `vendor/fonts/`, com as respectivas licenças SIL OFL 1.1. A marca vetorial está em `assets/nexum-logo.svg`, o símbolo transparente em `assets/nexum-symbol.svg` e os ícones de instalação em `assets/`.

## Como a formação funciona

1. **Iniciante:** pratique IA em estudos e no trabalho, defina critérios de prompt e construa um painel HTML, CSS e JavaScript.
2. **Júnior:** entregue o painel com Git, regras testáveis, fluxo acessível, documentação e prévia reproduzível.
3. **Pleno:** evolua para uma API local, SQL, permissões, testes de integração, CI/CD e ensaio de rollback.
4. **Sênior:** registre decisões, supervisione assistência de IA, compare resultados e demonstre falha e recuperação. A rubrica avalia as evidências de um capstone, não certifica senioridade profissional.

A formação e os exercícios principais não exigem assinatura. Alguns exercícios avançados pedem ferramentas locais abertas (por exemplo, Git, Node.js e Playwright). Hospedagem, modelos/serviços externos e contas são opcionais. Use apenas dados fictícios nos laboratórios.

## Dossiês práticos

Oito aprofundamentos em português conectam especificações, documentação e pesquisa aplicada: testes por propriedades, foco e mensagens de status, retentativas idempotentes, migrações compatíveis, percentis e composição de tráfego, diagnóstico de RAG, separação de casos de avaliação e controle de ações propostas pela IA. Cada dossiê tem caso fictício, exercício, resultado esperado e fontes comentadas. Não é preciso abrir fontes externas, instalar pacotes ou chamar um modelo para praticar. O progresso e a sequência são separados do curso principal.

## Laboratórios e validação

- `laboratorios/painel/`: exemplo interativo de formulário, estado, filtro e persistência local. A própria página oferece os três arquivos para estudo.
- `laboratorios/api-local/`: simulador estático de respostas HTTP. Com Node.js, `node laboratorios/api-local/server.cjs` sobe a versão didática em `http://127.0.0.1:3000/?real=1`. Encerre com Ctrl+C. O servidor só fica no loopback e não é uma aplicação para publicação.
- `node --test tests/*.test.cjs`: valida currículo, rubricas, referências, simuladores dos dossiês, cenários do laboratório HTTP, manifesto, ícones e regras do cache offline. Use Node.js LTS compatível (24 ou mais recente).

## Conteúdo e manutenção

- `curriculo/iniciante.js`, `junior.js`, `pleno.js` e `senior.js`: conteúdo por etapa. Mantenha os IDs das aulas estáveis para os links `academia.html#aula-<id>` e o progresso. Os projetos usam `#projeto-<nivel>`.
- `curriculo/catalogo.js`: fontes oficiais/originais, recomendações e condições de ferramentas. Prefira links para o material de origem, explique por que foi incluído e verifique idioma, acesso e plano antes de atualizar a data da curadoria.
- `curriculo/dossies.js`: casos de aprofundamento. Preserve os IDs para links `academia.html#dossie-<id>` e indique as aulas-base, a prática com resultado esperado e as fontes originais. `curriculo/experimentos.js` contém três simulações determinísticas sem rede.
- `curriculo/glossario.js`: liga uma definição e um exemplo à aula ou ao dossiê relevante. Adicione sinônimos para siglas e termos em inglês.
- `manifest.webmanifest` e `sw.js`: entrada do app e pacote offline. Mantenha `start_url` estável: ele identifica a instalação do app. Ao mudar qualquer arquivo em `PRECACHE`, atualize `RELEASE` em `sw.js`; inclua novos arquivos necessários ao app na lista. Sirva `sw.js` e o manifesto com revalidação (`Cache-Control: no-cache`) no host de produção. A versão anterior fica ativa enquanto houver abas ou janelas do NEXUM abertas. Depois de baixar a atualização, feche todas e reabra; só o cache de arquivos é trocado, não o progresso.
- Links externos e exemplos: use os links originais e respeite licenças. Vídeos abrem no YouTube; o site não copia o conteúdo nem exige um plano pago para avançar. Catálogo inicial revisado em 01/12/2026. Planos, cadastros, certificados e disponibilidade podem mudar.

## Movimento, privacidade e progresso

A página inicial mantém as cartas com luz ao ponteiro e o controle de movimento. Os efeitos respeitam a preferência de movimento reduzido. Pause ou reative pelo botão: a escolha acompanha a navegação na mesma aba.

O progresso do curso principal, as conclusões dos dossiês, as etapas rápidas da página inicial e as tarefas da demonstração usam chaves distintas no `localStorage`. O cache do app é separado do progresso. Limpar os dados do site pode remover ambos, e o navegador pode liberar o cache para recuperar espaço. Não há conta nem sincronização. Quizzes e laboratório de prompts são processados no navegador e não enviam respostas a modelos. Links externos estão sujeitos às políticas dos serviços respectivos.
