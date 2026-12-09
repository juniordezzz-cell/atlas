/* Curso 3 · DeFi — configuração lida pelo motor do Curso 1
   (academy/nivel-1/curso/assets/js/academy.js, ACADEMY_CFG). Carregado antes
   dos scripts do motor. Desenho: docs/superpowers/specs/2026-12-06-curso-3-defi-design.md */
window.ATLAS_CURSO = {
  chave: 'atlas-academy-defi-v1',
  nome: 'Curso 3',
  olho: 'ATLAS ACADEMY · CURSO 3 · DEFI',
  titulo: 'DeFi do zero ao avançado.',
  texto: 'Redes, carteiras, empréstimo, pools, alavancagem, derivativos e ações na blockchain. Com nomes de verdade (Aave, Morpho, Kamino, Uniswap, Hyperliquid), números com fonte e simulações que você mexe.',
  atalhos: [['d0', 'Ver o mapa do DeFi'], ['d1', 'Comparar as redes']],
  comoFunciona: 'Cada módulo tem três partes. <strong>Entender</strong> explica a ideia em linguagem simples. <strong>Fazer</strong> mostra a operação passo a passo, com exercício nas ferramentas do ATLAS. <strong>Aprofundar</strong> compara protocolos, estratégias e riscos. Os atalhos no topo levam direto a cada parte; uma avaliação fecha o módulo.',
  sugestaoBusca: 'Experimente “camada”, “TVL”, “agregador” ou “contagem dupla”.',
  tituloGlossario: 'Glossário de DeFi',
  raiz: '../../../../',   // raiz do site a partir de academy/trilhas/defi/curso/
  legado: false,
  emBreve: true,
  relacionados: {
    d0: { curto: 'Base: Curso 1, módulo 6', titulo: 'Curso 1 · Módulo 6 · DeFi',
          texto: 'O ponto de partida: pools de empréstimo, health factor, AMM e impermanent loss. Este curso parte dali.',
          href: '../../../nivel-1/#m6/content', botao: 'Abrir o módulo 6 →' },
    d1: { curto: 'Base: Curso 1, módulo 2', titulo: 'Curso 1 · Módulo 2 · Blockchain',
          texto: 'Como blocos, validadores e consenso funcionam por dentro. Este módulo compara as redes; lá está o motor delas.',
          href: '../../../nivel-1/#m2/content', botao: 'Abrir o módulo 2 →' },
    d2: { curto: 'Base: Curso 1, módulo 3', titulo: 'Curso 1 · Módulo 3 · Criptomoedas e carteiras',
          texto: 'Chave privada, frase de recuperação, autocustódia e o que uma permissão autoriza. Este módulo parte dali.',
          href: '../../../nivel-1/#m3/content', botao: 'Abrir o módulo 3 →' },
    d3: { curto: 'Base: Curso 1, módulo 6', titulo: 'Curso 1 · Módulo 6 · DeFi',
          texto: 'Como uma pool automática calcula o preço com x·y=k e por que troca grande paga mais caro. Este módulo parte dali.',
          href: '../../../nivel-1/#m6/content', botao: 'Abrir o módulo 6 →' },
    d4: { curto: 'Base: Curso 1, módulo 2', titulo: 'Curso 1 · Módulo 2 · Blockchain',
          texto: 'Por que redes diferentes não conversam sozinhas, e o que são pontes, rollups e sidechains.',
          href: '../../../nivel-1/#m2/content', botao: 'Abrir o módulo 2 →' },
    d5: { curto: 'Base: Curso 1, módulo 2', titulo: 'Curso 1 · Módulo 2 · Blockchain',
          texto: 'Validadores, consenso e por que quem valida trava moeda como garantia.',
          href: '../../../nivel-1/#m2/content', botao: 'Abrir o módulo 2 →' },
    d6: { curto: 'Base: Curso 1, módulo 7', titulo: 'Curso 1 · Módulo 7 · Stablecoins',
          texto: 'O que é uma stablecoin, como USDT e USDC guardam reservas e quando já perderam a paridade.',
          href: '../../../nivel-1/#m7/content', botao: 'Abrir o módulo 7 →' },
    d7: { curto: 'Base: Curso 1, módulo 6', titulo: 'Curso 1 · Módulo 6 · DeFi',
          texto: 'Contratos de empréstimo, garantia e liquidação: onde o preço do oráculo manda.',
          href: '../../../nivel-1/#m6/content', botao: 'Abrir o módulo 6 →' },
    d8: { curto: 'Base: Curso 1, módulo 6', titulo: 'Curso 1 · Módulo 6 · DeFi',
          texto: 'O empréstimo com garantia sem banco, explicado do zero.',
          href: '../../../nivel-1/#m6/content', botao: 'Abrir o módulo 6 →' },
    d9: { curto: 'Base: Curso 1, módulo 9', titulo: 'Curso 1 · Módulo 9 · Investimentos e risco',
          texto: 'Alavancagem, risco e por que ela multiplica ganhos e perdas.',
          href: '../../../nivel-1/#m9/content', botao: 'Abrir o módulo 9 →' }
  }
};
