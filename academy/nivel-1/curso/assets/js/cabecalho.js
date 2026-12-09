/* ============================================================
   ATLAS Academy · Nível 1 — cabeçalho do módulo em linha discreta
   (padrão desde 01/12/2026; era o protótipo "A", escolhido entre três)

   Pedido do dono: o cabeçalho ("Trilha de estudos / módulo", resumo,
   "11 tópicos", quadrinhos de objetivos, aviso das fontes) ocupava a tela
   e empurrava as abas para baixo. Agora:
     linha fina  ·  Módulo 08 · 11 tópicos · ~50 min · Objetivos ▾
     título
     abas (Aulas, Laboratórios, Infográficos, Avaliação, Fontes)
   "Objetivos ▾" abre uma caixa com o resumo, os objetivos e o aviso.

   O cabeçalho é desenhado por academy.js (render do módulo); este script
   só reorganiza o que o curso criou, sem HTML de fora. O curso redesenha
   o módulo a cada navegação: um observador refaz a arrumação sempre que
   aparece um cabeçalho novo. Estilo em assets/css/cabecalho.css.
   ============================================================ */
(function () {
  "use strict";
  document.documentElement.classList.add("cab-discreto");

  /* Links entre cursos (01/12/2026, pedido do dono: "o site está pouco
     linkável"). Módulo do Curso 1 → onde o assunto continua. Aparece como
     atalho na linha do topo e como card no fim das aulas. Caminhos a partir
     de academy/nivel-1/curso/; abrem na janela inteira (fora do iframe). */
  var C2 = "../../trilhas/tokenizacao/";
  var RELACIONADOS = {
    m2: { curto: "Na prática: Curso 2", titulo: "Curso 2 · Tokenização",
          texto: "A blockchain aplicada: como ações, títulos do Tesouro e ouro viram tokens, quem guarda o ativo real e o que o token te dá.",
          href: C2, botao: "Abrir o Curso 2 →" },
    m7: { curto: "Aprofunde: Curso 2, módulo 5", titulo: "Curso 2 · Módulo 5 · Stablecoins por dentro",
          texto: "O que existe por trás de USDT, USDC e USDe, como o preço fica em US$ 1, o susto do USDC com o SVB em 2023, a espiral do UST em 2022 e a lei GENIUS.",
          href: C2 + "stablecoins-por-dentro.html", botao: "Ler o módulo 5 →" },
    m6: { curto: "Na prática: Curso 2, módulo 4", titulo: "Curso 2 · Módulo 4 · Crédito privado tokenizado",
          texto: "Empréstimos com garantia levados ao mundo real: Figure, Maple e Centrifuge, as fatias sênior e júnior, quanto rende e o calote de 2022 na Maple.",
          href: C2 + "credito-privado-tokenizado.html", botao: "Ler o módulo 4 →" },
    m10: { curto: "Na prática: Curso 2, módulo 2", titulo: "Curso 2 · Módulo 2 · Tesouro americano na blockchain",
          texto: "Os títulos do governo dos EUA viraram tokens: BUIDL da BlackRock, USYC da Circle, OUSG e USDY da Ondo. Como funcionam, quanto rendem e quem pode comprar.",
          href: C2 + "tesouro-americano-na-blockchain.html", botao: "Ler o módulo 2 →" },
    m8: { curto: "Aprofunde: Curso 2, módulo 1", titulo: "Curso 2 · Módulo 1 · Wall Street na blockchain",
          texto: "Ações tokenizadas na prática: os 8 emissores (Ondo, xStocks, bStocks, Robinhood, Coinbase…), as 20 empresas mais tokenizadas e os riscos.",
          href: C2 + "wall-street-na-blockchain.html", botao: "Ler o módulo 1 →" }
  };

  /* Curso 1 → Curso 3 · DeFi (09/12/2026): o mesmo assunto, na prática e
     a fundo. Segundo card no fim das aulas, só no Curso 1. */
  var C3 = "../../trilhas/defi/#";
  var CURSO3 = {
    m2: ["d1", "Redes", "Ethereum, Base, Arbitrum, Solana e BNB Chain: quanto custa, quanto demora e como sair de uma camada 2."],
    m3: ["d2", "Carteiras a fundo", "Extensão, celular e hardware, carteira inteligente e multisig, e o mais importante: ler o que você assina."],
    m4: ["d4", "Embrulhados e pontes", "Como o bitcoin vira WBTC e cbBTC para entrar no DeFi, e por que as pontes são o ponto fraco."],
    m5: ["d13", "Segurança e risco", "Auditoria, chaves de administrador, timelock e um checklist para avaliar um protocolo antes de depositar."],
    m6: ["d0", "Mapa do DeFi", "O curso inteiro de DeFi: empréstimo, pools, alavancagem e derivativos, do zero ao avançado."],
    m7: ["d6", "Stablecoins no DeFi", "USDS, DAI, USDe e GHO: como cada uma segura o US$ 1, de onde vem o rendimento e o que acontece quando perde a paridade."],
    m8: ["d12", "Ações e RWA no DeFi", "Ações tokenizadas como garantia e em pools, o salto de segunda-feira e os tokens da SpaceX."],
    m9: ["d9", "Alavancagem e loops", "Fator de saúde, loops de rendimento e por que a liquidação chega antes do que parece."]
  };

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function link(href, cls, txt) { var a = el("a", cls, txt); a.href = href; a.target = "_top"; return a; }

  /* Ferramentas ligadas a este módulo: o mesmo mapa (AtlasListas.APRENDA)
     que põe "Aprenda no Academy" nas ferramentas. Caminho a partir do curso. */
  function poeFerramentas(id) {
    var L = window.AtlasListas;
    if (!L || !L.APRENDA || document.querySelector(".prat-card")) return;
    // Curso 1 casa por "modulo"; Curso 3 (ids d…) por "c3.modulo" (09/12/2026)
    function info(f) { var x = L.APRENDA[f.slug]; return x && (x.modulo === id ? x : x.c3 && x.c3.modulo === id ? x.c3 : null); }
    var lista = (L.FERRAMENTAS || []).filter(info);
    var alvo = document.querySelector("#tab-content .note-box");
    if (!lista.length || !alvo) return;
    var card = el("aside", "prat-card");
    card.appendChild(el("span", "rel-olho", "Pratique com as ferramentas do ATLAS"));
    card.appendChild(el("p", null, "Use números reais para testar o que este módulo explica."));
    var grade = el("div", "prat-grade");
    lista.forEach(function (f) {
      // raiz do site a partir da página do curso (Curso 3 fica um nível mais fundo)
      var raiz = (window.ATLAS_CURSO && window.ATLAS_CURSO.raiz) || "../../../";
      var a = link(raiz + f.href, "prat-item", null);
      var ic = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      ic.setAttribute("viewBox", "0 0 24 24"); ic.setAttribute("aria-hidden", "true");
      // ícone vem da lista do próprio site (atlas-listas.js), não de fora
      // range dentro do <svg>: o trecho é lido como SVG (lido como HTML, os
      // <path/> viravam um dentro do outro e o ícone saía vazio — 02/12/2026)
      var rg = document.createRange(); rg.selectNodeContents(ic);
      ic.appendChild(rg.createContextualFragment('<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + f.icon + "</g>"));
      a.appendChild(ic);
      var txt = el("span", null); txt.appendChild(el("b", null, f.nome)); txt.appendChild(el("small", null, info(f).aula));
      a.appendChild(txt);
      grade.appendChild(a);
    });
    card.appendChild(grade);
    alvo.parentNode.insertBefore(card, alvo);
  }

  function poeRelacionado(linha) {
    var REL = (window.ATLAS_CURSO && window.ATLAS_CURSO.relacionados) || RELACIONADOS;
    var id = (location.hash.match(/^#([a-z]\d+)/) || [])[1], r = id && REL[id];
    if (id) poeFerramentas(id);
    var c3 = !(window.ATLAS_CURSO && window.ATLAS_CURSO.relacionados) && id && CURSO3[id];
    var alvo3 = document.querySelector("#tab-content .note-box");
    if (c3 && alvo3 && !document.querySelector(".rel-card-c3")) {
      var k = el("aside", "rel-card rel-card-c3");
      k.appendChild(el("span", "rel-olho", "Aprofunde no Curso 3 · DeFi"));
      k.appendChild(el("b", null, "Módulo " + c3[0].slice(1) + " · " + c3[1]));
      k.appendChild(el("p", null, c3[2]));
      k.appendChild(link(C3 + c3[0] + "/content", "btn primary", "Abrir no Curso 3 →"));
      alvo3.parentNode.insertBefore(k, alvo3);
    }
    if (!r) return;
    linha.appendChild(link(r.href, "cab-rel", r.curto + " →"));
    var alvo = document.querySelector("#tab-content .note-box");
    if (alvo && !document.querySelector(".rel-card")) {
      var card = el("aside", "rel-card");
      card.appendChild(el("span", "rel-olho", "Continue aprendendo"));
      card.appendChild(el("b", null, r.titulo));
      card.appendChild(el("p", null, r.texto));
      card.appendChild(link(r.href, "btn primary", r.botao));
      alvo.parentNode.insertBefore(card, alvo);
    }
  }

  function arruma() {
    var h = document.querySelector(".module-header:not([data-cab])");
    if (!h) return;
    h.setAttribute("data-cab", "1");
    var olho = h.querySelector(".eyebrow"), titulo = h.querySelector("h1"),
        resumo = h.querySelector(":scope > p:not(.eyebrow):not(.reading-summary)"),
        pilula = h.querySelector(".pill"), objetivos = h.querySelector(".objective-list"),
        aviso = h.querySelector(".reading-summary");
    if (!titulo) return;
    var numModulo = olho ? ((olho.textContent.match(/\d+/) || [""])[0]) : "";

    var linha = el("div", "cab-linha");
    linha.appendChild(el("span", "cab-mod", "Módulo " + numModulo));
    if (pilula) linha.appendChild(el("span", null, pilula.textContent.trim()));
    if (resumo || objetivos || aviso) {
      var det = el("details", "cab-obj");
      det.appendChild(el("summary", null, "Objetivos"));
      var caixa = el("div", "cab-obj-caixa");
      if (resumo) caixa.appendChild(resumo);
      if (objetivos) caixa.appendChild(objetivos);
      if (aviso) caixa.appendChild(aviso);
      det.appendChild(caixa);
      linha.appendChild(det);
    }
    poeRelacionado(linha);
    if (olho) olho.replaceWith(linha); else h.insertBefore(linha, titulo);
    if (pilula) pilula.remove();
  }

  // fecha a caixa de objetivos ao clicar fora ou apertar Esc
  document.addEventListener("click", function (e) {
    document.querySelectorAll(".cab-obj[open]").forEach(function (d) { if (!d.contains(e.target)) d.open = false; });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") document.querySelectorAll(".cab-obj[open]").forEach(function (d) { d.open = false; });
  });

  // vigia a página toda: ao navegar, o curso troca o miolo inteiro, e um
  // observador preso ao #view-container antigo deixava o módulo novo sem arrumar
  function liga() {
    new MutationObserver(arruma).observe(document.body, { childList: true, subtree: true });
    arruma();
  }
  if (document.body) liga(); else document.addEventListener("DOMContentLoaded", liga);
  window.addEventListener("hashchange", function () { setTimeout(arruma, 0); });
})();
