/* ============================================================
   ATLAS Academy · _engine/modulo.js — comportamento comum dos módulos
   (01/12/2026; módulos 2 a 5 do Curso 2 usam este arquivo — o módulo 1
   tem a mesma lógica dentro da própria página)
   Versão: as páginas carregam o motor com ?v=motor-N (este arquivo e os
   CSS artigo, ativo e tema-d). Ao mudar o motor, suba o N em todas as
   páginas de academy/trilhas e academy/artigos (02/12/2026).

   O que faz:
     - logos: <span class="logo" data-img="caminho"> ganha a imagem por
       cima das iniciais; se a imagem falhar, ficam as iniciais;
     - painel da direita acompanha a leitura (.secao[data-painel] →
       figure#viz-<nome>); no celular (≤ 900px) cada painel desce para
       dentro da primeira seção que o usa ("modo linear" do ativo.css);
     - menu de capítulos marca onde você está + barra de progresso;
     - quiz: window.QUIZ_MODULO = [[pergunta, [opções], certa, explicação]]
       desenhado em #quiz, placar em #placar.
   ============================================================ */
(function () {
  "use strict";
  function txt(tag, cls, t) { var e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; }

  /* logos */
  document.querySelectorAll(".logo[data-img]").forEach(function (el) {
    // sem loading="lazy": são poucas imagens pequenas, e as que ficam em
    // painel escondido (visibility:hidden) nunca carregavam no modo preguiçoso
    var i = new Image(); i.alt = ""; i.decoding = "async";
    i.addEventListener("error", function () { i.remove(); });
    i.src = el.getAttribute("data-img"); el.appendChild(i);
  });

  /* quiz — um bloco (#quiz + QUIZ_MODULO) ou vários (teste final do curso:
     .quiz[data-grupo="x"] + QUIZ_GRUPOS.x). Placar único em #placar (e em
     .placar-grupo do bloco); ao responder tudo, #resultado mostra a nota. */
  var blocos = [], total = 0, acertos = 0, respondidas = 0;
  var unico = document.getElementById("quiz");
  if (unico && window.QUIZ_MODULO) blocos.push([unico, window.QUIZ_MODULO]);
  document.querySelectorAll(".quiz[data-grupo]").forEach(function (el) {
    var g = (window.QUIZ_GRUPOS || {})[el.getAttribute("data-grupo")]; if (g) blocos.push([el, g]);
  });
  blocos.forEach(function (b) { total += b[1].length; });
  function mostraPlacar() {
    var p = document.getElementById("placar"); if (p) p.textContent = acertos + "/" + total;
    var r = document.getElementById("resultado");
    if (r && respondidas === total && total) {
      var pct = acertos / total;
      r.querySelector("b").textContent = acertos + " de " + total + " · " + Math.round(pct * 100) + "%";
      r.querySelector("p").textContent = pct >= 0.8 ? "Excelente: você domina o curso. Vale guardar os checklists de cada módulo para consultar antes de investir."
        : pct >= 0.6 ? "Bom resultado. Reveja os módulos das perguntas que errou: a explicação abaixo de cada uma diz onde está a resposta."
        : "Vale revisar. Abra os módulos das perguntas que errou e refaça o teste depois; a página recomeça do zero ao recarregar.";
      r.hidden = false;
    }
  }
  var n = 0;
  blocos.forEach(function (bl) {
    var el = bl[0], certasBloco = 0, cap = el.closest(".capitulo"), placarG = cap && cap.querySelector(".placar-grupo");
    if (placarG) placarG.textContent = "0/" + bl[1].length;
    bl[1].forEach(function (q) {
      n++;
      var box = txt("div", "q"); box.appendChild(txt("b", null, n + ". " + q[0]));
      var exp = txt("div", "exp", q[3]); exp.hidden = true;
      q[1].forEach(function (op, j) {
        var b = txt("button", null, op); b.type = "button";
        b.addEventListener("click", function () {
          box.querySelectorAll("button").forEach(function (x, k) { x.disabled = true; if (k === q[2]) x.classList.add("certa"); });
          if (j !== q[2]) b.classList.add("errada"); else { acertos++; certasBloco++; }
          respondidas++; exp.hidden = false;
          if (placarG) placarG.textContent = certasBloco + "/" + bl[1].length;
          mostraPlacar();
        });
        box.appendChild(b);
      });
      box.appendChild(exp); el.appendChild(box);
    });
  });
  mostraPlacar();

  /* painel + modo celular */
  var secoes = Array.prototype.slice.call(document.querySelectorAll(".secao[data-painel]"));
  if (window.matchMedia("(max-width: 900px)").matches) {
    document.body.classList.add("modo-linear");
    var usado = {};
    secoes.forEach(function (s) {
      var id = s.getAttribute("data-painel"); if (usado[id]) return; usado[id] = 1;
      var f = document.getElementById("viz-" + id); if (f) s.appendChild(f);
    });
  }
  var navLinks = document.querySelectorAll(".nav-trilho a");
  var alvos = Array.prototype.map.call(navLinks, function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
  var barra = document.getElementById("progresso"), painelAtual = null, navAtual = null;
  function atual(lista, linha) { var a = lista[0]; for (var i = 0; i < lista.length; i++) { if (lista[i] && lista[i].getBoundingClientRect().top <= linha) a = lista[i]; } return a; }
  function acompanha() {
    var h = window.innerHeight, d = document.documentElement;
    if (barra) barra.style.width = (d.scrollTop / Math.max(1, d.scrollHeight - d.clientHeight) * 100) + "%";
    if (!document.body.classList.contains("modo-linear") && secoes.length) {
      var s = atual(secoes, h * 0.4), id = s.getAttribute("data-painel");
      if (id !== painelAtual) { painelAtual = id; document.querySelectorAll("#paineis .viz").forEach(function (f) { f.classList.toggle("on", f.id === "viz-" + id); }); }
    }
    var c = atual(alvos, h * 0.25);
    if (c && c.id !== navAtual) {
      navAtual = c.id;
      navLinks.forEach(function (a) { var on = a.getAttribute("href") === "#" + c.id; a.classList.toggle("on", on); if (on) a.parentNode.scrollLeft = a.offsetLeft - 40; });
    }
  }
  // direto no evento (requestAnimationFrame atrasava em aba de fundo)
  window.addEventListener("scroll", acompanha, { passive: true });
  window.addEventListener("resize", acompanha);
  acompanha();
})();
