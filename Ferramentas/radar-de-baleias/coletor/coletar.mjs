/* ============================================================
   ATLAS · Radar de Baleias · coletor (04/12/2026)

   Uso:  node coletar.mjs <pastaSaida> [pastaAnterior]
         RADAR_MAX=40 limita o número de carteiras (teste local).

   1. Baixa o leaderboard público (39 MB) e escolhe ~2.000 baleias.
   2. Lê as posições de cada uma na dex principal e na xyz.
   3. Compara com a foto anterior (pastaAnterior/posicoes.json) e
      gera os movimentos.
   4. Grava baleias.json, posicoes.json e movimentos.json.

   Roda no GitHub Actions (.github/workflows/radar-baleias.yml) e
   publica na branch radar-dados. Limite da API: 1.200 de peso por
   minuto por IP; clearinghouseState pesa 2 → até ~600 por minuto.
   ============================================================ */
import { createRequire } from "node:module";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const require = createRequire(import.meta.url);
const R = require("../radar.js");

const INFO = "https://api.hyperliquid.xyz/info";
const LEADERBOARD = "https://stats-data.hyperliquid.xyz/Mainnet/leaderboard";
const MAX = Number(process.env.RADAR_MAX) || 2000;
const DIAS_MOVIMENTOS = 7, MAX_EVENTOS = 3000;
const MERCADOS_FIXOS = ["BTC", "ETH", "SOL", "HYPE"];
const MIN_POSICAO = 10000;   // US$: abaixo disso não entra na foto (filtro mínimo da tela)
const MIN_EVENTO = 50000;    // US$: movimento menor que isso não entra no feed

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function infoBruto(corpo, tentativas = 4) {
  for (let i = 0; i < tentativas; i++) {
    try {
      await vez();
      const r = await fetch(INFO, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo), signal: AbortSignal.timeout(20000) });
      if (r.status === 429) { await esperar(20000); continue; }
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } catch (e) {
      if (i === tentativas - 1) throw e;
      await esperar(3000 * (i + 1));
    }
  }
  throw new Error("429 persistente");
}

async function lerJson(arq) {
  try { return JSON.parse(await readFile(arq, "utf8")); } catch { return null; }
}

/* Ritmo: 6 trabalhadores em paralelo, mas cada pedido só sai 130 ms
   depois do anterior (~7,7 pedidos/s = ~920 de peso/min, abaixo dos
   1.200). Medido em 04/12: cada pedido leva ~0,5 s, então em série
   2.000 carteiras levariam mais de 30 min. */
const INTERVALO_MS = 130, TRABALHADORES = 6;
let proximaSaida = 0;
async function vez() {
  const agora = Date.now();
  const minha = Math.max(agora, proximaSaida);
  proximaSaida = minha + INTERVALO_MS;
  if (minha > agora) await esperar(minha - agora);
}

const info = infoBruto;

async function emRitmo(itens, fn) {
  const out = new Array(itens.length);
  let i = 0;
  async function trabalhador() {
    while (i < itens.length) { const k = i++; out[k] = await fn(itens[k], k); }
  }
  await Promise.all(Array.from({ length: TRABALHADORES }, trabalhador));
  return out;
}

function soMarcasUsadas(marcas, posicoes) {
  const m = {};
  for (const p of posicoes) if (marcas[p.coin] != null) m[p.coin] = marcas[p.coin];
  for (const c of MERCADOS_FIXOS) if (marcas[c] != null) m[c] = marcas[c];
  return m;
}

async function main() {
  const [saida, anterior] = process.argv.slice(2);
  if (!saida) { console.error("uso: node coletar.mjs <pastaSaida> [pastaAnterior]"); process.exit(2); }
  const agora = Date.now();

  console.log("leaderboard…");
  const lb = await (await fetch(LEADERBOARD, { signal: AbortSignal.timeout(120000) })).json();
  const baleias = R.escolherBaleias(lb.leaderboardRows || [], MAX);
  console.log("baleias:", baleias.length);

  const [midsPrincipal, midsXyz] = await Promise.all([info({ type: "allMids" }), info({ type: "allMids", dex: "xyz" })]);
  const marcas = {};
  for (const [k, v] of Object.entries({ ...midsPrincipal, ...midsXyz })) if (!k.startsWith("@")) marcas[k] = Number(v);

  let falhas = 0;
  const posicoes = (await emRitmo(baleias, async (b, i) => {
    if (i % 200 === 0) console.log("posições", i, "/", baleias.length);
    try {
      const principal = await info({ type: "clearinghouseState", user: b.end });
      const xyz = await info({ type: "clearinghouseState", user: b.end, dex: "xyz" });
      return [...R.posicoesDe(principal, b.end), ...R.posicoesDe(xyz, b.end)];
    } catch (e) { falhas++; return null; }
  })).filter(Boolean).flat().filter((p) => p.valor >= MIN_POSICAO);
  console.log("posições abertas:", posicoes.length, "falhas:", falhas);
  if (baleias.length && falhas > baleias.length * 0.3) throw new Error("falhas demais: " + falhas + " — não publica foto incompleta");

  const brutoAnterior = anterior ? await lerJson(path.join(anterior, "posicoes.json")) : null;
  const fotoAnterior = brutoAnterior && brutoAnterior.foto ? { posicoes: R.expandirFoto(brutoAnterior.foto), marcas: brutoAnterior.marcas || {} } : null;
  const movAnterior = anterior ? await lerJson(path.join(anterior, "movimentos.json")) : null;
  const novos = R.diferencas(fotoAnterior, { posicoes, marcas }, agora).filter((e) => e.valor >= MIN_EVENTO);
  const corte = agora - DIAS_MOVIMENTOS * 86400000;
  const eventos = [...novos, ...((movAnterior && movAnterior.eventos) || [])].filter((e) => e.t >= corte).slice(0, MAX_EVENTOS);
  console.log("movimentos novos:", novos.length, "no arquivo:", eventos.length);

  const resumo = R.resumoTodos(posicoes);
  for (const c of MERCADOS_FIXOS) if (!resumo.some((r) => r.coin === c)) resumo.push(R.resumoMercado([], c));

  await mkdir(saida, { recursive: true });
  const geradoEm = new Date(agora).toISOString();
  await writeFile(path.join(saida, "baleias.json"), JSON.stringify({ geradoEm, baleias }));
  await writeFile(path.join(saida, "posicoes.json"), JSON.stringify({ geradoEm, foto: R.compactarFoto(posicoes), resumo, marcas: soMarcasUsadas(marcas, posicoes) }));
  await writeFile(path.join(saida, "movimentos.json"), JSON.stringify({ geradoEm, eventos }));
  console.log("ok", geradoEm);
}

main().catch((e) => { console.error(e); process.exit(1); });
