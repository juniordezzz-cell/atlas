const test = require("node:test"),
  assert = require("node:assert/strict"),
  C = require("./motor.js"),
  P = require("./projecao.js");
const serie = (ps) =>
  ps.map((c, i) => ({ t: i * C.dia, c, l: c, h: c, o: c, btc: "Alta", v: 10 }));
const o = { min: 80, max: 100, gap: 1, mult: 2 };
const cfg = { base: 90, perda: 0.3, h: 2, modo: "all", limiar: 0 };
const sim = (d, c = {}) => P.analisar(d, C.estudar(d, o), o, { ...cfg, ...c });
test("comparação direta mantém só cortes em comum e inclui erros zero", () => {
  const linhas = [
    {geral:0,sim:0.5}, {geral:0.25,sim:0}, {geral:0,sim:0},
    {geral:1,sim:null}, {geral:null,sim:1},
  ];
  assert.deepEqual(P.cortesComuns(linhas), {
    n:3, geral:1, sim:1, empates:1, erroGeral:0.25/3, erroSim:0.5/3,
  });
  assert.equal(P.cortesComuns(linhas.slice(3)).erroGeral,null);
});
test("faixa realizada ignora corte, inclui fronteiras e limita ao período revelado", () => {
  const faixas = Array.from({length:6}, (_, i) => [0, 80+i, 90+i, 100+i, 110+i]);
  const real = serie([90,81,102,82,105]);
  assert.deepEqual(P.avaliarFaixa(faixas,real), {dias:4, abaixo:1, dentro:2, acima:1});
  assert.equal(P.avaliarFaixa([],real), null);
  assert.equal(P.avaliarFaixa(faixas,real.slice(0,1)), null);
});
test("cursor distingue toque por fechamento e permanência com amostra fixa", () => {
  const d = serie([90,180,120,90,120,180,90,110,120,90,180]);
  const r = sim(d, {base:180});
  const dia = k => P.alvoNoDia(d,r.completos,r.m,k);
  assert.deepEqual(dia(1), { atingiram:1, noDia:1, n:3 });
  assert.deepEqual(dia(2), { atingiram:2, noDia:1, n:3 });
  assert.equal(dia(2).atingiram,r.atingiram);
  assert.equal(dia(2).noDia,r.noFim);
});
test("tempo até o alvo exclui insucessos e acertos em janelas incompletas", () => {
  const r = sim(serie([90,180,120,90,120,180,90,110,120,90,180]), { base: 180 });
  assert.equal(r.lista.filter(a => a.hit).length, 3);
  assert.deepEqual(P.tempoAteAlvo(r.completos), { n: 2, media: 1.5, mediana: 1.5 });
  assert.deepEqual(P.tempoAteAlvo([{hit:false,tempo:2}]), { n: 0, media: null, mediana: null });
});
test("Kaplan–Meier inclui censura e processa empates antes da saída", () => {
  const a = P.km([
    { tempo: 2, hit: false },
    { tempo: 2, hit: true },
    { tempo: 4, hit: true },
    { tempo: 5, hit: false },
  ]);
  assert.deepEqual(
    a.map((v) => [v.t, v.risco, v.p]),
    [
      [2, 4, 0.25],
      [4, 2, 0.625],
      [5, 1, 0.625],
    ],
  );
});
test("tempo médio, mediano, menor e maior", () => {
  const s = C.estudar(
    serie([90, 180, 90, 120, 180, 90, 110, 110, 110, 180]),
    o,
  );
  assert.deepEqual([s.media, s.mediana, s.menor, s.maior], [7 / 3, 2, 1, 4]);
});
test("mesmo candle prioriza a mínima, alvo ainda confirmado pelo fechamento", () => {
  const d = serie([90, 180]);
  d[1].l = 60;
  assert.equal(P.risco(d, 0, 2, 1, 0.3), "perda");
  assert.equal(P.evento(d, 0, 2, 1).hit, true);
  assert.equal(P.risco(serie([90, 180, 40]), 0, 2, 2, 0.3), "alvo");
  assert.equal(P.risco(serie([90, 120]), 0, 2, 1, 0.3), "nenhum");
});
test("sem sobreposição usa janelas que não compartilham o dia final", () => {
  assert.deepEqual(
    P.separar(
      [0, 1, 2, 3, 4, 6].map((i) => ({ i })),
      2,
    ).map((v) => v.i),
    [0, 3, 6],
  );
});
test("corte exclui visita atual, admite poucos casos mas não publica percentis", () => {
  const d = serie([90, 180, 120, 90, 110, 90]);
  const r = sim(d);
  assert.equal(r.lista.length, 2);
  assert.equal(r.faixas.length, 0);
  assert.equal(r.contagem.alvo, 1);
  assert.equal(r.contagem.nenhum, 1);
  assert.deepEqual(r.datas, [null, null, null]);
});
test("alterar o futuro não interfere no corte e a trajetória parte do último fechamento", () => {
  const ps = [...Array(6).fill([80, 160, 120]).flat(), 90];
  const dados = serie(ps.concat([40, 50, 60])),
    n = ps.length;
  const antes = sim(dados.slice(0, n));
  dados[n].c = 500;
  assert.deepEqual(antes, sim(dados.slice(0, n)));
  assert.deepEqual(
    antes.faixas.map((f) => f[2]),
    [90, 180, 135],
  );
  assert.deepEqual(antes.datas, [1, 1, 1]);
});
test("semelhantes exige a mesma idade e descarta quem saiu antes", () => {
  const d = serie([90, 110, 90, 90, 120, 90, 90]);
  const r = sim(d, { modo: "sim" });
  assert.deepEqual(
    r.todos.map((v) => v.i),
    [3],
  );
  assert.equal(r.idade, 1);
});
test("preço de compra muda o retorno necessário e não o preço inicial do caminho", () => {
  const r = sim(serie([90, 150, 140, 90]), { base: 70 });
  assert.equal(r.alvo, 140);
  assert.equal(r.caminhos[0].valores[0], 90);
  assert.equal(r.contagem.alvo, 1);
});
test("cobertura mede os pesos em comum e só filtra semelhantes", () => {
  const d = serie([90, ...Array(99).fill(180), 90]);
  const opts = { modo: "sim", cobertura: 65 };
  const r = sim(d, opts);
  assert.equal(r.lista[0].peso, 65);
  assert.equal(r.matriz[0].celulas[0].n, 1);
  const sem = sim(d, { ...opts, cobertura: 80 });
  assert.deepEqual(sem.triagem, { anteriores:1, naFaixa:1, cobertura:0, similares:0 });
  assert.deepEqual(r.triagem, { anteriores:1, naFaixa:1, cobertura:1, similares:1 });
  assert.equal(sim(d).triagem, null);
  assert.equal(sem.lista.length, 0);
  assert.equal(sem.matriz[0].celulas[0].n, 0);
  assert.deepEqual(sim(d, { cobertura: 100 }), sim(d));
});
test("filtra regime e normaliza pesos sem sentimento ou volume", () => {
  const d = serie([90, 120, 90, 170, 90]);
  d[0].btc = "Baixa";
  assert.deepEqual(
    sim(d, { modo: "btc" }).lista.map((a) => a.i),
    [2],
  );
  const p = [90, -0.1, "Alta", null, 1, null, null, null];
  assert.deepEqual(P.comparar(p, p), { score: 1, peso: 60 });
});
test("matriz compartilha máximos de fechamento e pode ser omitida fora de Risco", () => {
  const d = serie([90, 225, ...Array(89).fill(115), 360, ...Array(89).fill(115)]);
  d[2].h = 500;
  const r = sim(d);
  assert.deepEqual(r.matriz.map(l => l.celulas.find(c=>c.h===90).k), [1,1,1,1,0,0]);
  assert.deepEqual(r.matriz.map(l => l.celulas.find(c=>c.h===180).k), [1,1,1,1,1,1]);
  assert.deepEqual(sim(d, { matriz: false }), { ...r, matriz: [] });
});
test("matriz converte meta fixa pelo corte e evita duplicar metas existentes", () => {
  const d = serie([90,171,...Array(89).fill(120),90]);
  const r = sim(d,{base:75,alvoFixo:171});
  assert.equal(r.matriz.length,7);
  assert.equal(r.matriz[0].fixo,true);
  assert.equal(r.matriz[0].celulas[0].k,1);
  const dupla = sim(d,{alvoFixo:180});
  assert.equal(dupla.matriz.length,6);
  assert.equal(dupla.matriz[2].fixo,true);
  assert.equal(dupla.matriz[2].celulas[0].k,0);
});
test("matriz usa prazos completos e respeita o último dia", () => {
  const r = sim(serie([90, ...Array(89).fill(120), 180, 90]));
  assert.equal(r.matriz[2].celulas.find(c=>c.h===90).k, 1);
  assert.equal(r.matriz[2].celulas.find(c=>c.h===180).n, 0);
});
test("matriz inclui o prazo escolhido uma única vez em ordem crescente", () => {
  const d = serie([90,...Array(119).fill(120),180,90]);
  const linha = sim(d,{h:120}).matriz[2].celulas;
  assert.deepEqual(linha.map(c=>c.h),[90,120,180,365,730,1095]);
  assert.equal(linha[0].k,0);
  assert.equal(linha[1].k,1);
  assert.equal(sim(d,{h:180}).matriz[2].celulas.length,5);
});
test("validação repete cortes sem alterar a série e com benchmark de preço constante", () => {
  const d = serie([...Array(660)].map((_, i) => (i % 3 === 0 ? 90 : 140)));
  const antes = JSON.stringify(d);
  const linhas = P.validar(d, o, 30, C);
  assert.equal(linhas.length, 9);
  assert.equal(linhas[0].estavel, 0);
  for (const [modo, campo] of [["all","geral"],["sim","sim"]]) {
    const treino = d.slice(0,-30);
    const base = treino.at(-1).c;
    const op = {...o,min:base*0.9,max:base*1.1};
    const r = P.analisar(treino,C.estudar(treino,op),op,{...cfg,h:30,modo,limiar:0.6,base});
    assert.equal(linhas[0][campo],Math.abs(r.faixas[30][2]/d.at(-1).c-1));
  }
  assert.equal(JSON.stringify(d), antes);
});
test("matriz conserva a amostra do corte ao alternar entre entrada e fechamento", () => {
  const d = serie([80,100,...Array(90).fill(115),90,91]);
  const op = {...o,mult:1.25};
  const estudo = C.estudar(d,op);
  const calcular = entrada => P.analisar(d,estudo,op,{...cfg,modo:"sim",entrada,base:entrada?90:91});
  const daEntrada=calcular(true), doCorte=calcular(false);
  assert.equal(daEntrada.lista.length,0);
  assert.equal(doCorte.lista.length,1);
  assert.equal(daEntrada.matriz[0].celulas[0].n,1);
  assert.deepEqual(daEntrada.matriz,doCorte.matriz);
});
test("a curva para no último grupo com três casos e conserva encerramentos", () => {
  const casos = [1, 2, 2, 3, 4].map((tempo, i) => ({tempo, hit: i !== 1}));
  const pontos = P.km(casos);
  assert.deepEqual(pontos.map(a => a.exibir), [true, true, false, false]);
  assert.equal(pontos[1].encerrados, 1);
  assert.equal(pontos[1].eventos, 1);
  assert.equal(pontos.at(-1).p, 1);
  assert.ok(P.km(casos.slice(1)).every(a => !a.exibir));
});
test("validação compara somente datas em comum e preserva erros zero", () => {
  const linhas = [
    {estavel: 0.25, geral: 0, sim: null},
    {estavel: 0.5, geral: 0.5, sim: 0.75},
    {estavel: 7, geral: null, sim: null},
  ];
  assert.deepEqual(P.compararErros(linhas, "geral"), {
    n: 2, melhor: 1, igual: 1, modelo: 0.25, constante: 0.375,
  });
  assert.equal(P.compararErros(linhas, "sim").constante, 0.5);
  assert.equal(P.compararErros([], "sim").modelo, null);
});
test("distingue atingir o alvo de fechar no alvo ao fim do prazo", () => {
  const d = serie([90, 180, 115, 90, 110, 180, 90, 185]);
  const r = sim(d, {base:185});
  assert.equal(r.lista.length, 3);
  assert.equal(r.completos.length, 2);
  assert.equal(r.atingiram, 2);
  assert.equal(r.noFim, 1);
  const parcial = sim(serie([90, 185]), {base:185});
  assert.equal(parcial.atingiram, 0);
  assert.equal(parcial.noFim, 0);
});
test("cinco percentis preservam a interpolação e a ordem das trajetórias", () => {
  const d = serie([90,180,110,90,120,130,90,170,150,90,130,110,90,140,160,90]);
  const r = sim(d);
  assert.deepEqual(r.faixas[1], [124,130,140,170,176]);
  assert.deepEqual(r.caminhos.map(c=>c.valores[1]),[180,120,170,130,140]);
  assert.equal(P.quantil([],0.5),null);
});
test("a decomposição exclui dados ausentes e reconstrói a nota", () => {
  const a = [95,-.2,"Alta",.15,20,null,.05,1];
  const b = [96,-.3,"Baixa",.05,25,55,.04,1.1];
  const {score, peso} = P.comparar(a,b);
  const linhas = P.fatores(a,b);
  assert.equal(peso,90);
  assert.equal(linhas[5].proximidade,null);
  assert.equal(linhas[2].proximidade,0);
  assert.equal(linhas.reduce((s,f)=>s+f.peso*(f.proximidade??0),0)/peso,score);
  assert.deepEqual(P.comparar([],[]),{peso:0,score:null});
});
test("volta à base pode ocorrer no mesmo candle, sem alvo ou fora do prazo", () => {
  const d = serie([100,200,60, 100,70,100, 100,60,80, 100,200,50]);
  d[1].l = 70;
  const completos = [0,3,6,9].map(i=>({i,...P.evento(d,i,2,2)}));
  const r = P.retornoAposQueda(d,completos,0.3);
  assert.deepEqual(r.casos, [
    {i:0,queda:1,volta:1,alvo:1},
    {i:3,queda:4,volta:5,alvo:null},
    {i:6,queda:7,volta:null,alvo:null},
  ]);
  assert.equal(r.voltaram,2);
  assert.equal(r.mediana,0.5);
  assert.equal(P.retornoAposQueda(d,completos,0.5).mediana,null);
});
test("compara limiares, incluindo quedas exatas e recuperação no prazo", () => {
  const casos = [
    {queda: 90/100-1, hit: true},
    {queda: -.35, hit: false},
    {queda: -.5, hit: true},
    {queda: 0, hit: false},
  ];
  assert.deepEqual(P.porQueda(casos,.1),{perda:3,alvo:0,nenhum:1,recuperou:2});
  assert.deepEqual(P.porQueda(casos,.4),{perda:1,alvo:1,nenhum:2,recuperou:1});
  for (const p of [.1,.2,.3,.4,.5]) {
    const a=P.porQueda(casos,p);
    assert.equal(a.perda+a.alvo+a.nenhum,casos.length);
    assert.equal(a.alvo+a.recuperou,2);
  }
});
test("um alvo fixo usa o fechamento do corte para medir a alta necessária", () => {
  const d = serie([90, 180, 120, 95]);
  const r = sim(d, {base: 94, alvoFixo: 188.5});
  assert.equal(r.alvo, 188.5);
  assert.equal(r.m, 188.5/95);
  assert.equal(r.atingiram, 1);
});
test("comparação de sobreposição mantém o prazo e só considera janelas completas", () => {
  const d = serie([90,120,90,180,90,130,110,100,90]);
  const r = sim(d,{h:3});
  const unico = sim(d,{h:3,unicos:true});
  assert.deepEqual(r.amostras,unico.amostras);
  assert.deepEqual(r.amostras.map(a=>[a.k,a.n]),[[2,3],[1,2]]);
  assert.equal(unico.atingiram,unico.amostras[1].k);
  assert.equal(r.amostras[0].n,r.completos.length);
  assert.ok(r.amostras[0].lo<2/3 && r.amostras[0].hi>2/3);
});
