/* Simulações determinísticas e independentes: sem rede, credenciais ou estado persistido. */
(() => {
  'use strict';
  const intent = (space = 'A', title = 'Revisar', key = 'K17', lost = false) => ({space, title, key, lost});
  const requests = {
    perdida: [intent('A', 'Revisar', 'K17', true), intent()],
    conflito: [intent(), intent('A', 'Planejar')],
    escopos: [intent(), intent('B')],
    nova: [intent(), intent('A', 'Revisar', 'K18')]
  };
  const number = new Intl.NumberFormat('pt-BR', {maximumFractionDigits: 1});
  function retry({modo, caso}) {
    const useKey = modo !== 'simples';
    const byIntent = new Map();
    let saves = 0;
    const details = (requests[caso] || requests.perdida).map(({space, title, key, lost}, index) => {
      const prefix = `Envio ${index + 1} · espaço ${space} · ${key} · “${title}”`;
      const scope = `${space}/criar-tarefa/${key}`;
      const before = useKey && byIntent.get(scope);
      if (before && before.title !== title) return `${prefix}: conflito de intenção (409 no contrato deste ensaio). Nenhuma gravação.`;
      if (before) return `${prefix}: devolveu o resultado anterior, ${before.id}. Nenhuma nova gravação.`;
      const id = `T${41 + ++saves}`;
      if (useKey) byIntent.set(scope, {title, id});
      return `${prefix}: gravou ${id}. ${lost ? 'A resposta se perdeu; o cliente observou timeout.' : 'A resposta chegou ao cliente.'}`;
    });
    return {summary:`${saves} ${saves === 1 ? 'tarefa gravada' : 'tarefas gravadas'} em dois envios.`, details};
  }
  function measure(groups) {
    const total = groups.reduce((sum, group) => sum + group.count, 0);
    const mean = groups.reduce((sum, group) => sum + group.count * group.ms, 0) / total;
    const quantile = p => {
      const rank = Math.ceil(p * total);
      let cumulative = 0;
      return [...groups].sort((a,b) => a.ms - b.ms).find(group => (cumulative += group.count) >= rank).ms;
    };
    return {mean, p95:quantile(.95), p99:quantile(.99)};
  }
  function latency({mistura}) {
    const fixed = mistura === 'fixa';
    const a = [{count:100, ms:100}, {count:900, ms:700}];
    const b = [{count:fixed ? 100 : 960, ms:120}, {count:fixed ? 900 : 40, ms:900}];
    const describe = (name, groups) => {
      const {mean, p95, p99} = measure(groups);
      return `${name}: ${groups[0].count} leituras a ${groups[0].ms} ms e ${groups[1].count} gravações a ${groups[1].ms} ms. Média de ${number.format(mean)} ms, p95 de ${p95} ms, p99 de ${p99} ms.`;
    };
    return {
      summary:fixed ? 'Mix da versão A nas duas janelas: com o mesmo tráfego, a versão B piora no agregado e nos dois fluxos.' : 'Mix observado: média e p95 globais melhoram na versão B, mas os dois fluxos pioram.',
      details:[describe('Versão A',a), describe('Versão B',b), 'O posto mais próximo usa a posição arredondada para cima. Os dados são sintéticos e não incluem erros ou timeouts.']
    };
  }
  const excerpts = {
    A1:'versão vencida em junho: prazo de 3 dias',
    A2:'versão vigente em julho: prazo de 7 dias',
    A3:'mudanças são solicitadas pelo formulário; não contém prazo'
  };
  const traces = {
    ranking:{question:'Qual é o prazo de mudança de turma no plano Aurora em julho?', ranked:['A3','A2','A1'], sent:['A3'], expected:['A2'], answer:'7 dias, segundo A2.'},
    citacao:{question:'Qual é o prazo de mudança de turma no plano Aurora em julho?', ranked:['A2','A3','A1'], sent:['A2','A3'], expected:['A2'], answer:'14 dias, segundo A2.'},
    ausente:{question:'Posso mudar de turma em um feriado?', ranked:['A3','A2','A1'], sent:['A3','A2'], expected:[], answer:'Não encontrei uma regra aplicável sobre feriados.'}
  };
  function retrieval({trilha, quantidade}) {
    const data = traces[trilha] || traces.ranking;
    const k = quantidade === '2' ? 2 : 1;
    const found = data.ranked.slice(0,k);
    const sent = found.filter(id => data.sent.includes(id));
    const count = data.expected.filter(id => found.includes(id)).length;
    const summary = !data.expected.length ? 'Sem fonte aplicável: a resposta se abstém, como previsto.'
      : !count ? 'Primeira quebra: busca. A fonte vigente não entrou no conjunto recuperado.'
      : !data.expected.every(id => sent.includes(id)) ? 'Primeira quebra: montagem. A busca recuperou A2, mas o contexto enviado não a inclui.'
      : 'Primeira quebra: resposta. A afirmação contradiz o que a fonte citada diz.';
    return {summary, details:[
      `Pergunta: ${data.question}`,
      `Busca (top-${k}): ${found.map(id => `${id} (${excerpts[id]})`).join('; ')}.`,
      `Contexto enviado no rastro: ${sent.join(', ') || 'nenhum trecho'}.`,
      `Resposta fixa da simulação: “${data.answer}”`,
      data.expected.length ? `Hit@${k}: ${count > 0 ? 1 : 0}. Recall@${k}: ${count}/${data.expected.length} trechos relevantes rotulados.` : 'Hit e recall não se aplicam neste caso. Verifique a abstenção.'
    ]};
  }
  window.NexumExperiments = {
    retentativas:{
      title:'Simulador de retentativas', note:'Duas chamadas em sequência, com dados fictícios e autorização presumida. O ensaio não prova concorrência nem chama um servidor.', run:retry,
      fields:[['caso','Cenário',[['perdida','Resposta perdida após gravar'],['conflito','Dois pedidos, uma chave'],['escopos','Mesma chave em outro espaço'],['nova','Mesmo título, outra chave']]],['modo','Contrato de gravação',[['chave','Com chave de idempotência'],['simples','Sem deduplicação']]]]
    },
    latencia:{
      title:'Simulador de latência por fluxo', note:'Compare leituras e gravações separadamente. A alternativa de mix fixo mantém a composição de tráfego da versão A nas duas janelas.', run:latency,
      fields:[['mistura','Composição do tráfego',[['observada','Mix observado em cada versão'],['fixa','Fixar o mix da versão A']]]]
    },
    rag:{
      title:'Investigador de rastros de RAG', note:'Leia trechos e respostas fixas, não saídas de um modelo real. Alterar o top-k recorta a busca do exemplo; a regra do rastro ainda pode deixar evidência fora do contexto.', run:retrieval,
      fields:[['trilha','Cenário',[['ranking','Fonte em segundo lugar'],['citacao','Citação não sustenta a frase'],['ausente','Sem fonte aplicável']]],['quantidade','Trechos recuperados',[['1','Top-1'],['2','Top-2']]]]
    }
  };
})();
