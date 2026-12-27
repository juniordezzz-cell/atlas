const test = require("node:test"),
  assert = require("node:assert/strict"),
  C = require("./motor.js");
const dados = (ps) =>
  ps.map((c, i) => ({
    t: i * C.dia,
    c,
    o: c,
    h: c + 1,
    l: c - 1,
    btc: "Alta",
  }));
const calc = (p, o = {}) =>
  C.estudar(dados(p), { min: 80, max: 100, gap: 2, mult: 2, ...o });
test("toques da janela contam pavios nos limites e excluem os dias fora da tela", () => {
  const d = dados([90,79,80,100,101,120,90]);
  const faixa = { min:80, max:100 };
  const r = C.extremos(d,1,5,faixa);
  assert.equal(r.toques,4);
  assert.equal(r.dentro,2);
  const todas = C.extremos(d,0,6,faixa);
  const estudo = C.estudar(d,{...faixa, gap:1, mult:2});
  assert.equal(todas.toques,estudo.toques);
  assert.equal(todas.dentro,estudo.dias);
});
test("extremos visíveis usam pavios, primeira ocorrência e fechamentos das pontas", () => {
  const d = dados([300,100,80,80,120,30]);
  d[2].h = 160;
  const r = C.extremos(d,1,4);
  assert.equal(r.alta,d[2]);
  assert.equal(r.baixa,d[2]);
  assert.equal(r.variacao,120/100-1);
});
test("ano da visita usa entrada UTC e respeita prazos incompletos", () => {
  const d = dados([90,180,...Array(180).fill(120),90,180]);
  d.forEach(v=>{v.t+=Date.UTC(2023,11,31)});
  const r = C.estudar(d,{min:80,max:100,gap:2,mult:2});
  const anos = C.porAno(d,r.visitas);
  assert.deepEqual(anos.map(a=>[a.ano,a.n,a.prazos[0].acertos,a.prazos[0].n]),
    [[2023,1,1,1],[2024,1,0,0]]);
});
test("reentrada usa fechamentos consecutivos fora antes dos filtros de entrada", () => {
  assert.equal(calc([79,101]).reentrada,null);
  assert.equal(calc([90]).reentrada,null);
  assert.deepEqual(calc([90,101],{lado:"Cima"}).reentrada,{ultimo:0,fora:1,faltam:1});
  assert.deepEqual(calc([90,101,79]).reentrada,{ultimo:0,fora:2,faltam:0});
  assert.equal(calc([90,101,90]).total,1);
  assert.equal(calc([90,101,79,90]).total,2);
});
test("separa pavios, fechamentos e reentradas após exatamente N dias", () => {
  const r = calc([101, 100, 79, 80, 70, 70, 90, 180]);
  assert.deepEqual([r.toques, r.dias, r.total], [5, 3, 2]);
  assert.deepEqual(
    r.visitas.map((v) => v.origem),
    ["Cima", "Baixo"],
  );
  assert.equal(r.visitas[0].j, null);
  assert.equal(r.visitas[1].espera, 1);
  assert.equal(calc([101, 100, 79, 80], { lado: "Baixo" }).visitas.length, 0);
});
test("queda inclui o candle do alvo e exclui o da entrada", () => {
  const v = calc([90, 75, 179, 180, 20]).visitas[0];
  assert.equal(v.queda, 74 / 90 - 1);
  assert.equal(v.espera, 3);
  assert.equal(calc([90, 180]).visitas[0].queda, 0);
});
test("prazo completo, inclusive o último dia", () => {
  const a = [80, ...Array(179).fill(110), 160];
  assert.equal(calc(a).prazos[0].acertos, 1);
  assert.equal(calc(a.slice(1)).prazos[0].n, 0);
  assert.equal(calc([80, 160]).prazos[0].n, 0);
  assert.equal(calc([80, ...Array(180).fill(110)]).prazos[0].n, 1);
});
test("BTC usa 230 fechamentos sem consultar o futuro", () => {
  const b = dados(Array.from({ length: 230 }, (_, i) => i + 5));
  assert.deepEqual([...C.regimes(b).values()], ["Alta"]);
  assert.deepEqual(
    [...C.regimes(dados(b.map((v) => v.c).reverse())).values()],
    ["Baixa"],
  );
  assert.equal(calc([80, 90], { regime: "Baixa" }).mediana, null);
});
test("exclui dia aberto, rejeita lacunas e limites invertidos", () => {
  assert.equal(C.fechadas(dados([80, 81]), C.dia).length, 1);
  assert.throws(() =>
    C.fechadas(dados([80, 81, 82]).filter((_, i) => i !== 1)),
  );
  assert.throws(() => calc([80], { min: 101 }));
});
test("diagnóstico identifica o intervalo exato em UTC e rejeita datas repetidas", () => {
  const a = dados([80,81,82,83]);
  assert.throws(() => C.fechadas([a[0],a[3]]), /2 candles de 02\/01\/1970 a 03\/01\/1970/);
  assert.throws(() => C.fechadas([a[0],a[2]]), /Falta o candle de 02\/01\/1970/);
  assert.throws(() => C.fechadas([a[0],a[0]]), /repetida/);
  assert.throws(() => C.fechadas([{...a[0], t:1}]), C.HistoricoInvalido);
  assert.throws(() => C.fechadas([{...a[0], h:Infinity}]), /Preço inválido/);
  assert.equal(C.fechadas([a[0],{...a[1],h:Infinity}],C.dia).length,1);
});
test("marca a primeira mínima empatada e ignora o período depois do alvo", () => {
  assert.equal(calc([90,70,70,180,40]).visitas[0].diaQueda,1);
  assert.equal(calc([90,180]).visitas[0].diaQueda,null);
  assert.equal(calc([90]).visitas[0].diaQueda,null);
  const d = dados([90,180]);
  d[1].l = 65;
  assert.equal(C.estudar(d,{min:80,max:100,gap:7,mult:2}).visitas[0].diaQueda,1);
});
test("a retomada começa na pior mínima mesmo se houve recuperação antes", () => {
  const a = calc([90,75,91,60,65,90,180]).visitas[0];
  assert.equal(a.diaQueda,3);
  assert.equal(a.retomada,5);
  assert.equal(calc([90,75,91,60,65]).visitas[0].retomada,null);
  assert.equal(calc([90,90,98]).visitas[0].retomada,1);
  assert.equal(calc([90,105,115]).visitas[0].retomada,null);
});
test("dias consecutivos distinguem pausas, empates, reentradas e encerramento", () => {
  const r = calc([80,100,101,90,91,110,111,80,90,100,120,95]);
  assert.deepEqual(r.visitas.map(v=>[v.dias,v.recorde,v.inicioRecorde]),[[4,2,0],[4,3,7]]);
  assert.equal(r.atual.seguidos,1);
  assert.equal(calc([80,90,101]).atual,null);
});
test("concentração preserva acertos simultâneos e exclui o 91º dia", () => {
  const agrupar = a => C.concentracao(a.map(j => ({j})));
  assert.equal(agrupar([null, 2]), null);
  assert.deepEqual(agrupar([91, 1, null, 1, 90]), { n:3, de:1, ate:90, datas:3 });
  assert.deepEqual(agrupar([2, 2, 93, 93]), { n:2, de:2, ate:2, datas:2 });
});
test("espera adicional parte do mesmo dia e conserva a meta de cada entrada", () => {
  const op = {min:80,max:100,gap:2,mult:2};
  const analisar = ps => {
    const d=dados(ps);
    return C.restante(d,C.estudar(d,op),op);
  };
  const r=analisar([80,84,90,160,180,95,190,90,120,130,92,96,93]);
  assert.equal(r.idade,2);
  assert.deepEqual(r.casos.map(c=>[c.alvo,c.restante]),[[160,1]]);
  assert.equal(r.prazos[0].n,0);
  assert.equal(analisar([90,180,90]).atingiu,true);
  assert.equal(analisar([90,110]),null);
  const aberto=analisar([90,89,...Array(90).fill(105),95,93]);
  assert.equal(aberto.casos[0].restante,null);
  assert.deepEqual(aberto.prazos[0],{h:90,n:1,k:0});
});
