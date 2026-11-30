/* Contas do Simulador de Pool (17/11/2026): teste no histórico e inversão
   da ordem dos tokens. Roda com: node --test Ferramentas/scanner-pools/*.test.cjs */
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const vm = require("vm");
const TNF = require("../_comum/calculos.js").tempoNaFaixa;

function carregar() {
  const ctx = { window: {}, document: { getElementById: () => null }, console };
  ctx.window.window = ctx.window;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(__dirname + "/simulador.js", "utf8"), ctx);
  return ctx.window.SimuladorPool;
}
function dias(n, preco, vol) {
  return Array.from({ length: n }, (_, i) => ({ t: i * 864e5, o: preco, h: preco, l: preco, c: preco, bu: preco, qu: 1, vol }));
}

test("preço parado dentro da faixa: sem perda e taxa = taxa × volume × fatia", () => {
  const S = carregar();
  const p = { tvl: 1e6, fee: 0.3 };
  const d = { base: "SOL", quote: "USDC", linhas: dias(31, 100, 200000) };
  const t = S._testar(p, d, 90, 110, 1000, 30);
  const ef = 1 / (1 - Math.pow(90 / 110, 1 / 4));
  const esperado = 30 * 0.003 * 200000 * (1000 * ef / 1e6);
  assert.ok(Math.abs(t.semTaxa - 1000) < 1e-6, "sem troca de tokens com o preço parado");
  assert.ok(Math.abs(t.segurar - 1000) < 1e-6);
  assert.ok(Math.abs(t.taxas - esperado) < 1e-6, `taxas ${t.taxas} vs ${esperado}`);
  assert.strictEqual(t.dentro, 1);
});

test("preço fora da faixa: não rende taxa", () => {
  const S = carregar();
  const d = { base: "SOL", quote: "USDC", linhas: dias(31, 100, 200000).map((x, i) => i ? { ...x, o: 150, h: 150, l: 150, c: 150, bu: 150 } : x) };
  const t = S._testar({ tvl: 1e6, fee: 0.3 }, d, 90, 110, 1000, 30);
  assert.strictEqual(t.taxas, 0);
  assert.strictEqual(t.saida, "acima");
  assert.ok(t.semTaxa < t.segurar, "acima da faixa, a pool vira toda USDC e perde a alta");
});

test("a fatia nas taxas nunca passa de 100% do volume", () => {
  const S = carregar();
  const d = { base: "SOL", quote: "USDC", linhas: dias(8, 100, 1000) };
  const t = S._testar({ tvl: 10, fee: 1 }, d, 99, 101, 1e6, 7);
  assert.ok(t.taxas <= 7 * 0.01 * 1000 + 1e-9);
});

test("inverter troca base e cotação sem mudar o valor em dólar", () => {
  const S = carregar();
  const d = { base: "USDC", quote: "SOL", linhas: [{ t: 0, o: 0.01, h: 0.0125, l: 0.008, c: 0.01, bu: 1, qu: 100, vol: 5 }] };
  const r = S._inverter(d);
  assert.strictEqual(r.base, "SOL");
  assert.strictEqual(r.linhas[0].c, 100);
  assert.strictEqual(r.linhas[0].h, 125);
  assert.strictEqual(r.linhas[0].l, 80);
  assert.strictEqual(r.linhas[0].bu, 100);
});

test("tokens do par tiram a taxa do nome e tratam WETH como ETH", () => {
  const S = carregar();
  assert.deepStrictEqual(Array.from(S._tokens({ pool: "WETH/USDC 0.05%" })), ["ETH", "USDC"]);
  assert.deepStrictEqual(Array.from(S._tokens({ pool: "SOL-USDC" })), ["SOL", "USDC"]);
});

/* Tempo na faixa (29/11/2026): o exemplo do dono, SPCX 160 dias entre 120 e 180 com ~20 abaixo */
function fechamentos(lista) { return lista.map((c, i) => ({ t: i * 864e5, o: c, h: c, l: c, c })); }

test("tempo na faixa: 160 dias com 20 abaixo dá 140 dentro e 1 saída", () => {
  const S = carregar();
  const precos = [].concat(Array(60).fill(150), Array(20).fill(110), Array(80).fill(140));
  const r = TNF(fechamentos(precos), 120, 180, 1);
  assert.strictEqual(r.dias, 160);
  assert.strictEqual(r.dentro, 140);
  assert.strictEqual(r.abaixo, 20);
  assert.strictEqual(r.acima, 0);
  assert.strictEqual(r.saidas, 1);
  assert.strictEqual(r.maiorSeguido, 80);
  assert.strictEqual(r.agora, "dentro");
  assert.strictEqual(r.haQuanto, 80);
});

test("tempo na faixa: conta saídas por cima e por baixo e o estado de agora", () => {
  const S = carregar();
  const r = TNF(fechamentos([100, 200, 100, 50, 50, 100, 300, 300]), 80, 150, 1);
  assert.strictEqual(r.saidas, 3);
  assert.strictEqual(r.acima, 3);
  assert.strictEqual(r.abaixo, 2);
  assert.strictEqual(r.agora, "acima");
  assert.strictEqual(r.haQuanto, 2);
  assert.strictEqual(r.maiorSeguido, 1);
});

test("tempo na faixa: velas por hora viram dias e faixa inválida não conta", () => {
  const S = carregar();
  const r = TNF(fechamentos(Array(48).fill(10)), 5, 15, 24);
  assert.strictEqual(r.dias, 2);
  assert.strictEqual(r.dentro, 2);
  assert.strictEqual(TNF(fechamentos([1, 2, 3]), 5, 4, 1), null);
});

test("faixa guardada: a de SOL/USDC volta invertida numa pool USDC/SOL", () => {
  const S = carregar();
  const f = { "SOL/USDC": { a: 60, b: 120 } };
  assert.deepStrictEqual({ ...S._faixaGuardada({ base: "SOL", quote: "USDC" }, f) }, { a: 60, b: 120 });
  const inv = S._faixaGuardada({ base: "USDC", quote: "SOL" }, f);
  assert.ok(Math.abs(inv.a * 120 - 1) < 1e-5 && Math.abs(inv.b * 60 - 1) < 1e-5, "inverte com 6 algarismos");
  assert.strictEqual(S._faixaGuardada({ base: "ETH", quote: "USDC" }, f), null);
});

test("semanal: junta as velas diárias em semanas que começam na segunda", () => {
  const S = carregar();
  const seg = Date.UTC(2026, 10, 2); // segunda, 02/11/2026
  const ls = Array.from({ length: 10 }, (_, i) => ({ t: seg + i * 864e5, o: 10 + i, h: 20 + i, l: 5 + i, c: 11 + i, bu: 11 + i, qu: 1, vol: 100 }));
  const w = S._semanal(ls);
  assert.strictEqual(w.length, 2);
  assert.strictEqual(w[0].t, seg);
  assert.strictEqual(w[0].o, 10);
  assert.strictEqual(w[0].c, 17);
  assert.strictEqual(w[0].h, 26);
  assert.strictEqual(w[0].l, 5);
  assert.strictEqual(w[0].vol, 700);
  assert.strictEqual(w[1].t, seg + 7 * 864e5);
  assert.strictEqual(w[1].vol, 300);
});

test("tempo na faixa no semanal: cada vela vale 7 dias", () => {
  const r = TNF(fechamentos([10, 10, 30, 10]), 5, 20, 1 / 7);
  assert.strictEqual(r.dias, 28);
  assert.strictEqual(r.dentro, 21);
  assert.strictEqual(r.acima, 7);
});
