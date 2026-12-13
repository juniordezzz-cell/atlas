/* Radar de Baleias · testes das contas puras (node --test). */
const test = require("node:test");
const assert = require("node:assert/strict");
const R = require("./radar.js");

const A = "0x" + "a".repeat(40);
const B = "0x" + "b".repeat(40);

test("normalizarEndereco aceita 0x + 40 hex e recusa o resto", () => {
  assert.equal(R.normalizarEndereco("  0x" + "AB".repeat(20) + " "), "0x" + "ab".repeat(20));
  assert.equal(R.normalizarEndereco("0x123"), null);
  assert.equal(R.normalizarEndereco("abc"), null);
  assert.equal(R.normalizarEndereco(null), null);
});

test("rotuloMoeda e ehXyz tiram o prefixo da dex xyz", () => {
  assert.equal(R.rotuloMoeda("xyz:SP500"), "SP500");
  assert.equal(R.rotuloMoeda("BTC"), "BTC");
  assert.equal(R.ehXyz("xyz:SP500"), true);
  assert.equal(R.ehXyz("BTC"), false);
  assert.equal(R.rotuloMoeda("io:ANTH"), "ANTH");
  assert.equal(R.dexDe("io:ANTH"), "io");
  assert.equal(R.dexDe("BTC"), null);
});

function linha(end, saldo, vlmMes, pnlMes) {
  return { ethAddress: end, accountValue: String(saldo), displayName: null, windowPerformances: [
    ["day", { pnl: "1", roi: "0", vlm: "0" }], ["week", { pnl: "2", roi: "0", vlm: "0" }],
    ["month", { pnl: String(pnlMes || 0), roi: "0", vlm: String(vlmMes) }], ["allTime", { pnl: "4", roi: "0", vlm: "9" }]] };
}

test("escolherBaleias corta quem não operou no mês e ordena por saldo", () => {
  const sistema = linha("0x" + "c".repeat(40), 13e9, 0);
  const r = R.escolherBaleias([linha(A, 1e6, 10), sistema, linha(B, 5e6, 20, 7)], 10);
  assert.deepEqual(r.map(x => x.end), [B, A]);
  assert.equal(r[0].pnl.mes, 7);
  assert.equal(r[0].saldo, 5e6);
  assert.equal(R.escolherBaleias([linha(A, 1, 1), linha(B, 2, 1)], 1).length, 1);
});

function estado(pos) {
  return { assetPositions: pos.map(p => ({ type: "oneWay", position: {
    coin: p.coin, szi: String(p.szi), entryPx: String(p.entrada || 100), positionValue: String(Math.abs(p.szi) * (p.marca || 100)),
    unrealizedPnl: "10", returnOnEquity: "0.5", liquidationPx: p.liq == null ? null : String(p.liq),
    leverage: { type: "cross", value: 10 }, cumFunding: { sinceOpen: "-3" } } })) };
}

test("posicoesDe lê lado, tamanho, valor e liquidação; estado vazio vira lista vazia", () => {
  const p = R.posicoesDe(estado([{ coin: "BTC", szi: -2, liq: 150 }, { coin: "xyz:SP500", szi: 1, liq: null }]), A);
  assert.equal(p.length, 2);
  assert.equal(p[0].lado, "short");
  assert.equal(p[0].tam, 2);
  assert.equal(p[0].valor, 200);
  assert.equal(p[0].liq, 150);
  assert.equal(p[0].funding, 3);
  assert.equal(p[1].liq, null);
  assert.deepEqual(R.posicoesDe(null, A), []);
  assert.deepEqual(R.posicoesDe({ assetPositions: [] }, A), []);
});

test("resumoMercado soma long e short em dólar", () => {
  const ps = [...R.posicoesDe(estado([{ coin: "BTC", szi: 3 }]), A), ...R.posicoesDe(estado([{ coin: "BTC", szi: -1 }]), B)];
  const r = R.resumoMercado(ps, "BTC");
  assert.equal(r.longUsd, 300);
  assert.equal(r.shortUsd, 100);
  assert.equal(r.nLong, 1);
  assert.equal(r.nShort, 1);
  assert.equal(r.pctLong, 75);
  assert.equal(R.resumoMercado([], "ETH").pctLong, null);
});

test("diferencas: sem foto anterior não inventa eventos", () => {
  const depois = { posicoes: R.posicoesDe(estado([{ coin: "BTC", szi: 1 }]), A), marcas: { BTC: 100 } };
  assert.deepEqual(R.diferencas(null, depois, 1000), []);
});

test("diferencas: abriu, aumentou, reduziu, fechou, virou e liquidada", () => {
  const antes = { posicoes: [
    ...R.posicoesDe(estado([{ coin: "BTC", szi: 1 }, { coin: "ETH", szi: 10 }, { coin: "SOL", szi: 5 }]), A),
    ...R.posicoesDe(estado([{ coin: "HYPE", szi: 2 }, { coin: "BTC", szi: -1, liq: 101 }, { coin: "ETH", szi: 1 }]), B)
  ], marcas: {} };
  const depois = { posicoes: [
    ...R.posicoesDe(estado([{ coin: "BTC", szi: 2 }, { coin: "ETH", szi: 5 }, { coin: "DOGE", szi: 7 }]), A),
    ...R.posicoesDe(estado([{ coin: "HYPE", szi: -2 }, { coin: "ETH", szi: 1.02 }]), B)
  ], marcas: { BTC: 100, ETH: 100, SOL: 100, DOGE: 100, HYPE: 100 } };
  const ev = R.diferencas(antes, depois, 5000);
  const tipo = (end, coin) => (ev.find(e => e.end === end && e.coin === coin) || {}).tipo;
  assert.equal(tipo(A, "BTC"), "aumentou");
  assert.equal(tipo(A, "ETH"), "reduziu");
  assert.equal(tipo(A, "SOL"), "fechou");
  assert.equal(tipo(A, "DOGE"), "abriu");
  assert.equal(tipo(B, "HYPE"), "virou");
  assert.equal(tipo(B, "BTC"), "liquidada");
  assert.equal(tipo(B, "ETH"), undefined, "mudança < 5% é ignorada");
  assert.ok(ev.every(e => e.t === 5000));
});

function fill(o) {
  return Object.assign({ coin: "BTC", px: "100", sz: "1", side: "B", dir: "Open Long", closedPnl: "0", fee: "0.1", tid: 1, time: 0 }, o);
}

test("juntarFills tira repetidos por tid e ordena por tempo", () => {
  const r = R.juntarFills([[fill({ tid: 2, time: 20 }), fill({ tid: 1, time: 10 })], [fill({ tid: 2, time: 20 }), fill({ tid: 3, time: 30 })]]);
  assert.deepEqual(r.map(f => f.tid), [1, 2, 3]);
  assert.deepEqual(R.juntarFills([]), []);
});

test("notaBot: muitas ordens 24 h com tamanho repetido parece bot; poucas parece humano", () => {
  const bot = [];
  for (let i = 0; i < 3000; i++) bot.push(fill({ tid: i, time: i * 2000, sz: "0.01" }));
  const nb = R.notaBot(bot);
  assert.equal(nb.faixa, "parece bot");
  assert.ok(nb.nota >= 65);
  assert.ok(nb.motivos.length >= 3);
  const humano = [fill({ tid: 1, time: 0, sz: "1" }), fill({ tid: 2, time: 86400000, sz: "3" }), fill({ tid: 3, time: 2 * 86400000, sz: "2.5" })];
  assert.equal(R.notaBot(humano).faixa, "parece humano");
  assert.equal(R.notaBot([]).faixa, "parece humano");
});

test("marcadores: compra verde embaixo, venda vermelha em cima, só da moeda pedida", () => {
  const m = R.marcadores([fill({ time: 60000, side: "B" }), fill({ time: 120000, side: "A", dir: "Close Long" }), fill({ coin: "ETH" })], "BTC");
  assert.equal(m.length, 2);
  assert.equal(m[0].time, 60);
  assert.equal(m[0].position, "belowBar");
  assert.equal(m[1].position, "aboveBar");
  const v = R.marcadores([fill({ time: 3600000 + 1000 }), fill({ time: 3600000 + 5000, sz: "2" }), fill({ time: 3600000 + 9000, side: "A" })], "BTC", 3600);
  assert.equal(v.length, 2, "uma seta por vela e por lado");
  assert.equal(v[0].time, 3600);
  assert.equal(v.find(x => x.position === "belowBar").n, 2);
  assert.equal(v.find(x => x.position === "belowBar").usd, 300);
});

test("porDia agrupa por dia, moeda e direção com preço médio ponderado", () => {
  const d = 86400000 * 3;
  const r = R.porDia([fill({ tid: 1, time: d, px: "100", sz: "1" }), fill({ tid: 2, time: d + 10, px: "200", sz: "3", closedPnl: "5" }), fill({ tid: 3, time: d + 20, dir: "Close Long", side: "A" })]);
  assert.equal(r.length, 2);
  const abre = r.find(x => x.dir === "Open Long");
  assert.equal(abre.tam, 4);
  assert.equal(abre.precoMedio, 175);
  assert.equal(abre.pnl, 5);
  assert.equal(abre.n, 2);
});

test("compactarFoto e expandirFoto vão e voltam; arquivo vazio vira lista vazia", () => {
  const ps = [...R.posicoesDe(estado([{ coin: "BTC", szi: -2, liq: 150.123456789 }]), A), ...R.posicoesDe(estado([{ coin: "ETH", szi: 1, liq: null }]), B), ...R.posicoesDe(estado([{ coin: "SOL", szi: 3 }]), A)];
  const c = R.compactarFoto(ps);
  assert.deepEqual(c.ends, [A, B]);
  const v = R.expandirFoto(JSON.parse(JSON.stringify(c)));
  assert.equal(v.length, 3);
  assert.equal(v[0].end, A);
  assert.equal(v[0].lado, "short");
  assert.equal(v[0].liq, 150.123);
  assert.equal(v[1].liq, null);
  assert.equal(v[2].coin, "SOL");
  assert.deepEqual(R.expandirFoto(null), []);
});

test("juntarMinhas: une os dois aparelhos, remoção mais nova vence, vazio não apaga", () => {
  const C = "0x" + "c".repeat(40);
  const pc = { itens: [{ end: A, apelido: "a", desde: "2026-12-01", t: 100 }, { end: B, apelido: "", desde: "2026-12-02", t: 200 }], removidos: {} };
  const cel = { itens: [{ end: C, apelido: "c", desde: "2026-12-03", t: 300 }], removidos: { [B]: 250 } };
  const j = R.juntarMinhas(pc, cel);
  assert.deepEqual(j.itens.map((m) => m.end), [A, C]);          // B foi tirada no celular depois de marcada no PC
  assert.equal(j.removidos[B], 250);
  // celular vazio não apaga o PC
  assert.deepEqual(R.juntarMinhas(pc, { itens: [], removidos: {} }).itens.map((m) => m.end), [A, B]);
  // marcar de novo depois de tirar volta a valer
  const devolta = R.juntarMinhas(j, { itens: [{ end: B, apelido: "", desde: "2026-12-04", t: 400 }], removidos: {} });
  assert.deepEqual(devolta.itens.map((m) => m.end), [A, C, B]);
  // apelido editado mais tarde vence; lixo e endereço inválido são ignorados
  const ap = R.juntarMinhas({ itens: [{ end: A, apelido: "velho", t: 1 }] }, { itens: [{ end: A.toUpperCase().replace("0X", "0x"), apelido: "novo", t: 2 }, { end: "0x12" }, null] });
  assert.equal(ap.itens.length, 1);
  assert.equal(ap.itens[0].apelido, "novo");
  assert.deepEqual(R.juntarMinhas(null, undefined), { itens: [], removidos: {} });
});

test("placarPalpite mede o palpite contra o preço de agora", () => {
  const cai = R.placarPalpite({ mercado: "BTC", direcao: "cai", ref: 50000 }, { BTC: 45000 });
  assert.equal(cai.acertando, true);
  assert.equal(Math.round(cai.variacao), -10);
  assert.equal(R.placarPalpite({ mercado: "BTC", direcao: "sobe", ref: 50000 }, { BTC: 45000 }).acertando, false);
  const par = R.placarPalpite({ mercado: "ETH", contra: "BTC", direcao: "cai", ref: 0.03 }, { ETH: 1400, BTC: 50000 });
  assert.equal(par.acertando, true);
  assert.equal(par.atual, 0.028);
  assert.equal(R.placarPalpite({ mercado: "ETH", direcao: "cai", ref: 1 }, {}), null);
  assert.equal(R.placarPalpite({ mercado: "ETH", contra: "BTC", direcao: "cai", ref: 1 }, { ETH: 1 }), null);
});

test("fechamentoNoDia só devolve o dia já encerrado", () => {
  const ini = Date.parse("2026-12-23T00:00:00Z") / 1000;
  const velas = [{ time: ini - 86400, close: 1 }, { time: ini, close: 2 }];
  assert.equal(R.fechamentoNoDia(velas, "2026-12-23", Date.parse("2026-12-24T00:00:01Z")), 2);
  assert.equal(R.fechamentoNoDia(velas, "2026-12-23", Date.parse("2026-12-23T20:00:00Z")), null);
  assert.equal(R.fechamentoNoDia(velas, "2026-12-25", Date.parse("2027-01-01T00:00:00Z")), null);
  assert.equal(R.avaliarPalpite({ direcao: "sobe", ref: 10 }, 12).acertando, true);
});
