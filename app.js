'use strict';
const tracks = [
  {id:'ia', label:'TRILHA 01', icon:'✳', title:'IA do zero', description:'Entenda os fundamentos e aprenda a conversar com a IA de forma prática e responsável.', lessons:[
    {id:'ia-1', title:'O que é inteligência artificial?', text:'IA reúne técnicas que permitem a sistemas executar tarefas associadas à inteligência humana. A IA generativa cria respostas a partir de padrões aprendidos, mas não garante que elas sejam verdadeiras.', task:'Pense em uma tarefa que você gostaria de melhorar e em como verificaria a resposta.', link:'https://learn.microsoft.com/pt-br/training/modules/intro-generative-ai-explore-basics/', linkText:'Explorar o módulo introdutório'},
    {id:'ia-2', title:'Como conversar com a IA', text:'Um bom pedido explica o objetivo, oferece contexto e indica o formato desejado. Experimente, avalie a resposta e refine sua instrução.', task:'Use o laboratório abaixo para criar e testar seu primeiro prompt.', link:'#laboratorio', linkText:'Abrir o laboratório de prompts'},
    {id:'ia-3', title:'Verifique antes de confiar', text:'Modelos podem apresentar informações imprecisas ou referências inexistentes com segurança. Compare afirmações importantes com fontes originais e atualizadas.', task:'Peça fontes para uma resposta e confira se elas existem e sustentam o que foi dito.', link:'https://learn.microsoft.com/pt-br/training/modules/fundamentals-generative-ai/', linkText:'Aprender sobre IA generativa e agentes'},
    {id:'ia-4', title:'Aplique na sua rotina', text:'IA pode ajudar a organizar ideias e praticar conteúdos, mas você continua responsável pelas decisões. Não insira senhas, dados sensíveis ou conteúdo confidencial.', task:'Crie um plano de estudos para um tema real e avalie se ele cabe em sua rotina.', link:'#desafios', linkText:'Ir para os desafios'}
  ]},
  {id:'vibe', label:'TRILHA 02', icon:'⌘', title:'Primeiro projeto com vibe coding', description:'Transforme uma ideia em um protótipo e aprenda a testar, revisar e iterar com IA.', lessons:[
    {id:'vibe-1', title:'Entenda o vibe coding', text:'Vibe coding é um fluxo de criação em que você descreve o que deseja e usa IA para gerar e ajustar código. Seu papel inclui especificar, testar e revisar o resultado.', task:'Anote uma ideia simples de página e a necessidade que ela resolve.', link:'https://odorico.ibict.br/curso/71/', linkText:'Conhecer o curso do Ibict'},
    {id:'vibe-2', title:'Descreva seu primeiro projeto', text:'Defina quem vai usar, qual problema será resolvido e quais são as funções essenciais. Comece pequeno: uma página simples é suficiente para praticar.', task:'Escreva um pedido com objetivo, público, visual e três funcionalidades.', link:'#laboratorio', linkText:'Criar um prompt para o projeto'},
    {id:'vibe-3', title:'Crie e ajuste o protótipo', text:'Use uma ferramenta de criação assistida por IA para gerar uma primeira versão. Revise o resultado e peça uma alteração específica por vez.', task:'Crie uma página simples e refine um elemento que não ficou como você esperava.', link:'https://docs.lovable.dev/introduction/getting-started', linkText:'Ver o guia oficial do Lovable (inglês)'},
    {id:'vibe-4', title:'Teste antes de compartilhar', text:'Verifique links, navegação, textos e visual no celular. Antes de publicar, revise o código, os acessos e as configurações de segurança; protótipos não são automaticamente seguros.', task:'Teste a página em dois tamanhos de tela e registre pelo menos uma melhoria.', link:'https://www.youtube.com/watch?v=W9l45HyB6o0', linkText:'Assistir à aula 1 do Ibict no YouTube'}
  ]}
];
const resources = [
 {type:'ia',label:'CURSO / MICROSOFT LEARN',lang:'PORTUGUÊS',title:'Introdução à IA generativa',desc:'Fundamentos de IA generativa, modelos de linguagem e pensamento crítico.',meta:'Iniciante · acesso gratuito',url:'https://learn.microsoft.com/pt-br/training/modules/intro-generative-ai-explore-basics/'},
 {type:'ia',label:'TRILHA / MICROSOFT LEARN',lang:'PORTUGUÊS',title:'IA generativa para treinadores',desc:'Uma trilha introdutória com exemplos e criação de prompts.',meta:'Iniciante · acesso gratuito',url:'https://learn.microsoft.com/pt-br/training/paths/intro-generative-ai-for-trainers/'},
 {type:'vibe',label:'VÍDEO / IBICT',lang:'PORTUGUÊS',title:'Vibe coding: aula 1',desc:'Primeira aula de um curso sobre criação de sistemas com IA para pesquisa.',meta:'YouTube · acesso gratuito',url:'https://www.youtube.com/watch?v=W9l45HyB6o0'},
 {type:'vibe',label:'VÍDEO / IBICT',lang:'PORTUGUÊS',title:'Vibe coding: aula 2',desc:'Continuação do curso do Ibict, voltado a sistemas para pesquisa.',meta:'YouTube · acesso gratuito',url:'https://www.youtube.com/watch?v=SgK-MgL4P5w'},
 {type:'vibe',label:'GUIA / LOVABLE',lang:'INGLÊS',title:'Seu primeiro projeto com IA',desc:'Guia oficial para criar e iterar um primeiro aplicativo com Lovable.',meta:'Iniciante · conta necessária',url:'https://docs.lovable.dev/introduction/getting-started'},
 {type:'prompts',label:'GUIA / OPENAI',lang:'INGLÊS',title:'Como estruturar prompts',desc:'Princípios e exemplos para formular instruções mais claras e úteis.',meta:'Guia de leitura · acesso gratuito',url:'https://developers.openai.com/cookbook/examples/chatgpt/chatgpt_prompt_guide/chatgpt_prompt_guide'}
];
const storageKey = 'nexum-progress-v1';
let progress = {};
try { progress = JSON.parse(localStorage.getItem(storageKey) || '{}') || {}; } catch (_) { progress = {}; }
const totalLessons = tracks.flatMap(track => track.lessons).length;
function persistProgress() {
  try { localStorage.setItem(storageKey, JSON.stringify(progress)); }
  catch (_) { document.getElementById('overall-progress').setAttribute('title','Não foi possível salvar neste navegador.'); }
}
function updateProgress() {
  const done = tracks.flatMap(track => track.lessons).filter(lesson => progress[lesson.id]).length;
  document.getElementById('overall-progress').textContent = `${done} / ${totalLessons} etapas`;
  document.getElementById('overall-bar').style.width = `${done / totalLessons * 100}%`;
}
function renderTracks() {
  document.getElementById('track-list').innerHTML = tracks.map(track => `
    <article class="track"><div class="track-top"><span>${track.label}</span><span>INICIANTE ↗</span></div><div class="track-icon" aria-hidden="true">${track.icon}</div><h3>${track.title}</h3><p>${track.description}</p><div class="track-meta"><span>◷ NO SEU RITMO</span><span>◇ ${track.lessons.length} ETAPAS</span></div><div class="lessons">${track.lessons.map((lesson,i) => `
      <details><summary><span class="num">0${i+1}</span><span>${lesson.title}</span><span class="plus" aria-hidden="true">+</span></summary><div class="lesson-body"><p>${lesson.text}</p><p><strong>Pratique:</strong> ${lesson.task}</p><a href="${lesson.link}" ${lesson.link.startsWith('https:') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${lesson.linkText} ↗</a><label class="check"><input type="checkbox" data-progress="${lesson.id}"><span>Marcar etapa como concluída</span></label></div></details>`).join('')}</div></article>`).join('');
}
function renderResources(filter = 'todos') {
  document.getElementById('resource-list').innerHTML = resources.filter(item => filter === 'todos' || item.type === filter).map(item => `
    <a class="resource" href="${item.url}" target="_blank" rel="noopener noreferrer"><div class="resource-label"><span>${item.label}</span><span>${item.lang}</span></div><h3>${item.title}</h3><p>${item.desc}</p><div class="resource-bottom"><span>${item.meta}</span><b aria-label="abre em nova aba">↗</b></div></a>`).join('');
}
renderTracks();
renderResources();
document.querySelectorAll('[data-progress]').forEach(input => {input.checked = !!progress[input.dataset.progress];});
updateProgress();
document.addEventListener('change', event => {
  if (!event.target.matches('[data-progress]')) return;
  progress[event.target.dataset.progress] = event.target.checked;
  persistProgress();
  updateProgress();
});
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.filter').forEach(item => {item.classList.remove('active');item.setAttribute('aria-pressed','false');});
  button.classList.add('active');button.setAttribute('aria-pressed','true');renderResources(button.dataset.filter);
}));
document.getElementById('prompt-form').addEventListener('submit', event => {
  event.preventDefault();
  const goal = document.getElementById('goal').value.trim();
  if (!goal) {document.getElementById('goal').focus();return;}
  const context = document.getElementById('context').value.trim();
  const format = document.getElementById('format').value;
  const limits = document.getElementById('limits').value.trim();
  const parts = [`Objetivo: ${goal}.`, context ? `Contexto: ${context}.` : '', `Formato da resposta: ${format}.`, limits ? `Orientações e limites: ${limits}.` : '', 'Se faltar informação para responder bem, faça perguntas antes de começar. Não invente fatos ou fontes; sinalize incertezas.'];
  document.getElementById('prompt-output').textContent = parts.filter(Boolean).join('\n\n');
  document.getElementById('prompt-result').hidden = false;
  document.getElementById('copy-status').textContent = '';
});
document.getElementById('copy-prompt').addEventListener('click', async () => {
  const text = document.getElementById('prompt-output').textContent;
  const status = document.getElementById('copy-status');
  try { await navigator.clipboard.writeText(text); status.textContent = 'Prompt copiado!'; }
  catch (_) { status.textContent = 'Não foi possível copiar automaticamente. Selecione o texto e copie manualmente.'; }
});

// The mission deck is a choice, not a carousel: every option stays keyboard accessible.
const missionOptions = {
  comecar: {message:'Conheça os fundamentos e aprenda a conversar com a IA de forma consciente.', label:'Explorar IA do zero', href:'academia.html#aula-fundamentos-ia'},
  estudar: {message:'Pratique com um tutor de IA, faça exercícios e confira fontes e respostas por conta própria.', label:'Ver aula de estudos', href:'academia.html#aula-pesquisa-estudos'},
  trabalhar: {message:'Organize tarefas com critérios de revisão, sem compartilhar informações confidenciais.', label:'Ver aula de IA no trabalho', href:'academia.html#aula-ia-no-trabalho'},
  criar: {message:'Dê os primeiros passos para transformar uma ideia em protótipo que você sabe testar.', label:'Ir à aula de vibe coding', href:'academia.html#aula-vibe-coding'}
};
document.querySelectorAll('.mission-card').forEach(card => card.addEventListener('click', () => {
  const option = missionOptions[card.dataset.mission];
  if (!option) return;
  document.querySelectorAll('.mission-card').forEach(item => {
    const selected = item === card;
    item.classList.toggle('selected', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
  document.getElementById('mission-message').textContent = option.message;
  const link = document.getElementById('mission-link');
  link.href = option.href;
  link.replaceChildren(document.createTextNode(option.label + ' '));
  const arrow = document.createElement('span');
  arrow.setAttribute('aria-hidden', 'true'); arrow.textContent = '↗'; link.append(arrow);
}));
