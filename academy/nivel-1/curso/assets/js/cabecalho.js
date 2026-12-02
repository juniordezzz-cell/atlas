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
    m7: { curto: "Continua no Curso 2", titulo: "Curso 2 · Tokenização",
          texto: "O Curso 2 tem um módulo só sobre stablecoins por dentro (em produção) e mostra como elas pagam a compra de ações tokenizadas.",
          href: C2, botao: "Abrir o Curso 2 →" },
    m8: { curto: "Aprofunde: Curso 2, módulo 1", titulo: "Curso 2 · Módulo 1 · Wall Street na blockchain",
          texto: "Ações tokenizadas na prática: os 8 emissores (Ondo, xStocks, bStocks, Robinhood, Coinbase…), as 20 empresas mais tokenizadas e os riscos.",
          href: C2 + "wall-street-na-blockchain.html", botao: "Ler o módulo 1 →" }
  };

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function link(href, cls, txt) { var a = el("a", cls, txt); a.href = href; a.target = "_top"; return a; }

  function poeRelacionado(linha) {
    var id = (location.hash.match(/^#(m\d+)/) || [])[1], r = id && RELACIONADOS[id];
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
