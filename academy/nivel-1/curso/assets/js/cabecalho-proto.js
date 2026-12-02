/* ============================================================
   ATLAS Academy · Nível 1 — PROTÓTIPOS do cabeçalho do módulo (01/12/2026)
   Só roda com ?cabecalho=a|b|c no endereço (ver curso/index.html).
   Pedido do dono: o cabeçalho ("Trilha de estudos / módulo", resumo,
   "11 tópicos", quadrinhos de objetivos, aviso das fontes) ocupava a tela;
   as abas (Aulas, Laboratórios…) têm que vir logo abaixo do título.

     a  linha discreta: meta numa linha fina + "Objetivos ▾" que abre
     b  título e abas na mesma faixa; resumo/objetivos/aviso no rodapé
     c  título + 1 linha de resumo; objetivos e números no topo do índice
        da direita ("Neste módulo")

   O curso redesenha o módulo a cada navegação; um observador refaz a
   arrumação sempre que aparece um cabeçalho novo. Só MOVE elementos que
   o próprio curso criou (nada de HTML vindo de fora).
   ============================================================ */
(function () {
  "use strict";
  var m = location.search.match(/[?&]cabecalho=([abc])\b/);
  if (!m) return;
  var MODO = m[1];
  document.documentElement.classList.add("cab-" + MODO);

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function arruma() {
    var h = document.querySelector(".module-header:not([data-proto])");
    if (!h) return;
    h.setAttribute("data-proto", MODO);
    var olho = h.querySelector(".eyebrow"), titulo = h.querySelector("h1"),
        resumo = h.querySelector(":scope > p:not(.eyebrow):not(.reading-summary)"),
        pilula = h.querySelector(".pill"), objetivos = h.querySelector(".objective-list"),
        aviso = h.querySelector(".reading-summary"), abas = document.querySelector(".academy-tabs");
    if (!titulo || !abas) return;
    var numModulo = olho ? ((olho.textContent.match(/\d+/) || [""])[0]) : "";
    var meta = pilula ? pilula.textContent.trim() : "";

    if (MODO === "a") {
      // linha fina: Módulo 08 · 11 tópicos · ~50 min · Objetivos ▾
      var linha = el("div", "cab-linha");
      linha.appendChild(el("span", "cab-mod", "Módulo " + numModulo));
      if (meta) linha.appendChild(el("span", null, meta));
      var det = el("details", "cab-obj");
      det.appendChild(el("summary", null, "Objetivos"));
      var caixa = el("div", "cab-obj-caixa");
      if (resumo) caixa.appendChild(resumo);
      if (objetivos) caixa.appendChild(objetivos);
      if (aviso) caixa.appendChild(aviso);
      det.appendChild(caixa);
      linha.appendChild(det);
      if (olho) olho.replaceWith(linha); else h.insertBefore(linha, titulo);
      if (pilula) pilula.remove();
    }

    if (MODO === "b") {
      // faixa: [olho pequeno + título] ........ [abas]
      var faixa = el("div", "cab-faixa");
      var esq = el("div", "cab-esq");
      if (olho) { olho.textContent = "Módulo " + numModulo + (meta ? " · " + meta : ""); esq.appendChild(olho); }
      esq.appendChild(titulo);
      faixa.appendChild(esq);
      faixa.appendChild(abas);
      h.insertBefore(faixa, h.firstChild);
      if (pilula) pilula.remove();
      // resumo, objetivos e aviso descem para o rodapé do módulo
      var sobre = el("section", "cab-sobre");
      sobre.appendChild(el("h2", null, "Sobre este módulo"));
      if (resumo) sobre.appendChild(resumo);
      if (objetivos) sobre.appendChild(objetivos);
      if (aviso) sobre.appendChild(aviso);
      var rodape = document.querySelector(".module-footer");
      if (rodape) rodape.parentNode.insertBefore(sobre, rodape);
    }

    if (MODO === "c") {
      if (olho) olho.textContent = "Módulo " + numModulo;
      if (pilula) pilula.remove();
      if (aviso) aviso.remove();
      // objetivos e números sobem para o topo do índice da direita
      var toc = document.querySelector(".lesson-toc");
      if (toc && objetivos) {
        var bloco = el("div", "cab-toc");
        bloco.appendChild(el("h2", null, "Sobre o módulo"));
        if (meta) bloco.appendChild(el("p", "cab-toc-meta", meta));
        bloco.appendChild(objetivos);
        toc.insertBefore(bloco, toc.firstChild);
      }
    }
  }

  var alvo = document.getElementById("view-container") || document.body;
  new MutationObserver(arruma).observe(alvo, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", arruma);
  arruma();
})();
