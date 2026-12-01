/* Fluxo do exemplo: eventos → validação → estado → renderização. */
'use strict';
const chave = 'nexum-demo-painel-v1';
const formulario = document.querySelector('#tarefa');
const titulo = document.querySelector('#titulo');
const lista = document.querySelector('#tarefas');
const filtro = document.querySelector('#filtro');
const mensagem = document.querySelector('#mensagem');
const contador = document.querySelector('#contador');
const vazio = document.querySelector('#vazio');

// localStorage não é um banco compartilhado e pode estar indisponível.
function lerTarefas() {
  try {
    const dados = JSON.parse(localStorage.getItem(chave) || '[]');
    return Array.isArray(dados) ? dados.filter(item => item && typeof item.titulo === 'string' && typeof item.concluida === 'boolean') : [];
  } catch {
    return [];
  }
}
let tarefas = lerTarefas();

function salvarTarefas() {
  try {
    localStorage.setItem(chave, JSON.stringify(tarefas));
    return true;
  } catch {
    return false;
  }
}

function renderizar() {
  const pendentes = tarefas.filter(tarefa => !tarefa.concluida).length;
  contador.textContent = `${pendentes} de ${tarefas.length} pendentes`;
  lista.replaceChildren();
  for (const tarefa of tarefas) {
    if (filtro.value === 'pendentes' && tarefa.concluida) continue;
    if (filtro.value === 'concluidas' && !tarefa.concluida) continue;
    const item = document.createElement('li');
    const rotulo = document.createElement('label');
    const caixa = document.createElement('input');
    caixa.type = 'checkbox';
    caixa.checked = tarefa.concluida;
    const texto = document.createElement('span');
    // Texto digitado é conteúdo, não marcação HTML executável.
    texto.textContent = tarefa.titulo;
    caixa.addEventListener('change', () => {
      tarefa.concluida = caixa.checked;
      mensagem.textContent = salvarTarefas()
        ? (caixa.checked ? 'Tarefa concluída.' : 'Tarefa voltou a ficar pendente.')
        : 'Mudança válida nesta sessão, mas não foi possível gravar no navegador.';
      if (filtro.value !== 'todas') {
        renderizar();
        filtro.focus(); // O item deixou de corresponder ao filtro.
      } else {
        const total = tarefas.filter(t => !t.concluida).length;
        contador.textContent = `${total} de ${tarefas.length} pendentes`;
      }
    });
    rotulo.append(caixa, texto);
    item.append(rotulo);
    lista.append(item);
  }
  vazio.hidden = lista.children.length > 0;
  vazio.textContent = tarefas.length
    ? 'Nenhum item neste filtro. Escolha Todas para ver suas tarefas.'
    : 'Nenhuma tarefa ainda. Adicione uma para começar.';
}

formulario.addEventListener('submit', evento => {
  evento.preventDefault();
  const texto = titulo.value.trim();
  if (!texto || texto.length > 80) {
    mensagem.textContent = 'Escreva um título de 1 a 80 caracteres.';
    titulo.focus();
    return;
  }
  tarefas = [...tarefas, { titulo: texto, concluida: false }];
  mensagem.textContent = salvarTarefas()
    ? 'Tarefa adicionada.'
    : 'Tarefa adicionada nesta sessão, mas não foi possível gravá-la no navegador.';
  formulario.reset();
  filtro.value = 'todas';
  renderizar();
  titulo.focus();
});
filtro.addEventListener('change', renderizar);
renderizar();
