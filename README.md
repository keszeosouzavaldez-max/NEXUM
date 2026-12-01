# NEXUM

Formação aberta e prática em IA, vibe coding e engenharia de software. A página inicial tem portal 3D, cartas de missão, trilhas rápidas e laboratório de prompts. A **Academia** (`academia.html`) organiza quatro níveis em um leitor de aulas, com exemplos copiáveis, exercícios, quizzes, projetos, guia de ferramentas, glossário e fontes externas.

## Executar

Abra `index.html` em um navegador moderno ou sirva a pasta por HTTP. Com Python 3, na raiz do projeto:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Acesse `http://127.0.0.1:8000` e entre em **Formação**. Prefira HTTP local para que o progresso fique na mesma origem entre as páginas; a persistência de páginas `file://` depende do navegador. Não há backend, instalação de dependências ou acesso a uma API para rodar o site. As fontes são carregadas do Google Fonts quando disponíveis; fontes locais são usadas como alternativa. Three.js 0.160.1 está em `vendor/` com licença MIT.

## Como a formação funciona

1. **Iniciante:** pratique IA em estudos e no trabalho, defina critérios de prompt e construa um painel HTML, CSS e JavaScript.
2. **Júnior:** entregue o painel com Git, regras testáveis, fluxo acessível, documentação e prévia reproduzível.
3. **Pleno:** evolua para uma API local, SQL, permissões, testes de integração, CI/CD e ensaio de rollback.
4. **Sênior:** registre decisões, supervisione assistência de IA, compare resultados e demonstre falha e recuperação. A rubrica avalia as evidências de um capstone, não certifica senioridade profissional.

A formação e os exercícios principais não exigem assinatura. Alguns exercícios avançados pedem ferramentas locais abertas (por exemplo, Git, Node.js e Playwright). Hospedagem, modelos/serviços externos e contas são opcionais. Use apenas dados fictícios nos laboratórios.

## Laboratórios e validação

- `laboratorios/painel/`: exemplo interativo de formulário, estado, filtro e persistência local. A própria página oferece os três arquivos para estudo.
- `laboratorios/api-local/`: simulador estático de respostas HTTP. Com Node.js, `node laboratorios/api-local/server.cjs` sobe a versão didática em `http://127.0.0.1:3000/?real=1`. Encerre com Ctrl+C. O servidor só fica no loopback e não é uma aplicação para publicação.
- `node --test tests/academy.test.cjs`: valida currículo, rubricas, referências internas, arquivos da página e os cenários HTTP do laboratório. Use Node.js LTS compatível (24 ou mais recente).

## Conteúdo e manutenção

- `curriculo/iniciante.js`, `junior.js`, `pleno.js` e `senior.js`: conteúdo por etapa. Mantenha os IDs das aulas estáveis para os links `academia.html#aula-<id>` e o progresso. Os projetos usam `#projeto-<nivel>`.
- `curriculo/catalogo.js`: fontes oficiais/originais, recomendações e condições de ferramentas. Prefira links para o material de origem, explique por que foi incluído e verifique idioma, acesso e plano antes de atualizar a data da curadoria.
- `curriculo/glossario.js`: liga uma definição e um exemplo à aula relevante. Adicione sinônimos para siglas e termos em inglês.
- Links externos e exemplos: use os links originais e respeite licenças. Vídeos abrem no YouTube; o site não copia o conteúdo nem exige um plano pago para avançar. Catálogo inicial revisado em 01/12/2026. Planos, cadastros, certificados e disponibilidade podem mudar.

## Movimento, privacidade e progresso

A página inicial mantém a cena WebGL e alternativa estática, as cartas com luz ao ponteiro e o controle de movimento. Os efeitos respeitam a preferência de movimento reduzido. Pause ou reative pelo botão: a escolha acompanha a navegação na mesma aba. O portal deixa de atualizar fora da tela ou com a aba oculta.

O progresso da Academia, as etapas rápidas da página inicial e as tarefas da demonstração usam chaves distintas no `localStorage`. Limpar os dados do navegador afeta o progresso; não há conta nem sincronização. Quizzes e laboratório de prompts são processados no navegador e não enviam respostas a modelos. Seguir links externos ou carregar fontes externas está sujeito às políticas dos serviços respectivos.
