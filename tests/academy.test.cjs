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
for (const name of ['iniciante', 'junior', 'pleno', 'senior', 'catalogo', 'glossario']) {
  const file = `curriculo/${name}.js`;
  runInNewContext(read(file), context, {filename: file});
}
const {NexumCurriculum: levels, NexumCatalog: catalog, NexumGlossary: glossary} = context.window;
const all = levels.flatMap(level => level.lessons);
const ids = new Set(all.map(lesson => lesson.id));
const asciiSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const roots = new Set(levels.map(level => level.id));
const termsFor = new Set(glossary.map(term => term[5]));

function text(value, context, minimum = 10) {
  assert.equal(typeof value, 'string', context);
  assert.ok(value.trim().length >= minimum, context);
}

test('curriculum: four ordered levels with original study blocks, checks and feedback', () => {
  assert.equal(levels.map(item => item.id).join(','), 'iniciante,junior,pleno,senior');
  assert.equal(ids.size, all.length, 'duplicate lesson id');
  for (const level of levels) {
    assert.ok(level.lessons.length >= 8);
    text(level.outcome, level.id);
    for (const lesson of level.lessons) {
      const {id, lab, quiz, example} = lesson;
      assert.match(id, asciiSlug);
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
      assert.ok(termsFor.has(id), `lesson not cross-referenced in glossary: ${id}`);
    }
  }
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
    assert.ok(ids.has(lesson), `${name} → ${lesson}`);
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
