/* Referência didática: só GET, dados fictícios, sem alteração de dados. */
'use strict';
const { createServer } = require('node:http');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

function createLabServer() {
  const page = readFileSync(join(__dirname, 'index.html'));
  return createServer((request, response) => {
    // Use uma origem fixa para interpretar o caminho, sem depender do cabeçalho Host.
    let url;
    try { url = new URL(request.url, 'http://127.0.0.1'); }
    catch { response.writeHead(400).end(); return; }
    const json = (status, value) => response.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'
    }).end(JSON.stringify(value));
    if (request.method !== 'GET') {
      response.writeHead(405, {Allow: 'GET'}).end();
      return;
    }
    if (url.pathname === '/') {
      response.writeHead(200, {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}).end(page);
      return;
    }
    if (url.pathname !== '/api/tarefas') { json(404, {erro: 'Rota não encontrada.'}); return; }
    const scenario = url.searchParams.get('cenario');
    const fixture = {tarefas: [{id: 1, donoId: 1, titulo: 'Planejar sprint', status: 'pendente'}]};
    if (scenario === 'vazio') json(200, {tarefas: []});
    else if (scenario === 'indisponivel') json(503, {erro: 'Indisponibilidade simulada.'});
    else if (scenario === 'invalido') json(200, {itens: []});
    else if (scenario === 'lento') {
      const wait = setTimeout(() => json(200, fixture), 2000);
      response.once('close', () => clearTimeout(wait));
    } else json(200, fixture);
  });
}

if (require.main === module) {
  createLabServer().listen(3000, '127.0.0.1', () => console.log('Laboratório: http://127.0.0.1:3000/?real=1'));
}
module.exports = {createLabServer};
