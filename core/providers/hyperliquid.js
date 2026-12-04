/* ============================================================
   ATLAS · core/providers/hyperliquid.js   (26/11/2026)
   API pública da Hyperliquid, sem chave e com CORS aberto.

     POST https://api.hyperliquid.xyz/info  {"type":"metaAndAssetCtxs"}
       -> [meta, contextos]; cada contexto traz dayNtlVlm (volume em
          dólar das últimas 24 h daquele mercado de perpétuos).

   Existe porque o volume de perpétuos da DefiLlama passou a ser pago
   (HTTP 402) e a Hyperliquid é a maior corretora DeFi em volume.
   O AtlasHttp só faz GET, então este provedor usa fetch direto, com
   tempo-limite e cache em memória de 5 minutos.
   ============================================================ */
(function () {
  "use strict";
  if (!window.AtlasProviders) return;
  if (window.AtlasProviders.get("hyperliquid")) return;

  var URL = "https://api.hyperliquid.xyz/info";
  var memo = null;

  function postar(corpo, timeout) {
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var t = ctrl ? setTimeout(function () { ctrl.abort(); }, timeout || 10000) : null;
    return fetch(URL, { method: "POST", headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(corpo), signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (t) clearTimeout(t); if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); },
            function (e) { if (t) clearTimeout(t); throw e; });
  }

  /* ---- Radar de Baleias (04/12/2026): leitura de uma carteira ----
     Tudo em todas as dex de perpétuos: a principal e as de terceiros
     (ações, índices e commodities; coin com prefixo, ex.: "xyz:SP500").
     Sem cache: a ficha da carteira é sempre ao vivo. */
  /* Dex principal + as dex de perpétuos de terceiros (HIP-3: xyz, io,
     km…), lidas uma vez por sessão. Medido em 04/12/2026: 10 dex. */
  var dexesMemo = null;
  function dexes() {
    if (!dexesMemo) {
      dexesMemo = postar({ type: "perpDexs" }, 10000).then(function (l) {
        var nomes = (Array.isArray(l) ? l : []).filter(function (d) { return d && d.name; }).map(function (d) { return d.name; });
        return [null].concat(nomes.length ? nomes : ["xyz"]);
      }, function () { dexesMemo = null; return [null, "xyz"]; });
    }
    return dexesMemo;
  }
  function emTodas(corpo) {
    return dexes().then(function (lista) {
      return Promise.all(lista.map(function (dex) {
        var c = Object.assign({}, corpo); if (dex) c.dex = dex;
        return postar(c, 15000).catch(function () { return null; });
      }));
    });
  }
  var INTERVALO_MS = { "15m": 900000, "1h": 3600000, "4h": 14400000, "1d": 86400000 };

  var Hyperliquid = {
    capabilities: ["volumePerps", "posicoes", "ordens", "fills", "velas", "marcas"],

    /* Um clearinghouseState por dex (principal primeiro; null se falhou). */
    posicoes: function (end) { return emTodas({ type: "clearinghouseState", user: end }); },

    /* Ordens abertas de todas as dex, juntas. */
    ordens: function (end) {
      return emTodas({ type: "frontendOpenOrders", user: end }).then(function (r) {
        return [].concat.apply([], r.map(function (x) { return x || []; }));
      });
    },

    /* Os 2.000 fills mais recentes (userFills vem do mais novo ao mais
       velho; medido em 04/12/2026). */
    fills: function (end) {
      return postar({ type: "userFills", user: end, aggregateByTime: true }, 15000).then(function (l) { return Array.isArray(l) ? l : []; });
    },

    /* Fills mais antigos: a janela [ateMs - dias, ateMs). userFillsByTime
       anda PARA FRENTE a partir de startTime, 2.000 por vez, então pagina
       até chegar em ateMs. A API só guarda os 10.000 mais recentes. */
    fillsAntes: function (end, ateMs, dias) {
      var paginas = [], fim = ateMs - 1;
      function pagina(inicio, n) {
        return postar({ type: "userFillsByTime", user: end, startTime: inicio, endTime: fim, aggregateByTime: true }, 15000).then(function (lote) {
          lote = Array.isArray(lote) ? lote : [];
          paginas.push(lote);
          if (lote.length < 2000 || n >= 4) return paginas;
          var ultimo = lote.reduce(function (m, f) { return Math.max(m, f.time || 0); }, 0);
          return ultimo > inicio && ultimo < fim ? pagina(ultimo, n + 1) : paginas;
        });
      }
      return pagina(ateMs - (dias || 7) * 86400000, 0);
    },

    /* Velas para o Lightweight Charts (tempo em segundos). */
    velas: function (coin, intervalo, inicioMs, fimMs) {
      var passo = INTERVALO_MS[intervalo] || 3600000;
      var fim = fimMs || Date.now();
      var inicio = inicioMs || fim - passo * 500;
      return postar({ type: "candleSnapshot", req: { coin: coin, interval: intervalo, startTime: inicio, endTime: fim } }, 15000).then(function (v) {
        return (Array.isArray(v) ? v : []).map(function (c) {
          return { time: Math.floor(c.t / 1000), open: +c.o, high: +c.h, low: +c.l, close: +c.c };
        });
      });
    },

    /* Preço de marca de todos os mercados de todas as dex. */
    marcas: function () {
      return emTodas({ type: "allMids" }).then(function (r) {
        var m = {};
        r.forEach(function (o) { o = o || {}; Object.keys(o).forEach(function (k) { if (k.charAt(0) !== "@") m[k] = +o[k]; }); });
        return m;
      });
    },

    /* { total24h, mercados } — soma do volume de todos os perpétuos. */
    volumePerps: function () {
      if (memo && Date.now() - memo.t < 300000) return memo.p;
      var p = postar({ type: "metaAndAssetCtxs" }).then(function (d) {
        var ctx = Array.isArray(d) && Array.isArray(d[1]) ? d[1] : [];
        var total = ctx.reduce(function (s, c) { var v = Number(c && c.dayNtlVlm); return s + (isFinite(v) ? v : 0); }, 0);
        return total > 0 ? { total24h: total, mercados: ctx.length } : null;
      });
      memo = { t: Date.now(), p: p };
      p.catch(function () { if (memo && memo.p === p) memo = null; });
      return p;
    }
  };

  window.AtlasProviders.register("hyperliquid", Hyperliquid);
})();
