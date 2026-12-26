/* ATLAS · core/ui/atlas-listas.js — listas do menu lateral (19/11/2026)
   Fonte única dos itens dentro dos grupos Academy e Ferramentas do trilho
   (core/ui/atlas-moldura.js). Antes elas moravam dentro da moldura e
   repetiam, à mão, os cards de pages/ferramentas.html e as abas de
   academy/index.html.

   Criou, renomeou ou tirou uma ferramenta?
     1. o card em pages/ferramentas.html (é arte feita à mão, com 3D);
     2. a linha aqui, em ordem alfabética pelo nome.
   O teste avisa se os dois saírem de sincronia:
       node --test core/ui/atlas-listas.test.cjs

   href é relativo à raiz do site; icon é o miolo de um <svg> 24×24.
   No navegador: window.AtlasListas. No Node: require('./atlas-listas.js'). */
(function (raiz) {
  'use strict';
  var L = {};

  /* Academy: as abas da página (academy/js/academy-hub.js lê o #hash). */
  L.ACADEMY = [
    { slug: "cursos", nome: "Cursos", href: "academy/index.html#cursos",
      icon: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>' },
    { slug: "artigos", nome: "Artigos", href: "academy/index.html#artigos",
      icon: '<path d="M6 3h12v18H6z"/><path d="M9 7h6M9 11h6M9 15h4"/>' },
    /* 01/12/2026: Papers e Links viraram a aba Biblioteca */
    { slug: "biblioteca", nome: "Biblioteca", href: "academy/index.html#biblioteca",
      icon: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7M8 11h7"/>' }
  ];

  /* Ferramentas: grupo próprio no trilho (17/11/2026). O nome leva ao hub
     (todas as ferramentas); a setinha abre e fecha a lista. Trilho fechado
     no PC: um ícone só, que leva ao hub. Desde 30/11/2026 a lista fica em
     ORDEM ALFABÉTICA (pedido do dono); a página de cards continua agrupada
     por seção. O teste confere que as duas têm as mesmas ferramentas. */
  L.FERRAMENTAS = [
    { slug: "ciclos-de-preco", nome: "Ciclos de Preço", href: "Ferramentas/ciclos-de-preco/index.html",
      icon: '<path d="M3 5h18M3 19h18M3 15l5-6 5 6 8-8"/>' },
    { slug: "comparador-de-ativos", nome: "Comparador de Ativos", href: "Ferramentas/comparador-de-ativos/index.html",
      icon: '<path d="M12 4v16M5 8h14"/><path d="m5 8-3 6h6zM19 8l-3 6h6z"/>' },
    { slug: "conversor", nome: "Conversor e Câmbio", href: "Ferramentas/conversor/index.html",
      icon: '<path d="M4 8h14l-3-3"/><path d="M20 16H6l3 3"/>' },
    { slug: "escada-dca", nome: "DCA · Preço Médio", href: "Ferramentas/escada-dca/index.html",
      icon: '<path d="M4 20h4v-4h4v-4h4V8h4V4"/>' },
    { slug: "estrategia-de-pool", nome: "Estratégias de Pools", href: "Ferramentas/estrategia-de-pool/index.html",
      icon: '<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/>' },
    { slug: "entradas-saidas", nome: "Finanças", href: "Ferramentas/entradas-saidas/financas/index.html",
      icon: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14.5h2"/>' },
    { slug: "fundamentos", nome: "Fundamentos de Protocolo", href: "Ferramentas/fundamentos/index.html",
      icon: '<path d="M4 20V14M10 20V10M16 20V6M22 20H2"/><path d="m3 9 6-4 5 3 7-5"/>' },
    { slug: "juros-compostos", nome: "Juros Compostos", href: "Ferramentas/juros-compostos/index.html",
      icon: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>' },
    { slug: "lucro-cripto", nome: "Lucro Cripto", href: "Ferramentas/lucro-cripto/index.html",
      icon: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>' },
    { slug: "calculadora-market-cap", nome: "Market Cap", href: "Ferramentas/calculadora-market-cap/index.html",
      icon: '<circle cx="12" cy="12" r="9"/><path d="M12 3v9h9"/>' },
    { slug: "medo-e-ganancia", nome: "Medo e Ganância", href: "Ferramentas/medo-e-ganancia/index.html",
      icon: '<path d="M4 16a8 8 0 0 1 16 0"/><path d="m12 16 4-5"/><circle cx="12" cy="16" r="1"/>' },
    { slug: "radar-de-baleias", nome: "Radar de Baleias", href: "Ferramentas/radar-de-baleias/index.html",
      icon: '<path d="M3 13c2-4 6-6 10-5 3 .7 5 3 8 2-1 4-5 7-10 7-4 0-7-2-8-4z"/><path d="M21 6v4M19 4l2 2 2-2"/><circle cx="8" cy="12" r=".6"/>' },
    { slug: "scanner-pools", nome: "Scanner de Pools", href: "Ferramentas/scanner-pools/index.html",
      icon: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m12 12 6-6"/>' },
    { slug: "simulador-de-pool", nome: "Simulador de Pools", href: "Ferramentas/simulador-de-pool/index.html",
      icon: '<path d="M3 17l5-5 4 3 8-8"/><path d="M3 21h18"/><path d="M3 7h18" stroke-dasharray="3 3"/>' },
    { slug: "simulador-de-trade", nome: "Simulador de Trade", href: "Ferramentas/simulador-de-trade/index.html",
      icon: '<path d="M8 3v18M16 3v18"/><rect x="6" y="7" width="4" height="8" rx="1"/><rect x="14" y="9" width="4" height="7" rx="1"/>' },
    { slug: "staking", nome: "Staking", href: "Ferramentas/staking/index.html",
      icon: '<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/>' }
  ];

  /* Ferramenta ↔ aula do Academy (01/12/2026, "o site está pouco
     linkável"). Fonte única das duas pontas:
       - core/ui/atlas-aprenda.js põe a faixa "Aprenda no Academy" na
         página da ferramenta;
       - academy/nivel-1/curso/assets/js/cabecalho.js põe o card
         "Pratique com as ferramentas" no módulo.
     modulo = id do módulo do Curso 1 (academy/nivel-1/#mN); aula = o
     assunto que a pessoa encontra lá (títulos conferidos nas aulas). */
  L.MODULOS_CURSO1 = { m3: "Criptomoedas e carteiras", m6: "DeFi", m9: "Investimentos e gestão de risco", m10: "Sistema financeiro global" };
  /* c3 (09/12/2026): o módulo do Curso 3 · DeFi que aprofunda a ferramenta. */
  L.APRENDA = {
    "scanner-pools":          { modulo: "m6",  aula: "AMM, liquidez e perda impermanente", c3: { modulo: "d10", nome: "Pools a fundo", aula: "faixa de preço, taxas e perda impermanente" } },
    "simulador-de-pool":      { modulo: "m6",  aula: "AMM, liquidez e perda impermanente", c3: { modulo: "d10", nome: "Pools a fundo", aula: "faixa de preço, taxas e perda impermanente" } },
    "estrategia-de-pool":     { modulo: "m6",  aula: "AMM, liquidez e perda impermanente", c3: { modulo: "d10", nome: "Pools a fundo", aula: "faixa de preço, taxas e perda impermanente" } },
    "staking":                { modulo: "m6",  aula: "Staking solo, em grupo ou líquido", c3: { modulo: "d5", nome: "Staking e restaking", aula: "staking líquido e restaking" } },
    "fundamentos":            { modulo: "m6",  aula: "de onde vêm os juros e as taxas no DeFi", c3: { modulo: "d0", nome: "Mapa do DeFi", aula: "de onde vem o dinheiro de cada protocolo" } },
    "calculadora-market-cap": { modulo: "m3",  aula: "capitalização, oferta e FDV" },
    "escada-dca":             { modulo: "m9",  aula: "aportes regulares: mensal × tudo de uma vez" },
    "juros-compostos":        { modulo: "m9",  aula: "aportes regulares e simulação não é previsão" },
    "comparador-de-ativos":   { modulo: "m9",  aula: "diversificar de verdade e correlação" },
    "medo-e-ganancia":        { modulo: "m9",  aula: "quedas e a matemática da recuperação" },
    "ciclos-de-preco":        { modulo: "m9",  aula: "quedas e a matemática da recuperação" },
    "radar-de-baleias":       { modulo: "m9",  aula: "o tamanho da posição e o mapa de risco", c3: { modulo: "d11", nome: "Derivativos", aula: "perpétuos, funding e liquidação" } },
    "simulador-de-trade":     { modulo: "m9",  aula: "o tamanho da posição e o mapa de risco" },
    "lucro-cripto":           { modulo: "m9",  aula: "o tamanho da posição e o mapa de risco" },
    "conversor":              { modulo: "m10", aula: "mandar dinheiro para outro país" }
  };

  /* Telas de investimento → páginas relacionadas (01/12/2026). Cada tela
     ganha uma faixa "Relacionados" (core/ui/atlas-aprenda.js) com a aba
     do Mercado, a aula do Academy e as ferramentas que combinam com ela.
     Chave = endereço da tela a partir da raiz; href idem.
     tipo: mercado | curso | ferramenta (muda só o rótulo pequeno). */
  L.RELACIONADOS_TELAS = {
    "pages/dashboard.html": [
      { tipo: "mercado", nome: "Mercado · Tokens", href: "mercado/index.html?aba=tokens" },
      { tipo: "curso", nome: "Diversificar e rebalancear · Curso 1, módulo 9", href: "academy/nivel-1/#m9/content" },
      { tipo: "ferramenta", nome: "Comparador de Ativos", href: "Ferramentas/comparador-de-ativos/index.html" }
    ],
    "hold/index.html": [
      { tipo: "mercado", nome: "Mercado · Tokens", href: "mercado/index.html?aba=tokens" },
      { tipo: "curso", nome: "Capitalização, oferta e FDV · Curso 1, módulo 3", href: "academy/nivel-1/#m3/content" },
      { tipo: "ferramenta", nome: "Market Cap", href: "Ferramentas/calculadora-market-cap/index.html" },
      { tipo: "ferramenta", nome: "DCA · Preço Médio", href: "Ferramentas/escada-dca/index.html" },
      { tipo: "ferramenta", nome: "Medo e Ganância", href: "Ferramentas/medo-e-ganancia/index.html" }
    ],
    "trade/index.html": [
      { tipo: "curso", nome: "O tamanho da posição · Curso 1, módulo 9", href: "academy/nivel-1/#m9/content" },
      { tipo: "ferramenta", nome: "Simulador de Trade", href: "Ferramentas/simulador-de-trade/index.html" },
      { tipo: "ferramenta", nome: "Lucro Cripto", href: "Ferramentas/lucro-cripto/index.html" },
      { tipo: "ferramenta", nome: "Medo e Ganância", href: "Ferramentas/medo-e-ganancia/index.html" },
      { tipo: "ferramenta", nome: "Radar de Baleias", href: "Ferramentas/radar-de-baleias/index.html" }
    ],
    "defi/index.html": [
      { tipo: "mercado", nome: "Mercado · DeFi", href: "mercado/index.html?aba=defi" },
      { tipo: "curso", nome: "AMM, liquidez e perda impermanente · Curso 1, módulo 6", href: "academy/nivel-1/#m6/content" },
      { tipo: "ferramenta", nome: "Scanner de Pools", href: "Ferramentas/scanner-pools/index.html" },
      { tipo: "ferramenta", nome: "Simulador de Pools", href: "Ferramentas/simulador-de-pool/index.html" },
      { tipo: "ferramenta", nome: "Staking", href: "Ferramentas/staking/index.html" }
    ],
    "RWA/index.html": [
      { tipo: "mercado", nome: "Mercado · RWA", href: "mercado/index.html?aba=rwa" },
      { tipo: "curso", nome: "Curso 2 · Tokenização", href: "academy/trilhas/tokenizacao/" },
      { tipo: "curso", nome: "Tesouro tokenizado · Curso 2, módulo 2", href: "academy/trilhas/tokenizacao/tesouro-americano-na-blockchain.html" },
      { tipo: "curso", nome: "Ouro tokenizado · Curso 2, módulo 3", href: "academy/trilhas/tokenizacao/ouro-e-commodities-tokenizados.html" },
      { tipo: "curso", nome: "Crédito privado · Curso 2, módulo 4", href: "academy/trilhas/tokenizacao/credito-privado-tokenizado.html" },
      { tipo: "curso", nome: "Stablecoins por dentro · Curso 2, módulo 5", href: "academy/trilhas/tokenizacao/stablecoins-por-dentro.html" },
      { tipo: "curso", nome: "RWA e tokenização · Curso 1, módulo 8", href: "academy/nivel-1/#m8/content" }
    ],
    "pages/carteiras.html": [
      { tipo: "curso", nome: "Corretora ou autocustódia · Curso 1, módulo 3", href: "academy/nivel-1/#m3/content" },
      { tipo: "ferramenta", nome: "Conversor e Câmbio", href: "Ferramentas/conversor/index.html" },
      { tipo: "ferramenta", nome: "Lucro Cripto", href: "Ferramentas/lucro-cripto/index.html" }
    ]
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = L;
  raiz.AtlasListas = L;
})(typeof globalThis !== 'undefined' ? globalThis : this);
