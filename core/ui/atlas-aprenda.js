/* ATLAS · core/ui/atlas-aprenda.js — "Aprenda no Academy" nas ferramentas
   (01/12/2026, pedido do dono: "o site está pouco linkável")

   Em cada página de ferramenta, põe uma faixa discreta logo abaixo do
   cabeçalho, com o link para a aula do Curso 1 que explica o assunto.
   O mapa ferramenta → módulo mora em core/ui/atlas-listas.js (APRENDA);
   o mesmo mapa dá o card "Pratique com as ferramentas" dentro do curso.
   Carregado pelo atlas-shell.js, depois das listas. Página que não é
   ferramenta do mapa: não faz nada. */
(function () {
  "use strict";
  var L = window.AtlasListas;
  if (!L || !L.APRENDA || document.querySelector(".atlas-aprenda")) return;

  // raiz do site a partir do próprio endereço deste script
  var eu = document.currentScript && document.currentScript.src || "";
  var RAIZ = eu.replace(/core\/ui\/atlas-aprenda\.js.*$/, "");
  var caminho = location.pathname.replace(/index\.html$/, "");
  var ferramenta = (L.FERRAMENTAS || []).filter(function (f) {
    return caminho.slice(-(f.href.replace(/index\.html$/, "").length)) === f.href.replace(/index\.html$/, "");
  })[0];
  var info = ferramenta && L.APRENDA[ferramenta.slug];
  if (!info) return;

  var nomeModulo = (L.MODULOS_CURSO1 || {})[info.modulo] || "";
  var n = info.modulo.slice(1);

  var css = document.createElement("style");
  css.textContent =
    ".atlas-aprenda{display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap;margin:10px 0 14px;padding:9px 16px;" +
    "border-radius:var(--atlas-r-md,14px);background:var(--sereno-fill,rgba(148,170,215,.045));border:1px solid rgba(148,170,215,.10);" +
    "color:var(--texto-fraco,#8C9AB0);font:500 13.5px/1.4 var(--fonte-corpo,'Inter',system-ui,sans-serif);text-decoration:none}" +
    ".atlas-aprenda:hover{color:var(--texto,#E6ECF5);border-color:rgba(0,191,255,.35)}" +
    ".atlas-aprenda__k{font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--atlas-acao,#00BFFF)}" +
    ".atlas-aprenda b{margin-left:auto;font-weight:600;color:var(--atlas-acao,#00BFFF);white-space:nowrap}" +
    "@media print{.atlas-aprenda{display:none}}";
  document.head.appendChild(css);

  var a = document.createElement("a");
  a.className = "atlas-aprenda";
  a.href = RAIZ + "academy/nivel-1/#" + info.modulo + "/content";
  var k = document.createElement("span"); k.className = "atlas-aprenda__k"; k.textContent = "Aprenda no Academy";
  var t = document.createElement("span"); t.textContent = "Entenda " + info.aula;
  var b = document.createElement("b"); b.textContent = "Curso 1 · módulo " + n + (nomeModulo ? " · " + nomeModulo : "") + " →";
  a.appendChild(k); a.appendChild(t); a.appendChild(b);

  // logo abaixo do cabeçalho da ferramenta (cada uma monta o seu de um jeito)
  function coloca() {
    var cab = document.querySelector("header.topbar") || document.querySelector("main header, .wrap > header, body > header") ||
              (document.querySelector("h1") && document.querySelector("h1").closest("header, section, .hero, .cab, div"));
    if (cab && cab.parentNode) cab.parentNode.insertBefore(a, cab.nextSibling);
    else (document.querySelector("main") || document.body).insertBefore(a, (document.querySelector("main") || document.body).firstChild);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", coloca); else coloca();
})();
