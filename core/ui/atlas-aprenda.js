/* ATLAS · core/ui/atlas-aprenda.js — links para páginas relacionadas
   (01/12/2026, pedido do dono: "o site está pouco linkável")

   Duas faixas discretas, logo abaixo do cabeçalho da página:
     - ferramentas: "Aprenda no Academy" → a aula do Curso 1 que explica
       a ferramenta (mapa L.APRENDA);
     - telas de investimento (Dashboard, Hold, Trade, DeFi, RWA, Carteiras):
       "Relacionados" → aba do Mercado, aula do Academy e ferramentas
       (mapa L.RELACIONADOS_TELAS).
   Os mapas moram em core/ui/atlas-listas.js. Carregado pelo atlas-shell.js,
   depois das listas. Página fora dos mapas: não faz nada. */
(function () {
  "use strict";
  var L = window.AtlasListas;
  if (!L || document.querySelector(".atlas-aprenda")) return;

  // raiz do site a partir do próprio endereço deste script
  var eu = document.currentScript && document.currentScript.src || "";
  var RAIZ = eu.replace(/core\/ui\/atlas-aprenda\.js.*$/, "");
  var caminho = location.pathname;
  function ehEsta(href) {
    var semIndex = href.replace(/index\.html$/, "");
    return caminho.slice(-href.length) === href || caminho.slice(-semIndex.length) === semIndex && /\/$/.test(caminho);
  }

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  var css = document.createElement("style");
  css.textContent =
    ".atlas-aprenda{display:flex;align-items:center;gap:8px 14px;flex-wrap:wrap;margin:10px 0 14px;padding:9px 16px;" +
    "border-radius:var(--atlas-r-md,14px);background:var(--sereno-fill,rgba(148,170,215,.045));border:1px solid rgba(148,170,215,.10);" +
    "color:var(--texto-fraco,#8C9AB0);font:500 13.5px/1.4 var(--fonte-corpo,'Inter',system-ui,sans-serif);text-decoration:none}" +
    ".atlas-aprenda{box-sizing:border-box;max-width:100%;min-width:0}" +
    "a.atlas-aprenda:hover{color:var(--texto,#E6ECF5);border-color:rgba(0,191,255,.35)}" +
    ".atlas-aprenda__k{font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--atlas-acao,#00BFFF)}" +
    "a.atlas-aprenda b{margin-left:auto;font-weight:600;color:var(--atlas-acao,#00BFFF);white-space:nowrap}" +
    ".atlas-aprenda__lista{display:flex;flex-wrap:wrap;gap:8px}" +
    ".atlas-aprenda__lista a{display:inline-flex;align-items:center;gap:7px;padding:4px 11px;border-radius:999px;" +
    "border:1px solid rgba(148,170,215,.16);color:var(--texto,#E6ECF5);text-decoration:none;font-size:13px}" +
    ".atlas-aprenda__lista a:hover{border-color:rgba(0,191,255,.45)}" +
    ".atlas-aprenda__lista small{font-size:10.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--texto-fraco,#8C9AB0)}" +
    // depois da regra do <b> (nowrap), senão ela vence no celular
    "@media (max-width:600px){a.atlas-aprenda b{white-space:normal;margin-left:0}}" +
    "@media print{.atlas-aprenda{display:none}}";

  var faixa = null;

  /* 1) ferramenta → aula do Academy */
  var ferramenta = (L.FERRAMENTAS || []).filter(function (f) { return ehEsta(f.href); })[0];
  var info = ferramenta && L.APRENDA && L.APRENDA[ferramenta.slug];
  if (info && info.c3) {
    /* com módulo no Curso 3: dois atalhos, Curso 1 (a base) e Curso 3 (a fundo) */
    var nome1 = (L.MODULOS_CURSO1 || {})[info.modulo] || "";
    faixa = el("nav", "atlas-aprenda");
    faixa.setAttribute("aria-label", "Aprenda no Academy");
    faixa.appendChild(el("span", "atlas-aprenda__k", "Aprenda no Academy"));
    var lst = el("div", "atlas-aprenda__lista");
    [[RAIZ + "academy/nivel-1/#" + info.modulo + "/content", "Curso 1 · base", "Módulo " + info.modulo.slice(1) + (nome1 ? " · " + nome1 : "")],
     [RAIZ + "academy/trilhas/defi/#" + info.c3.modulo + "/content", "Curso 3 · a fundo", "Módulo " + info.c3.modulo.slice(1) + " · " + info.c3.nome]
    ].forEach(function (x) {
      var a = el("a"); a.href = x[0];
      a.appendChild(el("small", null, x[1]));
      a.appendChild(el("span", null, x[2]));
      lst.appendChild(a);
    });
    faixa.appendChild(lst);
  } else if (info) {
    var nomeModulo = (L.MODULOS_CURSO1 || {})[info.modulo] || "";
    faixa = el("a", "atlas-aprenda");
    faixa.href = RAIZ + "academy/nivel-1/#" + info.modulo + "/content";
    faixa.appendChild(el("span", "atlas-aprenda__k", "Aprenda no Academy"));
    faixa.appendChild(el("span", null, "Entenda " + info.aula));
    faixa.appendChild(el("b", null, "Curso 1 · módulo " + info.modulo.slice(1) + (nomeModulo ? " · " + nomeModulo : "") + " →"));
  }

  /* 2) tela de investimento → relacionados */
  if (!faixa && L.RELACIONADOS_TELAS) {
    var chave = Object.keys(L.RELACIONADOS_TELAS).filter(ehEsta)[0];
    if (chave) {
      var ROTULO = { mercado: "Mercado", curso: "Academy", ferramenta: "Ferramenta" };
      faixa = el("nav", "atlas-aprenda");
      faixa.setAttribute("aria-label", "Páginas relacionadas");
      faixa.appendChild(el("span", "atlas-aprenda__k", "Relacionados"));
      var lista = el("div", "atlas-aprenda__lista");
      L.RELACIONADOS_TELAS[chave].forEach(function (r) {
        var a = el("a"); a.href = RAIZ + r.href;
        a.appendChild(el("small", null, ROTULO[r.tipo] || ""));
        a.appendChild(el("span", null, r.nome));
        lista.appendChild(a);
      });
      faixa.appendChild(lista);
    }
  }
  if (!faixa) return;
  document.head.appendChild(css);

  // logo abaixo do cabeçalho da página (cada uma monta o seu de um jeito)
  function coloca() {
    if (faixa.isConnected) return;
    var cab = document.querySelector("header.topbar") || document.querySelector("main header, .wrap > header, body > header") ||
              (document.querySelector("h1") && (document.querySelector("h1").closest("header") || document.querySelector("h1").closest("section, .hero, .cab, div")));
    /* h1 dentro de um bloco que está dentro do cabeçalho (ex.: Medo e Ganância,
       header.mg-top > div.top > h1): a faixa vai depois do cabeçalho inteiro,
       não dentro dele (lá ela herdava recuo e estourava a tela do celular) */
    if (cab && cab.parentNode) {
      var ps = getComputedStyle(cab.parentNode);
      /* pai em grade com áreas nomeadas (ex.: Trade, "topbar" "view"): uma
         filha a mais cai numa linha nova no FIM da página; então a faixa
         entra no começo do bloco que vem depois do cabeçalho */
      var bloco = cab.parentNode.querySelector(":scope > main");
      if (ps.display === "grid" && ps.gridTemplateAreas && ps.gridTemplateAreas !== "none" && bloco) {
        bloco.insertBefore(faixa, bloco.firstChild);
      } else cab.parentNode.insertBefore(faixa, cab.nextSibling);
    }
    else { var m = document.querySelector("main") || document.body; m.insertBefore(faixa, m.firstChild); }
    /* páginas que dão o recuo aos blocos de dentro, e não ao pai (ex.: Hold),
       deixavam a faixa colada na borda: ela copia o recuo do cabeçalho */
    var pai = faixa.parentNode, ref = cab && cab.parentNode === pai ? cab : faixa.nextElementSibling;
    if (pai && ref && parseFloat(getComputedStyle(pai).paddingLeft) === 0) {
      var recuo = parseFloat(getComputedStyle(ref).paddingLeft) || 0;
      if (recuo > 0) { faixa.style.marginLeft = recuo + "px"; faixa.style.marginRight = recuo + "px"; }
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", coloca); else coloca();
})();
