/* ============================================================
   ATLAS · Radar de Baleias · ficha da carteira (04/12/2026)
   Tudo ao vivo pela API pública da Hyperliquid: posições, ordens
   abertas, fills (trades) e velas. Gráfico: Lightweight Charts 4.2.
   Usa as utilidades de app.js (window.RB) e as contas de radar.js.
   Segurança: texto de fora sempre por RB.esc() antes do HTML.
   ============================================================ */
(function () {
  "use strict";
  var R = window.Radar;
  function H() { return window.AtlasProviders && window.AtlasProviders.get("hyperliquid"); }
  function $(id) { return document.getElementById(id); }
  var PASSO = { "15m": 900, "1h": 3600, "4h": 14400, "1d": 86400 };
  var DIR = {
    "Open Long": "Abriu long", "Close Long": "Fechou long", "Open Short": "Abriu short", "Close Short": "Fechou short",
    "Long > Short": "Virou para short", "Short > Long": "Virou para long", "Buy": "Comprou", "Sell": "Vendeu"
  };
  function dirPt(d) { return DIR[d] || (/liquidat/i.test(d || "") ? "Liquidada" : d || "–"); }

  var F = null;      /* estado da carteira aberta */
  var vez = 0;       /* descarta respostas de uma ficha que já foi fechada */
  var grafico = null, serie = null;

  function vazio() {
    return { end: null, estados: [], posicoes: [], ordens: [], fills: [], coin: null, tf: "4h", aba: "historico", agrupar: "dia", carregando: true, erro: null };
  }

  function abrir(end) {
    var minha = ++vez, RB = window.RB;
    F = vazio(); F.end = end;
    $("fi-titulo").textContent = RB.apelido(end) || "Carteira " + RB.curto(end);
    $("fi-end").textContent = end;
    $("fi-explorer").href = "https://app.hyperliquid.xyz/explorer/address/" + end;
    atualizarEstrela();
    $("fi-status").textContent = "Lendo a carteira na Hyperliquid…";
    ["fi-kpis", "fi-posicoes", "fi-detalhe", "fi-moedas"].forEach(function (id) { $(id).textContent = ""; });
    $("fi-antigos").hidden = true; $("fi-hist-nota").textContent = ""; $("fi-graf-nota").textContent = "";
    marcarSeletor("fi-tf", F.tf); marcarSeletor("fi-abas", F.aba); marcarSeletor("fi-agrupar", F.agrupar);
    destruirGrafico();
    $("fi-grafico-vazio").hidden = false; $("fi-grafico-vazio").textContent = "Carregando o gráfico…";
    var h = H();
    if (!h) { $("fi-status").textContent = "Sem conexão com a Hyperliquid. Recarregue a página."; return; }
    Promise.all([h.posicoes(end), h.ordens(end).catch(function () { return []; }), h.fills(end).catch(function () { return null; })]).then(function (r) {
      if (minha !== vez) return;
      F.estados = r[0];
      F.posicoes = [].concat.apply([], r[0].map(function (e) { return R.posicoesDe(e, end); })).sort(function (a, b) { return b.valor - a.valor; });
      F.ordens = r[1] || [];
      F.fills = R.juntarFills([r[2] || []]);
      F.carregando = false;
      if (!r[0][0]) F.erro = "A Hyperliquid não respondeu. Tente de novo em instantes.";
      F.coin = listaMoedas()[0] || null;
      desenharTudo();
    }).catch(function () {
      if (minha !== vez) return;
      F.carregando = false; F.erro = "A Hyperliquid não respondeu. Tente de novo em instantes.";
      desenharTudo();
    });
  }

  function fechar() { vez++; destruirGrafico(); F = null; }

  function atualizarEstrela() {
    if (!F) return;
    var m = window.RB.ehMinha(F.end);
    $("fi-estrela").textContent = m ? "★ Acompanhando" : "☆ Acompanhar";
    $("fi-estrela").setAttribute("aria-pressed", String(m));
    $("fi-selos").innerHTML = window.RB.selos(F.end);
  }

  function listaMoedas() {
    var vistas = {}, out = [];
    F.posicoes.forEach(function (p) { if (!vistas[p.coin]) { vistas[p.coin] = 1; out.push(p.coin); } });
    for (var i = F.fills.length - 1, extras = 0; i >= 0 && extras < 12; i--) {
      var c = F.fills[i].coin;
      if (c && c.charAt(0) !== "@" && !vistas[c]) { vistas[c] = 1; out.push(c); extras++; }
    }
    return out;
  }

  /* ---------------- desenho ---------------- */
  function desenharTudo() {
    if (!F) return;
    $("fi-status").textContent = F.erro || (F.fills.length >= 2000 ? "Mostrando os 2.000 trades mais recentes. Use o botão no fim da página para buscar os mais antigos." : "");
    kpis();
    posicoes();
    moedas();
    desenharGrafico();
    detalhe();
    $("fi-antigos").hidden = !F.fills.length;
    window.RB.aplicarIcones();
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function kpis() {
    var RB = window.RB, b = RB.S.baleias[F.end];
    var conta = 0, margem = 0;
    F.estados.forEach(function (e) { if (e && e.marginSummary) { conta += +e.marginSummary.accountValue || 0; margem += +e.marginSummary.totalMarginUsed || 0; } });
    var aberto = F.posicoes.reduce(function (s, p) { return s + p.pnl; }, 0);
    var exp = F.posicoes.reduce(function (s, p) { return s + p.valor; }, 0);
    var bot = R.notaBot(F.fills);
    $("fi-kpis").innerHTML =
      '<div class="res res--destaque"><div class="res__rotulo">Valor da conta</div><div class="res__valor">' + RB.usd(conta) + '</div><p class="res__nota">Margem em uso: ' + RB.usd(margem) + "</p></div>" +
      '<div class="res ' + (aberto >= 0 ? "res--bom" : "res--ruim") + '"><div class="res__rotulo">PnL aberto</div><div class="res__valor">' + RB.usd(aberto, true) + '</div><p class="res__nota">' + F.posicoes.length + " posições · exposição " + RB.usd(exp) +
        (conta > 0 ? " (" + (exp / conta).toFixed(1).replace(".", ",") + "x a conta)" : "") + "</p></div>" +
      '<div class="res"><div class="res__rotulo">Lucro nos últimos 30 dias</div><div class="res__valor ' + (b ? RB.classe(b.pnl.mes) : "") + '">' + (b ? RB.usd(b.pnl.mes, true) : "–") + '</div><p class="res__nota">' +
        (b ? "7 dias " + RB.usd(b.pnl.semana, true) + " · desde sempre " + RB.usd(b.pnl.sempre, true) : "Fora das 2.000 maiores: sem o placar do leaderboard.") + "</p></div>" +
      '<div class="res rb-bot rb-bot--' + (bot.faixa === "parece bot" ? "bot" : bot.faixa === "misto" ? "misto" : "humano") + '"><div class="res__rotulo">Bot ou humano</div><div class="res__valor">' + RB.esc(cap(bot.faixa)) +
        '</div><p class="res__nota">Nota ' + bot.nota + "/100 · " + RB.esc(bot.motivos[0]) + "</p></div>";
  }

  function posicoes() {
    var RB = window.RB;
    if (F.carregando) return;
    if (!F.posicoes.length) { $("fi-posicoes").innerHTML = '<div class="calc-vazio">Sem posições abertas agora.</div>'; return; }
    $("fi-posicoes").innerHTML = F.posicoes.map(function (p) {
      var atual = p.tam ? p.valor / p.tam : RB.S.marcas[p.coin];
      var dist = p.liq && atual ? Math.abs(atual - p.liq) / atual * 100 : null;
      return '<button type="button" class="rb-pos" data-coin="' + RB.esc(p.coin) + '" aria-pressed="' + (p.coin === F.coin) + '">' +
        "<header>" + RB.moeda(p.coin) + ' <span class="rb-lado rb-lado--' + p.lado + '">' + (p.lado === "long" ? "Long" : "Short") + "</span>" +
          (p.alav ? ' <span class="rb-mut">' + RB.esc(p.alav) + "x " + (p.margem === "isolated" ? "isolada" : "cruzada") + "</span>" : "") +
          '<span class="rb-pos__tam num">' + RB.qtd(p.tam) + " " + RB.esc(R.rotuloMoeda(p.coin)) + "</span></header>" +
        "<dl>" +
          '<div><dt>Entrada</dt><dd class="num rb-entrada">' + RB.preco(p.entrada) + "</dd></div>" +
          '<div><dt>Preço atual</dt><dd class="num">' + RB.preco(atual) + "</dd></div>" +
          '<div><dt>Liquidação</dt><dd class="num neg">' + (p.liq ? RB.preco(p.liq) + '<small class="rb-mut"> ' + RB.pct(dist) + " longe</small>" : "–") + "</dd></div>" +
          '<div><dt>PnL aberto</dt><dd class="num ' + RB.classe(p.pnl) + '">' + RB.usd(p.pnl, true) + "</dd></div>" +
          '<div><dt>ROE</dt><dd class="num ' + RB.classe(p.roe) + '">' + RB.pct(p.roe, true) + "</dd></div>" +
          '<div><dt>Funding</dt><dd class="num ' + RB.classe(p.funding) + '">' + RB.usd(p.funding, true) + "</dd></div>" +
        "</dl>" +
        '<footer><span class="rb-mut">Valor da posição</span> <b class="num">' + RB.usd(p.valor) + "</b></footer></button>";
    }).join("");
  }

  /* As 10 maiores viram botões; o resto (carteiras com dezenas de
     posições) vai numa lista, para o gráfico não sumir embaixo dos chips. */
  var CHIPS = 10;
  function moedas() {
    var RB = window.RB, l = listaMoedas(), chips = l.slice(0, CHIPS), resto = l.slice(CHIPS);
    if (F.coin && resto.indexOf(F.coin) >= 0) { resto.splice(resto.indexOf(F.coin), 1); chips.push(F.coin); }
    $("fi-moedas").innerHTML = chips.map(function (c) {
      return '<button type="button" class="rb-chip" data-coin="' + RB.esc(c) + '" aria-pressed="' + (c === F.coin) + '">' + RB.moeda(c) + "</button>";
    }).join("") + (resto.length ? '<select class="rb-select" id="fi-outras" aria-label="Outras moedas"><option value="">Outras (' + resto.length + ")</option>" +
      resto.map(function (c) { return '<option value="' + RB.esc(c) + '">' + RB.esc(R.rotuloMoeda(c)) + (R.dexDe(c) ? " · " + RB.esc(R.dexDe(c).toUpperCase()) : "") + "</option>"; }).join("") + "</select>" : "");
  }

  /* ---------------- gráfico ---------------- */
  function destruirGrafico() {
    if (grafico) { try { grafico.remove(); } catch (e) { /* já foi */ } }
    grafico = null; serie = null;
  }
  function desenharGrafico() {
    var RB = window.RB, caixa = $("fi-grafico"), aviso = $("fi-grafico-vazio");
    destruirGrafico();
    if (!F.coin) { aviso.hidden = false; aviso.textContent = F.carregando ? "Carregando o gráfico…" : "Esta carteira não tem posições nem trades recentes para mostrar."; $("fi-graf-nota").textContent = ""; return; }
    if (!window.LightweightCharts) { aviso.hidden = false; aviso.textContent = "O gráfico não carregou."; return; }
    aviso.hidden = false; aviso.textContent = "Carregando as velas de " + R.rotuloMoeda(F.coin) + "…";
    var minha = vez, coin = F.coin, tf = F.tf;
    H().velas(coin, tf).then(function (velas) {
      if (minha !== vez || !F || F.coin !== coin || F.tf !== tf) return;
      if (!velas.length) { aviso.textContent = "Sem velas para " + R.rotuloMoeda(coin) + "."; return; }
      aviso.hidden = true;
      grafico = LightweightCharts.createChart(caixa, {
        autoSize: true,
        layout: { background: { type: "solid", color: "transparent" }, textColor: "#7d8aa0", fontFamily: "Inter, system-ui, sans-serif" },
        grid: { vertLines: { color: "rgba(30,39,53,.55)" }, horzLines: { color: "rgba(30,39,53,.55)" } },
        rightPriceScale: { borderColor: "#1e2735" },
        timeScale: { borderColor: "#1e2735", timeVisible: tf !== "1d", secondsVisible: false },
        crosshair: { mode: 0 },
        localization: { locale: "pt-BR", priceFormatter: function (v) { return RB.preco(v); } }
      });
      serie = grafico.addCandlestickSeries({ upColor: "#2ec785", downColor: "#ef5b5b", wickUpColor: "#2ec785", wickDownColor: "#ef5b5b", borderVisible: false });
      serie.setData(velas);
      var tempos = {}; velas.forEach(function (v) { tempos[v.time] = 1; });
      var marcas = R.marcadores(F.fills, coin, PASSO[tf]).filter(function (m) { return tempos[m.time]; }).map(function (m) {
        return { time: m.time, position: m.position, color: m.color, shape: m.shape, text: m.n > 1 ? m.n + "×" : "" };
      });
      serie.setMarkers(marcas);
      var p = F.posicoes.find(function (x) { return x.coin === coin; });
      if (p) {
        linha(p.entrada, "#f5b942", 0, "Entrada");
        if (p.liq) linha(p.liq, "#f0556a", 0, "Liquidação");
      }
      var ordensDaMoeda = F.ordens.filter(function (o) { return o.coin === coin; });
      ordensDaMoeda.slice(0, 40).forEach(function (o) {
        var px = +(o.isTrigger ? o.triggerPx : o.limitPx);
        if (px) linha(px, "#b49cff", 2, (o.side === "B" ? "Compra " : "Venda ") + RB.qtd(+o.sz));
      });
      var nFills = F.fills.filter(function (f) { return f.coin === coin; }).length;
      $("fi-graf-nota").textContent = nFills + " trades em " + R.rotuloMoeda(coin) + " no período carregado" +
        (marcas.length < nFills ? " · uma seta por vela, com o número de trades quando há mais de um" : "") +
        (ordensDaMoeda.length ? " · " + ordensDaMoeda.length + (ordensDaMoeda.length === 1 ? " ordem aberta" : " ordens abertas") : "") + ".";
      grafico.timeScale().fitContent();
    }).catch(function () { if (minha === vez) aviso.textContent = "Não consegui carregar as velas agora."; });
  }
  function linha(preco, cor, estilo, titulo) {
    if (!serie || !preco) return;
    serie.createPriceLine({ price: preco, color: cor, lineWidth: 1, lineStyle: estilo, axisLabelVisible: true, title: titulo });
  }

  /* ---------------- histórico, ordens, bot ---------------- */
  function detalhe() {
    var RB = window.RB, alvo = $("fi-detalhe");
    $("fi-agrupar").hidden = F.aba !== "historico";
    $("fi-hist-nota").textContent = "";
    if (F.carregando) { alvo.textContent = ""; return; }
    if (F.aba === "ordens") {
      if (!F.ordens.length) { alvo.innerHTML = '<div class="calc-vazio">Nenhuma ordem aberta.</div>'; return; }
      alvo.innerHTML = tabela(["Moeda", "Lado", "Tamanho", "Preço", "Tipo", "Só reduz", "Criada"], F.ordens.slice().sort(function (a, b) { return b.timestamp - a.timestamp; }).map(function (o) {
        var px = +(o.isTrigger ? o.triggerPx : o.limitPx);
        return [RB.moeda(o.coin), '<span class="rb-lado rb-lado--' + (o.side === "B" ? "long" : "short") + '">' + (o.side === "B" ? "Compra" : "Venda") + "</span>",
          RB.qtd(+o.sz), RB.preco(px), RB.esc(o.orderType || "") + (o.isTrigger ? " (gatilho)" : ""), o.reduceOnly ? "sim" : "–",
          new Date(o.timestamp).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })];
      }));
      return;
    }
    if (F.aba === "resumo") {
      var bot = R.notaBot(F.fills), porMoeda = {};
      F.fills.forEach(function (f) { var k = f.coin; if (!porMoeda[k]) porMoeda[k] = { n: 0, pnl: 0, vol: 0 }; porMoeda[k].n++; porMoeda[k].pnl += +f.closedPnl || 0; porMoeda[k].vol += (+f.sz || 0) * (+f.px || 0); });
      var fechamentos = F.fills.filter(function (f) { return +f.closedPnl; });
      var ganhos = fechamentos.filter(function (f) { return +f.closedPnl > 0; }).length;
      alvo.innerHTML =
        '<div class="bloco rb-bot-bloco"><h3>' + RB.esc(cap(bot.faixa)) + " · nota " + bot.nota + "/100</h3><ul>" + bot.motivos.map(function (m) { return "<li>" + RB.esc(m) + "</li>"; }).join("") + "</ul>" +
        '<p class="status">Selo calculado sobre os ' + F.fills.length + " trades carregados. Para uma análise mais funda, pergunte ao Claude no chat colando o endereço.</p></div>" +
        '<div class="resultados"><div class="res"><div class="res__rotulo">Fechamentos com lucro</div><div class="res__valor">' + (fechamentos.length ? RB.pct(ganhos / fechamentos.length * 100) : "–") +
          '</div><p class="res__nota">' + ganhos + " de " + fechamentos.length + " trades que realizaram resultado</p></div></div>" +
        tabela(["Moeda", "Trades", "Volume", "Resultado realizado"], Object.keys(porMoeda).sort(function (a, b) { return porMoeda[b].vol - porMoeda[a].vol; }).slice(0, 20).map(function (k) {
          var x = porMoeda[k];
          return [RB.moeda(k), x.n, RB.usd(x.vol), '<span class="' + RB.classe(x.pnl) + '">' + RB.usd(x.pnl, true) + "</span>"];
        }));
      return;
    }
    if (!F.fills.length) { alvo.innerHTML = '<div class="calc-vazio">Nenhum trade recente nesta carteira.</div>'; return; }
    if (F.agrupar === "dia") {
      alvo.innerHTML = tabela(["Data", "Moeda", "Direção", "Lado", "Preço médio", "Tamanho", "Resultado", "Taxas", "Trades"], R.porDia(F.fills).slice(0, 300).map(function (d) {
        return [d.dia.split("-").reverse().join("/"), RB.moeda(d.coin), '<span class="rb-dir">' + RB.esc(dirPt(d.dir)) + "</span>",
          '<span class="rb-lado rb-lado--' + (d.lado === "compra" ? "long" : "short") + '">' + (d.lado === "compra" ? "Compra" : "Venda") + "</span>",
          RB.preco(d.precoMedio), RB.qtd(d.tam), d.pnl ? '<span class="' + RB.classe(d.pnl) + '">' + RB.usd(d.pnl, true) + "</span>" : "–", RB.usd(d.taxas), d.n];
      }));
    } else {
      alvo.innerHTML = tabela(["Quando", "Moeda", "Direção", "Preço", "Tamanho", "Valor", "Resultado", "Taxa"], F.fills.slice().reverse().slice(0, 500).map(function (f) {
        var r = +f.closedPnl;
        return [new Date(f.time).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }), RB.moeda(f.coin),
          '<span class="rb-dir">' + RB.esc(dirPt(f.dir)) + "</span>", RB.preco(+f.px), RB.qtd(+f.sz), RB.usd(+f.sz * +f.px),
          r ? '<span class="' + RB.classe(r) + '">' + RB.usd(r, true) + "</span>" : "–", RB.usd(+f.fee)];
      }));
    }
    var antigo = F.fills[0] && F.fills[0].time;
    $("fi-hist-nota").textContent = F.fills.length + " trades desde " + (antigo ? new Date(antigo).toLocaleDateString("pt-BR") : "–") + ". A Hyperliquid guarda só os 10.000 mais recentes de cada carteira.";
  }
  /* Células já vêm prontas: texto de fora passou por RB.esc; o resto são números formatados. */
  function tabela(cab, linhasT) {
    return '<div class="tabela"><table><thead><tr>' + cab.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>" +
      linhasT.map(function (l) { return "<tr>" + l.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }

  function marcarSeletor(id, v) {
    Array.prototype.forEach.call($(id).querySelectorAll("button[data-v]"), function (b) { b.setAttribute("aria-selected", String(b.dataset.v === v)); });
  }

  /* ---------------- eventos ---------------- */
  function aoEscolher(id, fn) {
    $(id).addEventListener("click", function (ev) {
      var b = ev.target.closest("button[data-v]"); if (!b || !F) return;
      marcarSeletor(id, b.dataset.v); fn(b.dataset.v);
    });
  }
  aoEscolher("fi-tf", function (v) { F.tf = v; desenharGrafico(); });
  aoEscolher("fi-abas", function (v) { F.aba = v; detalhe(); window.RB.aplicarIcones(); });
  aoEscolher("fi-agrupar", function (v) { F.agrupar = v; detalhe(); window.RB.aplicarIcones(); });
  function trocarMoeda(ev) {
    var b = ev.target.closest("button[data-coin]"); if (!b || !F) return;
    F.coin = b.dataset.coin; moedas(); posicoes(); desenharGrafico(); window.RB.aplicarIcones();
    if (ev.currentTarget.id === "fi-posicoes") $("fi-grafico").scrollIntoView({ behavior: "smooth", block: "center" });
  }
  $("fi-moedas").addEventListener("click", trocarMoeda);
  $("fi-moedas").addEventListener("change", function (ev) {
    if (ev.target.id !== "fi-outras" || !ev.target.value || !F) return;
    F.coin = ev.target.value; moedas(); posicoes(); desenharGrafico(); window.RB.aplicarIcones();
  });
  $("fi-posicoes").addEventListener("click", trocarMoeda);
  $("fi-estrela").addEventListener("click", function () { if (F) window.RB.alternarMinha(F.end); });
  $("fi-copiar").addEventListener("click", function () {
    if (!F) return;
    var end = F.end;
    (navigator.clipboard ? navigator.clipboard.writeText(end) : Promise.reject()).then(function () { window.RB.toast("Endereço copiado."); }, function () { window.RB.toast(end); });
  });
  $("fi-antigos").addEventListener("click", function () {
    if (!F || !F.fills.length) return;
    var botao = this, minha = vez;
    botao.disabled = true; botao.textContent = "Buscando…";
    H().fillsAntes(F.end, F.fills[0].time, 7).then(function (paginas) {
      if (minha !== vez) return;
      var antes = F.fills.length;
      F.fills = R.juntarFills([F.fills].concat(paginas));
      if (F.fills.length === antes) window.RB.toast("Nada mais antigo nos 7 dias anteriores (ou a Hyperliquid já não guarda).");
      desenharTudo();
    }).catch(function () { window.RB.toast("Não consegui buscar os trades mais antigos agora."); })
      .then(function () { botao.disabled = false; botao.textContent = "Carregar 7 dias mais antigos"; });
  });

  window.RadarFicha = { abrir: abrir, fechar: fechar, atualizarEstrela: atualizarEstrela };
})();
