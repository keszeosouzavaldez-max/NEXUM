# NEXUM

Uma primeira versão estática de uma plataforma de aprendizado prático em IA e vibe coding. Inclui duas trilhas, biblioteca de materiais externos, laboratório de prompts, desafios e orientações de uso responsável.

## Executar

Abra `index.html` em um navegador moderno ou sirva a pasta por HTTP, por exemplo:

```sh
python -m http.server 8000
```

Acesse `http://localhost:8000`. Não há dependências de instalação ou backend. A cena 3D usa Three.js 0.160.1, incluído em `vendor/` com sua licença MIT. As fontes tipográficas são carregadas do Google Fonts quando há conexão; fontes locais são usadas como alternativa.

## Experiência 3D e acessibilidade

A cena WebGL é gerada por código: portal inspirado em torii, cristal, órbitas e partículas. A animação responde ao movimento do ponteiro e pausa quando a cena sai da tela ou a aba fica oculta. As cartas de missão são botões acessíveis por teclado e sugerem caminhos conforme a escolha. Cartas e conteúdos também têm iluminação interativa e revelação ao rolar. O botão permite pausar ou retomar o movimento do site; a preferência do sistema por movimento reduzido inicia a experiência pausada. Quando WebGL não está disponível, uma arte estática em CSS aparece no lugar e o controle de movimento permanece acessível.

## Privacidade e progresso

As etapas e os desafios concluídos são guardados no `localStorage` do navegador e não são enviados a um servidor por este projeto. Limpar os dados do navegador apaga o progresso. O laboratório monta texto no próprio navegador e não envia prompts a ferramentas de IA; o usuário pode copiar o texto manualmente. Navegar para recursos externos está sujeito às políticas desses serviços.

## Curadoria e limitações

A seleção inicial foi pesquisada em 01/12/2026. Os links externos, idiomas, conteúdos e planos podem mudar; verifique disponibilidade e condições antes de divulgar. Alguns serviços podem exigir cadastro ou oferecer recursos pagos. Vídeos são vinculados diretamente ao YouTube. O projeto é um MVP e não inclui autenticação, sincronização entre dispositivos, backend, publicação automática nem revisão de segurança para produtos gerados por IA.
