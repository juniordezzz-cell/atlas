/* ============================================================
   ATLAS · Radar de Baleias · contas puras (04/12/2026)
   Usado pela página (window.Radar) e pelo coletor do GitHub
   Actions (require). Sem rede, sem DOM: só transforma dados da
   API pública da Hyperliquid.
   Desenho: docs/superpowers/specs/2026-12-03-radar-de-baleias-design.md
   ============================================================ */
(function (raiz, fabrica) {
  var R = fabrica();
  if (typeof module === "object" && module.exports) module.exports = R;
  else raiz.Radar = R;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function numOuNulo(v) { if (v == null || v === "") return null; var n = Number(v); return isFinite(n) ? n : null; }

  function normalizarEndereco(s) {
    if (typeof s !== "string") return null;
    var t = s.trim().toLowerCase();
    return /^0x[0-9a-f]{40}$/.test(t) ? t : null;
  }

  /* Mercados de dex de terceiros (HIP-3) vêm com prefixo: "xyz:SP500". */
  function dexDe(coin) { var m = /^([a-z0-9]+):/i.exec(coin || ""); return m ? m[1] : null; }
  function ehXyz(coin) { return dexDe(coin) === "xyz"; }
  function rotuloMoeda(coin) { var d = dexDe(coin); return d ? coin.slice(d.length + 1) : String(coin || ""); }

  function janelas(linha) {
    var w = {};
    (linha.windowPerformances || []).forEach(function (p) { w[p[0]] = p[1] || {}; });
    return w;
  }

  /* Leaderboard → baleias. Quem não operou no mês sai (vaults e
     endereços do sistema têm saldo enorme e volume zero). */
  function escolherBaleias(linhas, n) {
    var lim = n == null ? 2000 : n;
    return (linhas || []).map(function (l) {
      var w = janelas(l);
      return {
        end: normalizarEndereco(l.ethAddress), nome: l.displayName || null, saldo: num(l.accountValue),
        vlmMes: num(w.month && w.month.vlm),
        pnl: { dia: num(w.day && w.day.pnl), semana: num(w.week && w.week.pnl), mes: num(w.month && w.month.pnl), sempre: num(w.allTime && w.allTime.pnl) }
      };
    }).filter(function (b) { return b.end && b.vlmMes > 0; })
      .sort(function (a, b) { return b.saldo - a.saldo; })
      .slice(0, lim);
  }

  /* clearinghouseState → posições achatadas. */
  function posicoesDe(estado, end) {
    if (!estado || !Array.isArray(estado.assetPositions)) return [];
    return estado.assetPositions.map(function (ap) {
      var p = ap && ap.position; if (!p) return null;
      var szi = num(p.szi); if (!szi) return null;
      return {
        end: end, coin: p.coin, lado: szi > 0 ? "long" : "short", tam: Math.abs(szi),
        valor: num(p.positionValue), entrada: num(p.entryPx), liq: numOuNulo(p.liquidationPx),
        pnl: num(p.unrealizedPnl), roe: num(p.returnOnEquity) * 100,
        alav: p.leverage ? num(p.leverage.value) : null, margem: p.leverage ? p.leverage.type : null,
        funding: -num(p.cumFunding && p.cumFunding.sinceOpen)
      };
    }).filter(Boolean);
  }

  function resumoMercado(posicoes, coin) {
    var r = { coin: coin, longUsd: 0, shortUsd: 0, nLong: 0, nShort: 0, pctLong: null };
    (posicoes || []).forEach(function (p) {
      if (p.coin !== coin) return;
      if (p.lado === "long") { r.longUsd += p.valor; r.nLong++; } else { r.shortUsd += p.valor; r.nShort++; }
    });
    var t = r.longUsd + r.shortUsd;
    if (t > 0) r.pctLong = Math.round(r.longUsd / t * 1000) / 10;
    return r;
  }

  function resumoTodos(posicoes) {
    var coins = {};
    (posicoes || []).forEach(function (p) { coins[p.coin] = 1; });
    return Object.keys(coins).map(function (c) { return resumoMercado(posicoes, c); })
      .sort(function (a, b) { return (b.longUsd + b.shortUsd) - (a.longUsd + a.shortUsd); });
  }

  /* Compara duas fotos ({posicoes, marcas}) e devolve o que mudou.
     Sem foto anterior não há evento: tudo pareceria "abriu". */
  var LIMIAR_MUDANCA = 0.05, PERTO_LIQ = 0.02;
  function diferencas(antes, depois, agoraMs) {
    if (!antes || !Array.isArray(antes.posicoes) || !depois) return [];
    var marcas = depois.marcas || {};
    function mapa(lista) { var m = {}; (lista || []).forEach(function (p) { m[p.end + "|" + p.coin] = p; }); return m; }
    var a = mapa(antes.posicoes), d = mapa(depois.posicoes), ev = [];
    function preco(coin, p) { var m = num(marcas[coin]); return m || (p && p.tam ? p.valor / p.tam : 0); }
    Object.keys(d).forEach(function (k) {
      var n = d[k], v = a[k];
      if (!v) { ev.push({ t: agoraMs, end: n.end, coin: n.coin, tipo: "abriu", lado: n.lado, valor: n.valor, preco: preco(n.coin, n), delta: n.tam }); return; }
      if (v.lado !== n.lado) { ev.push({ t: agoraMs, end: n.end, coin: n.coin, tipo: "virou", lado: n.lado, valor: n.valor, preco: preco(n.coin, n), delta: n.tam }); return; }
      var dif = n.tam - v.tam;
      if (Math.abs(dif) < v.tam * LIMIAR_MUDANCA) return;
      var px = preco(n.coin, n);
      ev.push({ t: agoraMs, end: n.end, coin: n.coin, tipo: dif > 0 ? "aumentou" : "reduziu", lado: n.lado, valor: Math.abs(dif) * px, preco: px, delta: Math.abs(dif) });
    });
    Object.keys(a).forEach(function (k) {
      if (d[k]) return;
      var v = a[k], px = preco(v.coin, v);
      var liquidada = v.liq != null && v.liq > 0 && px > 0 && Math.abs(px - v.liq) / v.liq <= PERTO_LIQ;
      ev.push({ t: agoraMs, end: v.end, coin: v.coin, tipo: liquidada ? "liquidada" : "fechou", lado: v.lado, valor: v.tam * (px || v.entrada), preco: px, delta: v.tam });
    });
    return ev.sort(function (x, y) { return y.valor - x.valor; });
  }

  function juntarFills(paginas) {
    var vistos = {}, out = [];
    (paginas || []).forEach(function (pg) {
      (pg || []).forEach(function (f) {
        var k = f.tid != null ? "t" + f.tid : f.hash + "|" + f.time + "|" + f.px + "|" + f.sz;
        if (vistos[k]) return; vistos[k] = 1; out.push(f);
      });
    });
    return out.sort(function (a, b) { return a.time - b.time; });
  }

  /* Selo de bot: sinais somados, sempre com o motivo visível. */
  function notaBot(fills) {
    var f = (fills || []).slice().sort(function (a, b) { return a.time - b.time; });
    var nota = 0, motivos = [];
    if (f.length < 2) return { nota: 0, faixa: "parece humano", motivos: ["Poucos trades para julgar."] };
    var vao = f[f.length - 1].time - f[0].time, dias = Math.max(1, vao / 86400000);
    var porDiaN = f.length / dias;
    if (porDiaN > 200) {
      nota += 30;
      motivos.push(vao < 86400000 ? f.length + " trades em " + Math.max(1, Math.round(vao / 3600000)) + " h." : Math.round(porDiaN) + " trades por dia em média.");
    }
    var horas = {};
    f.forEach(function (x) { horas[new Date(x.time).getUTCHours()] = 1; });
    var nh = Object.keys(horas).length;
    if (nh >= 22) { nota += 25; motivos.push("Opera em " + nh + " das 24 horas do dia, sem pausa para dormir."); }
    if (f.length >= 20) {
      var cont = {}, max = 0;
      f.forEach(function (x) { cont[x.sz] = (cont[x.sz] || 0) + 1; if (cont[x.sz] > max) max = cont[x.sz]; });
      var pct = max / f.length;
      if (pct >= 0.4) { nota += 20; motivos.push(Math.round(pct * 100) + "% das ordens têm exatamente o mesmo tamanho."); }
    }
    var gaps = [];
    for (var i = 1; i < f.length; i++) gaps.push(f[i].time - f[i - 1].time);
    gaps.sort(function (a, b) { return a - b; });
    var med = gaps[Math.floor(gaps.length / 2)];
    if (med < 5000) { nota += 25; motivos.push("Metade das ordens sai a menos de " + Math.max(1, Math.round(med / 1000)) + " s da anterior."); }
    nota = Math.min(100, nota);
    if (!motivos.length) motivos.push("Ritmo, horários e tamanhos de ordem parecem de pessoa.");
    return { nota: nota, faixa: nota < 35 ? "parece humano" : nota < 65 ? "misto" : "parece bot", motivos: motivos };
  }

  function ehCompra(f) { return f.side === "B"; }

  /* Uma seta por vela e por lado (o Lightweight Charts só desenha a
     marca no início de uma vela existente). Compra embaixo, venda em cima. */
  function marcadores(fills, coin, passoSeg) {
    var passo = passoSeg || 60, g = {};
    (fills || []).forEach(function (f) {
      if (f.coin !== coin) return;
      var c = ehCompra(f), t = Math.floor(f.time / 1000 / passo) * passo, k = t + (c ? "c" : "v");
      if (!g[k]) g[k] = { time: t, position: c ? "belowBar" : "aboveBar", color: c ? "#2ec785" : "#ef5b5b", shape: c ? "arrowUp" : "arrowDown", text: "", n: 0, usd: 0 };
      g[k].n++; g[k].usd += num(f.sz) * num(f.px);
    });
    return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return a.time - b.time || (a.position < b.position ? -1 : 1); });
  }

  function diaDe(ms) { return new Date(ms).toISOString().slice(0, 10); }

  function porDia(fills) {
    var g = {}, ordem = [];
    (fills || []).forEach(function (f) {
      var k = diaDe(f.time) + "|" + f.coin + "|" + f.dir;
      if (!g[k]) { g[k] = { dia: diaDe(f.time), coin: f.coin, dir: f.dir, lado: ehCompra(f) ? "compra" : "venda", precoMedio: 0, tam: 0, pnl: 0, taxas: 0, n: 0, _v: 0, t: f.time }; ordem.push(k); }
      var x = g[k], sz = num(f.sz);
      x.tam += sz; x._v += sz * num(f.px); x.pnl += num(f.closedPnl); x.taxas += num(f.fee); x.n++;
      if (f.time > x.t) x.t = f.time;
    });
    return ordem.map(function (k) { var x = g[k]; x.precoMedio = x.tam ? x._v / x.tam : 0; delete x._v; return x; })
      .sort(function (a, b) { return b.t - a.t; });
  }

  /* Foto compacta para o arquivo: endereços numa lista só, cada
     posição numa linha curta, números com 6 algarismos. Cabe no
     celular mesmo com dezenas de milhares de posições. */
  var COLS = ["e", "coin", "lado", "tam", "valor", "entrada", "liq", "pnl", "roe", "alav", "funding"];
  function curto(v) { return typeof v === "number" ? Number(v.toPrecision(6)) : v; }
  function compactarFoto(posicoes) {
    var ends = [], idx = {};
    var linhas = (posicoes || []).map(function (p) {
      if (idx[p.end] == null) { idx[p.end] = ends.length; ends.push(p.end); }
      return [idx[p.end], p.coin, p.lado === "long" ? 1 : -1, curto(p.tam), curto(p.valor), curto(p.entrada),
              p.liq == null ? null : curto(p.liq), curto(p.pnl), curto(p.roe), p.alav, curto(p.funding)];
    });
    return { cols: COLS, ends: ends, linhas: linhas };
  }
  function expandirFoto(c) {
    if (!c || !Array.isArray(c.linhas) || !Array.isArray(c.ends)) return [];
    return c.linhas.map(function (l) {
      return { end: c.ends[l[0]], coin: l[1], lado: l[2] === 1 ? "long" : "short", tam: l[3], valor: l[4], entrada: l[5],
               liq: l[6], pnl: l[7], roe: l[8], alav: l[9], funding: l[10] };
    });
  }

  /* ---------- Minhas em vários aparelhos (04/12/2026) ----------
     Junta a lista deste aparelho com a da nuvem: nunca "a mais nova apaga
     a outra" (um celular vazio não pode apagar o PC). Cada item tem t (ms
     da última mudança) e cada remoção fica em removidos[end] = ms; para
     cada carteira vale o que aconteceu por último. */
  function juntarMinhas(a, b) {
    var porEnd = {}, ordem = [], removidos = {};
    [a, b].forEach(function (lado) {
      if (!lado) return;
      var rem = lado.removidos || {};
      Object.keys(rem).forEach(function (k) {
        var e = normalizarEndereco(k), t = +rem[k] || 0;
        if (e && t > (removidos[e] || 0)) removidos[e] = t;
      });
      (Array.isArray(lado.itens) ? lado.itens : []).forEach(function (m) {
        var e = m && normalizarEndereco(m.end);
        if (!e) return;
        var item = { end: e, apelido: String(m.apelido || "").slice(0, 40), desde: m.desde || "", t: +m.t || 0 };
        if (!porEnd[e]) { porEnd[e] = item; ordem.push(e); }
        else if (item.t > porEnd[e].t) porEnd[e] = item;
      });
    });
    return {
      itens: ordem.filter(function (e) { return porEnd[e].t > (removidos[e] || 0) || !removidos[e]; }).map(function (e) { return porEnd[e]; }),
      removidos: removidos
    };
  }

  /* Palpite do Claude (13/12/2026): {mercado, contra?, direcao:"sobe"|"cai", ref}.
     Com "contra", o preço é a razão mercado ÷ contra (ex.: ETH em BTC).
     Devolve o preço de agora, a variação desde a referência e se o palpite
     está acertando; null quando falta preço. */
  function placarPalpite(p, marcas) {
    if (!p || !marcas) return null;
    var a = numOuNulo(marcas[p.mercado]);
    if (a == null) return null;
    if (p.contra) { var b = numOuNulo(marcas[p.contra]); if (b == null || b <= 0) return null; a = a / b; }
    return avaliarPalpite(p, a);
  }
  /* Mesmo placar para um valor já conhecido (ex.: fechamento do dia 10). */
  function avaliarPalpite(p, valor) {
    var a = numOuNulo(valor), ref = numOuNulo(p && p.ref);
    if (a == null || ref == null || ref <= 0) return null;
    var variacao = (a - ref) / ref * 100;
    return { atual: a, variacao: variacao, acertando: p.direcao === "cai" ? a < ref : a > ref };
  }
  /* Fechamento da vela diária (UTC) do dia "AAAA-MM-DD", só se o dia já acabou.
     velas: [{time (s), close}] como devolve o provedor. */
  function fechamentoNoDia(velas, dia, agoraMs) {
    var ini = Date.parse(dia + "T00:00:00Z");
    if (!isFinite(ini) || (agoraMs || Date.now()) < ini + 86400000) return null;
    var v = (velas || []).find(function (x) { return x.time * 1000 === ini; });
    return v ? numOuNulo(v.close) : null;
  }

  return {
    placarPalpite: placarPalpite, avaliarPalpite: avaliarPalpite, fechamentoNoDia: fechamentoNoDia,
    juntarMinhas: juntarMinhas,
    compactarFoto: compactarFoto, expandirFoto: expandirFoto,
    normalizarEndereco: normalizarEndereco, dexDe: dexDe, ehXyz: ehXyz, rotuloMoeda: rotuloMoeda,
    escolherBaleias: escolherBaleias, posicoesDe: posicoesDe, resumoMercado: resumoMercado, resumoTodos: resumoTodos,
    diferencas: diferencas, juntarFills: juntarFills, notaBot: notaBot, marcadores: marcadores, porDia: porDia
  };
});
