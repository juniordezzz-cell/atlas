/* Protótipos do hub de Ferramentas (30/11/2026) — dados comuns às 3 versões.
   As 14 ferramentas reais, com a arte e o link de verdade. Nada aqui vai
   para o site até o dono escolher uma versão. */
(function () {
  'use strict';
  var R = '../../';
  var SECOES = [
    { id: 'gerir', nome: 'Gerir o dinheiro', pergunta: 'Para onde vai o seu caixa?', cor: '#4fb8ff' },
    { id: 'planejar', nome: 'Planejar entradas e saídas', pergunta: 'Como entrar, quanto sobra e quanto arriscar', cor: '#f2b84b' },
    { id: 'defi', nome: 'DeFi e renda', pergunta: 'Pools, staking e juros: quanto isso rende?', cor: '#b49cff' },
    { id: 'estudar', nome: 'Estudar o mercado', pergunta: 'Para entender, sem mexer na carteira', cor: '#3fcf8e' }
  ];
  function f(sec, nome, curta, longa, arte, pos, href, faz) {
    return { sec: sec, nome: nome, curta: curta, longa: longa, arte: R + 'assets/ferramentas/' + arte, pos: pos, href: R + href, faz: faz };
  }
  var FERRAMENTAS = [
    f('gerir', 'Finanças', 'Entradas, despesas e o plano do mês.', 'Registre entradas e despesas, planeje o mês e acompanhe seus investimentos.', 'card-fin.webp?v=2', '50% 6%', 'Ferramentas/entradas-saidas/financas/index.html', ['Entradas e saídas', 'Planejamento', 'Relatórios']),
    f('gerir', 'Conversor e Câmbio', 'Real, dólar e euro em cripto, na cotação do mercado.', 'Converta real, dólar e euro para as principais criptos pela cotação do mercado.', 'card-conv.webp?v=1', '50% 20%', 'Ferramentas/conversor/index.html', ['Cripto e moeda', 'Câmbio via stablecoin', 'Ao vivo']),
    f('planejar', 'DCA · Preço Médio', 'Compra em etapas e o preço médio no gráfico real.', 'Divida a compra em etapas e veja o preço médio no gráfico real do token.', 'card-escada.webp?v=1', '50% 0%', 'Ferramentas/escada-dca/index.html', ['Preço médio', '1 compra × etapas', 'Replay']),
    f('planejar', 'Lucro Cripto', 'Lucro líquido depois das taxas, com empate e imposto.', 'Lucro líquido de uma operação depois das taxas, com preço de empate e imposto.', 'card-lucro.webp?v=1', '50% 20%', 'Ferramentas/lucro-cripto/index.html', ['Taxas', 'Empate', 'Imposto']),
    f('planejar', 'Simulador de Trade', 'Long e short com alavancagem, stop e liquidação.', 'Simule long e short com alavancagem, stop, alvo e preço de liquidação.', 'card-trade.webp?v=1', '50% 20%', 'Ferramentas/simulador-de-trade/index.html', ['Alavancagem', 'Liquidação', 'Gestão de banca']),
    f('defi', 'Scanner de Pools', 'Pools pelo volume real dos últimos 7 dias.', 'Encontre pools pelo volume real de 7 dias e compare com as suas posições.', 'card-scan.webp?v=2', '50% 18%', 'Ferramentas/scanner-pools/index.html', ['Descobrir', 'Radar', 'Minhas pools']),
    f('defi', 'Simulador de Pools', 'Uma faixa numa pool real: quanto teria rendido.', 'Monte a faixa numa pool real e veja quanto teria rendido, quantos dias ficou dentro e em qual plataforma.', 'card-simpool-provisoria.svg?v=1', '50% 0%', 'Ferramentas/simulador-de-pool/index.html', ['Pool real', 'Tempo na faixa', 'Plataformas']),
    f('defi', 'Estratégias de Pools', 'Monte a faixa e veja taxas e impermanent loss.', 'Monte a faixa de preço da pool e veja impermanent loss e taxas no histórico.', 'card-pool.webp?v=1', '50% 20%', 'Ferramentas/estrategia-de-pool/index.html', ['Faixa concentrada', 'Impermanent loss', 'APR real']),
    f('defi', 'Staking', 'APR, APY e o rendimento real, sem a inflação do token.', 'Compare APR e APY e veja o rendimento real, descontada a inflação do token.', 'card-stake.webp?v=1', '50% 20%', 'Ferramentas/staking/index.html', ['APR e APY', 'Rendimento real', 'Cenário de preço']),
    f('defi', 'Juros Compostos', 'Aportes mensais, uma meta e a comparação com o CDI.', 'Projete aportes mensais, defina uma meta e compare com CDI e poupança.', 'card-juros.webp?v=1', '50% 20%', 'Ferramentas/juros-compostos/index.html', ['Meta', 'Inflação', 'CDI e poupança']),
    f('estudar', 'Market Cap', 'Se o token está caro e quanto ainda vai ser liberado.', 'Veja se um token está caro pelo valor de mercado e quanto ainda será liberado.', 'card-mcap.webp?v=2', '50% 12%', 'Ferramentas/calculadora-market-cap/index.html', ['Preço-alvo', 'Comparação', 'Glossário']),
    f('estudar', 'Comparador de Ativos', 'Cripto contra ouro, ações e CDI no mesmo período.', 'Compare cripto com ouro, ações e CDI, em reais ou dólares, no mesmo período.', 'card-comp.webp?v=1', '50% 20%', 'Ferramentas/comparador-de-ativos/index.html', ['Cripto × ouro', 'Ações em token', 'CDI']),
    f('estudar', 'Medo e Ganância', 'O índice no gráfico e o que veio depois de cada medo.', 'O índice como indicador no gráfico e o que aconteceu depois de cada compra no medo desde 2018.', 'card-medo.svg?v=1', '50% 30%', 'Ferramentas/medo-e-ganancia/index.html', ['Gráfico com índice', 'Medo e lucro', 'Aportes']),
    f('estudar', 'Fundamentos de Protocolo', 'Volume, taxas e receita do negócio por trás do token.', 'O negócio por trás do token está crescendo? Volume, taxas, quanto chega a quem tem o token e quantos anos de receita o mercado paga.', 'card-fundamentos-provisoria.svg?v=1', '50% 20%', 'Ferramentas/fundamentos/index.html', ['Crescimento', 'Receita do token', 'Comparação'])
  ];

  function semAcento(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function secao(id) { return SECOES.find(function (s) { return s.id === id; }); }
  function filtrar(sec, q) {
    var t = semAcento(q || '').trim();
    return FERRAMENTAS.filter(function (x) {
      if (sec && sec !== 'todas' && x.sec !== sec) return false;
      return !t || semAcento(x.nome + ' ' + x.curta + ' ' + x.faz.join(' ')).indexOf(t) !== -1;
    });
  }
  /* "/" leva à busca, como nos apps que a gente usa todo dia */
  function atalhoBusca(input) {
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== input && !/input|textarea/i.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); input.focus(); }
      if (e.key === 'Escape' && document.activeElement === input) { input.value = ''; input.dispatchEvent(new Event('input')); input.blur(); }
    });
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* monta HTML vindo só dos dados acima, passando o texto por esc() */
  function pinta(el, html) { el.replaceChildren(document.createRange().createContextualFragment(html)); }

  window.HUB = { SECOES: SECOES, FERRAMENTAS: FERRAMENTAS, filtrar: filtrar, secao: secao, atalhoBusca: atalhoBusca, esc: esc, pinta: pinta };
})();
