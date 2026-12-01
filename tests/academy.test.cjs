/* Run from the repository root: node --test tests/academy.test.cjs */
'use strict';
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { existsSync, readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');
const { createLabServer } = require('../laboratorios/api-local/server.cjs');

const root = path.resolve(__dirname, '..');
const read = file => readFileSync(path.join(root, file), 'utf8');
const context = {window: {}};
for (const name of ['iniciante', 'junior', 'pleno', 'senior', 'dossies', 'experimentos', 'catalogo', 'glossario']) {
  const file = `curriculo/${name}.js`;
  runInNewContext(read(file), context, {filename: file});
}
const {NexumCurriculum: levels, NexumCatalog: catalog, NexumGlossary: glossary, NexumDossiers: dossiers, NexumExperiments: experiments} = context.window;
const all = levels.flatMap(level => level.lessons);
const ids = new Set(all.map(lesson => lesson.id));
const dossierIds = new Set(dossiers.lessons.map(lesson => lesson.id));
const asciiSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const roots = new Set(levels.map(level => level.id));
const termsFor = new Set(glossary.map(term => term[5]));

function text(value, context, minimum = 10) {
  assert.equal(typeof value, 'string', context);
  assert.ok(value.trim().length >= minimum, context);
}

function verifyLesson(lesson) {
  const {id, lab, quiz, example} = lesson;
  assert.match(id, asciiSlug);
  text(lesson.title, id);
  text(lesson.objective, id);
  assert.ok(Number.isInteger(lesson.minutes) && lesson.minutes > 0, id);
  assert.ok(lesson.blocks.length >= 3, id);
  lesson.blocks.forEach(block => {text(block.title, id, 4); text(block.text, id, 70);});
  text(example.label, id);
  text(example.text, id, 50);
  assert.ok(lab.steps.length >= 3 && lab.checks.length >= 2, id);
  [...lab.steps, ...lab.checks].forEach(item => text(item, id, 30));
  assert.equal(quiz.choices.length, new Set(quiz.choices).size, id);
  assert.ok(quiz.choices.length >= 3 && Number.isInteger(quiz.answer) && quiz.answer >= 0 && quiz.answer < quiz.choices.length, id);
  text(quiz.prompt, id);
  text(quiz.feedback, id, 30);
  assert.ok(lesson.refs.length > 0 && lesson.refs.every(key => Object.hasOwn(catalog.sources, key)), id);
  assert.ok(termsFor.has(id), `study page not cross-referenced in glossary: ${id}`);
}

test('curriculum: four ordered levels with original study blocks, checks and feedback', () => {
  assert.equal(levels.map(item => item.id).join(','), 'iniciante,junior,pleno,senior');
  assert.equal(ids.size, all.length, 'duplicate lesson id');
  for (const level of levels) {
    assert.ok(level.lessons.length >= 8);
    text(level.outcome, level.id);
    level.lessons.forEach(verifyLesson);
  }
});

test('optional dossiers have original practice, clickable foundations and annotated sources', () => {
  assert.ok(dossiers.lessons.length >= 8);
  assert.equal(dossierIds.size, dossiers.lessons.length);
  const linkedExperiments = new Set();
  for (const dossier of dossiers.lessons) {
    verifyLesson(dossier);
    assert.ok(!ids.has(dossier.id), 'dossier ids must not replace required lessons or their glossary routes');
    assert.ok(Object.hasOwn(dossiers.themes, dossier.theme) && roots.has(dossier.level), dossier.id);
    text(dossier.keywords, dossier.id, 20);
    assert.ok(dossier.prerequisites.length >= 2 && dossier.prerequisites.every(id => ids.has(id)), dossier.id);
    assert.ok(new Set(dossier.refs).size >= 2 && dossier.refs.every(key => catalog.sources[key][6].length > 30), dossier.id);
    if (dossier.lab.experiment) {
      assert.ok(Object.hasOwn(experiments, dossier.lab.experiment), dossier.id);
      linkedExperiments.add(dossier.lab.experiment);
    }
  }
  assert.equal(linkedExperiments.size, Object.keys(experiments).length);
});

test('retry simulator distinguishes a lost reply, a conflicting intent and separate scopes', () => {
  const {run} = experiments.retentativas;
  const noDedup = run({caso:'perdida', modo:'simples'});
  assert.match(noDedup.summary,/^2 tarefas gravadas/);
  assert.match(noDedup.details[0],/T42.*timeout/);
  assert.match(noDedup.details[1],/T43/);
  const safeRetry = run({caso:'perdida', modo:'chave'});
  assert.match(safeRetry.summary,/^1 tarefa gravada/);
  assert.match(safeRetry.details[1],/T42.*Nenhuma nova gravação/);
  assert.match(run({caso:'conflito', modo:'chave'}).details[1],/409/);
  for (const caso of ['escopos','nova']) assert.match(run({caso,modo:'chave'}).summary,/^2 tarefas gravadas/);
});

test('latency simulator calculates count-weighted means and quantiles without averaging percentiles', () => {
  const {run} = experiments.latencia;
  const observed = run({mistura:'observada'});
  assert.match(observed.details[0],/640 ms, p95 de 700 ms, p99 de 700 ms/);
  assert.match(observed.details[1],/151,2 ms, p95 de 120 ms, p99 de 900 ms/);
  assert.match(run({mistura:'fixa'}).details[1],/822 ms, p95 de 900 ms, p99 de 900 ms/);
});

test('RAG simulator separates retrieval, context assembly, unsupported answers and abstention', () => {
  const {run} = experiments.rag;
  const absent = run({trilha:'ranking',quantidade:'1'});
  assert.match(absent.summary,/quebra: busca/);
  assert.match(absent.details.join(' '),/Hit@1: 0.*Recall@1: 0\/1/);
  const found = run({trilha:'ranking',quantidade:'2'});
  assert.match(found.summary,/quebra: montagem/);
  assert.match(found.details.join(' '),/Hit@2: 1.*Recall@2: 1\/1/);
  assert.match(run({trilha:'citacao',quantidade:'1'}).summary,/quebra: resposta/);
  assert.match(run({trilha:'ausente',quantidade:'2'}).details.join(' '),/recall não se aplicam/);
});

test('projects: practice routes, deliverables and feasible assessment rules', () => {
  for (const {id, project} of levels) {
    text(project.title, id);
    text(project.description, id, 40);
    assert.ok(project.steps.length >= 3 && project.deliverables.length >= 2 && project.rubric.length >= 4, id);
    if (project.scoring) {
      const {minimum, required} = project.scoring;
      assert.ok(minimum >= 1 && minimum <= project.rubric.length * 2, id);
      assert.ok(required.length > 0 && required.every(index => Number.isInteger(index) && index >= 0 && index < project.rubric.length), id);
    }
  }
});

test('glossary, references, people and tool cards point to valid content', () => {
  const seen = new Set();
  for (const [name, alias, theme, definition, example, lesson] of glossary) {
    const normalized = name.toLocaleLowerCase('pt-BR');
    assert.ok(!seen.has(normalized), `duplicate glossary entry: ${name}`);
    seen.add(normalized);
    [name, alias, theme, definition, example].forEach(value => text(value, name, 2));
    assert.ok(ids.has(lesson) || dossierIds.has(lesson), `${name} → ${lesson}`);
  }
  const urls = new Set();
  for (const [id, [title, author, format, lang, level, url, note]] of Object.entries(catalog.sources)) {
    assert.match(id, asciiSlug);
    assert.ok(roots.has(level), id);
    assert.equal(new URL(url).protocol, 'https:', id);
    assert.ok(!urls.has(url), `duplicate URL: ${url}`);
    urls.add(url);
    [title, author, format, lang, note].forEach(value => text(value, id, 2));
  }
  catalog.people.forEach(person => {
    text(person.why, person.name, 25);
    assert.ok(Object.hasOwn(catalog.sources, person.start), person.name);
  });
  catalog.tools.forEach(tool => {
    text(tool.alt, tool.name, 15);
    assert.ok(Object.hasOwn(catalog.sources, tool.ref), tool.name);
  });
});

test('entry pages have no missing local assets or broken deep links in markup', () => {
  for (const file of ['index.html', 'academia.html', 'laboratorios/painel/index.html', 'laboratorios/api-local/index.html']) {
    const html = read(file);
    for (const [, location] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const [asset, fragment] = location.split('#');
      if (asset && !/^(https?:|mailto:)/.test(asset)) {
        assert.ok(existsSync(path.resolve(root, path.dirname(file), asset)), `${file} → ${asset}`);
      }
      if (fragment?.startsWith('aula-')) assert.ok(ids.has(fragment.slice(5)), `${file} → ${fragment}`);
      if (fragment?.startsWith('projeto-')) assert.ok(roots.has(fragment.slice(8)), `${file} → ${fragment}`);
      if (fragment?.startsWith('dossie-')) assert.ok(dossierIds.has(fragment.slice(7)), `${file} → ${fragment}`);
      if (fragment === 'dossies') {
        const targetPage = asset ? path.posix.join(path.posix.dirname(file),asset) : file;
        assert.match(read(targetPage), /id="dossies"/, `${file} → ${location}`);
      }
    }
  }
});

test('HTTP lab: reads a local contract and distinguishes empty, invalid, 503 and timeout', async t => {
  const server = createLabServer();
  t.after(() => {server.closeAllConnections(); server.close();});
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const request = (suffix, options) => fetch(base + suffix, options);
  assert.match(await (await request('/')).text(), /Laboratório de HTTP/);
  const normal = await request('/api/tarefas');
  assert.equal(normal.status, 200);
  assert.equal((await normal.json()).tarefas[0].titulo, 'Planejar sprint');
  assert.deepEqual(await (await request('/api/tarefas?cenario=vazio')).json(), {tarefas: []});
  assert.deepEqual(await (await request('/api/tarefas?cenario=invalido')).json(), {itens: []});
  assert.equal((await request('/api/tarefas?cenario=indisponivel')).status, 503);
  assert.equal((await request('/api/tarefas', {method: 'POST'})).status, 405);
  assert.equal((await request('/server.cjs')).status, 404);
  await assert.rejects(request('/api/tarefas?cenario=lento', {signal: AbortSignal.timeout(250)}), {name: 'TimeoutError'});
});
