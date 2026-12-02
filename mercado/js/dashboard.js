/* ============================================================
   ATLAS · mercado/js/dashboard.js   (reescrito em 26/11/2026)
   Painel do Mercado: quatro abas centralizadas — DeFi · Tokens · RWA ·
   Rendimentos. Sempre abre em Tokens (desde 01/12/2026).

   Esqueleto igual em todas: esteira de cotações, busca de ativo, abas
   (a frase do dia saiu em 29/11/2026, pedido do dono), faixa de 5 números, miolo em três
   colunas com o mapa de calor no centro, três painéis embaixo e tabela.
   Design aprovado: docs/superpowers/specs/2026-11-26-mercado-painel-design.md

   Regras: nenhum número inventado (campo ausente = "—", painel sem dado
   = "indisponível" + "Tentar de novo"); "O que mudou hoje" mostra a hora
   em que os dados chegaram; listas de tokens passam pelo filtro de
   qualidade. Dados: AcademyData (mercado/js/market-data.js).
   ============================================================ */
(function () {
  "use strict";

  /* ---------- formatação (pt-BR) ---------- */
  function n(v, casas) { return Number(v).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas }); }
  function big(v) {
    if (v == null || !isFinite(v)) return "—";
    var a = Math.abs(v), s = v < 0 ? "−" : "";
    if (a >= 1e12) return s + "$" + n(a / 1e12, 2) + " tri";
    if (a >= 1e9) return s + "$" + n(a / 1e9, a >= 1e11 ? 0 : 1) + " bi";
    if (a >= 1e6) return s + "$" + n(a / 1e6, a >= 1e8 ? 0 : 1) + " mi";
    if (a >= 1e3) return s + "$" + n(a / 1e3, 0) + " mil";
    return s + "$" + n(a, 0);
  }
  function money(v) {
    if (v == null || !isFinite(v)) return "—";
    var a = Math.abs(v);
    return "$" + n(v, a >= 1000 ? 0 : a >= 1 ? 2 : a >= 0.01 ? 4 : 6);
  }
  function pc(v, casas) { if (v == null || !isFinite(v)) return "—"; return (v >= 0 ? "+" : "−") + n(Math.abs(v), casas == null ? 1 : casas) + "%"; }
  function apy(v) { return v == null || !isFinite(v) ? "—" : n(v, v >= 10 ? 1 : 2) + "%"; }
  function cls(v) { return v == null || !isFinite(v) ? "" : (v >= 0 ? "up" : "down"); }
  function hhmm(t) { var d = t ? new Date(t) : new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }

  function h(tag, c, t) { var e = document.createElement(tag); if (c) e.className = c; if (t != null) e.textContent = t; return e; }
  function add(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function limpa(e) { while (e.firstChild) e.removeChild(e.firstChild); }
  function nada() { return null; }

  function assetLink(id, symbol) { return function () { window.__academyAssetHint = { id: id, symbol: symbol }; AcademyRouter.go("/ativo/" + id); }; }
  function abrirFora(url) { return function () { var a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener"; a.click(); }; }

  var refreshers = [];

  /* ---------- painel ---------- */
  function painel(titulo, dica) {
    var p = h("section", "mk-p");
    var head = add(h("header", "mk-p-head"), h("h3", "mk-p-titulo", titulo));
    var dicaEl = h("span", "mk-p-dica", dica || "");
    head.appendChild(dicaEl);
    var body = h("div", "mk-p-corpo");
    add(p, head, body);
    p.corpo = body;
    p.dica = function (t) { dicaEl.textContent = t; };
    p.estado = function (node) { limpa(body); body.appendChild(node); };
    p.carregando = function () { p.estado(h("div", "mk-vazio", "Carregando…")); };
    p.indisponivel = function (retry, texto) {
      var b = add(h("div", "mk-vazio"), h("span", null, texto || "Dados indisponíveis no momento."));
      if (retry) { var r = h("button", "mk-retry", "Tentar de novo"); r.type = "button"; r.addEventListener("click", retry); b.appendChild(r); }
      p.estado(b);
    };
    p.carregando();
    return p;
  }
  function linha(nome, valor, variacao, aoClicar, extra) {
    var r = h(aoClicar ? "button" : "div", "mk-linha");
    if (aoClicar) { r.type = "button"; r.addEventListener("click", aoClicar); }
    var nm = h("span", "mk-linha-nome", nome);
    if (extra) nm.appendChild(h("small", null, extra));
    var v = h("span", "mk-linha-valor", valor + (variacao !== undefined ? " " : ""));
    if (variacao !== undefined) v.appendChild(h("span", cls(variacao), pc(variacao)));
    return add(r, nm, v);
  }
  /* linha de ativo (27/11): ícone (regra do dono: todo ativo mostra a
     imagem), símbolo com o nome embaixo, preço com a variação embaixo.
     Sem imagem, fica a bolinha com as iniciais. */
  function icone(img, simbolo) {
    var bola = h("span", "mk-ico", String(simbolo || "?").slice(0, 3).toUpperCase());
    if (!img) return bola;
    var i = document.createElement("img");
    i.className = "mk-ico"; i.alt = ""; i.loading = "lazy"; i.decoding = "async"; i.width = 30; i.height = 30;
    i.addEventListener("error", function () { if (i.parentNode) i.parentNode.replaceChild(bola, i); });
    i.src = img;
    return i;
  }
  function linhaAtivo(x, valor, variacao, aoClicar, legenda) {
    var r = h(aoClicar ? "button" : "div", "mk-linha");
    if (aoClicar) { r.type = "button"; r.addEventListener("click", aoClicar); }
    var esq = add(h("span", "mk-ativo"), icone(x.image, x.symbol),
      add(h("span", "mk-ativo-txt"), h("b", null, x.symbol), h("small", null, legenda != null ? legenda : (x.name || ""))));
    var dir = add(h("span", "mk-ativo-num"), h("b", null, valor),
      variacao !== undefined ? h("small", cls(variacao), pc(variacao)) : null);
    return add(r, esq, dir);
  }
  /* linha empilhada (painel estreito): nome à esquerda; valor com a variação embaixo */
  function linhaPilha(nome, valor, variacao, aoClicar) {
    var r = h(aoClicar ? "button" : "div", "mk-linha mk-linha-pilha");
    if (aoClicar) { r.type = "button"; r.addEventListener("click", aoClicar); }
    return add(r, h("span", "mk-linha-nome", nome),
      add(h("span", "mk-ativo-num"), h("b", null, valor), variacao !== undefined ? h("small", cls(variacao), pc(variacao)) : null));
  }
  /* filtro em pílulas no topo de um painel (28/11): [[chave, rótulo]]; devolve marca(chave) */
  function filtroPainel(p, opcoes, aoMudar) {
    var trilho = h("div", "mk-filtro"); trilho.setAttribute("role", "group");
    var bts = {};
    opcoes.forEach(function (o) {
      var b = h("button", "mk-filtro-op", o[1]); b.type = "button";
      b.addEventListener("click", function () { marca(o[0]); aoMudar(o[0]); });
      bts[o[0]] = b; trilho.appendChild(b);
    });
    function marca(k) { Object.keys(bts).forEach(function (x) { bts[x].classList.toggle("ativa", x === k); bts[x].setAttribute("aria-pressed", x === k ? "true" : "false"); }); }
    p.querySelector(".mk-p-head").insertBefore(trilho, p.querySelector(".mk-p-dica"));
    marca(opcoes[0][0]);
    return marca;
  }
  /* mapa de altas ou quedas: tamanho = tamanho do movimento, cor = 24h */
  function itensMovimento(rows, modo, n, fazItem) {
    var sinal = modo === "altas" ? 1 : -1;
    return rows.filter(function (x) { return x.change24h * sinal > 0; })
      .sort(function (a, b) { return (b.change24h - a.change24h) * sinal; }).slice(0, n)
      .map(function (x) { return (fazItem || itemAtivo)(x, Math.abs(x.change24h)); });
  }
  /* célula de ativo no mapa (01/12, pedido do dono): o quadrado mostra o
     PREÇO; o valor de mercado vai para o balão ao passar o mouse */
  function itemAtivo(x, tamanho) {
    return { nome: x.symbol, valor: tamanho, variacao: x.change24h, detalhe: money(x.usd), aoClicar: assetLink(x.id, x.symbol),
      dica: [["Preço", money(x.usd)], ["Valor de mercado", big(x.marketCap)], ["Volume 24h", big(x.volume24h)],
             ["24h", pc(x.change24h, 2), cls(x.change24h)]] };
  }
  /* tamanho pela raiz do valor de mercado: BTC e ETH seguem os maiores, mas
     não engolem o mapa e sobra espaço para mais tokens (01/12) */
  function areaRaiz(mc) { return Math.sqrt(mc); }
  function lista(linhas) { var l = h("div", "mk-lista"); linhas.forEach(function (x) { l.appendChild(x); }); return l; }
  /* [{nome, valor, rotulo, cor?}]; teto opcional: barra para de crescer ali
     (uma pool de 250% achataria todas as outras), o rótulo mostra o valor real */
  function barras(itens, teto) {
    var max = Math.max.apply(null, itens.map(function (x) { return Math.abs(x.valor) || 0; }).concat([1e-9]));
    if (teto && max > teto) max = teto;
    var w = h("div", "mk-barras");
    itens.forEach(function (x) {
      var b = h("div", "mk-barra"); var trilho = h("span", "mk-barra-trilho"); var i = h("i");
      i.style.width = Math.max(2, Math.min(1, Math.abs(x.valor) / max) * 100) + "%";
      i.style.background = x.cor || (x.valor >= 0 ? "var(--verde)" : "var(--vermelho)");
      trilho.appendChild(i);
      add(b, h("span", "mk-barra-nome", x.nome), trilho, h("span", "mk-barra-val " + (x.cor ? "" : cls(x.valor)), x.rotulo));
      w.appendChild(b);
    });
    return w;
  }
  var SEV = { alta: "alta", media: "média", baixa: "baixa" };
  function sinais(p, itens, quando) {
    if (!itens.length) return p.indisponivel(null, "Nada fora do comum agora.");
    p.dica("dados de " + hhmm(quando));
    var l = h("div", "mk-sinais");
    itens.forEach(function (s) {
      var r = h(s.aoClicar ? "button" : "div", "mk-sinal");
      if (s.aoClicar) { r.type = "button"; r.addEventListener("click", s.aoClicar); }
      // a hora é a mesma em todas (já está no topo, "dados de …"); o peso vira um ponto de cor
      var ponto = h("i", "mk-sev sev-" + s.sev); ponto.title = "importância " + SEV[s.sev];
      ponto.setAttribute("aria-label", "importância " + SEV[s.sev]); ponto.setAttribute("role", "img");
      add(r, ponto, h("span", null, s.txt));
      l.appendChild(r);
    });
    p.estado(l);
  }
  function sevDe(v, forte, medio) { var a = Math.abs(v || 0); return a >= forte ? "alta" : a >= medio ? "media" : "baixa"; }

  /* tabela ordenável: cols [{rot, val(r), fmt(v,r), num:true}] */
  function tabela(p, cols, rows, opts) {
    opts = opts || {};
    // opts.estado: objeto guardado por quem chama, para a ordem escolhida sobreviver a um filtro
    var ordem = opts.estado || { i: opts.ordem != null ? opts.ordem : 2, desc: true }, limite = opts.limite || 25;
    if (ordem.i == null) { ordem.i = opts.ordem != null ? opts.ordem : 2; ordem.desc = true; }
    function desenha() {
      var rs = rows.slice().sort(function (a, b) {
        var va = cols[ordem.i].val(a), vb = cols[ordem.i].val(b);
        if (va == null) return 1; if (vb == null) return -1;
        if (typeof va === "string") return ordem.desc ? vb.localeCompare(va) : va.localeCompare(vb);
        return ordem.desc ? vb - va : va - vb;
      });
      var w = h("div", "mk-tabela-rolagem"); var t = h("table", "mk-tabela"); var tr = h("tr");
      cols.forEach(function (c, i) {
        var th = h("th", c.num ? "num" : null);
        var b = h("button", null, c.rot + (ordem.i === i ? (ordem.desc ? " ↓" : " ↑") : "")); b.type = "button";
        b.addEventListener("click", function () { if (ordem.i === i) ordem.desc = !ordem.desc; else { ordem.i = i; ordem.desc = !!c.num; } desenha(); });
        th.appendChild(b); tr.appendChild(th);
      });
      add(t, add(h("thead"), tr));
      var tb = h("tbody");
      rs.slice(0, limite).forEach(function (r) {
        var linhaT = h("tr");
        if (opts.aoClicar) { linhaT.className = "clicavel"; linhaT.tabIndex = 0; linhaT.addEventListener("click", function () { opts.aoClicar(r); });
          linhaT.addEventListener("keydown", function (e) { if (e.key === "Enter") opts.aoClicar(r); }); }
        cols.forEach(function (c) {
          var v = c.val(r); var td = h("td", c.num ? "num" : null);
          var txt = c.fmt ? c.fmt(v, r) : (v == null ? "—" : String(v));
          if (c.cor) td.className += " " + cls(v);
          if (c.classe) { var k = c.classe(v, r); if (k) td.className += " " + k; }
          if (c.no) td.appendChild(c.no(v, r)); else td.textContent = txt;
          linhaT.appendChild(td);
        });
        tb.appendChild(linhaT);
      });
      add(t, tb); w.appendChild(t);
      var box = h("div"); box.appendChild(w);
      if (!rows.length) box.appendChild(h("div", "mk-vazio", opts.vazio || "Nada com esses filtros."));
      if (rows.length > limite) {
        var mais = h("button", "mk-mais", "Mostrar mais " + Math.min(25, rows.length - limite)); mais.type = "button";
        mais.addEventListener("click", function () { limite += 25; desenha(); }); box.appendChild(mais);
      }
      p.estado(box);
    }
    desenha();
  }

  /* ---------- esteira de cotações (fica como estava) ---------- */
  var STABLE_SYM = { USDT:1, USDC:1, DAI:1, USDE:1, FDUSD:1, PYUSD:1, TUSD:1, USDD:1, BUSD:1, USDS:1, USD1:1, BUIDL:1, USDG:1, USDTB:1, RLUSD:1, USD0:1, SUSDE:1, SUSDS:1, USDF:1, USYC:1, A7A5:1, EURC:1, XAUT:0 };
  function tickerTape() {
    var tape = h("div", "cc-tape atlas-marquee");
    tape.setAttribute("aria-label", "Cotações das maiores criptomoedas");
    tape.style.display = "none";
    function trilho(rows, copia) {
      var tr = h("div", "atlas-marquee__track");
      if (copia) tr.setAttribute("aria-hidden", "true");
      rows.forEach(function (r) {
        var it = h("button", "cc-tape-item"); it.type = "button";
        if (copia) it.tabIndex = -1;
        add(it, h("span", "cc-tape-sym", r.symbol), h("span", "cc-tape-px", money(r.usd)), h("span", "cc-tape-chg " + cls(r.change24h), pc(r.change24h, 2)));
        it.addEventListener("click", assetLink(r.id, r.symbol));
        tr.appendChild(it);
      });
      return tr;
    }
    function load() {
      AcademyData.markets().then(function (rows) {
        rows = (rows || []).filter(function (r) { return r.usd && !STABLE_SYM[r.symbol]; }).slice(0, 20);
        if (!rows.length) return;
        limpa(tape);
        tape.style.setProperty("--atlas-marquee-dur", (rows.length * 3.2) + "s");
        add(tape, trilho(rows, false), trilho(rows, true));
        tape.style.display = "";
      }).catch(function () {});
    }
    load(); refreshers.push(load);
    return tape;
  }

  /* ---------- topo: 5 números (a frase do dia saiu em 29/11/2026) ---------- */
  /* aprenda = [texto, curso, href] (01/12/2026): link para a aula do
     Academy que explica o que a aba mostra ("o site está pouco linkável") */
  function topo(rotulos, aprenda) {
    var hero = h("div", "mk-hero");
    var faixa = h("div", "mk-kpis");
    var cel = rotulos.map(function (r) {
      /* rótulo pode ser [texto, link] (01/12/2026): o número vira atalho
         para a aula que explica aquilo (ex.: Tesouro tokenizado → Curso 2) */
      var link = Array.isArray(r) ? r[1] : null; if (link) r = r[0];
      var d = h(link ? "a" : "div", "mk-kpi" + (link ? " mk-kpi-link" : "")); if (link) { d.href = link; d.title = "Aprenda no Academy"; }
      var v = h("b", null, "…"); var s = h("small", null, " ");
      add(d, h("span", null, r + (link ? " ↗" : "")), v, s); faixa.appendChild(d);
      return { set: function (valor, sub, classe) { v.textContent = valor == null ? "—" : valor; s.textContent = sub || " "; s.className = classe || ""; },
               medidor: function (val) { medidorFG(d, val); } };
    });
    add(hero, faixa);
    if (aprenda) {
      var a = h("a", "mk-aprenda"); a.href = aprenda[2];
      add(a, h("span", "mk-aprenda-k", "Aprenda no Academy"), h("span", null, aprenda[0]), h("b", null, aprenda[1] + " →"));
      hero.appendChild(a);
    }
    return { el: hero, kpi: cel };
  }
  /* medidor de medo e ganância (01/12, pedido do dono): meio círculo de 0 a
     100 em cinco faixas (as mesmas do rotuloFG) e um ponteiro no valor.
     Fica dentro do card, ao lado do número; sem valor, o medidor some. */
  var NS = "http://www.w3.org/2000/svg";
  function svg(tag, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); return e; }
  function pontoArco(v, r) { var a = Math.PI * (1 - v / 100); return [60 + r * Math.cos(a), 60 - r * Math.sin(a)]; }
  var FAIXAS_FG = [[0, 25, "var(--vermelho)"], [25, 45, "color-mix(in srgb, var(--vermelho) 50%, var(--dourado))"],
    [45, 55, "var(--dourado)"], [55, 75, "color-mix(in srgb, var(--verde) 55%, var(--dourado))"], [75, 100, "var(--verde)"]];
  function medidorFG(card, val) {
    var velho = card.querySelector(".mk-medidor"); if (velho) velho.parentNode.removeChild(velho);
    card.classList.toggle("mk-kpi-medidor", val != null && isFinite(val));
    if (val == null || !isFinite(val)) return;
    val = Math.max(0, Math.min(100, Number(val)));
    var s = svg("svg", { viewBox: "0 0 120 68", class: "mk-medidor", role: "img", "aria-label": "Medidor de medo e ganância em " + val + " de 100" });
    FAIXAS_FG.forEach(function (f) {
      var a = pontoArco(f[0] + (f[0] ? 1 : 0), 48), b = pontoArco(f[1] - (f[1] < 100 ? 1 : 0), 48);
      s.appendChild(svg("path", { d: "M" + a[0].toFixed(2) + " " + a[1].toFixed(2) + " A48 48 0 0 1 " + b[0].toFixed(2) + " " + b[1].toFixed(2),
        fill: "none", stroke: f[2], "stroke-width": 10, opacity: val >= f[0] && val <= f[1] ? 1 : 0.35 }));
    });
    var p = pontoArco(val, 40);
    s.appendChild(svg("line", { x1: 60, y1: 60, x2: p[0].toFixed(2), y2: p[1].toFixed(2), class: "mk-medidor-ponteiro" }));
    s.appendChild(svg("circle", { cx: 60, cy: 60, r: 4.5, class: "mk-medidor-eixo" }));
    card.appendChild(s);
  }
  function rotuloFG(v) { return v == null ? "" : v <= 25 ? "medo extremo" : v < 45 ? "medo" : v <= 55 ? "neutro" : v < 75 ? "ganância" : "ganância extrema"; }
  function classeFG(v) { return v == null ? "" : v < 45 ? "aviso" : v > 55 ? "up" : ""; }

  /* ---------- nomes em português ---------- */
  var CATEGORIA = { "Lending": "Empréstimo", "Liquid Staking": "Staking líquido", "Dexs": "DEX", "Derivatives": "Perpétuos",
    "Restaking": "Restaking", "Liquid Restaking": "Restaking líquido", "CDP": "Dólar com garantia", "Basis Trading": "Dólar sintético",
    "Yield": "Rendimento", "Staking Pool": "Staking", "RWA": "RWA", "RWA Lending": "Crédito RWA", "Yield Aggregator": "Agregador",
    "Prediction Market": "Previsões", "Launchpad": "Lançamentos", "Privacy": "Privacidade", "Options": "Opções", "Farm": "Fazenda",
    "Restaked BTC": "BTC em restaking", "Anchor BTC": "BTC", "Decentralized BTC": "BTC", "Stablecoin Issuer": "Stablecoin",
    "Services": "Serviços", "Insurance": "Seguro", "Algo-Stables": "Dólar algorítmico", "Leveraged Farming": "Alavancagem" };
  function cat(c) { return CATEGORIA[c] || c || "—"; }
  function rede(r) { return r ? String(r).replace(/ L1$/, "").replace(/^Binance$/, "BSC") : "—"; }
  /* A DefiLlama dá dois nomes à mesma rede: a lista de redes (/v2/chains) diz
     "BSC", "Gnosis", "OP Mainnet"; o TVL de cada protocolo (chainTvls) diz
     "Binance", "xDai", "Optimism". Sem isto o filtro BSC saía vazio (28/11). */
  var APELIDO_REDE = { "BSC": "Binance", "Gnosis": "xDai", "OP Mainnet": "Optimism" };
  function chaveRede(nome) { return APELIDO_REDE[nome] || nome; }

  /* ==========================================================
     ABA DEFI
     ========================================================== */
  function abaDefi(mount) {
    var T = topo(["TVL DeFi", "Volume 24h", "Taxas 24h", ["Stablecoins", "../academy/trilhas/tokenizacao/stablecoins-por-dentro.html"], "Medo e ganância"], ["O que é DeFi: empréstimos, AMM e liquidação", "Curso 1 · módulo 6", "../academy/nivel-1/#m6/content"]);
    mount.appendChild(T.el);
    // 28/11: só o mapa na faixa central, com um submenu de redes (termos da
    // DefiLlama: TVL, redes, protocolos). "Todas" mostra os maiores protocolos
    // sem agrupar; cada rede mostra só os protocolos dela. Antes o mapa era
    // agrupado por rede e as células ficavam pequenas demais para ler.
    var grade = h("div", "mk-miolo mk-miolo-so");
    var pMapa = painel("TVL por protocolo", "tamanho: TVL · cor: variação em 7 dias");
    pMapa.classList.add("mk-p-mapa");
    add(grade, pMapa); mount.appendChild(grade);
    var marcaRede = null;
    var baixo = h("div", "mk-baixo");
    var pFluxo = painel("Fluxo da semana", "entrou · saiu, por rede");
    var pVol = painel("Maior volume 24h", "DEX e perpétuos");
    var pTaxas = painel("Maiores taxas 24h", "quem mais fatura");
    add(baixo, pFluxo, pVol, pTaxas); mount.appendChild(baixo);
    var pTab = painel("Protocolos", "clique no título da coluna para ordenar");
    pTab.classList.add("mk-p-tabela"); mount.appendChild(pTab);

    var D = null, redeSel = null;

    function volDe(k) {
      if (!D) return null;
      var v = D.vol && D.vol.porGrupo[k] ? D.vol.porGrupo[k].v24h : 0;
      if (k === "hyperliquid" && D.hl) v += D.hl.total24h;
      return v || null;
    }
    function taxaDe(k) { return D && D.taxas && D.taxas.porGrupo[k] ? D.taxas.porGrupo[k].v24h : null; }
    function abrirProto(p) { return p.geckoId ? assetLink(p.geckoId, null) : abrirFora(p.link); }

    function desenhaMapa() {
      var ps = D.protos;
      var caixa = h("div", "mk-mapa");
      if (redeSel) {
        var its = ps.filter(function (p) { return p.redes && p.redes[redeSel] > 0; })
          .sort(function (a, b) { return b.redes[redeSel] - a.redes[redeSel]; }).slice(0, 20)
          .map(function (p) { return { nome: p.nome, valor: p.redes[redeSel], variacao: p.change7d, detalhe: big(p.redes[redeSel]), aoClicar: abrirProto(p) }; });
        if (!its.length) return pMapa.indisponivel(null, "Sem protocolos de " + rede(redeSel) + " na lista.");
        pMapa.estado(caixa);
        AcademyTreemap.render(caixa, [{ nome: rede(redeSel), itens: its }], { titulos: false, escala: 10 });
        pMapa.dica("20 maiores em " + rede(redeSel) + " · tamanho: TVL na rede · cor: variação em 7 dias");
        return;
      }
      var top = ps.filter(function (p) { return p.tvl > 0; }).sort(function (a, b) { return b.tvl - a.tvl; }).slice(0, 20);
      pMapa.estado(caixa);
      AcademyTreemap.render(caixa, [{ nome: "Protocolos", itens: top.map(function (p) {
        return { nome: p.nome, valor: p.tvl, variacao: p.change7d, detalhe: big(p.tvl) + " · " + rede(p.redePrincipal), aoClicar: abrirProto(p) }; }) }],
        { titulos: false, escala: 10 });
      pMapa.dica("20 maiores · tamanho: TVL · cor: variação em 7 dias");
    }
    /* submenu de redes: as 8 maiores por TVL (lista da DefiLlama) */
    function montaRedes() {
      if (marcaRede || !D.chains || !D.chains.length) return;
      var ops = [["", "Todas as redes"]].concat(D.chains.slice(0, 8).map(function (c) { return [chaveRede(c.name), rede(c.name)]; }));
      marcaRede = filtroPainel(pMapa, ops, function (k) { escolheRede(k || null); });
      pMapa.querySelector(".mk-filtro").classList.add("mk-filtro-largo");
    }
    function desenhaTabela() {
      var rows = D.protos.filter(function (p) { return !redeSel || (p.redes && p.redes[redeSel] > 0); });
      tabela(pTab, [
        { rot: "Protocolo", val: function (r) { return r.nome; } },
        { rot: "Categoria", val: function (r) { return cat(r.categoria); } },
        { rot: redeSel ? "TVL em " + rede(redeSel) : "TVL", num: true, val: function (r) { return redeSel ? r.redes[redeSel] : r.tvl; }, fmt: big },
        { rot: "Volume 24h", num: true, val: function (r) { return volDe(r.chave); }, fmt: big },
        { rot: "Taxas 24h", num: true, val: function (r) { return taxaDe(r.chave); }, fmt: big },
        { rot: "Rede principal", val: function (r) { return rede(r.redePrincipal); } },
        { rot: "7 dias", num: true, cor: true, val: function (r) { return r.change7d; }, fmt: function (v) { return pc(v); } }
      ], rows, { ordem: 2, aoClicar: function (r) { abrirProto(r)(); } });
      pTab.dica(redeSel ? "filtrado por " + rede(redeSel) + " · clique numa linha para abrir" : "clique no título da coluna para ordenar · clique numa linha para abrir");
    }
    function escolheRede(r) { redeSel = r; desenhaMapa(); desenhaTabela(); }

    function carregar() {
      Promise.all([
        AcademyData.defiProtocolos().catch(nada), AcademyData.defiChains(8).catch(nada), AcademyData.defiTvl().catch(nada),
        AcademyData.defiVolume().catch(nada), AcademyData.defiTaxas().catch(nada), AcademyData.stablecoinsTotal().catch(nada),
        AcademyData.feargreed().catch(nada), AcademyData.hlVolume().catch(nada)
      ]).then(function (r) {
        D = { protos: r[0] || [], chains: r[1] || [], tvl: r[2], vol: r[3], taxas: r[4], st: r[5], fg: r[6], hl: r[7] };
        // números
        T.kpi[0].set(D.tvl ? big(D.tvl.current) : null, D.tvl && D.tvl.change24h != null ? pc(D.tvl.change24h) + " em 24h" : "", cls(D.tvl && D.tvl.change24h));
        var volTot = (D.vol && D.vol.total24h || 0) + (D.hl ? D.hl.total24h : 0);
        T.kpi[1].set(volTot ? big(volTot) : null, D.hl ? "DEX + Hyperliquid" : "DEX", "mute");
        T.kpi[2].set(D.taxas ? big(D.taxas.total24h) : null, "pagas pelos usuários", "mute");
        T.kpi[3].set(D.st ? big(D.st.total) : null, D.st && D.st.change7d != null ? pc(D.st.change7d) + " em 7 dias" : "", cls(D.st && D.st.change7d));
        T.kpi[4].set(D.fg ? String(D.fg.value) : null, rotuloFG(D.fg && D.fg.value), classeFG(D.fg && D.fg.value));
        T.kpi[4].medidor(D.fg ? D.fg.value : null);
        if (!D.protos.length) { pMapa.indisponivel(carregar); pTab.indisponivel(carregar); }
        else { montaRedes(); desenhaMapa(); desenhaTabela(); }
        // fluxo da semana
        var fl = (D.chains || []).filter(function (c) { return c.delta7d != null; }).sort(function (a, b) { return b.delta7d - a.delta7d; });
        if (fl.length) pFluxo.estado(barras(fl.map(function (c) { return { nome: rede(c.name), valor: c.delta7d, rotulo: (c.delta7d >= 0 ? "+" : "") + big(c.delta7d) }; })));
        else pFluxo.indisponivel(carregar);
        // maior volume
        var vs = [];
        if (D.vol) Object.keys(D.vol.porGrupo).forEach(function (k) { var g = D.vol.porGrupo[k]; vs.push({ nome: g.nome, chave: k, v: volDe(k), c: g.change1d }); });
        if (D.hl && !D.vol) vs.push({ nome: "Hyperliquid", chave: "hyperliquid", v: D.hl.total24h, c: null });
        if (D.hl && D.vol && !D.vol.porGrupo.hyperliquid) vs.push({ nome: "Hyperliquid", chave: "hyperliquid", v: D.hl.total24h, c: null });
        vs.sort(function (a, b) { return b.v - a.v; });
        if (vs.length) pVol.estado(lista(vs.slice(0, 6).map(function (x) {
          return linha(x.nome, big(x.v), x.chave === "hyperliquid" ? undefined : x.c, null, x.chave === "hyperliquid" && D.hl ? "inclui perpétuos" : null);
        }))); else pVol.indisponivel(carregar);
        // maiores taxas
        if (D.taxas) {
          var ts = Object.keys(D.taxas.porGrupo).map(function (k) { return D.taxas.porGrupo[k]; }).sort(function (a, b) { return b.v24h - a.v24h; }).slice(0, 6);
          pTaxas.estado(lista(ts.map(function (x) { return linha(x.nome, big(x.v24h), x.change1d); })));
        } else pTaxas.indisponivel(carregar);
      });
    }
    carregar(); refreshers.push(carregar);
  }

  /* ==========================================================
     ABA TOKENS
     ========================================================== */
  /* Filtro de qualidade: valor de mercado ≥ US$ 50 mi, volume 24h ≥ US$ 1 mi,
     sem stablecoins. Variação acima de 200% num dia, com esse tamanho, é
     quase sempre erro de dado da fonte (ex.: A7A5 +550% em 26/11). */
  function qualidade(rows) {
    return (rows || []).filter(function (r) {
      if (!(r.marketCap >= 5e7 && r.volume24h >= 1e6) || r.change24h == null || Math.abs(r.change24h) > 200) return false;
      if (STABLE_SYM[r.symbol] || /^(usd|eur)/i.test(r.symbol || "")) return false;
      var cravadoEm1 = Math.abs((r.usd || 0) - 1) < 0.02 && Math.abs(r.change24h) < 2; // dólar com outro nome
      return !cravadoEm1;
    });
  }
  var SETORES = [["artificial-intelligence", "IA"], ["decentralized-finance-defi", "DeFi"], ["layer-1", "Camada 1"],
    ["meme-token", "Memes"], ["real-world-assets-rwa", "RWA"], ["depin", "DePIN"], ["privacy-coins", "Privacidade"], ["gaming", "Jogos"], ["layer-2", "Camada 2"]];

  function abaTokens(mount) {
    var T = topo(["Valor de mercado", "Volume 24h", "Dominância BTC", "Subindo / caindo", "Medo e ganância"], ["Como separar token de verdade de golpe, custódia e FDV", "Curso 1 · módulo 3", "../academy/nivel-1/#m3/content"]);
    mount.appendChild(T.el);
    // 28/11: só o mapa na faixa central; altas e quedas viraram filtro do mapa
    var grade = h("div", "mk-miolo mk-miolo-so");
    var pMapa = painel("Tokens por valor de mercado", "tamanho: valor de mercado · cor: variação em 24h"); pMapa.classList.add("mk-p-mapa");
    add(grade, pMapa); mount.appendChild(grade);
    var modoMapa = "maiores", dadosMapa = null;
    filtroPainel(pMapa, [["maiores", "Maior valor de mercado"], ["altas", "Maiores altas"], ["quedas", "Maiores quedas"]],
      function (k) { modoMapa = k; desenhaMapa(); });
    function desenhaMapa() {
      if (!dadosMapa) return;
      var itens, dica;
      if (modoMapa === "maiores") {
        itens = dadosMapa.maiores.map(function (x) { return itemAtivo(x, areaRaiz(x.marketCap)); });
        dica = itens.length + " maiores · tamanho: valor de mercado (escala reduzida) · cor: variação em 24h · passe o mouse para ver o valor de mercado";
      } else {
        itens = itensMovimento(dadosMapa.Q, modoMapa, 20);
        dica = "20 maiores " + modoMapa + " acima de $50 mi · tamanho: " + (modoMapa === "altas" ? "alta" : "queda") + " em 24h";
      }
      if (!itens.length) return pMapa.indisponivel(null, modoMapa === "altas" ? "Nenhum token subindo agora." : modoMapa === "quedas" ? "Nenhum token caindo agora." : "Dados indisponíveis no momento.");
      var caixa = h("div", "mk-mapa"); pMapa.estado(caixa);
      AcademyTreemap.render(caixa, [{ nome: "Tokens", itens: itens }], { titulos: false, escala: 6 });
      pMapa.dica(dica);
    }
    var baixo = h("div", "mk-baixo");
    var pVolAn = painel("Volume fora do normal", "volume ÷ valor de mercado");
    var pSet = painel("Setores 24h", "valor de mercado");
    var pSinais = painel("O que mudou hoje", "");
    add(baixo, pVolAn, pSet, pSinais); mount.appendChild(baixo);
    var pTab = painel("Tokens", "filtro de qualidade ligado"); pTab.classList.add("mk-p-tabela"); mount.appendChild(pTab);

    function carregar() {
      Promise.all([AcademyData.markets().catch(nada), AcademyData.global().catch(nada), AcademyData.feargreed().catch(nada)]).then(function (r) {
        var mk = r[0] || [], g = r[1], fg = r[2], quando = Date.now();
        if (!mk.length) { [pMapa, pVolAn, pTab].forEach(function (p) { p.indisponivel(carregar); }); }
        var Q = qualidade(mk);
        var top100 = Q.slice().sort(function (a, b) { return b.marketCap - a.marketCap; }).slice(0, 100);
        var up = top100.filter(function (x) { return x.change24h > 0; }).length;
        T.kpi[0].set(g ? big(g.marketCap) : null, "todas as criptomoedas", "mute");
        T.kpi[1].set(g ? big(g.volume24h) : null, "corretoras e DEX", "mute");
        T.kpi[2].set(g && g.btcDominance != null ? n(g.btcDominance, 1) + "%" : null, "do valor de mercado", "mute");
        T.kpi[3].set(top100.length ? up + " / " + (top100.length - up) : null, "dos " + top100.length + " maiores", up >= top100.length / 2 ? "up" : "down");
        T.kpi[4].set(fg ? String(fg.value) : null, rotuloFG(fg && fg.value), classeFG(fg && fg.value));
        T.kpi[4].medidor(fg ? fg.value : null);
        var btc = mk.filter(function (x) { return x.symbol === "BTC"; })[0];
        var altas = Q.slice().sort(function (a, b) { return b.change24h - a.change24h; });
        var quedas = Q.slice().sort(function (a, b) { return a.change24h - b.change24h; });
        // mapa: 40 maiores sem stablecoins (eram 20 até 01/12); altas e quedas pelo filtro de qualidade
        var mapa = mk.filter(function (x) { return x.marketCap > 0 && !STABLE_SYM[x.symbol] && !/^(usd|eur)/i.test(x.symbol || ""); })
          .sort(function (a, b) { return b.marketCap - a.marketCap; }).slice(0, 40);
        if (mk.length) { dadosMapa = { maiores: mapa, Q: Q }; desenhaMapa(); }
        // volume fora do normal
        var va = Q.map(function (x) { return { x: x, r: x.volume24h / x.marketCap }; }).sort(function (a, b) { return b.r - a.r; }).slice(0, 6);
        if (va.length) pVolAn.estado(lista(va.map(function (o) { return linhaAtivo(o.x, n(o.r, 1) + "×", o.x.change24h, assetLink(o.x.id, o.x.symbol), "volume " + big(o.x.volume24h)); })));
        // tabela
        if (Q.length) tabela(pTab, [
          { rot: "Token", val: function (r) { return r.symbol; } },
          { rot: "Nome", val: function (r) { return r.name; } },
          { rot: "Valor de mercado", num: true, val: function (r) { return r.marketCap; }, fmt: big },
          { rot: "Preço", num: true, val: function (r) { return r.usd; }, fmt: money },
          { rot: "Volume 24h", num: true, val: function (r) { return r.volume24h; }, fmt: big },
          { rot: "24h", num: true, cor: true, val: function (r) { return r.change24h; }, fmt: function (v) { return pc(v); } }
        ], Q, { ordem: 2, aoClicar: function (r) { assetLink(r.id, r.symbol)(); } });
        // sinais
        var S = [];
        if (quedas[0] && quedas[0].change24h <= -5) S.push({ sev: sevDe(quedas[0].change24h, 15, 8), txt: quedas[0].symbol + " cai " + pc(quedas[0].change24h).slice(1) + " em 24h", aoClicar: assetLink(quedas[0].id, quedas[0].symbol) });
        if (altas[0] && altas[0].change24h >= 5) S.push({ sev: sevDe(altas[0].change24h, 15, 8), txt: altas[0].symbol + " sobe " + pc(altas[0].change24h).slice(1) + " em 24h", aoClicar: assetLink(altas[0].id, altas[0].symbol) });
        if (va[0] && va[0].r >= 1) S.push({ sev: va[0].r >= 2 ? "media" : "baixa", txt: "Volume de " + va[0].x.symbol + " em " + n(va[0].r, 1) + "× o valor de mercado", aoClicar: assetLink(va[0].x.id, va[0].x.symbol) });
        if (btc && Math.abs(btc.change24h) >= 3) S.push({ sev: sevDe(btc.change24h, 8, 3), txt: "Bitcoin " + (btc.change24h > 0 ? "sobe " : "cai ") + pc(btc.change24h).slice(1) + " em 24h", aoClicar: assetLink(btc.id, "BTC") });
        if (fg && (fg.value <= 25 || fg.value >= 75)) S.push({ sev: "alta", txt: "Medo e ganância em " + fg.value + " (" + rotuloFG(fg.value) + ")" });
        sinais(pSinais, S, quando);
      });
      // setores (CoinGecko, chamada separada: não segura o resto)
      setTimeout(function () {
        AcademyData.categories().then(function (cats) {
          var byId = {}; (cats || []).forEach(function (c) { byId[c.id] = c; });
          var it = SETORES.map(function (s) { var c = byId[s[0]]; return c && c.change24h != null ? { nome: s[1], valor: c.change24h, rotulo: pc(c.change24h) } : null; })
            .filter(Boolean).sort(function (a, b) { return b.valor - a.valor; });
          if (it.length) pSet.estado(barras(it)); else pSet.indisponivel(carregar);
        }).catch(function () { pSet.indisponivel(carregar); });
      }, 600);
    }
    carregar(); refreshers.push(carregar);
  }

  /* ==========================================================
     ABA RWA
     Valores por classe vêm das categorias da CoinGecko (a DefiLlama zerou
     BUIDL, Ondo e os ouros no /protocols em nov/2026). Ações uma a uma
     pela categoria tokenized-stock.
     ========================================================== */
  /* A mesma ação sai por vários emissores (01/12, pedido do dono): SPCXX
     (xStocks), SPCXB (bStocks), RSPCX (Reality), SPCX (Robinhood)… O nome
     do token diz quem emitiu; cada emissor marca o ticker de um jeito.
     Tirando a marca sobra o ticker da empresa, e as versões viram uma só.
     Emissor fora da lista: o token fica sozinho, com o símbolo dele. */
  var EMISSORES = [
    [/xStock/i, "xStocks", null, "X"], [/bStocks/i, "bStocks", null, "B"], [/Ondo/i, "Ondo", null, "ON"],
    [/Coinbase Tokenized/i, "Coinbase", null, "C"], [/\(Reality\)/i, "Reality", "R", null],
    [/EQX Tokenized/i, "EQX", "EQ", null], [/^Backed /i, "Backed", "B", null],
    [/Robinhood Token/i, "Robinhood", null, null], [/Backpack Securities/i, "Backpack", null, null]
  ];
  function empresaDe(x) {
    var s = String(x.symbol || "").toUpperCase(), nome = x.name || "";
    for (var i = 0; i < EMISSORES.length; i++) {
      var e = EMISSORES[i];
      if (!e[0].test(nome)) continue;
      var base = s;
      if (e[2] && base.indexOf(e[2]) === 0 && base.length > e[2].length) base = base.slice(e[2].length);
      if (e[3] && base.slice(-e[3].length) === e[3] && base.length > e[3].length) base = base.slice(0, -e[3].length);
      return { base: base, emissor: e[1] };
    }
    return { base: s, emissor: null };
  }
  function nomeEmpresa(nome) {
    return String(nome || "").replace(/\s*\((bStocks|Ondo|Coinbase|EQX)[^)]*\)/i, "").replace(/\s*\(Backpack Securities\)/i, "")
      .replace(/\s*Tokenized Stock\s*\(Reality\)/i, "").replace(/\s*•\s*Robinhood Token/i, "").replace(/\s*xStock$/i, "")
      .replace(/^Backed\s+/i, "").trim();
  }
  /* junta as versões: valor de mercado e volume somados, preço da maior
     versão, variação média pesada pelo valor de mercado */
  function agrupaAcoes(rows) {
    var porBase = {}, ordem = [];
    rows.forEach(function (x) {
      var e = empresaDe(x);
      if (!porBase[e.base]) { porBase[e.base] = []; ordem.push(e.base); }
      porBase[e.base].push({ x: x, emissor: e.emissor });
    });
    return ordem.map(function (base) {
      var vs = porBase[base].sort(function (a, b) { return (b.x.marketCap || 0) - (a.x.marketCap || 0); });
      var top = vs[0].x, mc = 0, vol = 0, peso = 0, soma = 0;
      vs.forEach(function (v) {
        mc += v.x.marketCap || 0; vol += v.x.volume24h || 0;
        if (v.x.change24h != null && v.x.marketCap > 0) { peso += v.x.marketCap; soma += v.x.change24h * v.x.marketCap; }
      });
      return { id: top.id, symbol: base, name: nomeEmpresa(top.name), image: top.image, usd: top.usd, marketCap: mc, volume24h: vol,
        change24h: peso ? soma / peso : top.change24h,
        versoes: vs.map(function (v) { return { emissor: v.emissor || v.x.name, symbol: v.x.symbol, marketCap: v.x.marketCap }; }) };
    });
  }
  /* célula da empresa: o balão ganha o nome e uma linha por versão */
  function itemEmpresa(x, tamanho) {
    var it = itemAtivo(x, tamanho);
    it.dica.unshift(["Empresa", x.name || x.symbol]);
    if (x.versoes && x.versoes.length > 1) {
      it.dica.push(["Versões", String(x.versoes.length)]);
      x.versoes.slice(0, 8).forEach(function (v) { it.dica.push(["· " + v.emissor + " (" + v.symbol + ")", big(v.marketCap)]); });
      if (x.versoes.length > 8) it.dica.push(["· e mais " + (x.versoes.length - 8), ""]);
    }
    return it;
  }

  var CLASSES_RWA = [["tokenized-private-credit", "Crédito privado"], ["tokenized-treasuries", "Tesouro"],
    ["tokenized-gold", "Ouro"], ["tokenized-silver", "Prata"]];

  function abaRwa(mount) {
    var T = topo(["Ativos tokenizados", ["Crédito privado", "../academy/trilhas/tokenizacao/credito-privado-tokenizado.html"], ["Tesouro tokenizado", "../academy/trilhas/tokenizacao/tesouro-americano-na-blockchain.html"], ["Ouro tokenizado", "../academy/trilhas/tokenizacao/ouro-e-commodities-tokenizados.html"], ["Ações tokenizadas", "../academy/trilhas/tokenizacao/wall-street-na-blockchain.html"]], ["Como ações, Tesouro e ouro viram tokens, e quem está por trás", "Curso 2 · Tokenização", "../academy/trilhas/tokenizacao/"]);
    mount.appendChild(T.el);
    // 28/11: só o mapa na faixa central; ações em alta e em queda viraram filtro do mapa
    var grade = h("div", "mk-miolo mk-miolo-so");
    var pMapa = painel("Ações tokenizadas por valor de mercado", "tamanho: valor de mercado · cor: variação em 24h"); pMapa.classList.add("mk-p-mapa");
    add(grade, pMapa); mount.appendChild(grade);
    var modoMapa = "maiores";
    filtroPainel(pMapa, [["maiores", "Maior valor de mercado"], ["altas", "Ações em alta"], ["quedas", "Ações em queda"]],
      function (k) { modoMapa = k; desenhaMapa(); });
    var baixo = h("div", "mk-baixo");
    var pClasses = painel("Classes de ativo", "valor de mercado · 24h");
    var pNeg = painel("Ações mais negociadas", "volume 24h");
    var pSinais = painel("O que mudou hoje", "");
    add(baixo, pClasses, pNeg, pSinais); mount.appendChild(baixo);
    var pTab = painel("Ações tokenizadas", "preço na rede"); pTab.classList.add("mk-p-tabela"); mount.appendChild(pTab);

    var C = null, A = null, G = null;   // A = cada token; G = uma linha por empresa
    function kpi(i, id, sub) {
      var c = C && C[id];
      T.kpi[i].set(c ? big(c.valor) : null, c && c.change24h != null ? pc(c.change24h) + " em 24h" : (sub || ""), c ? cls(c.change24h) : "mute");
    }
    /* o dono pediu RWA = ações tokenizadas: o mapa mostra as ações; as
       classes (crédito, Tesouro, ouro) ficam nos números e na lista */
    function desenhaMapa() {
      if (!G) return;
      var itens, dica;
      if (modoMapa === "maiores") {
        var ord = G.filter(function (x) { return x.marketCap > 0; }).sort(function (a, b) { return b.marketCap - a.marketCap; });
        if (!ord.length) return pMapa.indisponivel(carregar);
        itens = ord.slice(0, 20).map(function (x) { return itemEmpresa(x, areaRaiz(x.marketCap)); });
        dica = itens.length + " maiores empresas · versões de emissores diferentes somadas · tamanho: valor de mercado (escala reduzida) · cor: variação em 24h · passe o mouse para ver as versões";
      } else {
        itens = itensMovimento(G, modoMapa, 20, itemEmpresa);
        if (!itens.length) return pMapa.indisponivel(null, modoMapa === "altas" ? "Nenhuma ação subindo agora." : "Nenhuma ação caindo agora.");
        dica = "20 maiores " + modoMapa + " · tamanho: " + (modoMapa === "altas" ? "alta" : "queda") + " em 24h";
      }
      var caixa = h("div", "mk-mapa"); pMapa.estado(caixa);
      AcademyTreemap.render(caixa, [{ nome: "Ações", itens: itens }], { titulos: false, escala: 4 });
      pMapa.dica(dica);
    }
    function sinaisRwa() {
      var S = [];
      if (C) CLASSES_RWA.concat([["tokenized-stock", "Ações tokenizadas"]]).forEach(function (k) {
        var c = C[k[0]]; if (c && c.change24h != null && Math.abs(c.change24h) >= 2) S.push({ sev: sevDe(c.change24h, 6, 3), txt: k[1] + (c.change24h >= 0 ? " sobe " : " cai ") + pc(Math.abs(c.change24h)).slice(1) + " em 24h (" + big(c.valor) + ")" });
      });
      if (G && G.length) {
        var al = G.slice().sort(function (a, b) { return b.change24h - a.change24h; })[0];
        var qu = G.slice().sort(function (a, b) { return a.change24h - b.change24h; })[0];
        if (al && al.change24h >= 3) S.push({ sev: sevDe(al.change24h, 10, 5), txt: al.symbol + " sobe " + pc(al.change24h).slice(1) + " em 24h", aoClicar: assetLink(al.id, al.symbol) });
        if (qu && qu.change24h <= -3) S.push({ sev: sevDe(qu.change24h, 10, 5), txt: qu.symbol + " cai " + pc(qu.change24h).slice(1) + " em 24h", aoClicar: assetLink(qu.id, qu.symbol) });
      }
      sinais(pSinais, S, AcademyData.idade.acoes || AcademyData.idade.catrwa || Date.now());
    }

    function carregar() {
      AcademyData.categoriasRwa().then(function (c) { C = c; }).catch(function () { C = null; }).then(function () {
        kpi(0, "tokenized-products", "todas as classes"); kpi(1, "tokenized-private-credit"); kpi(2, "tokenized-treasuries");
        kpi(3, "tokenized-gold"); kpi(4, "tokenized-stock");
        if (C) pClasses.estado(lista(CLASSES_RWA.concat([["tokenized-stock", "Ações"]]).filter(function (k) { return C[k[0]]; })
          .sort(function (a, b) { return C[b[0]].valor - C[a[0]].valor; })
          .map(function (k) { return linha(k[1], big(C[k[0]].valor), C[k[0]].change24h); })));
        else pClasses.indisponivel(carregar);
        desenhaMapa();
        // ações uma a uma (CoinGecko de novo: um respiro para não bater no limite)
        setTimeout(function () {
          AcademyData.tokenizedStocksAll().then(function (acoes) {
            A = (acoes || []).filter(function (x) { return x.change24h != null; });
            G = agrupaAcoes(A);
            desenhaMapa();
            var neg = G.filter(function (x) { return x.volume24h > 0; }).sort(function (a, b) { return b.volume24h - a.volume24h; }).slice(0, 7);
            if (neg.length) pNeg.estado(lista(neg.map(function (x) { return linhaAtivo(x, big(x.volume24h), x.change24h, assetLink(x.id, x.symbol)); })));
            else pNeg.indisponivel(carregar);
            tabela(pTab, [
              { rot: "Ação", val: function (r) { return r.symbol; } },
              { rot: "Nome", val: function (r) { return r.name; } },
              { rot: "Valor de mercado", num: true, val: function (r) { return r.marketCap; }, fmt: big },
              { rot: "Preço", num: true, val: function (r) { return r.usd; }, fmt: money },
              { rot: "Volume 24h", num: true, val: function (r) { return r.volume24h; }, fmt: big },
              { rot: "24h", num: true, cor: true, val: function (r) { return r.change24h; }, fmt: function (v) { return pc(v); } }
            ], A, { ordem: 2, aoClicar: function (r) { assetLink(r.id, r.symbol)(); } });
            sinaisRwa();
          }).catch(function () {
            A = null; G = null;
            [pNeg, pTab, pMapa].forEach(function (p) { p.indisponivel(carregar, "A lista de ações tokenizadas não respondeu (limite da CoinGecko)."); });
            sinaisRwa();
          });
        }, 900);
      });
    }
    carregar(); refreshers.push(carregar);
  }

  /* ==========================================================
     ABA RENDIMENTOS
     ========================================================== */
  var NOME_RISCO = { baixo: "baixo", medio: "médio", alto: "alto" };
  function linhaRend(x) {
    var r = h("div", "mk-rend");
    var nome = add(h("span", "mk-rend-nome", x.projeto + " · " + x.simbolo), h("span", "mk-risco risco-" + x.risco, NOME_RISCO[x.risco]));
    add(r, nome, h("b", "mk-rend-apy", apy(x.apy)), h("small", null, rede(x.rede) + " · " + big(x.tvl) + " aplicados"));
    return r;
  }

  /* ---------- pools do Scanner (29/11/2026) ----------
     A aba Rendimentos virou vitrine das pools de liquidez: o centro mostra
     as melhores (nota ou razão) com busca por ativo, e a tabela de baixo
     tem filtros no cabeçalho. Os números são os do Scanner (razão = volume
     do dia ÷ TVL, verde a partir de 3×). */
  var NOME_CLASSE = { stable: "dólar com dólar", grande_stable: "grande com dólar", grande: "grande com grande", cauda: "com altcoin" };
  /* nome da empresa → símbolo (ações tokenizadas: "nvidia" acha NVDAx) */
  var APELIDO = { NVIDIA: "NVDA", TESLA: "TSLA", APPLE: "AAPL", MICROSOFT: "MSFT", AMAZON: "AMZN", GOOGLE: "GOOGL", ALPHABET: "GOOGL",
    META: "META", COINBASE: "COIN", MICROSTRATEGY: "MSTR", STRATEGY: "MSTR", NETFLIX: "NFLX", CIRCLE: "CRCL", ROBINHOOD: "HOOD",
    PALANTIR: "PLTR", OURO: "XAU", BITCOIN: "BTC", ETHEREUM: "ETH", SOLANA: "SOL", DOLAR: "USD", "DÓLAR": "USD" };
  function feeTxt(p) { return p.fee > 0 ? p.fee.toLocaleString("pt-BR", { maximumFractionDigits: 4 }) + "%" : "—"; }
  function razaoCls(r) { return r >= 3 ? "rz-g" : r >= 1 ? "rz-a" : "rz-r"; }
  function razaoTxt(r) { return r > 0 ? n(r, r >= 10 ? 1 : 2) + "×" : "—"; }
  function simular(p) { return function () { location.href = "../Ferramentas/simulador-de-pool/?pool=" + encodeURIComponent(p.sid); }; }
  function icoPar(p) {
    var w = h("span", "mk-par");
    (p.tokens || []).slice(0, 2).forEach(function (t) {
      var c = h("span", "mk-ico mk-ico-p", String(t.simbolo || "?").slice(0, 3));
      if (t.simbolo) c.setAttribute("data-atlas-token", t.simbolo);
      w.appendChild(c);
    });
    return w;
  }
  function poolBate(p, termo) {
    if (!termo) return true;
    var q = termo.toUpperCase().replace(/[^A-Z0-9À-Ú]/g, ""), alvo = APELIDO[q] || q;
    if (!alvo) return true;
    var low = termo.toLowerCase().trim();
    return (p.tokens || []).some(function (t) {
      var s = String(t.simbolo || "").toUpperCase();
      return s.indexOf(alvo) > -1 || (q !== alvo && s.indexOf(q) > -1) || (t.cg && String(t.cg).indexOf(low) > -1);
    }) || String(p.pool || "").toUpperCase().replace(/[^A-Z0-9]/g, "").indexOf(alvo) > -1;
  }
  function linhaPool(p, i) {
    var r = h("button", "mk-pool"); r.type = "button"; r.addEventListener("click", simular(p));
    r.title = "Abrir no Simulador de Pools";
    var nome = add(h("span", "mk-pool-nome"), h("b", null, p.pool), p.grupo === "caca" ? h("span", "mk-risco risco-medio", "pendente") : null);
    var txt = add(h("span", "mk-pool-txt"), nome, h("small", null, rede(p.network) + " · " + p.platform + " · taxa " + feeTxt(p) + " · TVL " + big(p.tvl)));
    var rz = h("span", "mk-razao " + razaoCls(p.razao), razaoTxt(p.razao)); rz.title = "Razão: volume do dia ÷ TVL";
    var num = add(h("span", "mk-pool-num"), h("b", null, apy(p.apr)), h("small", null, "nota " + (p.nota == null ? "—" : n(p.nota, 1))));
    return add(r, h("span", "mk-pool-pos", String(i + 1)), icoPar(p), txt, rz, num);
  }

  /* centro: as melhores pools, com busca por ativo */
  function painelMelhoresPools(p) {
    var modo = "nota", qtd = 10, termo = "", todas = [];
    filtroPainel(p, [["nota", "Melhor nota"], ["razao", "Maior razão"], ["rend", "Maior rendimento"]], function (k) { modo = k; desenha(); });
    var caixa = h("div", "mk-pools");
    var busca = add(h("label", "mk-busca"), h("span", "mk-busca-ico", "⌕"));
    var inp = document.createElement("input"); inp.type = "search"; inp.placeholder = "Buscar pool por ativo (ex.: NVIDIA, SOL, USDC)";
    inp.setAttribute("aria-label", "Buscar pool por ativo"); inp.autocomplete = "off"; busca.appendChild(inp);
    var listaEl = h("div", "mk-lista mk-pools-lista");
    var rodape = h("div", "mk-pools-rodape");
    add(caixa, busca, listaEl, rodape);
    var timer = null;
    inp.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(function () { termo = inp.value.trim(); desenha(); }, 150); });

    function desenha() {
      limpa(listaEl); limpa(rodape);
      var base, dica;
      if (termo) {
        // a busca olha Sólidas e Pendentes (a pendente vem marcada)
        base = todas.filter(function (x) { return poolBate(x, termo); }).sort(function (a, b) {
          return (a.grupo === b.grupo ? 0 : a.grupo === "solida" ? -1 : 1) || ordenar(a, b);
        });
        dica = base.length ? base.length + " pool" + (base.length > 1 ? "s" : "") + " com “" + termo + "”" : "";
        if (!base.length) { listaEl.appendChild(h("div", "mk-vazio", "Nenhuma pool do Scanner com “" + termo + "”.")); p.dica("busca nas Sólidas e Pendentes"); return; }
        base = base.slice(0, 20);
      } else {
        base = todas.filter(function (x) { return x.grupo === "solida" && x.apr != null; }).sort(ordenar).slice(0, qtd);
        dica = "Sólidas · top " + qtd + " · clique para simular";
      }
      base.forEach(function (x, i) { listaEl.appendChild(linhaPool(x, i)); });
      p.dica(dica);
      if (!termo) {
        var b = h("button", "mk-mais", qtd === 10 ? "Ver top 20" : "Ver só o top 10"); b.type = "button";
        b.addEventListener("click", function () { qtd = qtd === 10 ? 20 : 10; desenha(); });
        rodape.appendChild(b);
      }
    }
    function ordenar(a, b) {
      if (modo === "razao") return (b.razao || 0) - (a.razao || 0);
      if (modo === "rend") return (b.apr || 0) - (a.apr || 0);
      return (b.nota || 0) - (a.nota || 0);
    }
    return { carregar: function (lst) { todas = lst; p.estado(caixa); desenha(); } };
  }

  /* baixo: todas as pools, com filtros no cabeçalho */
  function tabelaPools(p) {
    var grupo = "solida", fRede = "", fClasse = "", fTvl = 0, todas = [], ordemTab = {};
    filtroPainel(p, [["solida", "Sólidas"], ["caca", "Pendentes"], ["todas", "Todas"]], function (k) { grupo = k; desenha(); });
    var linhaF = h("div", "mk-filtros-linha");
    function sel(rot, opcoes, aoMudar) {
      var l = add(h("label", "mk-sel"), h("span", null, rot)); var s = document.createElement("select");
      opcoes.forEach(function (o) { var op = document.createElement("option"); op.value = o[0]; op.textContent = o[1]; s.appendChild(op); });
      s.addEventListener("change", function () { aoMudar(s.value); desenha(); });
      l.appendChild(s); linhaF.appendChild(l); return s;
    }
    var sRede = sel("Rede", [["", "Todas"]], function (v) { fRede = v; });
    sel("Par", [["", "Todos"], ["stable", "Dólar com dólar"], ["grande_stable", "Grande com dólar"], ["grande", "Grande com grande"], ["cauda", "Com altcoin"]], function (v) { fClasse = v; });
    sel("TVL", [["0", "Qualquer"], ["1000000", "Acima de $1 mi"], ["10000000", "Acima de $10 mi"], ["50000000", "Acima de $50 mi"]], function (v) { fTvl = Number(v); });
    p.querySelector(".mk-p-head").appendChild(linhaF);

    var cols = [
      { rot: "Pool", val: function (x) { return x.pool; }, no: function (v, x) { return add(h("span", "mk-tab-par"), icoPar(x), h("span", null, v), x.grupo === "caca" ? h("span", "mk-risco risco-medio", "pendente") : null); } },
      { rot: "Rede · DEX", val: function (x) { return rede(x.network) + " · " + x.platform; } },
      { rot: "Par", val: function (x) { return x.classe ? NOME_CLASSE[x.classe] : null; } },
      { rot: "Taxa", num: true, val: function (x) { return x.fee > 0 ? x.fee : null; }, fmt: function (v, x) { return feeTxt(x); } },
      { rot: "Nota", num: true, val: function (x) { return x.nota; }, fmt: function (v) { return v == null ? "—" : n(v, 1); } },
      { rot: "Razão", num: true, val: function (x) { return x.razao || null; }, fmt: razaoTxt, classe: function (v) { return v ? razaoCls(v) : ""; } },
      { rot: "Rendimento", num: true, val: function (x) { return x.apr; }, fmt: apy },
      { rot: "Taxas 24h", num: true, val: function (x) { return x.taxas24h; }, fmt: big },
      { rot: "TVL", num: true, val: function (x) { return x.tvl; }, fmt: big },
      { rot: "Volume 24h", num: true, val: function (x) { return x.vol24h || null; }, fmt: big },
      { rot: "TVL 7d", num: true, cor: true, val: function (x) { return x.varTvl7d == null ? null : x.varTvl7d * 100; }, fmt: function (v) { return pc(v); } },
      { rot: "Idade", num: true, val: function (x) { return x.idadeDias; }, fmt: function (v) { return v == null ? "—" : v + " d"; } }
    ];
    function desenha() {
      var rs = todas.filter(function (x) {
        return (grupo === "todas" || x.grupo === grupo) && (!fRede || x.network === fRede) && (!fClasse || x.classe === fClasse) && (x.tvl || 0) >= fTvl;
      });
      p.dica(rs.length + " pool" + (rs.length === 1 ? "" : "s") + " · clique para simular");
      tabela(p, cols, rs, { ordem: 4, estado: ordemTab, aoClicar: function (x) { simular(x)(); }, vazio: "Nenhuma pool com esses filtros." });
    }
    return { carregar: function (lst) {
      todas = lst;
      var redes = {}; lst.forEach(function (x) { if (x.network) redes[x.network] = (redes[x.network] || 0) + 1; });
      var atual = sRede.value;
      while (sRede.options.length > 1) sRede.remove(1);
      Object.keys(redes).sort(function (a, b) { return redes[b] - redes[a]; }).forEach(function (r) {
        var op = document.createElement("option"); op.value = r; op.textContent = rede(r) + " (" + redes[r] + ")"; sRede.appendChild(op);
      });
      if (redes[atual]) sRede.value = atual; else { sRede.value = ""; fRede = ""; }
      desenha();
    } };
  }

  function abaRendimentos(mount) {
    var T = topo(["Tesouro americano", "Dólar na Aave", "ETH em staking", "SOL em staking", "Melhor pool do Scanner"], ["Pools de liquidez, AMM e perda impermanente", "Curso 1 · módulo 6", "../academy/nivel-1/#m6/content"]);
    mount.appendChild(T.el);
    var grade = h("div", "mk-miolo");
    // 29/11: "Dólar parado" não dizia o que é; o centro virou as melhores pools
    var pDolar = painel("Dólar rendendo", "stablecoin emprestada ou em poupança");
    var pPools = painel("Melhores pools de liquidez", "Sólidas · top 10"); pPools.classList.add("mk-p-mapa", "mk-p-pools");
    var pStk = painel("Staking", "rende na própria moeda");
    add(grade, pDolar, pPools, pStk); mount.appendChild(grade);
    var pTab = painel("Pools do Scanner", ""); pTab.classList.add("mk-p-tabela", "mk-p-filtros"); mount.appendChild(pTab);
    var melhores = painelMelhoresPools(pPools), tab = tabelaPools(pTab);

    function carregar() {
      Promise.all([AcademyData.rendimentos().catch(nada), AcademyData.scannerTodas().catch(function () { return []; })]).then(function (r) {
        var R = r[0], todas = r[1] || [];
        var pools = todas.filter(function (x) { return x.grupo === "solida" && x.apr != null; });
        if (!R) { [pDolar, pStk].forEach(function (p) { p.indisponivel(carregar); }); }
        var regua = R && R.regua;
        function acha(lst, slug, sym) { return (lst || []).filter(function (x) { return x.slug === slug && (!sym || x.simbolo === sym); })[0]; }
        var aave = R && (acha(R.dolar, "aave-v3", "USDC") || acha(R.dolar, "aave-v3"));
        var eth = R && acha(R.staking, "lido"), sol = R && (acha(R.staking, "jito-liquid-staking") || acha(R.staking, "jupiter-staked-sol"));
        var melhor = pools[0];
        T.kpi[0].set(regua ? apy(regua) : null, "régua · BUIDL (BlackRock)", "mute");
        T.kpi[1].set(aave ? apy(aave.apy) : null, aave ? aave.simbolo + " · " + rede(aave.rede) : "", "mute");
        T.kpi[2].set(eth ? apy(eth.apy) : null, eth ? "Lido (" + eth.simbolo + ")" : "", "mute");
        T.kpi[3].set(sol ? apy(sol.apy) : null, sol ? sol.projeto + " (" + sol.simbolo + ")" : "", "mute");
        T.kpi[4].set(melhor ? apy(melhor.apr) : null, melhor ? melhor.pool + " · nota " + n(melhor.nota || 0, 1) : "Scanner sem resposta", "mute");
        if (R) {
          pDolar.estado(lista(R.dolar.map(linhaRend)));
          pStk.estado(lista(R.staking.map(linhaRend)));
        }
        if (todas.length) { melhores.carregar(todas); tab.carregar(todas); }
        else [pPools, pTab].forEach(function (p) { p.indisponivel(carregar, "As pools do Scanner não responderam agora."); });
      });
    }
    carregar(); refreshers.push(carregar);
  }

  /* ---------- abas ---------- */
  var TABS = ["DeFi", "Tokens", "RWA", "Rendimentos"];
  var MONTA = { "DeFi": abaDefi, "Tokens": abaTokens, "RWA": abaRwa, "Rendimentos": abaRendimentos };

  window.renderDashboard = function (el) {
    // sempre abre em Tokens (pedido do dono, 01/12/2026; antes era DeFi);
    // a aba escolhida só vale enquanto a página está aberta
    var atual = TABS.indexOf(window.__academyTab) > -1 ? window.__academyTab : "Tokens";
    /* ?aba=defi|tokens|rwa|rendimentos (01/12/2026): links de outras telas
       abrem direto na aba certa; sem o parâmetro, segue a regra acima */
    if (!window.__academyTab) {
      var pedida = (location.search.match(/[?&]aba=([a-z]+)/) || [])[1];
      var ABA_URL = { defi: "DeFi", tokens: "Tokens", rwa: "RWA", rendimentos: "Rendimentos" };
      if (pedida && ABA_URL[pedida]) atual = ABA_URL[pedida];
    }
    var root = h("div", "mk");
    var conteudo = h("div", "mk-conteudo");
    var nav = h("nav", "mk-abas"); nav.setAttribute("aria-label", "Mercados");
    var trilho = h("div", "mk-abas-trilho"); nav.appendChild(trilho);
    var botoes = {};
    TABS.forEach(function (t) {
      var b = h("button", "mk-aba", t); b.type = "button";
      b.addEventListener("click", function () { if (t !== window.__academyTab) desenha(t); });
      trilho.appendChild(b); botoes[t] = b;
    });

    /* Cada aba é montada UMA vez e fica guardada (27/11/2026). Antes, trocar
       de aba apagava tudo, mostrava "Carregando…" e montava de novo: a tela
       piscava. Agora trocar só mostra ou esconde. A aba guarda as próprias
       funções de atualização e a hora da última leitura; se voltar a
       aparecer com mais de 5 min, atualiza no lugar, sem apagar nada. */
    var CINCO_MIN = 300000;
    var abas = {}; // tab -> { corpo, atualiza: [], quando }
    function atualizaAba(a) {
      a.quando = Date.now();
      a.atualiza.forEach(function (f) { try { f(); } catch (e) {} });
    }
    function desenha(tab) {
      window.__academyTab = tab;
      TABS.forEach(function (t) {
        botoes[t].classList.toggle("ativa", t === tab);
        botoes[t].setAttribute("aria-pressed", String(t === tab));
        if (abas[t]) abas[t].corpo.hidden = t !== tab;
      });
      var a = abas[tab];
      if (!a) {
        var corpo = h("div", "mk-aba-corpo");
        conteudo.appendChild(corpo);
        refreshers = [];               // as abas registram aqui o seu carregar()
        MONTA[tab](corpo);
        abas[tab] = { corpo: corpo, atualiza: refreshers, quando: Date.now() };
      } else if (Date.now() - a.quando > CINCO_MIN) {
        atualizaAba(a);
      }
    }
    refreshers = [];
    var esteira = tickerTape();
    var atualizaEsteira = refreshers.slice();
    /* 29/11/2026: a busca de ativo desce para baixo da esteira, à esquerda
       (pedido do dono). A caixa é a mesma do topo (mesmos ouvintes): só
       muda de lugar e volta para o topo quando o painel sai (página do ativo). */
    var buscaSlot = h("div", "mk-busca-topo");
    var caixaBusca = document.querySelector(".topbar .searchbox");
    var casaBusca = caixaBusca && caixaBusca.parentNode;
    if (caixaBusca) { buscaSlot.appendChild(caixaBusca); document.body.classList.add("mk-sem-topbar"); }
    add(root, esteira, caixaBusca ? buscaSlot : null, nav, conteudo);
    desenha(atual);
    el.appendChild(root);

    // atualiza a cada 5 min só a esteira e a aba aberta (os resumos ficam
    // guardados por 5 a 10 min); as outras atualizam quando voltarem
    var timer = setInterval(function () {
      if (!document.body.contains(root)) { clearInterval(timer); return; }
      atualizaEsteira.forEach(function (f) { try { f(); } catch (e) {} });
      if (abas[window.__academyTab]) atualizaAba(abas[window.__academyTab]);
    }, CINCO_MIN);
    window.__academyOnLeave = function () {
      clearInterval(timer);
      if (caixaBusca && casaBusca) { casaBusca.appendChild(caixaBusca); document.body.classList.remove("mk-sem-topbar"); }
    };
  };
})();
