/* ============================================================
   ATLAS · Radar de Baleias · abas (04/12/2026)
   Panorama, Movimentos, Minhas e Do Claude. A ficha da carteira
   fica em ficha.js. Contas puras em radar.js (window.Radar).
   Segurança: todo texto que vem de fora (endereço, apelido, motivo,
   nome de moeda) passa por esc() antes de entrar no HTML.
   ============================================================ */
(function () {
  "use strict";
  var R = window.Radar;
  var H = window.AtlasProviders && window.AtlasProviders.get("hyperliquid");
  var RAW = "https://raw.githubusercontent.com/juniordezzz-cell/atlas/radar-dados/";
  var CHAVE_MINHAS = "atlas.radar.minhas.v1";
  var CHAVE_REMOVIDAS = "atlas.radar.minhas.removidas.v1"; /* end → ms em que tirou (para a junção entre aparelhos) */
  var LINHAS_POR_VEZ = 100;

  /* ---------------- utilidades (também usadas pela ficha) ---------------- */
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function usd(v, sinal) {
    if (v == null || !isFinite(v)) return "–";
    var a = Math.abs(v), s = v < 0 ? "−" : (sinal && v > 0 ? "+" : "");
    if (a >= 1e9) return s + "US$ " + (a / 1e9).toFixed(2).replace(".", ",") + " bi";
    if (a >= 1e6) return s + "US$ " + (a / 1e6).toFixed(2).replace(".", ",") + " mi";
    if (a >= 1e3) return s + "US$ " + (a / 1e3).toFixed(1).replace(".", ",") + " mil";
    return s + "US$ " + a.toFixed(2).replace(".", ",");
  }
  function preco(v) {
    if (v == null || !isFinite(v) || v === 0) return "–";
    var casas = v >= 1000 ? 1 : v >= 1 ? 3 : v >= 0.01 ? 5 : 8;
    return v.toLocaleString("pt-BR", { minimumFractionDigits: casas > 2 ? 2 : casas, maximumFractionDigits: casas });
  }
  function qtd(v) { return v == null ? "–" : v.toLocaleString("pt-BR", { maximumFractionDigits: v >= 100 ? 0 : 4 }); }
  function pct(v, sinal) { return v == null || !isFinite(v) ? "–" : (sinal && v > 0 ? "+" : "") + v.toFixed(1).replace(".", ",") + "%"; }
  function curto(end) { return end ? end.slice(0, 6) + "…" + end.slice(-4) : ""; }
  function atras(ms) {
    var s = Math.max(0, (Date.now() - ms) / 1000);
    if (s < 90) return "agora";
    if (s < 3600) return "há " + Math.round(s / 60) + " min";
    if (s < 86400) return "há " + Math.round(s / 3600) + " h";
    return "há " + Math.round(s / 86400) + " d";
  }
  function classe(v) { return v > 0 ? "pos" : v < 0 ? "neg" : ""; }
  function moeda(coin) {
    var rot = R.rotuloMoeda(coin);
    var dex = R.dexDe(coin);
    var marca = dex ? "" : ' data-atlas-token="' + esc(rot) + '"';
    return '<span class="rb-moeda"><span class="rb-tk"' + marca + ">" + esc(rot.slice(0, 3)) + "</span>" + esc(rot) +
      (dex ? '<small class="rb-xyz">' + esc(dex.toUpperCase()) + "</small>" : "") + "</span>";
  }
  function toast(texto, end) {
    var el = document.createElement("div");
    el.className = "rb-toast";
    var t = document.createElement("span"); t.textContent = texto; el.appendChild(t);
    if (end) {
      var b = document.createElement("button"); b.type = "button"; b.className = "btn btn--link"; b.textContent = "Abrir";
      b.onclick = function () { abrirFicha(end); el.remove(); }; el.appendChild(b);
    }
    $("rb-toasts").appendChild(el);
    setTimeout(function () { el.remove(); }, 12000);
    if (window.Notification && Notification.permission === "granted" && document.hidden) {
      try { new Notification("Radar de Baleias", { body: texto, icon: "../../assets/iconeatlas.png" }); } catch (e) { /* sem notificação */ }
    }
  }

  /* ---------------- estado ---------------- */
  var S = {
    baleias: {}, posicoes: [], resumo: [], marcas: {}, eventos: [], geradoEm: null, fotoOk: false,
    claude: [], claudeEm: null, claudeConferir: [], minhas: lerMinhas(), removidas: lerRemovidas(),
    aba: "panorama", mercado: "BTC", lado: "todos", min: 100000, ordem: { col: "valor", dir: -1 }, mostrar: LINHAS_POR_VEZ,
    mv: { mercado: "", tipo: "", min: 500000, acomp: false },
    vivo: {} /* end → {posicoes, t} lido ao vivo nas abas Minhas/Do Claude */
  };

  function lerMinhas() {
    try { var l = JSON.parse(localStorage.getItem(CHAVE_MINHAS) || "[]"); return Array.isArray(l) ? l.filter(function (m) { return m && R.normalizarEndereco(m.end); }) : []; }
    catch (e) { return []; }
  }
  function lerRemovidas() {
    try { var o = JSON.parse(localStorage.getItem(CHAVE_REMOVIDAS) || "{}"); return o && typeof o === "object" ? o : {}; }
    catch (e) { return {}; }
  }
  function gravarMinhas(daNuvem) {
    try {
      localStorage.setItem(CHAVE_MINHAS, JSON.stringify(S.minhas));
      localStorage.setItem(CHAVE_REMOVIDAS, JSON.stringify(S.removidas));
    } catch (e) { /* cheio */ }
    contadores();
    if (!daNuvem) Nuvem.mudouAqui();
  }
  function botaoEstrela(end) {
    var m = ehMinha(end);
    return '<button type="button" class="rb-estrela" data-estrela="' + esc(end) + '" aria-label="' + (m ? "Deixar de acompanhar" : "Acompanhar esta carteira") +
      '" title="' + (m ? "Tirar das Minhas" : "Pôr nas Minhas") + '" aria-pressed="' + m + '">' + (m ? "★" : "☆") + "</button>";
  }
  function ehMinha(end) { return S.minhas.some(function (m) { return m.end === end; }); }
  function doClaude(end) { return S.claude.find(function (c) { return c.end === end; }) || null; }
  function apelido(end) {
    var m = S.minhas.find(function (x) { return x.end === end; });
    if (m && m.apelido) return m.apelido;
    var c = doClaude(end); if (c && c.apelido) return c.apelido;
    var b = S.baleias[end]; return b && b.nome ? b.nome : null;
  }
  function alternarMinha(end) {
    if (ehMinha(end)) { S.minhas = S.minhas.filter(function (m) { return m.end !== end; }); S.removidas[end] = Date.now(); }
    else S.minhas.push({ end: end, apelido: "", desde: new Date().toISOString().slice(0, 10), t: Date.now() });
    gravarMinhas();
    desenhar();
    if (window.RadarFicha && !$("ficha").hidden) window.RadarFicha.atualizarEstrela();
  }
  function selos(end) {
    var h = "";
    if (ehMinha(end)) h += '<span class="rb-selo rb-selo--minha">Minha</span>';
    if (doClaude(end)) h += '<span class="rb-selo rb-selo--claude">Claude</span>';
    return h;
  }
  function nomeCarteira(end) {
    var a = apelido(end);
    return '<button type="button" class="rb-carteira" data-end="' + esc(end) + '">' +
      (a ? "<b>" + esc(a) + "</b> <code>" + esc(curto(end)) + "</code>" : "<code>" + esc(curto(end)) + "</code>") + "</button>" + selos(end);
  }

  /* ---------------- dados da coleta ---------------- */
  function lerArquivo(nome) {
    var v = Math.floor(Date.now() / 300000);
    return fetch(RAW + nome + "?v=" + v, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
  }
  function carregarFoto() {
    return Promise.all([
      lerArquivo("posicoes.json").catch(function () { return null; }),
      lerArquivo("baleias.json").catch(function () { return null; }),
      lerArquivo("movimentos.json").catch(function () { return null; }),
      fetch("claude.json?v=" + Math.floor(Date.now() / 300000), { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    ]).then(function (r) {
      var pos = r[0], bal = r[1], mov = r[2], cl = r[3];
      if (pos && pos.foto) {
        S.posicoes = R.expandirFoto(pos.foto); S.resumo = pos.resumo || []; S.marcas = pos.marcas || {};
        S.geradoEm = Date.parse(pos.geradoEm); S.fotoOk = true;
      }
      if (bal && bal.baleias) { S.baleias = {}; bal.baleias.forEach(function (b) { S.baleias[b.end] = b; }); }
      if (mov && mov.eventos) S.eventos = mov.eventos;
      if (cl) {
        S.claude = (cl.carteiras || []).map(function (c) { return Object.assign({}, c, { end: R.normalizarEndereco(c.end) }); }).filter(function (c) { return c.end; });
        S.claudeEm = cl.atualizadoEm || null; S.claudeCenario = cl.cenarioGeral || ""; S.claudeConferir = cl.conferirEm || [];
      }
      if (S.fotoOk && !S.resumo.some(function (x) { return x.coin === S.mercado; }) && S.resumo[0]) S.mercado = S.resumo[0].coin;
      foto();
      contadores();
      desenhar();
      if (S.aba === "minhas" || S.aba === "claude") conferirAoVivo(false);
    });
  }
  function foto() {
    if (!S.fotoOk) { $("rb-foto").textContent = "A primeira coleta das baleias ainda não terminou (roda a cada 30 min no GitHub). A ficha de qualquer carteira já funciona: cole um endereço acima."; return; }
    var nCart = {}; S.posicoes.forEach(function (p) { nCart[p.end] = 1; });
    $("rb-foto").textContent = "Foto de " + new Date(S.geradoEm).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) +
      " (" + atras(S.geradoEm) + ") · " + Object.keys(S.baleias).length.toLocaleString("pt-BR") + " carteiras lidas · " +
      Object.keys(nCart).length.toLocaleString("pt-BR") + " com posição acima de US$ 10 mil";
  }
  function contadores() {
    $("rb-cont-minhas").textContent = S.minhas.length ? " " + S.minhas.length : "";
    $("rb-cont-claude").textContent = S.claude.length ? " " + S.claude.length : "";
  }

  /* ---------------- abas ---------------- */
  function escolherAba(aba, semHistorico) {
    S.aba = aba;
    Array.prototype.forEach.call($("rb-abas").children, function (b) { b.setAttribute("aria-selected", String(b.dataset.aba === aba)); });
    ["panorama", "movimentos", "minhas", "claude"].forEach(function (a) { $("aba-" + a).hidden = a !== aba || !$("ficha").hidden; });
    if (!semHistorico) urlTrocar({ aba: aba === "panorama" ? null : aba });
    desenhar();
    if (aba === "minhas" || aba === "claude") conferirAoVivo(false);
  }
  function aplicarIcones() { if (window.AtlasTokenIcons && AtlasTokenIcons.aplicar) try { AtlasTokenIcons.aplicar(document.body); } catch (e) { /* segue */ } }
  function desenhar() {
    if (!$("ficha").hidden) return;
    if (S.aba === "panorama") panorama();
    else if (S.aba === "movimentos") movimentos();
    else if (S.aba === "minhas") cartoes("minhas");
    else { placarClaude(); cartoes("claude"); }
    aplicarIcones();
  }

  /* ---------------- Panorama ---------------- */
  var COLS = [
    { k: "rank", t: "#" }, { k: "end", t: "Carteira" }, { k: "valor", t: "Posição" }, { k: "pnl", t: "PnL aberto" },
    { k: "funding", t: "Funding" }, { k: "roe", t: "ROE" }, { k: "liqDist", t: "Liquidação" }, { k: "saldo", t: "Saldo da conta" },
    { k: "pnlMes", t: "PnL 30 dias" }, { k: "star", t: "" }
  ];
  var ORDENAVEIS = ["valor", "pnl", "funding", "roe", "liqDist", "saldo", "pnlMes"];
  function panorama() {
    var mercados = S.resumo.slice(0, 14).map(function (r) { return r.coin; });
    ["BTC", "ETH", "SOL", "HYPE"].forEach(function (c) { if (mercados.indexOf(c) < 0) mercados.push(c); });
    $("rb-mercados").innerHTML = mercados.map(function (c) {
      return '<button type="button" class="rb-chip" data-coin="' + esc(c) + '" aria-pressed="' + (c === S.mercado) + '">' + moeda(c) + "</button>";
    }).join("");

    var r = R.resumoMercado(S.posicoes, S.mercado), marca = S.marcas[S.mercado];
    var total = r.longUsd + r.shortUsd;
    $("rb-resumo").innerHTML = !S.fotoOk ? '<div class="calc-vazio">Sem foto ainda. Assim que a coleta rodar, aparece aqui quanto as baleias estão long e short em cada mercado.</div>' :
      '<div class="res res--destaque"><div class="res__rotulo">Quem domina em ' + esc(R.rotuloMoeda(S.mercado)) + '</div><div class="res__valor">' +
        (r.pctLong == null ? "–" : r.pctLong >= 50 ? pct(r.pctLong) + " long" : pct(100 - r.pctLong) + " short") + "</div>" +
        '<div class="rb-barra-ls" title="Long × short em dólar"><i style="width:' + (r.pctLong || 0) + '%"></i></div>' +
        '<p class="res__nota">do dinheiro das baleias neste mercado</p></div>' +
      '<div class="res res--bom"><div class="res__rotulo">Long</div><div class="res__valor">' + usd(r.longUsd) + '</div><p class="res__nota">' + r.nLong + " carteiras</p></div>" +
      '<div class="res res--ruim"><div class="res__rotulo">Short</div><div class="res__valor">' + usd(r.shortUsd) + '</div><p class="res__nota">' + r.nShort + " carteiras</p></div>" +
      '<div class="res"><div class="res__rotulo">Preço na foto</div><div class="res__valor">' + preco(marca) + '</div><p class="res__nota">Total em posições: ' + usd(total) + "</p></div>";

    var linhas = S.posicoes.filter(function (p) {
      return p.coin === S.mercado && p.valor >= S.min && (S.lado === "todos" || p.lado === S.lado);
    }).map(function (p) {
      var b = S.baleias[p.end] || {};
      var liqDist = p.liq && marca ? Math.abs(marca - p.liq) / marca * 100 : null;
      return Object.assign({}, p, { saldo: b.saldo, pnlMes: b.pnl ? b.pnl.mes : null, liqDist: liqDist });
    });
    var o = S.ordem;
    linhas.sort(function (a, b) {
      var x = a[o.col], y = b[o.col];
      if (x == null) return 1; if (y == null) return -1;
      return (x - y) * o.dir;
    });

    $("rb-cab").innerHTML = COLS.map(function (c) {
      var ord = ORDENAVEIS.indexOf(c.k) >= 0;
      var seta = o.col === c.k ? (o.dir < 0 ? " ↓" : " ↑") : "";
      return "<th" + (ord ? ' class="rb-ord" data-col="' + c.k + '" tabindex="0" aria-sort="' + (o.col === c.k ? (o.dir < 0 ? "descending" : "ascending") : "none") + '"' : "") + ">" + c.t + seta + "</th>";
    }).join("");

    if (!linhas.length) {
      $("rb-linhas").innerHTML = '<tr><td colspan="' + COLS.length + '" class="rb-vazio">' + (S.fotoOk ? "Nenhuma posição com esses filtros. Tente um tamanho mínimo menor." : "Esperando a primeira coleta.") + "</td></tr>";
      $("rb-mais").hidden = true; $("rb-nota-tabela").textContent = ""; return;
    }
    $("rb-linhas").innerHTML = linhas.slice(0, S.mostrar).map(function (p, i) {
      return "<tr>" +
        "<td>" + (i + 1) + "</td>" +
        "<td>" + nomeCarteira(p.end) + "</td>" +
        '<td><span class="rb-lado rb-lado--' + p.lado + '">' + (p.lado === "long" ? "Long" : "Short") + "</span> " + usd(p.valor) +
          ' <span class="rb-mut">' + (p.alav ? esc(p.alav) + "x" : "") + " @ " + preco(p.entrada) + "</span></td>" +
        '<td class="' + classe(p.pnl) + '">' + usd(p.pnl, true) + "</td>" +
        '<td class="' + classe(p.funding) + '">' + usd(p.funding, true) + "</td>" +
        '<td class="' + classe(p.roe) + '">' + pct(p.roe, true) + "</td>" +
        "<td>" + (p.liq ? preco(p.liq) + ' <span class="rb-mut">' + pct(p.liqDist) + "</span>" : '<span class="rb-mut">sem risco</span>') + "</td>" +
        "<td>" + usd(p.saldo) + "</td>" +
        '<td class="' + classe(p.pnlMes) + '">' + usd(p.pnlMes, true) + "</td>" +
        "<td>" + botaoEstrela(p.end) + "</td>" +
        "</tr>";
    }).join("");
    $("rb-mais").hidden = linhas.length <= S.mostrar;
    $("rb-nota-tabela").textContent = linhas.length + " posições. Clique numa carteira para abrir a ficha. Liquidação: preço e distância do preço atual.";
  }

  /* ---------------- Movimentos ---------------- */
  function frase(e) {
    var lado = e.lado === "long" ? "long" : "short", m = R.rotuloMoeda(e.coin);
    if (e.tipo === "liquidada") return "foi liquidada no " + lado + " de " + m;
    if (e.tipo === "virou") return "virou para " + lado + " em " + m;
    if (e.tipo === "fechou") return "fechou o " + lado + " de " + m;
    if (e.tipo === "abriu") return "abriu um " + lado + " de " + m;
    return e.tipo + " o " + lado + " de " + m;
  }
  function movimentos() {
    var sel = $("mv-mercado"), atual = S.mv.mercado;
    var coins = {}; S.eventos.forEach(function (e) { coins[e.coin] = 1; });
    sel.innerHTML = '<option value="">Todos os mercados</option>' + Object.keys(coins).sort().map(function (c) {
      return '<option value="' + esc(c) + '"' + (c === atual ? " selected" : "") + ">" + esc(R.rotuloMoeda(c)) + "</option>";
    }).join("");
    var l = S.eventos.filter(function (e) {
      return (!S.mv.mercado || e.coin === S.mv.mercado) && (!S.mv.tipo || e.tipo === S.mv.tipo) && e.valor >= S.mv.min &&
        (!S.mv.acomp || ehMinha(e.end) || doClaude(e.end));
    }).sort(function (a, b) { return b.t - a.t || b.valor - a.valor; }).slice(0, 300);
    if (!l.length) {
      $("mv-lista").innerHTML = '<div class="calc-vazio">' + (S.eventos.length ? "Nenhum movimento com esses filtros." :
        "Os movimentos aparecem a partir da segunda coleta: o radar compara uma foto com a anterior. Volte em meia hora.") + "</div>";
      return;
    }
    var dia = null;
    $("mv-lista").innerHTML = l.map(function (e) {
      var d = new Date(e.t).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" }), cab = "";
      if (d !== dia) { dia = d; cab = '<h4 class="rb-feed__dia">' + esc(d) + "</h4>"; }
      return cab + '<div class="rb-mov rb-mov--' + esc(e.tipo) + '">' +
        '<span class="rb-mov__hora">' + new Date(e.t).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) + "</span>" +
        '<span class="rb-mov__txt">' + nomeCarteira(e.end) + " " + esc(frase(e)) + "</span>" +
        '<span class="rb-mov__val num">' + usd(e.valor) + (e.preco ? ' <span class="rb-mut">a ' + preco(e.preco) + "</span>" : "") + "</span>" +
        botaoEstrela(e.end) + "</div>";
    }).join("");
  }

  /* Palpite do Claude: o cenário escrito, o preço de referência e o placar de agora. */
  function palpiteHtml(c) {
    var p = c.palpite, r = R.placarPalpite(p, S.marcas);
    var rotulo = moeda(p.mercado) + (p.contra ? " em " + moeda(p.contra) : "");
    var fmt = function (v) { return p.contra ? Number(v).toPrecision(4).replace(".", ",") : preco(v); };
    var dias = c.desde ? Math.floor((Date.now() - Date.parse(c.desde + "T12:00:00Z")) / 864e5) : null;
    return '<div class="rb-palpite">' +
      (p.cenario ? "<p><b>Cenário do Claude:</b> " + esc(p.cenario) + "</p>" : "") +
      "<p><b>Palpite:</b> " + rotulo + " " + (p.direcao === "cai" ? "abaixo de" : "acima de") + ' <span class="num">' + fmt(p.ref) + "</span>" +
      (r ? ' · agora <span class="num">' + fmt(r.atual) + '</span> <span class="num ' + classe(p.direcao === "cai" ? -r.variacao : r.variacao) + '">(' +
        (r.variacao >= 0 ? "+" : "") + r.variacao.toFixed(1).replace(".", ",") + "%)</span> " +
        (Math.abs(r.variacao) < 0.05 ? '<span class="rb-selo">no ponto de partida</span>' :
          '<span class="rb-selo ' + (r.acertando ? "rb-selo--certo" : "rb-selo--errado") + '">' + (r.acertando ? "acertando" : "errando") + "</span>") : "") +
      (dias != null ? ' <span class="rb-mut">· dia ' + dias + " de 30 (confere nos dias 10, 20 e 30)</span>" : "") + "</p></div>";
  }

  /* Placar do Claude (13/12/2026): uma linha por carteira com a posição dela no
     mercado do palpite, o palpite em frase, o preço do dia da escolha, o de agora
     e o resultado nos dias 10, 20 e 30 (fechamento diário da Hyperliquid). */
  var velasPalpite = {}, pedindoVelas = {};
  function fechamentoPalpite(p, dia) {
    var a = R.fechamentoNoDia(velasPalpite[p.mercado], dia);
    if (a == null) return null;
    if (!p.contra) return a;
    var b = R.fechamentoNoDia(velasPalpite[p.contra], dia);
    return b ? a / b : null;
  }
  function pedirVelasPalpites() {
    if (!H || !S.claudeConferir.length) return;
    var primeiro = Date.parse(S.claudeConferir[0] + "T00:00:00Z");
    if (Date.now() < primeiro + 86400000) return; /* nenhum dia de conferência acabou ainda */
    var mercados = {};
    S.claude.forEach(function (c) { if (c.palpite) { mercados[c.palpite.mercado] = 1; if (c.palpite.contra) mercados[c.palpite.contra] = 1; } });
    Object.keys(mercados).forEach(function (m) {
      if (velasPalpite[m] || pedindoVelas[m]) return;
      pedindoVelas[m] = 1;
      H.velas(m, "1d", primeiro - 86400000, Date.now()).then(function (v) { velasPalpite[m] = v; if (S.aba === "claude") desenhar(); })
        .catch(function () { /* tenta de novo na próxima abertura */ }).then(function () { pedindoVelas[m] = 0; });
    });
  }
  function fmtPalpite(p, v) { return v == null ? "–" : p.contra ? Number(v).toPrecision(4).replace(".", ",") : preco(v); }
  function dataBr(d) { return String(d).split("-").reverse().join("/"); }
  function placarClaude() {
    var alvo = $("cl-placar");
    var linhas = S.claude.filter(function (c) { return c.palpite; });
    if (!linhas.length) { alvo.innerHTML = ""; return; }
    pedirVelasPalpites();
    var dias = S.claudeConferir, certos = 0, conferidos = 0;
    var corpo = linhas.map(function (c) {
      var p = c.palpite, v = S.vivo[c.end], ps = v ? v.posicoes : S.posicoes.filter(function (x) { return x.end === c.end; });
      var minhas = ps.filter(function (x) { return x.coin === p.mercado || x.coin === p.contra; });
      var pos = !minhas.length ? '<span class="rb-mut">' + (v ? "Sem posição neste mercado agora" : "Lendo…") + "</span>" :
        minhas.map(function (x) {
          return '<span class="rb-lado rb-lado--' + x.lado + '">' + (x.lado === "long" ? "Long" : "Short") + "</span> " + moeda(x.coin) +
            ' <span class="num">' + usd(x.valor) + "</span>" +
            '<span class="rb-mut"> · entrada ' + preco(x.entrada) + (x.alav ? " · " + x.alav + "x" : "") + "</span>" +
            ' <span class="num ' + classe(x.pnl) + '">' + usd(x.pnl, true) + "</span>";
        }).join("<br>");
      var r = R.placarPalpite(p, S.marcas);
      var agora = !r ? "–" : '<span class="num">' + fmtPalpite(p, r.atual) + '</span> <span class="num ' + classe(p.direcao === "cai" ? -r.variacao : r.variacao) + '">' + pct(r.variacao, true) + "</span><br>" +
        (Math.abs(r.variacao) < 0.05 ? '<span class="rb-selo">no ponto de partida</span>' :
          '<span class="rb-selo ' + (r.acertando ? "rb-selo--certo" : "rb-selo--errado") + '">' + (r.acertando ? "acertando" : "errando") + "</span>");
      var checks = dias.map(function (d) {
        var f = fechamentoPalpite(p, d), a = f == null ? null : R.avaliarPalpite(p, f);
        if (!a) return '<td class="rb-dia rb-mut">' + (Date.now() < Date.parse(d + "T00:00:00Z") + 86400000 ? "aguarda" : "–") + "</td>";
        conferidos++; if (a.acertando) certos++;
        return '<td class="rb-dia"><span class="rb-dia__marca ' + (a.acertando ? "pos" : "neg") + '">' + (a.acertando ? "✓" : "✗") + '</span> <span class="num">' + fmtPalpite(p, f) + "</span></td>";
      }).join("");
      return "<tr><td>" + nomeCarteira(c.end) + "</td><td>" + pos + "</td>" +
        '<td class="rb-frase"><b>' + esc(p.frase || "") + "</b>" +
          '<span class="rb-selo ' + (p.comBaleia === false ? "rb-selo--contra" : "rb-selo--junto") + '">' + (p.comBaleia === false ? "contra a baleia" : "junto com a baleia") + "</span></td>" +
        '<td class="num">' + fmtPalpite(p, p.ref) + "</td><td>" + agora + "</td>" + checks + "</tr>";
    }).join("");
    alvo.innerHTML = '<div class="rb-placar-cab"><h2>Placar do Claude</h2><p class="rb-mut">' +
      (conferidos ? "<b>" + certos + " de " + conferidos + "</b> conferências certas até agora." : "Nenhuma conferência ainda: a primeira é em " + (dias[0] ? dataBr(dias[0]) : "–") + ".") +
      " O palpite é sobre o preço, não sobre o lucro da carteira. Não é recomendação.</p></div>" +
      '<div class="tabela rb-tabela rb-placar"><table><thead><tr><th>Carteira</th><th>Posição dela nesse mercado (agora)</th><th>Meu palpite</th><th>Preço em ' +
      (S.claudeEm ? dataBr(S.claudeEm).slice(0, 5) : "–") + "</th><th>Agora</th>" +
      dias.map(function (d, i) { return "<th>Dia " + (i + 1) * 10 + "<br><small>" + dataBr(d).slice(0, 5) + "</small></th>"; }).join("") +
      "</tr></thead><tbody>" + corpo + "</tbody></table></div>";
  }

  /* ---------------- Minhas / Do Claude ---------------- */
  function cartoes(qual) {
    var lista = qual === "minhas" ? S.minhas : S.claude, alvo = $(qual === "minhas" ? "mi-lista" : "cl-lista");
    if (qual === "claude") $("cl-atualizada").textContent = (S.claudeEm ? "Lista atualizada em " + S.claudeEm.split("-").reverse().join("/") + ". " : "") + (S.claudeCenario || "");
    if (!lista.length) {
      alvo.innerHTML = '<div class="calc-vazio">' + (qual === "minhas" ?
        "<b>Primeiros passos.</b> Marque a estrela ☆ de uma carteira (no Panorama, em Movimentos, no Do Claude ou na ficha) ou cole um endereço acima. O radar passa a conferir essa carteira a cada minuto enquanto esta aba estiver aberta." :
        "A lista do Claude ainda está vazia.") + "</div>";
      return;
    }
    alvo.innerHTML = lista.map(function (c) {
      var v = S.vivo[c.end], ps = v ? v.posicoes : S.posicoes.filter(function (p) { return p.end === c.end; });
      var b = S.baleias[c.end];
      var corpo = !ps.length ? '<p class="rb-mut">' + (v ? "Sem posições abertas agora." : "Lendo as posições…") + "</p>" :
        '<ul class="rb-mini">' + ps.slice().sort(function (a, b2) { return b2.valor - a.valor; }).slice(0, 6).map(function (p) {
          return "<li>" + moeda(p.coin) + ' <span class="rb-lado rb-lado--' + p.lado + '">' + (p.lado === "long" ? "Long" : "Short") + '</span> <span class="num">' + usd(p.valor) +
            '</span> <span class="num ' + classe(p.pnl) + '">' + usd(p.pnl, true) + "</span></li>";
        }).join("") + (ps.length > 6 ? '<li class="rb-mut">+ ' + (ps.length - 6) + " posições</li>" : "") + "</ul>";
      return '<article class="rb-cartao">' +
        "<header>" + nomeCarteira(c.end) + (qual === "minhas" ? '<button type="button" class="btn btn--link" data-tirar="' + esc(c.end) + '">Tirar</button>' : botaoEstrela(c.end)) + "</header>" +
        (c.motivo ? '<p class="rb-motivo">' + esc(c.motivo) + "</p>" : "") +
        (c.palpite ? palpiteHtml(c) : "") +
        corpo +
        '<footer class="rb-mut">' + (b ? "Saldo " + usd(b.saldo) + " · 30 dias " + usd(b.pnl.mes, true) : "Fora das 2.000 maiores") +
          (v ? " · lido " + atras(v.t) : "") + (c.desde ? " · desde " + esc(String(c.desde).split("-").reverse().join("/")) : "") + "</footer></article>";
    }).join("");
  }

  /* Leitura ao vivo + avisos (só com a aba Minhas ou Do Claude aberta). */
  var conferindo = false;
  function conferirAoVivo(avisar) {
    if (conferindo || !H) return;
    var alvo = S.aba === "minhas" ? S.minhas : S.aba === "claude" ? S.claude : null;
    if (!alvo || !alvo.length) return;
    conferindo = true;
    var fila = alvo.map(function (c) { return c.end; }), i = 0;
    function proximo() {
      if (i >= fila.length) { conferindo = false; desenhar(); return; }
      var end = fila[i++];
      H.posicoes(end).then(function (r) {
        if (!r[0]) return;
        var ps = [].concat.apply([], r.map(function (e) { return R.posicoesDe(e, end); }));
        var antes = S.vivo[end];
        if (avisar && antes) {
          /* Até 3 avisos por carteira; acima disso, um só com o resumo
             (carteiras com dezenas de posições mexem em muitas de uma vez). */
          var ev = R.diferencas({ posicoes: antes.posicoes }, { posicoes: ps, marcas: S.marcas }, Date.now());
          var nome = apelido(end) || curto(end);
          if (ev.length > 3) toast(nome + " mexeu em " + ev.length + " posições (a maior: " + frase(ev[0]) + ", " + usd(ev[0].valor) + ")", end);
          else ev.forEach(function (e) { toast(nome + " " + frase(e) + " (" + usd(e.valor) + ")", end); });
        }
        S.vivo[end] = { posicoes: ps, t: Date.now() };
        if (S.aba === "minhas" || S.aba === "claude") desenhar();
      }).catch(function () { /* fica a leitura anterior */ }).then(function () { setTimeout(proximo, 250); });
    }
    proximo();
  }
  setInterval(function () { if (!document.hidden && $("ficha").hidden) conferirAoVivo(true); }, 60000);

  /* ---------------- ficha ---------------- */
  function abrirFicha(end, semHistorico) {
    var e = R.normalizarEndereco(end);
    if (!e) return false;
    ["panorama", "movimentos", "minhas", "claude"].forEach(function (a) { $("aba-" + a).hidden = true; });
    $("ficha").hidden = false;
    if (!semHistorico) urlTrocar({ w: e });
    window.scrollTo(0, 0);
    window.RadarFicha.abrir(e);
    return true;
  }
  function fecharFicha(semHistorico) {
    $("ficha").hidden = true;
    window.RadarFicha.fechar();
    if (!semHistorico) urlTrocar({ w: null });
    escolherAba(S.aba, true);
  }

  /* ---------------- endereço na URL (?aba=, ?w=) ---------------- */
  function urlTrocar(mudar) {
    var u = new URL(location.href);
    Object.keys(mudar).forEach(function (k) { if (mudar[k] == null) u.searchParams.delete(k); else u.searchParams.set(k, mudar[k]); });
    history.pushState(null, "", u);
  }
  function lerUrl() {
    var u = new URL(location.href), aba = u.searchParams.get("aba"), w = u.searchParams.get("w");
    S.aba = ["movimentos", "minhas", "claude"].indexOf(aba) >= 0 ? aba : "panorama";
    Array.prototype.forEach.call($("rb-abas").children, function (b) { b.setAttribute("aria-selected", String(b.dataset.aba === S.aba)); });
    if (w && abrirFicha(w, true)) return;
    if (!$("ficha").hidden) fecharFicha(true); else escolherAba(S.aba, true);
  }
  window.addEventListener("popstate", lerUrl);

  /* ---------------- eventos ---------------- */
  function seletor(id, fn) {
    $(id).addEventListener("click", function (ev) {
      var b = ev.target.closest("button[data-v]"); if (!b) return;
      Array.prototype.forEach.call($(id).querySelectorAll("button[data-v]"), function (x) { x.setAttribute("aria-selected", String(x === b)); });
      fn(b.dataset.v);
    });
  }
  $("rb-abas").addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-aba]"); if (!b) return;
    if (!$("ficha").hidden) { $("ficha").hidden = true; window.RadarFicha.fechar(); urlTrocar({ w: null }); }
    escolherAba(b.dataset.aba);
  });
  $("rb-mercados").addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-coin]"); if (!b) return;
    S.mercado = b.dataset.coin; S.mostrar = LINHAS_POR_VEZ; panorama(); aplicarIcones();
  });
  seletor("rb-lado", function (v) { S.lado = v; S.mostrar = LINHAS_POR_VEZ; panorama(); });
  seletor("rb-min", function (v) { S.min = +v; S.mostrar = LINHAS_POR_VEZ; panorama(); });
  seletor("mv-tipo", function (v) { S.mv.tipo = v; movimentos(); });
  seletor("mv-min", function (v) { S.mv.min = +v; movimentos(); });
  $("mv-mercado").addEventListener("change", function () { S.mv.mercado = this.value; movimentos(); });
  $("mv-acomp").addEventListener("change", function () { S.mv.acomp = this.checked; movimentos(); });
  $("rb-mais").addEventListener("click", function () { S.mostrar += LINHAS_POR_VEZ; panorama(); aplicarIcones(); });
  function ordenar(th) {
    var col = th.dataset.col;
    S.ordem = S.ordem.col === col ? { col: col, dir: -S.ordem.dir } : { col: col, dir: col === "liqDist" ? 1 : -1 };
    panorama(); aplicarIcones();
  }
  $("rb-cab").addEventListener("click", function (ev) { var th = ev.target.closest("th[data-col]"); if (th) ordenar(th); });
  $("rb-cab").addEventListener("keydown", function (ev) { var th = ev.target.closest("th[data-col]"); if (th && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); ordenar(th); } });

  document.addEventListener("click", function (ev) {
    var c = ev.target.closest(".rb-carteira[data-end]"); if (c) { abrirFicha(c.dataset.end); return; }
    var s = ev.target.closest("[data-estrela]"); if (s) { alternarMinha(s.dataset.estrela); return; }
    var t = ev.target.closest("[data-tirar]"); if (t) { alternarMinha(t.dataset.tirar); return; }
  });
  $("rb-busca").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var campo = $("rb-busca-end");
    if (abrirFicha(campo.value)) campo.value = "";
    else { campo.setCustomValidity("Endereço inválido: precisa ser 0x seguido de 40 letras e números."); campo.reportValidity(); setTimeout(function () { campo.setCustomValidity(""); }, 2500); }
  });
  $("mi-form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var end = R.normalizarEndereco($("mi-end").value);
    if (!end) { $("mi-erro").textContent = "Endereço inválido: precisa ser 0x seguido de 40 letras e números."; return; }
    if (ehMinha(end)) { $("mi-erro").textContent = "Você já acompanha esta carteira."; return; }
    $("mi-erro").textContent = "";
    S.minhas.push({ end: end, apelido: $("mi-apelido").value.trim().slice(0, 40), desde: new Date().toISOString().slice(0, 10), t: Date.now() });
    gravarMinhas();
    $("mi-end").value = ""; $("mi-apelido").value = "";
    desenhar(); conferirAoVivo(false);
  });
  $("rb-notif").addEventListener("click", function () {
    if (!window.Notification) { toast("Este navegador não mostra avisos."); return; }
    Notification.requestPermission().then(function (p) { toast(p === "granted" ? "Pronto: com o site aberto em outra aba, os avisos chegam pelo navegador." : "Avisos do navegador recusados. Os avisos dentro da página continuam."); });
  });
  $("fi-voltar").addEventListener("click", function () { fecharFicha(); });

  /* ---------------- Minhas na nuvem (04/12/2026) ----------------
     As estrelas também ficam em atlas_users/{uid}/radar/minhas (a regra do
     Firestore só deixa o próprio usuário ler e gravar a subárvore dele,
     docs/firestore-atlas-rules.txt), para aparecerem no PC e no celular.
     Como no Finanças, nunca "a mais nova apaga a outra": a versão da nuvem é
     JUNTADA com a local (Radar.juntarMinhas) e a junção volta para a nuvem.
     Sem login (modo dev) nada disto roda e as estrelas ficam só no navegador. */
  var Nuvem = (function () {
    var ref = null, remoto = null, timer = null, desligar = null;
    var TEXTO = {
      local: "As estrelas ficam salvas neste navegador.",
      conectando: "Conectando à sua conta…",
      ok: "Estrelas salvas na sua conta: aparecem no PC e no celular.",
      erro: "Não deu para salvar na sua conta agora. As estrelas seguem salvas neste navegador e sobem quando a conexão voltar."
    };
    function avisar(sit) { var el = $("mi-nuvem"); if (el) { el.textContent = TEXTO[sit] || ""; el.dataset.situacao = sit; } }
    function daqui() { return R.juntarMinhas({ itens: S.minhas, removidos: S.removidas }, null); }
    function igual(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
    function aplicar(junto) {
      S.minhas = junto.itens; S.removidas = junto.removidos;
      gravarMinhas(true); desenhar();
      if (window.RadarFicha && !$("ficha").hidden) window.RadarFicha.atualizarEstrela();
    }
    function enviar(m) {
      if (!ref) return;
      ref.set({ json: JSON.stringify(m), updatedAt: window.firebase.firestore.FieldValue.serverTimestamp() })
        .then(function () { avisar("ok"); }, function () { avisar("erro"); });
    }
    function receber(snap) {
      var daNuvem = null;
      if (snap.exists) { try { daNuvem = JSON.parse(snap.data().json); } catch (e) { avisar("erro"); return; } } // não sobrescreve o que não conseguiu ler
      remoto = daNuvem;
      var local = daqui(), junto = R.juntarMinhas(local, daNuvem);
      if (!igual(junto, local)) aplicar(junto);
      if (!daNuvem ? (junto.itens.length || Object.keys(junto.removidos).length) : !igual(junto, R.juntarMinhas(daNuvem, null))) enviar(junto);
      else avisar("ok");
    }
    function mudouAqui() {
      if (!ref) return;
      clearTimeout(timer);
      timer = setTimeout(function () {
        var local = daqui(), junto = remoto ? R.juntarMinhas(local, remoto) : local;
        if (!igual(junto, local)) aplicar(junto);
        remoto = junto;
        enviar(junto);
      }, 800);
    }
    /* O Firebase chega depois: atlas-secure.js carrega os arquivos em fila. */
    function esperar(cb, vezes) {
      var fb = window.firebase;
      if (fb && fb.firestore && fb.auth && fb.apps && fb.apps.length) { cb(fb); return; }
      if (window.ATLAS_DEV_SEM_LOGIN || vezes > 120) return; // ~30 s
      setTimeout(function () { esperar(cb, vezes + 1); }, 250);
    }
    avisar("local");
    esperar(function (fb) {
      fb.auth().onAuthStateChanged(function (u) {
        if (desligar) { desligar(); desligar = null; }
        if (!u) { ref = null; remoto = null; avisar("local"); return; }
        avisar("conectando");
        ref = fb.firestore().collection("atlas_users").doc(u.uid).collection("radar").doc("minhas");
        desligar = ref.onSnapshot(receber, function () { avisar("erro"); });
      });
    }, 0);
    return { mudouAqui: mudouAqui };
  })();

  /* ---------------- exposto para a ficha ---------------- */
  window.RB = {
    S: S, esc: esc, usd: usd, preco: preco, qtd: qtd, pct: pct, curto: curto, atras: atras, classe: classe, moeda: moeda,
    apelido: apelido, selos: selos, ehMinha: ehMinha, doClaude: doClaude, alternarMinha: alternarMinha, toast: toast,
    aplicarIcones: aplicarIcones
  };

  if (!H) $("rb-foto").textContent = "Não consegui carregar a conexão com a Hyperliquid. Recarregue a página.";
  lerUrl();
  carregarFoto();
  setInterval(function () { if (!document.hidden) carregarFoto(); }, 5 * 60000);
})();
