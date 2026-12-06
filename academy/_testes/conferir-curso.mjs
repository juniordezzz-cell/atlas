// Conferidor dos cursos no formato do Curso 1 (06/12/2026).
// Uso:  node academy/_testes/conferir-curso.mjs <pasta-do-curso>      (dados)
//       node academy/_testes/conferir-curso.mjs --html                  (camadas)
// Carrega os scripts de dados na ordem do index.html do curso, num "navegador"
// falso mínimo, e confere o padrão: exemplo, mini glossário, figura ou quadro,
// fontes existentes e camadas válidas. Sai com código 1 se houver falha.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const CAMADAS = ['entender', 'fazer', 'aprofundar'];
const VISUAIS = ['figure', 'scene', 'interactive'];

function elFalso() {
  const e = { style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    setAttribute() {}, getAttribute() { return null; }, appendChild(c) { return c; }, append() {}, addEventListener() {},
    querySelector() { return null; }, querySelectorAll() { return []; }, insertAdjacentHTML() {}, replaceChildren() {} };
  return e;
}
function contexto() {
  const store = {};
  const document = Object.assign(elFalso(), {
    documentElement: elFalso(), body: elFalso(), head: elFalso(),
    createElement: elFalso, createElementNS: elFalso, getElementById() { return null; },
    addEventListener() {}, readyState: 'loading'
  });
  const window = { document, addEventListener() {}, matchMedia() { return { matches: false, addEventListener() {} }; },
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
    location: { hash: '', href: 'http://x/' }, history: { pushState() {}, replaceState() {} }, parent: null,
    requestAnimationFrame() { return 0; }, cancelAnimationFrame() {}, setTimeout() { return 0; }, clearTimeout() {} };
  window.window = window; window.self = window; window.parent = window;
  Object.assign(window, { localStorage: window.localStorage, location: window.location, history: window.history });
  return vm.createContext(Object.assign(window, { console, MutationObserver: class { observe() {} } }));
}

// lê as tags <script src> do index.html e devolve os arquivos de dados, na ordem
function scriptsDoCurso(pasta, filtro) {
  const html = fs.readFileSync(path.join(pasta, 'index.html'), 'utf8');
  return [...html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map(m => m[1].split('?')[0])
    .filter(filtro).map(s => path.resolve(pasta, s));
}
const ehDado = s => /(^|\/)assets\/js\/course\.js$|\/content\/|(^|\/)dados\//.test(s);

function carregar(arquivos, extra = '') {
  const ctx = contexto();
  const fonte = arquivos.map(f => fs.readFileSync(f, 'utf8')).join('\n;\n') + '\n;' + extra +
    '\nglobalThis.__R={COURSE,SOURCES,GLOSSARY,L:(typeof AcademyLabs!=="undefined"?AcademyLabs:{}),Q:(typeof AcademyQuadros!=="undefined"?AcademyQuadros:window.AcademyQuadros)||{}};';
  vm.runInContext(fonte, ctx, { filename: 'curso.js' });
  return { R: ctx.__R, ctx };
}

function conferir(pasta) {
  const { R } = carregar(scriptsDoCurso(pasta, ehDado));
  const falhas = []; let aulas = 0;
  for (const mod of R.COURSE) {
    if (!Array.isArray(mod.lessons)) continue;
    if (!mod.id || !mod.title || !Array.isArray(mod.goals)) falhas.push(mod.id + ': falta id/title/goals');
    if (!Array.isArray(mod.quiz) || !mod.quiz.length) falhas.push(mod.id + ': sem avaliação');
    const temCamada = mod.lessons.some(l => l.camada);
    // curso em camadas (Curso 3): a aba Laboratórios precisa de roteiro próprio
    if (temCamada && !(R.L[mod.id] && typeof R.L[mod.id].html === 'function')) falhas.push(mod.id + ': aba Laboratórios sem roteiro');
    for (const l of mod.lessons) {
      aulas++;
      const k = mod.id + ':' + l.id, tipos = l.blocks.map(b => b.t);
      if (!tipos.includes('example')) falhas.push(k + ': sem exemplo');
      if (!tipos.includes('terms')) falhas.push(k + ': sem mini glossário');
      if (!tipos.some(t => VISUAIS.includes(t)) && !R.Q[k]) falhas.push(k + ': sem figura nem quadro');
      for (const s of (l.sources || [])) if (!R.SOURCES[s]) falhas.push(k + ': fonte inexistente ' + s);
      for (const b of l.blocks) if (b.t === 'data' && b.source && !R.SOURCES[b.source]) falhas.push(k + ': fonte inexistente ' + b.source);
      if (temCamada && l.camada && !CAMADAS.includes(l.camada)) falhas.push(k + ': camada inválida ' + l.camada);
      // escrita destacada (06/12/2026): nada de *itálico* solto, que o motor não desenha
      const textos = JSON.stringify(l.blocks.filter(b => b.t !== 'figure' && b.t !== 'interactive'));
      if (/(^|[^*])\*[^*\s][^*]*\*(?!\*)/.test(textos.replace(/\*\*[^*]+\*\*/g, ''))) falhas.push(k + ': asterisco solto (só **negrito** funciona)');
    }
    // curso em camadas: pelo menos uma caixa "Base no Curso 1" por módulo
    if (temCamada && !mod.lessons.some(l => l.blocks.some(b => b.t === 'base'))) falhas.push(mod.id + ': sem caixa "Base no Curso 1"');
  }
  return { falhas, aulas };
}

// --html: monta a aba Aulas de um módulo de teste com o motor de verdade
function conferirHtml() {
  const motor = path.resolve(AQUI, '../nivel-1/curso/assets/js');
  const base = scriptsDoCurso(path.resolve(AQUI, '../nivel-1/curso'), ehDado);
  const arqs = [...base, path.join(motor, 'academy.js'), path.join(motor, 'academy-render.js')];
  const bloco = (t) => [{ t: 'p', text: t }, { t: 'example', text: 'ex' }, { t: 'terms', terms: [] }];
  const teste = `
   const T={id:'t9',title:'Teste',summary:'',goals:[],minutes:1,history:{intro:'',timeline:[]},quiz:[['?',['a'],0,'']],lessons:[
     {id:'a1',title:'Aula Entender',camada:'entender',sources:[],blocks:${JSON.stringify(bloco('A'))}},
     {id:'a3',title:'Aula Solta',sources:[],blocks:${JSON.stringify(bloco('C'))}},
     {id:'a2',title:'Aula Fazer',camada:'fazer',sources:[],blocks:${JSON.stringify(bloco('B'))}}]};
   const S={...T,id:'t8',lessons:T.lessons.map(l=>{const c={...l};delete c.camada;return c;})};
   academy.query='zzzz';
   const R=AcademyRender, blocos={
     lista:R.block({t:'list',tom:'bom',items:[['Acesso','qualquer **carteira** usa']]}),
     base:R.block({t:'base',text:'O que é smart contract?',href:'../../../nivel-1/#m5/content',rotulo:'Curso 1 · Módulo 5'}),
     link:R.inline('veja [o módulo 5](../../../nivel-1/#m5/content) e [a fonte](https://defillama.com/)'),
     ruim:R.inline('[x](javascript:alert(1))')};
   globalThis.__H={com:academy.lessons(T),sem:academy.lessons(S),busca:academy.searchResults(),glos:academy.glossary(),blocos};`;
  const { ctx } = carregar(arqs, teste);
  const { com, sem, busca, glos, blocos } = ctx.__H, falhas = [];
  // blocos de escrita destacada (06/12/2026): lista, caixa de base, link no texto
  if (!/<ul class="aula-lista aula-lista-bom">[\s\S]*<strong>Acesso<\/strong>[\s\S]*<strong>carteira<\/strong>/.test(blocos.lista)) falhas.push('bloco list não desenha rótulo e negrito');
  if (!/class="aula-base"[\s\S]*href="\.\.\/\.\.\/\.\.\/nivel-1\/#m5\/content"[\s\S]*target="_top"/.test(blocos.base)) falhas.push('bloco base sem link para o Curso 1');
  if (!/<a href="\.\.\/\.\.\/\.\.\/nivel-1\/#m5\/content" target="_top">o módulo 5<\/a>/.test(blocos.link)) falhas.push('link interno no texto não vira <a>');
  if (!/<a href="https:\/\/defillama\.com\/" target="_blank" rel="noopener noreferrer">a fonte<\/a>/.test(blocos.link)) falhas.push('link externo no texto não abre em nova aba');
  if (/<a /.test(blocos.ruim)) falhas.push('link javascript: virou <a>');
  // busca sem resultado e glossário: nada de modelo cru (${…}) na tela, textos do curso certo
  if (/\$\{/.test(busca)) falhas.push('busca vazia mostra ${…} cru');
  if (!busca.includes('Experimente')) falhas.push('busca vazia sem sugestão');
  if (/\$\{/.test(glos)) falhas.push('glossário mostra ${…} cru');
  if (!glos.includes('Glossário de criptoeconomia')) falhas.push('título do glossário do Curso 1 mudou');
  const titulos = [...com.matchAll(/class="camada-titulo"[^>]*>([\s\S]*?)<\/h2>/g)].map(m => m[1].replace(/<[^>]+>/g, '').trim());
  const ordem = titulos.map(t => t.split(/\s/)[0]);
  if (!titulos.length) falhas.push('camada-titulo ausente');
  else if (ordem.join(',') !== 'Entender,Fazer,Outras') falhas.push('ordem dos grupos: ' + ordem.join(','));
  for (const t of ['Aula Entender', 'Aula Fazer', 'Aula Solta']) if (!com.includes(t)) falhas.push('aula sumiu: ' + t);
  if (com.indexOf('Aula Entender') > com.indexOf('Aula Fazer') || com.indexOf('Aula Fazer') > com.indexOf('Aula Solta')) falhas.push('aulas fora da ordem das camadas');
  const nav = (com.match(/<nav class="camadas-atalhos"[\s\S]*?<\/nav>/) || [''])[0];
  if (!nav) falhas.push('camadas-atalhos ausente');
  else if ((nav.match(/<a /g) || []).length !== 2) falhas.push('atalhos: esperado 2 (Entender, Fazer), veio ' + (nav.match(/<a /g) || []).length);
  if (/camada-titulo|camadas-atalhos/.test(sem)) falhas.push('módulo sem camadas ganhou títulos de camada');
  return { falhas, aulas: 3 };
}

const arg = process.argv[2];
if (!arg) { console.error('uso: conferir-curso.mjs <pasta-do-curso> | --html'); process.exit(2); }
const { falhas, aulas } = arg === '--html' ? conferirHtml() : conferir(path.resolve(arg));
if (falhas.length) { console.log('FALHOU (' + falhas.length + '):\n- ' + falhas.join('\n- ')); process.exit(1); }
console.log('OK (' + aulas + ' aulas)');
