/* ATLAS · js/ferramentas-hub.js — busca do hub de Ferramentas (30/11/2026)
   Procura pelo nome, pela frase e pelo assunto (data-busca) sem ligar para
   acento. Na tela larga apaga as outras ferramentas; no celular esconde
   (o CSS cuida). "/" leva à busca, Esc limpa, Enter abre a primeira.
   Registro: docs/ferramentas-hub-2026-11-30.md */
(function () {
  'use strict';
  var hub = document.getElementById('hub'), q = document.getElementById('hubBusca'), aviso = document.getElementById('hubAviso');
  if (!hub || !q) return;
  var cards = Array.prototype.slice.call(hub.querySelectorAll('.hub-card'));
  function norm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function buscar() {
    var t = norm(q.value).trim(), n = 0;
    hub.classList.toggle('is-buscando', !!t);
    cards.forEach(function (c) {
      var ok = !!t && norm(c.getAttribute('data-busca')).indexOf(t) !== -1;
      c.classList.toggle('is-achado', ok); if (ok) n++;
    });
    aviso.textContent = !t ? '' : n ? n + (n === 1 ? ' ferramenta encontrada' : ' ferramentas encontradas')
      : 'Nenhuma ferramenta com “' + q.value.trim() + '”. Tente pool, imposto ou CDI.';
  }
  q.addEventListener('input', buscar);
  q.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { var a = hub.querySelector('.hub-card.is-achado'); if (a) a.click(); }
    if (e.key === 'Escape') { q.value = ''; buscar(); q.blur(); }
  });
  document.addEventListener('keydown', function (e) {
    var el = document.activeElement, tag = el && el.tagName;
    if (e.key === '/' && el !== q && !/^(INPUT|TEXTAREA|SELECT)$/.test(tag || '') && !(el && el.isContentEditable)) { e.preventDefault(); q.focus(); }
  });
})();
