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

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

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
