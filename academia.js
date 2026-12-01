/* NEXUM Academy: lesson routing, local evidence, glossary and source explorer. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const levels = window.NexumCurriculum;
  const catalog = window.NexumCatalog;
  const glossary = window.NexumGlossary;
  const dossierThemes = window.NexumDossiers?.themes || {};
  const dossierLessons = window.NexumDossiers?.lessons || [];
  const experiments = window.NexumExperiments || {};
  const reader = $('lesson-reader');
  if (!levels || levels.length !== 4 || !catalog || !glossary) {
    reader.textContent = 'Não foi possível abrir o currículo completo. Confira se os arquivos da pasta curriculo estão juntos e recarregue.';
    return;
  }

  const symbols = ['✳', '◇', '⌘', '✧'];
  const slug = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const normalize = value => slug(value).replace(/[^a-z0-9]+/g, ' ').trim();
  const includes = (indexed, query) => normalize(query).split(' ').every(word => indexed.includes(word));
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
  const levelNames = Object.fromEntries(levels.map(level => [level.id, level.name]));
  const routeForLesson = id => `aula-${id}`;
  const routeForProject = id => `projeto-${id}`;
  const routeForDossier = id => `dossie-${id}`;
  const target = page => `#${page.key}`;
  const routeMap = new Map();
  const sequence = [];
  levels.forEach((level, levelIndex) => {
    level.lessons.forEach((lesson, index) => {
      const page = {key: routeForLesson(lesson.id), type: 'lesson', level, levelIndex, lesson, index};
      routeMap.set(page.key, page);
      sequence.push(page);
    });
    const page = {key: routeForProject(level.id), type: 'project', level, levelIndex};
    routeMap.set(page.key, page);
    sequence.push(page);
  });
  const lessonPages = sequence.filter(page => page.type === 'lesson');
  const lessonIds = new Set(lessonPages.map(page => page.lesson.id));
  // Keep these routes out of the required course sequence and its resume link.
  const dossierPages = dossierLessons.map((lesson, index) => {
    const page = {key:routeForDossier(lesson.id), type:'dossier', level:levels.find(level => level.id === lesson.level), lesson, index};
    routeMap.set(page.key, page);
    return page;
  });
  const dossierIds = new Set(dossierLessons.map(lesson => lesson.id));
  const dossierIndex = dossierPages.map(page => ({page, searchable: normalize([
    page.lesson.title, page.lesson.objective, page.lesson.keywords, dossierThemes[page.lesson.theme], page.level.name
  ].join(' '))}));
  const sourceIndex = Object.entries(catalog.sources).map(([id, info]) => ({id, info, searchable: normalize(info.slice(0, 5).concat(info[6]).join(' '))}));
  const termIndex = glossary.map(term => ({
    term, title: normalize(term[0]), aliases: normalize(term[1]).split(' '),
    words: normalize(term.slice(0, 4).join(' ')).split(' ')
  }));
  termIndex.sort((a, b) => a.term[0].localeCompare(b.term[0], 'pt-BR'));
  const key = 'nexum-academy-progress-v1';
  let stored = {};
  let storageAvailable = true;
  try { stored = JSON.parse(localStorage.getItem(key) || '{}') || {}; }
  catch { stored = {}; }
  const done = new Set(Array.isArray(stored.done) ? stored.done.filter(id => lessonIds.has(id)) : []);
  const checklists = new Map(levels.map(level => {
    const indices = stored.checklists?.[level.id];
    const points = Array.isArray(indices) ? indices.filter(index => Number.isInteger(index) && index >= 0 && index < level.project.rubric.length) : [];
    return [level.id, new Set(points)];
  }));
  const grades = new Map(levels.filter(level => level.project.scoring).map(level => {
    const saved = stored.grades?.[level.id];
    return [level.id, level.project.rubric.map((_, index) => Array.isArray(saved) && [0, 1, 2].includes(saved[index]) ? saved[index] : 0)];
  }));
  const dossierKey = 'nexum-dossiers-progress-v1';
  let savedDossiers;
  let dossierStorageAvailable = true;
  try { savedDossiers = JSON.parse(localStorage.getItem(dossierKey) || '[]'); }
  catch { /* A bad value should not block the curriculum. */ }
  const dossierDone = new Set(Array.isArray(savedDossiers) ? savedDossiers.filter(id => dossierIds.has(id)) : []);
  let last = routeMap.has(stored.last) && routeMap.get(stored.last).type !== 'dossier' ? stored.last : null;
  let current;
  let termLimit = 12;
  let sourceLimit = 9;
  let toolPhase = '';

  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify({
        done: [...done], last, grades: Object.fromEntries(grades),
        checklists: Object.fromEntries([...checklists].map(([id, items]) => [id, [...items]]))
      }));
      storageAvailable = true;
    } catch { storageAvailable = false; }
  }
  function persistDossiers() {
    try {
      localStorage.setItem(dossierKey, JSON.stringify([...dossierDone]));
      dossierStorageAvailable = true;
    } catch { dossierStorageAvailable = false; }
  }
  function entry(level) {
    const first = level.lessons.find(lesson => !done.has(lesson.id));
    return routeMap.get(first ? routeForLesson(first.id) : routeForProject(level.id));
  }
  const gradeTotal = level => grades.get(level.id).reduce((sum, score) => sum + score, 0);
  function isDone(page) {
    if (page.type === 'lesson') return done.has(page.lesson.id);
    if (page.type === 'dossier') return dossierDone.has(page.lesson.id);
    const {rubric, scoring} = page.level.project;
    if (!scoring) return checklists.get(page.level.id).size === rubric.length;
    return gradeTotal(page.level) >= scoring.minimum && scoring.required.every(index => grades.get(page.level.id)[index] === 2);
  }
  function projectStatus(page) {
    const {rubric, scoring} = page.level.project;
    if (scoring) {
      const total = `${gradeTotal(page.level)}/${rubric.length * 2} pontos.`;
      const required = scoring.required.filter(index => grades.get(page.level.id)[index] !== 2).length;
      if (isDone(page)) return `${total} Critérios do capstone cumpridos.`;
      if (required === 1) return `${total} Falta 1 critério obrigatório com nota 2.`;
      return `${total} ${required ? `Faltam ${required} critérios obrigatórios com nota 2.` : `A nota mínima é ${scoring.minimum}.`}`;
    }
    return `${checklists.get(page.level.id).size} de ${rubric.length} critérios confirmados${isDone(page) ? ' · Projeto concluído.' : '.'}`;
  }
  function resume() {
    if (!last) return sequence[0];
    const page = routeMap.get(last);
    if (!isDone(page)) return page;
    const index = sequence.indexOf(page);
    return sequence.slice(index + 1).find(page => !isDone(page)) || sequence.find(page => !isDone(page)) || page;
  }
  function updateMeters() {
    const percent = Math.round(100 * done.size / lessonPages.length);
    $('course-progress').value = percent;
    $('course-percent').textContent = `${percent}%`;
    const projectsDone = sequence.filter(page => page.type === 'project' && isDone(page)).length;
    $('course-count').textContent = `${done.size} de ${lessonPages.length} aulas · ${projectsDone} de ${levels.length} projetos. ${storageAvailable ? 'Progresso local.' : 'Não foi possível salvar; vale apenas nesta sessão.'}`;
    const continueLink = $('course-resume');
    continueLink.href = target(resume());
    continueLink.firstChild.textContent = last ? 'Continuar formação ' : 'Abrir primeira aula ';
    document.querySelectorAll('.level-card').forEach(card => {
      const level = levels.find(item => item.id === card.dataset.level);
      const page = entry(level);
      card.href = target(page);
      card.querySelector('.level-progress').textContent = `${level.lessons.filter(lesson => done.has(lesson.id)).length}/${level.lessons.length} aulas`;
    });
  }
  function updateDossierMeters() {
    const summary = dossierPages.length ? `${dossierDone.size} de ${dossierPages.length} dossiês concluídos${dossierStorageAvailable ? '' : ' nesta sessão'}` : 'Dossiês opcionais';
    $('dossier-progress').textContent = summary;
    $('dossier-list').querySelectorAll('[data-dossier-id]').forEach(card => {
      const badge = card.querySelector('.dossier-state');
      const complete = dossierDone.has(card.dataset.dossierId);
      badge.dataset.complete = String(complete);
      badge.textContent = complete ? 'Concluído' : 'A praticar';
    });
  }
  function renderLevels() {
    $('course-facts').innerHTML = `
      <span><b>${lessonPages.length}</b> aulas em português</span>
      <span><b>${levels.length}</b> projetos progressivos</span>
      <span><b>${glossary.length}</b> termos explicados</span>
      <span class="course-free"><b>R$ 0</b> de assinatura</span>`;
    $('level-list').innerHTML = levels.map((level, index) => `<li>
      <a class="level-card" href="${target(entry(level))}" data-level="${escape(level.id)}">
        <span class="level-label">${escape(level.label)}</span><span class="level-symbol" aria-hidden="true">${symbols[index]}</span>
        <strong>${escape(level.name)}</strong><span class="level-copy">${escape(level.heading)}</span>
        <span class="level-bottom"><span class="level-progress"></span><span aria-hidden="true">↗</span></span>
      </a></li>`).join('');
  }
  function renderMenu() {
    const menu = $('lesson-menu');
    const open = new Set([...menu.querySelectorAll('details[open]')].map(item => item.dataset.module));
    menu.innerHTML = levels.map(level => {
      const lessonLinks = level.lessons.map((lesson, index) => {
        const page = routeMap.get(routeForLesson(lesson.id));
        return `<li><a href="${target(page)}"${current === page ? ' aria-current="location"' : ''}><span aria-hidden="true" class="lesson-number">${String(index + 1).padStart(2, '0')}</span><span>${escape(lesson.title)}</span>${isDone(page) ? '<span class="done-mark" aria-label="Concluída">✓</span>' : ''}</a></li>`;
      }).join('');
      const project = routeMap.get(routeForProject(level.id));
      return `<details class="menu-level" data-module="${escape(level.id)}"${current.level === level || open.has(level.id) ? ' open' : ''}>
        <summary>${escape(level.name)} <span>${level.lessons.filter(lesson => done.has(lesson.id)).length}/${level.lessons.length} <b aria-hidden="true">⌄</b></span></summary>
        <ol>${lessonLinks}<li><a class="project-link" href="${target(project)}"${current === project ? ' aria-current="location"' : ''}><span aria-hidden="true" class="lesson-number">◇</span><span>Projeto do nível</span>${isDone(project) ? '<span class="done-mark" aria-label="Concluído">✓</span>' : ''}</a></li></ol>
      </details>`;
    }).join('');
    if (dossierPages.length) {
      const links = dossierPages.map(page => `<li><a href="${target(page)}"${current === page ? ' aria-current="location"' : ''}><span class="lesson-number" aria-hidden="true">✧</span><span>${escape(page.lesson.title)}</span>${isDone(page) ? '<span class="done-mark" aria-label="Concluído">✓</span>' : ''}</a></li>`).join('');
      menu.insertAdjacentHTML('beforeend', `<details class="menu-level" data-module="dossies"${current.type === 'dossier' || open.has('dossies') ? ' open' : ''}>
        <summary>Dossiês opcionais <span>${dossierDone.size}/${dossierPages.length} <b aria-hidden="true">⌄</b></span></summary>
        <ol>${links}</ol></details>`);
    }
  }
  function sourceLink(id, label) {
    const [title, author, format, lang, , url] = catalog.sources[id];
    return `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer" class="quiet-link">${escape(label || title)} <span aria-hidden="true">↗</span><span class="sr-only"> (nova aba · ${escape(author)}, ${escape(format)}, ${escape(lang)})</span></a>`;
  }
  function relatedSources(ids, annotated = false) {
    return `<ul class="lesson-sources">${ids.map(id => `<li>${sourceLink(id)} <small>${escape(catalog.sources[id][1])} · ${escape(catalog.sources[id][3])}</small>${annotated ? `<p class="lesson-source-note">${escape(catalog.sources[id][6])}</p>` : ''}</li>`).join('')}</ul>`;
  }
  const htmlList = (values, type) => `<${type}>${values.map(value => `<li>${escape(value)}</li>`).join('')}</${type}>`;
  const demoLink = '<a class="quiet-link" href="laboratorios/painel/index.html">Experimentar e baixar o painel <span aria-hidden="true">↗</span></a>';
  const apiLabLink = '<a class="quiet-link" href="laboratorios/api-local/index.html">Testar os estados da API e baixar o servidor de prática <span aria-hidden="true">↗</span></a>';
  function readerHeading(page, title, subtitle, caption) {
    const label = page.type === 'dossier' ? 'DOSSIÊ OPCIONAL' : page.level.label;
    return `<header class="lesson-head"><p class="section-tag"><span>${escape(label)}</span> ${escape(caption)}</p>
      <h2 id="reader-title" tabindex="-1">${escape(title)}</h2><p>${escape(subtitle)}</p></header>`;
  }
  function experimentContent(id) {
    if (!id) return '';
    const experiment = experiments[id];
    if (!experiment) return '<p class="academy-message">O simulador não está disponível. Use os dados e valores esperados do exemplo para fazer o ensaio à mão.</p>';
    return `<section class="lesson-section experiment" aria-labelledby="experiment-title">
      <h3 id="experiment-title">${escape(experiment.title)}</h3><p>${escape(experiment.note)}</p>
      <form id="lesson-experiment" class="academy-form experiment-form">
        ${experiment.fields.map(([name, label, choices]) => `<div><label for="experiment-${escape(name)}">${escape(label)}</label><select id="experiment-${escape(name)}" name="${escape(name)}">${choices.map(([value, text]) => `<option value="${escape(value)}">${escape(text)}</option>`).join('')}</select></div>`).join('')}
        <div class="experiment-run"><button class="outline-button" type="submit">Executar simulação</button></div>
      </form>
      <p id="experiment-summary" class="inline-status" role="status" aria-atomic="true"></p>
      <div id="experiment-result" hidden><h4>Detalhes da execução</h4><ol id="experiment-details"></ol></div>
    </section>`;
  }
  function lessonContent(page) {
    const {lesson} = page;
    const isDossier = page.type === 'dossier';
    const supportingLab = lesson.id === 'api-http' ? apiLabLink : ['vibe-coding', 'javascript-estado', 'javascript-pratico', 'depuracao', 'testes-oraculo', 'foco-estados'].includes(lesson.id) ? demoLink : '';
    const demo = supportingLab ? `<p class="lesson-demo">${supportingLab}</p>` : '';
    const label = isDossier ? `${dossierThemes[lesson.theme]} · sugerido: ${page.level.name}` : `AULA ${page.index + 1} DE ${page.level.lessons.length}`;
    const related = isDossier ? `<div class="lesson-section dossier-prerequisites"><a class="quiet-link" href="#dossies"><span aria-hidden="true">←</span> Todos os dossiês</a><p><strong>Quer revisar a base?</strong></p><ul>${lesson.prerequisites.map(id => {
      const base = routeMap.get(routeForLesson(id));
      return `<li><a class="quiet-link" href="${target(base)}">${escape(base.lesson.title)}</a></li>`;
    }).join('')}</ul></div>` : '';
    return `${readerHeading(page, lesson.title, lesson.objective, `${label} · ${lesson.minutes} MIN ESTIMADOS`)}
      <div class="lesson-body-content">
        ${related}
        <div class="lesson-section"><h3>Entenda</h3>
          ${lesson.blocks.map(part => `<div class="concept"><h4>${escape(part.title)}</h4><p>${escape(part.text)}</p></div>`).join('')}
        </div>
        <div class="lesson-section code-example">
          <div class="code-heading"><h3>${escape(lesson.example.label)}</h3><button type="button" id="copy-example" class="outline-button">Copiar exemplo</button></div>
          <pre><code id="example-text">${escape(lesson.example.text)}</code></pre><p class="inline-status" id="example-status" role="status"></p>
        </div>
        <section class="lesson-section practice" aria-labelledby="practice-title">
          <p class="section-tag"><span>LABORATÓRIO</span> FAÇA NA SUA CÓPIA</p><h3 id="practice-title">${escape(lesson.lab.title)}</h3>
          ${htmlList(lesson.lab.steps, 'ol')}<h4>Como verificar</h4>${htmlList(lesson.lab.checks, 'ul')}${demo}
        </section>
        ${experimentContent(lesson.lab.experiment)}
        <form id="lesson-quiz" class="lesson-section quiz">
          <p class="section-tag"><span>QUIZ</span> TESTE SE ENTENDEU</p>
          <fieldset><legend>${escape(lesson.quiz.prompt)}</legend>
            ${lesson.quiz.choices.map((choice, index) => `<label><input type="radio" name="answer" value="${index}" required> <span>${escape(choice)}</span></label>`).join('')}
          </fieldset><button class="outline-button" type="submit">Conferir resposta</button><p id="quiz-feedback" class="inline-status" role="status"></p>
        </form>
        <div class="lesson-section"><h3>${isDossier ? 'Fontes e o que cada uma acrescenta' : 'Continue com as fontes'}</h3>${relatedSources(lesson.refs, isDossier)}
          <p><a class="quiet-link" href="#glossario">Consultar glossário <span aria-hidden="true">↓</span></a></p>
        </div>
      </div>
      <div class="lesson-evidence"><label class="check"><input id="lesson-complete" type="checkbox"${isDone(page) ? ' checked' : ''}><span>${isDossier ? 'Marcar dossiê como concluído após a prática' : 'Marcar aula como concluída após a prática'}</span></label><p id="lesson-status" class="inline-status" role="status"></p></div>`;
  }
  function projectContent(page) {
    const project = page.level.project;
    const checks = checklists.get(page.level.id);
    const demo = ['iniciante', 'junior'].includes(page.level.id) ? `<p class="lesson-demo">${demoLink}</p>` : '';
    const scoring = project.scoring;
    const evidence = scoring ? `<fieldset><legend>Rubrica do capstone</legend>
      <p>Compare com suas evidências: 0 = ausente ou não reproduzível, 1 = parcial e 2 = completo e verificável. Para concluir, alcance ${scoring.minimum} de ${project.rubric.length * 2} pontos e nota 2 nos itens obrigatórios.</p>
      ${project.rubric.map((point, index) => `<label class="project-score"><span>${scoring.required.includes(index) ? '<b>OBRIGATÓRIO</b>' : ''}${escape(point)}</span>
        <select data-grade="${index}">${['0 · Ausente', '1 · Parcial', '2 · Evidenciado'].map((label, score) => `<option value="${score}"${grades.get(page.level.id)[index] === score ? ' selected' : ''}>${label}</option>`).join('')}</select></label>`).join('')}</fieldset>` : `<fieldset><legend>Checklist de evidências</legend><p>Marque somente depois de confirmar com o projeto aberto ou registrar o teste.</p>
      ${project.rubric.map((point, index) => `<label class="check"><input type="checkbox" data-rubric="${index}"${checks.has(index) ? ' checked' : ''}><span>${escape(point)}</span></label>`).join('')}</fieldset>`;
    return `${readerHeading(page, project.title, project.description, 'PROJETO DO NÍVEL')}
      <div class="lesson-body-content">
        <section class="lesson-section practice"><h3>Roteiro de implementação</h3><p><strong>Competência esperada:</strong> ${escape(page.level.outcome)}</p>${htmlList(project.steps, 'ol')}${demo}</section>
        <div class="lesson-section"><h3>O que entregar</h3>${htmlList(project.deliverables, 'ul')}</div>
        <div class="lesson-section project-checklist">${evidence}<p id="project-status" class="inline-status" role="status">${projectStatus(page)}</p></div>
      </div>`;
  }
  function renderReader(page) {
    const isDossier = page.type === 'dossier';
    const pages = isDossier ? dossierPages : sequence;
    const index = pages.indexOf(page);
    const back = pages[index - 1];
    const next = pages[index + 1];
    const indexLink = isDossier ? '<a class="outline-button" href="#dossies">Voltar aos dossiês <span aria-hidden="true">↗</span></a>' : '<a class="outline-button" href="#formacao">Voltar ao mapa <span aria-hidden="true">↑</span></a>';
    reader.dataset.level = page.level.id;
    reader.dataset.study = page.type;
    reader.innerHTML = (page.type === 'project' ? projectContent(page) : lessonContent(page)) + `
      <nav class="lesson-nav" aria-label="${isDossier ? 'Navegação entre dossiês' : 'Navegação entre aulas'}">
        ${back ? `<a class="outline-button" href="${target(back)}"><span aria-hidden="true">←</span> Anterior</a>` : (isDossier ? indexLink : '<span></span>')}
        ${next ? `<a class="btn btn-primary" href="${target(next)}">${next.type === 'project' ? 'Abrir projeto' : isDossier ? 'Próximo dossiê' : 'Próxima aula'} <span aria-hidden="true">↗</span></a>` : indexLink}
      </nav>`;
  }
  function visit(page, {track = false, move = false} = {}) {
    if (page !== current) {
      current = page;
      renderReader(page);
      renderMenu();
    }
    if (track && page.type !== 'dossier' && last !== page.key) {last = page.key; persist();}
    updateMeters();
    if (move) {
      const heading = $('reader-title');
      heading.focus({preventScroll:true});
      heading.scrollIntoView({block: 'start', behavior: 'instant'});
    }
  }
  function respondToHash(move) {
    const page = routeMap.get(location.hash.slice(1));
    if (page) visit(page, {track:true, move});
    else if (move && location.hash === '#dossies') {
      const heading = $('titulo-dossies');
      heading.focus({preventScroll:true});
      heading.closest('.section-heading').scrollIntoView({block:'start', behavior:'instant'});
    }
  }
  reader.addEventListener('submit', event => {
    if (event.target.id === 'lesson-experiment') {
      event.preventDefault();
      const experiment = experiments[current.lesson.lab.experiment];
      const result = experiment.run(Object.fromEntries(new FormData(event.target)));
      $('experiment-details').replaceChildren(...result.details.map(detail => {
        const item = document.createElement('li');
        item.textContent = detail;
        return item;
      }));
      $('experiment-result').hidden = false;
      $('experiment-summary').textContent = result.summary;
      return;
    }
    if (event.target.id !== 'lesson-quiz') return;
    event.preventDefault();
    const answer = new FormData(event.target).get('answer');
    if (answer === null) return;
    const result = $('quiz-feedback');
    const correct = Number(answer) === current.lesson.quiz.answer;
    result.dataset.state = correct ? 'ok' : 'retry';
    result.textContent = `${correct ? 'Correto.' : 'Não é a melhor escolha. Tente de novo.'} ${current.lesson.quiz.feedback}`;
  });
  reader.addEventListener('change', event => {
    const input = event.target;
    if (input.form?.id === 'lesson-experiment' && !$('experiment-result').hidden) {
      $('experiment-result').hidden = true;
      $('experiment-summary').textContent = 'Configuração alterada. Execute novamente para ver os resultados.';
    } else if (input.id === 'lesson-complete' && current.type === 'dossier') {
      if (input.checked) dossierDone.add(current.lesson.id);
      else dossierDone.delete(current.lesson.id);
      persistDossiers();
      renderMenu();
      updateDossierMeters();
      $('lesson-status').textContent = input.checked ? 'Dossiê marcado como concluído.' : 'Dossiê marcado como pendente.';
    } else if (input.id === 'lesson-complete' && current.type === 'lesson') {
      if (input.checked) done.add(current.lesson.id);
      else done.delete(current.lesson.id);
      last = current.key;
      persist();
      renderMenu();
      updateMeters();
      $('lesson-status').textContent = input.checked ? 'Aula marcada como concluída.' : 'Aula marcada como pendente.';
    } else if (current.type === 'project' && (input.dataset.rubric !== undefined || input.dataset.grade !== undefined)) {
      if (input.dataset.grade !== undefined) {
        grades.get(current.level.id)[Number(input.dataset.grade)] = Number(input.value);
      } else {
        const checks = checklists.get(current.level.id);
        const index = Number(input.dataset.rubric);
        if (input.checked) checks.add(index);
        else checks.delete(index);
      }
      last = current.key;
      persist();
      renderMenu();
      updateMeters();
      $('project-status').textContent = projectStatus(current);
    }
  });
  reader.addEventListener('click', async event => {
    const source = event.target.closest('#copy-example');
    if (!source) return;
    const code = $('example-text');
    const status = $('example-status');
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = 'Exemplo copiado.';
    } catch {
      if (!code.isConnected) return;
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      if (selection) {selection.removeAllRanges(); selection.addRange(range);}
      status.textContent = 'Copie manualmente o texto do exemplo.';
    }
  });

  function setOptions(select, options) {
    options.forEach(([value, label]) => select.add(new Option(label, value)));
  }
  function renderDossiers() {
    const query = $('dossier-query').value;
    const theme = $('dossier-theme').value;
    const matches = dossierIndex.filter(({page, searchable}) => (!theme || page.lesson.theme === theme) && includes(searchable, query));
    $('dossier-count').textContent = !dossierPages.length ? 'Os dossiês não foram carregados. Reabra a Academia com os arquivos completos.'
      : matches.length ? `${matches.length} ${matches.length === 1 ? 'dossiê encontrado' : 'dossiês encontrados'}` : 'Nenhum dossiê encontrado. Tente outro termo ou tema.';
    $('dossier-list').innerHTML = matches.map(({page}) => `<article class="reference-card dossier-card" data-dossier-id="${escape(page.lesson.id)}">
      <p class="academy-kicker">${escape(dossierThemes[page.lesson.theme])}</p><h3>${escape(page.lesson.title)}</h3>
      <p>${escape(page.lesson.objective)}</p><p class="dossier-meta">Nível sugerido: ${escape(page.level.name)} · ${page.lesson.minutes} min${page.lesson.lab.experiment ? ' · simulador' : ''}</p>
      <div class="card-end"><a href="${target(page)}" class="quiet-link">Abrir dossiê<span class="sr-only">: ${escape(page.lesson.title)}</span> <span aria-hidden="true">↗</span></a><span class="dossier-state"></span></div>
    </article>`).join('');
    updateDossierMeters();
  }
  function preserveMoreFocus(container, previousCount, selector) {
    const next = container.querySelectorAll(selector)[previousCount];
    if (next) next.focus();
  }
  function renderTerms() {
    const query = normalize($('term-query').value);
    const words = query ? query.split(' ') : [];
    const theme = $('term-category').value;
    // Short searches such as IA, CI and RAG are words, not fragments inside other terms.
    const allWordsMatch = indexed => words.every(word => indexed.some(token => token === word || (word.length >= 4 && token.startsWith(word))));
    const matches = termIndex.filter(entry => (!theme || theme === entry.term[2]) && allWordsMatch(entry.words));
    if (query) {
      const relevance = entry => entry.title === query ? 3 : allWordsMatch(entry.title.split(' ')) ? 2 : allWordsMatch(entry.aliases) ? 1 : 0;
      matches.sort((a, b) => relevance(b) - relevance(a));
    }
    const visible = matches.slice(0, termLimit);
    $('term-count').textContent = matches.length ? `${visible.length} de ${matches.length} ${matches.length === 1 ? 'termo' : 'termos'}` : 'Nenhum termo encontrado. Tente um sinônimo ou outro tema.';
    $('term-list').innerHTML = visible.map(({term: [term, , category, definition, example, id]}) => {
      const isDossier = dossierIds.has(id);
      const key = isDossier ? routeForDossier(id) : routeForLesson(id);
      const link = isDossier || lessonIds.has(id) ? `<a href="#${key}" class="quiet-link">${isDossier ? 'Ir ao dossiê' : 'Ir à aula'} <span class="sr-only">sobre ${escape(term)} </span><span aria-hidden="true">↗</span></a>` : '';
      return `<article class="term-card"><p class="academy-kicker">${escape(category)}</p><h3>${escape(term)}</h3><p>${escape(definition)}</p>
        <p class="term-example"><strong>Exemplo:</strong> ${escape(example)}</p>${link}</article>`;
    }).join('');
    $('term-more').hidden = visible.length === matches.length;
  }
  function renderSources() {
    const input = $('source-query').value;
    const level = $('source-level').value;
    const format = $('source-format').value;
    const language = $('source-language').value;
    const matches = sourceIndex.filter(({info, searchable}) => {
      const [, , itemFormat, lang, itemLevel] = info;
      return (!level || level === itemLevel) && (!format || format === itemFormat) && (!language || lang.toLowerCase().includes(language)) && includes(searchable, input);
    });
    const visible = matches.slice(0, sourceLimit);
    $('source-count').textContent = matches.length ? `${visible.length} de ${matches.length} ${matches.length === 1 ? 'material' : 'materiais'}` : 'Nenhum material encontrado com esses filtros.';
    $('source-list').innerHTML = visible.map(({id, info: [title, author, itemFormat, lang, itemLevel, , description]}) => `<article class="reference-card">
      <p class="academy-kicker">${escape(itemFormat)} <span>·</span> ${escape(lang)} <span>·</span> ${escape(levelNames[itemLevel])}</p>
      <h3>${escape(title)}</h3><p class="source-author">${escape(author)}</p><p>${escape(description)}</p>
      <div class="card-end">${sourceLink(id, itemFormat === 'Vídeo' ? 'Assistir no YouTube' : 'Abrir fonte original')}</div></article>`).join('');
    $('source-more').hidden = visible.length === matches.length;
  }
  function renderTools() {
    $('tool-filters').querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.phase === toolPhase)));
    $('tool-list').innerHTML = catalog.tools.filter(item => !toolPhase || item.phase === toolPhase).map(tool => `<article class="reference-card tool-card">
      <p class="academy-kicker">${escape(tool.phase)}</p><h3>${escape(tool.name)}</h3><p class="source-author">${escape(tool.access)}</p>
      <p>${escape(tool.why)}</p><p class="tool-tip"><strong>Atenção:</strong> ${escape(tool.caution)}</p><p class="tool-tip"><strong>Alternativa:</strong> ${escape(tool.alt)}</p>
      <div class="card-end">${sourceLink(tool.ref, 'Ver documentação ou condições')}</div></article>`).join('');
  }
  function renderPeople() {
    $('people-list').innerHTML = catalog.people.map(person => `<article class="reference-card creator-card">
      <p class="academy-kicker">${escape(person.tag)}</p><span class="creator-symbol" aria-hidden="true">${escape(person.name.split(' ').slice(0, 2).map(name => name[0]).join(''))}</span>
      <h3>${escape(person.name)}</h3><p class="source-author">${escape(person.focus)}</p><p>${escape(person.why)}</p>
      <div class="card-end"><span class="source-start">COMECE AQUI · ${escape(catalog.sources[person.start][3])}</span>${sourceLink(person.start)}</div></article>`).join('');
  }

  const phases = ['', ...new Set(catalog.tools.map(tool => tool.phase))];
  $('tool-filters').innerHTML = phases.map(phase => `<button type="button" class="filter" data-phase="${escape(phase)}">${escape(phase || 'Todas as etapas')}</button>`).join('');
  $('tool-filters').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button) {toolPhase = button.dataset.phase; renderTools();}
  });
  setOptions($('dossier-theme'), Object.entries(dossierThemes));
  $('dossier-query').addEventListener('input', renderDossiers);
  $('dossier-theme').addEventListener('change', renderDossiers);
  setOptions($('term-category'), [...new Set(glossary.map(term => term[2]))].sort().map(theme => [theme, theme]));
  setOptions($('source-level'), levels.map(level => [level.id, level.name]));
  setOptions($('source-format'), [...new Set(sourceIndex.map(({info}) => info[2]))].sort().map(format => [format, format]));
  const resetTerms = () => {termLimit = 12; renderTerms();};
  const resetSources = () => {sourceLimit = 9; renderSources();};
  $('term-query').addEventListener('input', resetTerms);
  $('term-category').addEventListener('change', resetTerms);
  $('source-query').addEventListener('input', resetSources);
  ['source-level', 'source-format', 'source-language'].forEach(id => $(id).addEventListener('change', resetSources));
  ['dossier-filters', 'glossary-filters', 'source-filters'].forEach(id => $(id).addEventListener('submit', event => event.preventDefault()));
  $('term-more').addEventListener('click', () => {
    const previous = termLimit;
    termLimit += 12;
    renderTerms();
    preserveMoreFocus($('term-list'), previous, 'a');
  });
  $('source-more').addEventListener('click', () => {
    const previous = sourceLimit;
    sourceLimit += 9;
    renderSources();
    preserveMoreFocus($('source-list'), previous, 'a');
  });
  $('catalog-date').textContent = catalog.verified;
  renderLevels();
  renderDossiers();
  renderTerms();
  renderSources();
  renderTools();
  renderPeople();
  if (window.matchMedia('(max-width: 860px)').matches) $('syllabus-menu').open = false;
  const deepLink = routeMap.get(location.hash.slice(1));
  visit(deepLink || resume(), {track: Boolean(deepLink)});
  if (deepLink || location.hash === '#dossies') requestAnimationFrame(() => respondToHash(true));
  window.addEventListener('hashchange', () => respondToHash(true));
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a');
    const href = link?.getAttribute('href');
    if (href && href === location.hash && (href === '#dossies' || routeMap.has(href.slice(1)))) {
      event.preventDefault();
      respondToHash(true);
    }
  });
})();
