/* ATLAS · Lucro Cripto (Ferramentas/lucro-cripto/)
   Contas em ../_comum/calculos.js: lucroOperacao, precoEmpate,
   impostoCripto. Dados pelo roteador (core/atlas-dados.js): busca no
   catálogo local, preço pela cadeia (DefiLlama primeiro) e dólar em reais
   pelo câmbio (open.er-api, Binance, CoinGecko por último). Aceita ?compra=&venda=&qtd=&token=
   vindo da Escada. Registro: docs/ferramentas-bancada-2026-11-08.md */
(function () {
  'use strict';
  var C = window.AtlasCalculos;
  var $ = function (id) { return document.getElementById(id); };
  var token = null;

  function ler(id) { return C.lerNumero($(id).value); }
  function usd(v) { return (v < 0 ? '−' : '') + 'US$ ' + Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: Math.abs(v) < 1 && v !== 0 ? 6 : 2 }); }
  function brl(v) { return (v < 0 ? '−' : '') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function pct(v) { return (v >= 0 ? '+' : '−') + Math.abs(v).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%'; }
  function campo(id, v) { $(id).value = v == null ? '' : C.numeroCampo(+(+v).toPrecision(10)); }
  function linkSeguro(u) { return /^https:\/\//.test(u || '') ? u : ''; }
  function status(t) { $('lc-status').textContent = t || ''; }

  /* ---------- token: busca e preço ---------- */
  function mostrarFicha(t) {
    token = t;
    $('lc-ficha').hidden = false;
    var img = $('lc-ficha-img'), src = linkSeguro(t.img);
    img.hidden = !src; if (src) img.src = src;
    $('lc-ficha-nome').textContent = t.nome + ' (' + t.sym + ')';
    $('lc-ficha-preco').textContent = t.preco == null ? 'buscando preço…'
      : usd(t.preco) + (t.salvo ? ' · preço guardado de ' + AtlasDados.quandoTexto(t.quando) : ' · ' + t.fonte);
  }
  function carregarToken(id, sym) {
    status('');
    return AtlasBuscaToken.mercado(id, sym).then(function (t) { mostrarFicha(t); precoHojeNaVenda(); })
      .catch(function () { if (token) { token.preco = null; $('lc-ficha-preco').textContent = 'sem preço agora'; } status('Não foi possível obter o preço deste token agora. Digite os preços manualmente.'); });
  }
  AtlasBuscaToken.ligar({
    input: $('lc-busca'), lista: $('lc-sugestoes'), aoErro: status,
    aoEscolher: function (t) { t.preco = null; mostrarFicha(t); carregarToken(t.id, t.sym); }
  });
  /* Escolher o token já põe o preço de hoje na venda (19/12/2026): a pergunta
     comum é "quanto eu ganharia vendendo agora?". Se ainda estava o exemplo
     (100 → 130), o preço de compra do exemplo sai para a pessoa pôr o dela. */
  function precoHojeNaVenda() {
    if (!token || token.preco == null) return;
    var ex = $('lc-ex');
    if (ex && !ex.hidden) { $('lc-compra').value = ''; ex.hidden = true; }
    campo('lc-venda', +token.preco.toPrecision(6)); calcular();
  }
  $('lc-usar-preco').addEventListener('click', precoHojeNaVenda);

  /* ---------- conta ---------- */
  function calcular() {
    var qtd = ler('lc-qtd'), compra = ler('lc-compra'), venda = ler('lc-venda');
    var taxa = ler('lc-taxa') || 0, outras = ler('lc-outras') || 0;
    if (!(qtd > 0) || !(compra > 0) || !(venda > 0)) {
      /* ao vivo: sem os três números, o lado do resultado explica o que falta */
      $('lc-erro').hidden = true; $('lc-resultado').hidden = true; $('lc-vazio').hidden = false; return;
    }
    $('lc-erro').hidden = true; $('lc-vazio').hidden = true;
    var R = C.lucroOperacao({ quantidade: qtd, precoCompra: compra, precoVenda: venda, taxaPct: taxa });
    /* Tudo em dólar (19/12/2026). A cotação só entra por dentro, para
       comparar as vendas do mês com o limite legal de R$ 35 mil; o imposto
       volta para dólar com a mesma cotação, então nenhum valor aparece em reais. */
    var vendasMes = R.recebido + outras;
    var ir = C.impostoCripto({ lucroBRL: R.lucro * dolar, vendasMesBRL: vendasMes * dolar, custodia: $('lc-custodia').value });
    var imposto = ir.imposto / dolar;
    var empate = C.precoEmpate(compra, taxa);

    $('lc-resultado').hidden = false;
    var el = $('lc-r-lucro'); el.textContent = usd(R.lucro); el.className = 'res__valor ' + (R.lucro >= 0 ? 'pos' : 'neg');
    var p = $('lc-r-pct'); p.textContent = (R.lucroPct >= 0 ? '+' : '') + R.lucroPct.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%'; p.className = 'res__valor ' + (R.lucroPct >= 0 ? 'pos' : 'neg');
    $('lc-r-inv').textContent = usd(R.custoTotal);
    $('lc-r-out').textContent = usd(R.liquidoRecebido);
    $('lc-r-taxas').textContent = usd(R.taxas);
    $('lc-r-empate').textContent = empate == null ? '—' : usd(empate);
    $('lc-r-ir').textContent = usd(imposto);
    $('lc-r-sobra').textContent = usd(R.lucro - imposto);
    /* reais: só no resultado, pela cotação de hoje; a entrada é toda em dólar */
    var lb = $('lc-r-lucro-brl'); lb.textContent = brl(R.lucro * dolar); lb.className = 'res__valor ' + (R.lucro >= 0 ? 'pos' : 'neg');
    $('lc-r-inv-brl').textContent = '≈ ' + brl(R.custoTotal * dolar) + ' · ';
    $('lc-r-out-brl').textContent = '≈ ' + brl(R.liquidoRecebido * dolar) + ' · ';
    /* % sempre à vista (19/12/2026): no lucro, no imposto e na sobra */
    var sobraPct = R.custoTotal > 0 ? (R.lucro - imposto) / R.custoTotal * 100 : 0;
    $('lc-r-lucro-nota').textContent = pct(R.lucroPct) + ' sobre ' + usd(R.custoTotal);
    $('lc-r-sobra-brl').textContent = '≈ ' + brl((R.lucro - imposto) * dolar) + ' · ' + pct(sobraPct) + ' sobre o investido';
    $('lc-r-ir-pct').textContent = imposto > 0 ? (imposto / R.lucro * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '% do lucro · ≈ ' + brl(imposto * dolar) + '. ' : '';
    var nota;
    if (R.lucro <= 0) nota = 'Sem lucro, sem imposto. Na exchange brasileira, o prejuízo pode abater lucros futuros.';
    else if ($('lc-custodia').value === 'ext') nota = 'Declarado no ano seguinte (Lei 14.754/2023). Exchange estrangeira não tem a isenção de vendas até R$ 35 mil no mês.';
    else if (ir.isento) nota = 'Isento: as vendas do mês somam ' + usd(vendasMes) + ', abaixo do limite de R$ 35 mil (' + usd(limiteUSD()) + '). Declare na ficha de bens.';
    else nota = 'As vendas do mês somam ' + usd(vendasMes) + ', acima do limite de R$ 35 mil (' + usd(limiteUSD()) + '): alíquota de ' + (ir.aliquota * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%. DARF código 4600, até o último dia útil do mês seguinte.';
    $('lc-r-ir-nota').textContent = nota;
  }
  $('lc-calcular').addEventListener('click', calcular);
  document.querySelectorAll('.bloco input').forEach(function (inp) {
    if (inp.id === 'lc-busca') return;
    inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') calcular(); });
  });
  $('lc-limpar').addEventListener('click', function () {
    ['lc-compra', 'lc-venda', 'lc-busca'].forEach(function (id) { $(id).value = ''; });
    $('lc-qtd').value = '1'; $('lc-taxa').value = '0,1'; $('lc-outras').value = '0';
    $('lc-ficha').hidden = true; token = null; calcular();
  });

  /* ---------- cotação só para o limite legal de R$ 35 mil ---------- */
  var dolar = 5.5;
  function limiteUSD() { return 35000 / dolar; }
  function mostrarLimite(extra) {
    $('lc-limite').textContent = 'Isenção: vendas de até R$ 35 mil no mês, cerca de ' + usd(limiteUSD()) + (extra || '') + '.';
  }
  mostrarLimite(' (cotação aproximada)');
  AtlasDados.cambio().then(function (c) {
    dolar = c.por.brl;
    mostrarLimite(' pela cotação ' + (c.salvo ? 'guardada de ' : c.fonte + ', ') + AtlasDados.quandoTexto(c.quando));
    $('lc-cotacao').textContent = 'Reais pela cotação de hoje: US$ 1 = ' + 'R$ ' + dolar.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) + ' (' + (c.salvo ? 'guardada de ' : c.fonte + ', ') + AtlasDados.quandoTexto(c.quando) + ').';
    if (!$('lc-resultado').hidden) calcular();
  }).catch(function () { $('lc-cotacao').textContent = 'Sem cotação do dólar agora: os reais usam US$ 1 = R$ 5,50, só aproximado.'; });

  /* ---------- vindo da Escada: ?compra=&venda=&qtd=&token= ---------- */
  var q = new URLSearchParams(location.search);
  // gerados por máquina, com ponto decimal: parseFloat, não lerNumero ("1234.567" não é milhar)
  var qc = parseFloat(q.get('compra')), qv = parseFloat(q.get('venda')), qq = parseFloat(q.get('qtd'));
  if (qc > 0) campo('lc-compra', qc);
  if (qv > 0) campo('lc-venda', qv);
  if (qq > 0) campo('lc-qtd', qq);
  var qt = q.get('token');
  if (qt && /^[a-z0-9-]{1,80}$/.test(qt)) carregarToken(qt);
  /* sem números vindos do DCA: abre com um exemplo (comprou a 100, vendeu a 130) */
  if (!(qc > 0) && !(qv > 0)) { campo('lc-compra', 100); campo('lc-venda', 130); }
  else { var ex0 = $('lc-ex'); if (ex0) ex0.hidden = true; }
  calcular();
  /* ---------- conta ao vivo (18/11/2026) ----------
     O resultado fica à direita e muda enquanto a pessoa digita. A nota de
     "exemplo" some no primeiro campo que ela mexer. */
  var tVivo;
  function aoVivo(ev) {
    if (ev && ev.isTrusted) { var ex = $('lc-ex'); if (ex) ex.hidden = true; }
    clearTimeout(tVivo); tVivo = setTimeout(calcular, 180);
  }
  document.querySelectorAll('.calc-ent input, .calc-ent select').forEach(function (i) {
    if (/busca$/.test(i.id)) return;
    i.addEventListener('input', aoVivo); i.addEventListener('change', aoVivo);
  });
  document.querySelectorAll('.calc-ent .toggle button').forEach(function (b) { b.addEventListener('click', aoVivo); });
  
})();
