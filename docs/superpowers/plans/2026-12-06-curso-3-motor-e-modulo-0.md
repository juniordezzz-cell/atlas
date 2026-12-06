# Curso 3 · DeFi — motor configurável e módulo 0 · plano de construção

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pôr no ar a casca do Curso 3 · DeFi com o módulo 0 ("Mapa do DeFi"), rodando no motor do Curso 1 sem quebrá-lo.

**Architecture:** O motor do Curso 1 (`academy/nivel-1/curso/assets/js/`) passa a ler um objeto `window.ATLAS_CURSO` definido pela página do curso; sem esse objeto, tudo se comporta exatamente como hoje (padrões = Curso 1). O Curso 3 tem página própria em `academy/trilhas/defi/` que carrega o motor por caminho relativo e os seus dados (`course.js`, conteúdo, quadros, interativos). Os módulos do Curso 3 usam ids `d0`…`d13`, que nunca casam com os ramos `m1`/`m2`/`m6`/`m10` do motor.

**Tech Stack:** HTML/CSS/JS puro (sem build), Node 24 só para o conferidor de dados, navegador do Claude em `http://localhost:8779/?atlas-dev=1`.

**Spec:** `docs/superpowers/specs/2026-12-06-curso-3-defi-design.md`

## Global Constraints

- Não mudar conteúdo nem ordem do Curso 1; mudanças no motor preservam o comportamento dele byte a byte na tela.
- Progresso do Curso 3 em `localStorage['atlas-academy-defi-v1']`; o Curso 1 continua em `atlas-academy-v1`.
- Toda página nova leva `core/atlas-auth.js` + `core/atlas-secure.js`.
- Versão nos endereços: motor e dados do Curso 1 sobem para `?v=cab-14` (página e iframe juntos); Curso 3 começa em `?v=defi-1` para os próprios arquivos e usa `?v=cab-14` para os do motor.
- Texto em português, tom de 17/11, sem travessão como pausa, frases curtas; números reais com fonte e data (`date:'2026-12-xx'`), inventados marcados como exemplo.
- Toda aula: um bloco `example`, um bloco `terms`, e figura/cena/interativo ou quadro em `AcademyQuadros['d0:<aula>']`.
- Camadas são **atalhos**, nunca filtro: todas as aulas ficam visíveis.
- Funciona a 375 px sem rolagem lateral.
- Publicar na main ao fim (commit + `git push origin HEAD:main`, depois `git pull --ff-only` em `C:\Users\junio\Desktop\atlas`), trailer `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. Aluno que já tem progresso no Curso 1 abre o Curso 3 → o progresso do Curso 1 continua intacto e o Curso 3 começa do zero (Task 1 testa as duas chaves).
2. Endereço antigo do Curso 1 com rota (`#m6/labs`) → abre igual a antes (Task 1, conferência no navegador).
3. Endereço do Curso 3 com rota de módulo inexistente (`#m6`, `#d99`) → cai na visão geral do Curso 3, sem erro no console (Task 3).
4. Aula sem `camada` dentro de um módulo com camadas → aparece num grupo "Outras aulas" em vez de sumir (Task 2 testa).
5. Busca e glossário do Curso 3 não mostram termos do Curso 1 (os dados do Curso 1 não são carregados na página do Curso 3) (Task 3).

---

### Task 1: Motor lê `window.ATLAS_CURSO`

**Files:**
- Modify: `academy/nivel-1/curso/assets/js/academy.js` (linhas 16, 26, 53, 98, 103, 107, 112, 121, 136–162)
- Modify: `academy/nivel-1/curso/assets/js/cabecalho.js` (`RELACIONADOS`, `poeRelacionado`)
- Modify: `academy/nivel-1/curso/index.html` e `academy/nivel-1/index.html` (`cab-13` → `cab-14`)
- Create: `academy/_testes/conferir-curso.mjs`

**Interfaces:**
- Produces: `window.ATLAS_CURSO` (opcional, definido antes dos scripts do motor):

```js
window.ATLAS_CURSO = {
  chave: 'atlas-academy-defi-v1',      // padrão 'atlas-academy-v1'
  nome: 'Curso 3',                      // padrão 'Curso 1' (aria-label da trilha, rótulo do topo)
  olho: 'ATLAS ACADEMY · CURSO 3 · DEFI', // padrão o texto atual do hero
  titulo: '…', texto: '…',              // hero; padrão os textos atuais
  atalhos: [['d8','Explorar empréstimo'],['d10','Explorar pools']], // padrão [['m2','Explorar blockchain'],['m6','Explorar DeFi']]
  legado: false,                        // padrão true: liga os ramos m1/m2/m6/m10 e os laboratórios antigos
  relacionados: { d8: {curto,titulo,texto,href,botao} } // padrão o RELACIONADOS atual
};
```
- `academy.cfg` — objeto já mesclado com os padrões, lido por academy.js e cabecalho.js.
- `academy.numero(m) -> string` — número do módulo com 2 dígitos tirado do id (`'m6'→'06'`, `'d0'→'00'`).

- [ ] **Step 1: Escrever o conferidor `academy/_testes/conferir-curso.mjs`**

Recebe a pasta de um curso, carrega em `node:vm` (com `window`, `document` e `localStorage` falsos mínimos) `course.js`, `content/registry.js`, os `content/*.js` e `quadros.js` na ordem do `index.html` daquele curso (ler as tags `<script src>` do html e filtrar as que ficam em `assets/js/course.js`, `content/` ou `dados/`). Verifica, e imprime `OK` ou a lista de falhas, saindo com código 1 se houver falha:
- todo módulo de `COURSE` com `lessons` tem `id`, `title`, `goals`, `quiz` com ≥ 1 pergunta;
- toda aula tem um bloco `t:'example'` e um `t:'terms'`;
- toda aula sem bloco `figure|scene|interactive` tem `AcademyQuadros[mod.id+':'+aula.id]`;
- toda fonte citada (`sources` da aula e `source` dos blocos `data`) existe em `SOURCES`;
- quando o módulo tem alguma aula com `camada`, toda `camada` está em `['entender','fazer','aprofundar']`.

- [ ] **Step 2: Rodar contra o Curso 1 e confirmar que passa (linha de base)**

Run: `node academy/_testes/conferir-curso.mjs academy/nivel-1/curso`
Expected: `OK` (132 aulas). Se acusar algo, é falha real do Curso 1: relatar ao dono, não "consertar" o teste.

- [ ] **Step 3: Implementar a leitura de `ATLAS_CURSO` em academy.js**

`academy.cfg = Object.assign({padrões do Curso 1}, window.ATLAS_CURSO||{})`, criado antes de `load()`. Trocar cada valor fixo pelo campo de `cfg`:
- `'atlas-academy-v1'` (load e save) → `cfg.chave`;
- `last:'m1'` → `COURSE[0].id` (no estado inicial e no fallback do load);
- `/10`, `===10`, `'de 10 módulos'`, `'dez módulos'`, `tópicos em 10 módulos` → `COURSE.length` (por extenso só no Curso 1: manter "dez" quando `COURSE.length===10`);
- `<progress max>` → setar `max=COURSE.length` em `updateNavigation`;
- botões do hero → `cfg.atalhos`; olho, título e texto do hero → `cfg.olho/titulo/texto`; `aria-label="Módulos do Curso 1"` → `'Módulos do '+cfg.nome`;
- número do módulo (`String(i+1)` na trilha, no menu e no card; `m.id.slice(1)` no cabeçalho) → `academy.numero(m)`;
- rodapé anterior/próximo: pelo índice em `COURSE` (primeiro → "Visão geral" e `'dashboard'`; último → "Visão geral"), não por `'m'+n`;
- regex de fonte nova `/^m\d+\./` → `/^[a-z]\d+\./`;
- todos os ramos `m.id==='mN'` / `id==='mN'` / `currentView==='mN'` e `initOriginalLabs`, o `<details class="legacy-labs">` e o painel "Da aula ao experimento" → só quando `cfg.legado`.

`navigate()` usa `document.getElementById('tpl-'+id)`; quando não houver template (Curso 3), clonar um `<div class="fade-in"></div>` vazio em vez de falhar.

- [ ] **Step 4: cabecalho.js lê `academy.cfg.relacionados`**

`var REL = (window.ATLAS_CURSO && window.ATLAS_CURSO.relacionados) || RELACIONADOS;` e em `poeRelacionado` a rota casa `/^#([a-z]\d+)/`.

- [ ] **Step 5: Subir a versão `cab-13` → `cab-14`** nos 37 endereços de `academy/nivel-1/curso/index.html` e no iframe de `academy/nivel-1/index.html`.

- [ ] **Step 6: Conferir o Curso 1 no navegador**

Abrir `http://localhost:8779/academy/nivel-1/?atlas-dev=1` (servidor "atlas-mercado-tokens"). Com `javascript_tool` no iframe:
- antes da troca de arquivos, gravar `localStorage['atlas-academy-v1']` de um estado conhecido (`completed:['m1'],last:'m6'`); depois recarregar e conferir que a visão geral mostra "1/10 avaliações concluídas" e "Continuar estudando" leva ao m6;
- abrir `#m1/content` … `#m10/content`: zero erros em `read_console_messages`, rodapé do m1 diz "Visão geral" à esquerda e o do m10 "Visão geral" à direita;
- `#m2/labs` mostra o simulador de fila; `#m6/labs` os simuladores de empréstimo e AMM; `#m6/content` o card "Na prática: Curso 2, módulo 4" e "Pratique com as ferramentas".
Expected: tudo igual ao de antes.

- [ ] **Step 7: Rodar o conferidor de novo** — `node academy/_testes/conferir-curso.mjs academy/nivel-1/curso` → `OK`.

- [ ] **Step 8: Commit** — `git add academy/nivel-1 academy/_testes && git commit -m "Academy: motor do Curso 1 aceita outro curso (ATLAS_CURSO), Curso 1 igual"`

---

### Task 2: Camadas Entender · Fazer · Aprofundar

**Files:**
- Modify: `academy/nivel-1/curso/assets/js/academy.js` (`lessons(m)`)
- Modify: `academy/nivel-1/curso/assets/css/aulas.css` (estilos do título de camada e dos atalhos)

**Interfaces:**
- Consumes: aulas com campo opcional `camada: 'entender'|'fazer'|'aprofundar'`.
- Produces: no HTML da aba Aulas, para módulo com camadas: `<nav class="camadas-atalhos">` com três links e, antes do primeiro item de cada grupo, `<h2 class="camada-titulo" id="camada-<id-módulo>-<camada>">`. `academy.jump(id,'camada-entender')` rola até o título.

- [ ] **Step 1: Teste no conferidor** — acrescentar a `conferir-curso.mjs` um modo `--html` que, com um DOM falso mínimo, chama `academy.lessons(mod)` num módulo de teste embutido (3 aulas: `entender`, `fazer`, sem camada) e verifica: aparecem 3 títulos de camada na ordem Entender, Fazer, Outras aulas; as 3 aulas estão no HTML; existe `.camadas-atalhos` com 3 links (o grupo "Outras aulas" não ganha atalho); um módulo sem nenhuma `camada` gera HTML sem `.camada-titulo` (Curso 1 igual).

- [ ] **Step 2: Rodar e ver falhar** — `node academy/_testes/conferir-curso.mjs --html` → FAIL "camada-titulo ausente".

- [ ] **Step 3: Implementar em `lessons(m)`**

Só quando alguma aula do módulo tem `camada`: ordenar por `['entender','fazer','aprofundar']` (aulas sem camada no fim, grupo "Outras aulas"), manter a ordem original dentro de cada grupo, inserir o título antes do primeiro item do grupo e os atalhos logo acima da primeira aula. `optional` continua valendo como hoje ("Indo além") e não se mistura com camadas: no Curso 3 nenhuma aula usa `optional`. Rótulos: "Entender", "Fazer", "Aprofundar"; subtítulos curtos: "o conceito, em linguagem simples", "a operação passo a passo", "comparar, estratégias e riscos".

- [ ] **Step 4: Rodar e ver passar** — `--html` → `OK`; sem `--html` no Curso 1 → `OK`.

- [ ] **Step 5: Commit** — `git commit -am "Academy: aulas agrupadas por camada (Entender, Fazer, Aprofundar) com atalhos"`

---

### Task 3: Casca do Curso 3 + módulo 0 "Mapa do DeFi"

**Files:**
- Create: `academy/trilhas/defi/index.html` (cópia adaptada de `academy/nivel-1/index.html`: título "ATLAS — Academy · Curso 3", subtítulo "Curso 3 · DeFi", iframe `curso/index.html?v=defi-1`)
- Create: `academy/trilhas/defi/curso/index.html` (cópia adaptada de `academy/nivel-1/curso/index.html`: caminhos do motor `../../../nivel-1/curso/assets/…?v=cab-14`, sem `modules.js`, sem `content/m1..m10.js`, sem `labs/m*.js`; carrega `dados/config.js` antes de tudo; "Curso 3 ›" no topo; core a `../../../../core/`)
- Create: `academy/trilhas/defi/curso/dados/config.js` (`window.ATLAS_CURSO`)
- Create: `academy/trilhas/defi/curso/dados/course.js` (`SOURCES`, `GLOSSARY`, `COURSE` com d0…d13; d1–d13 como esqueleto com `id,title,icon,summary,minutes,goals` e `sections:[]`)
- Create: `academy/trilhas/defi/curso/dados/content/d0.js`, `dados/quadros.js`, `dados/interativos-defi.js`

**Interfaces:**
- Consumes: `ATLAS_CURSO` (Task 1), `camada` (Task 2), `AcademyContent.register`, padrão `html[kind]()` + `ligar[kind](fig)` de `academy-interativos.js`.
- Produces: `interativos-defi.js` registra kinds novos no mesmo objeto que `academy-interativos.js` expõe (ler o arquivo para achar o nome do objeto global e registrar depois dele). O primeiro kind: `mapa-defi`.

`main.js` define `app` e continua sendo carregado (os laboratórios antigos dentro dele só agem quando chamados). Módulos d1–d13 aparecem na visão geral como "Em breve" e não abrem (`navigate` para um módulo sem `lessons` no Curso 3 → visão geral); usar `cfg.emBreve = true` como chave desse comportamento e mostrar "Em breve" no card e no menu.

- [ ] **Step 1: Escrever `d0.js`** — conteúdo do módulo 0, 8 a 10 aulas nas três camadas. Aulas mínimas:
  - Entender: o que o DeFi resolve e o que ele não resolve; as camadas (rede → ativo → protocolo → agregador → carteira) com o mapa clicável; o que o Curso 1 já ensinou (links por aula: `../../../nivel-1/#m6/content` etc., abrindo fora do iframe) e o que este curso acrescenta;
  - Fazer: o caminho do curso, módulo a módulo, e como usar os laboratórios nas ferramentas do ATLAS (Scanner, Simulador de Pools, Fundamentos, Radar de Baleias, Mercado · Rendimentos);
  - Aprofundar: números atuais do DeFi (TVL total e por rede, maiores protocolos) conferidos na DefiLlama na data da escrita, com fonte e data; o que mudou de 2020 até 2026.
  `history` com 4 marcos datados; `quiz` com 6 perguntas; glossário sem repetir termos do Curso 1 (o conferidor não pega isso: comparar à mão com o `GLOSSARY` do Curso 1).
- [ ] **Step 2: Interativo `mapa-defi`** — as cinco camadas empilhadas; clicar numa camada mostra o que ela é, 2–3 nomes reais (ex.: rede: Ethereum, Base, Solana) e o módulo do curso que a aprofunda. Teclado: Tab/Enter; rótulo `aria` em cada camada.
- [ ] **Step 3: Quadros** de toda aula d0 sem figura/interativo em `dados/quadros.js`.
- [ ] **Step 4: Conferidor** — `node academy/_testes/conferir-curso.mjs academy/trilhas/defi/curso` → `OK`.
- [ ] **Step 5: Conferir no navegador** `http://localhost:8779/academy/trilhas/defi/?atlas-dev=1`:
  - visão geral: 14 módulos, d0 disponível, d1–d13 "Em breve", "0/14 avaliações";
  - `#d0/content`: títulos Entender/Fazer/Aprofundar e atalhos que rolam até eles; `mapa-defi` responde a clique; todo exemplo e quadro aparece;
  - avaliação: acertar tudo grava em `atlas-academy-defi-v1` e `atlas-academy-v1` fica idêntico ao de antes;
  - `#m6` e `#d99` → visão geral, console limpo; busca por "UTXO" (termo do Curso 1) → nada;
  - 375 px: sem rolagem lateral (`document.documentElement.scrollWidth <= 375`).
- [ ] **Step 6: Commit** — `git add academy/trilhas/defi && git commit -m "Curso 3 · DeFi: casca e módulo 0, Mapa do DeFi"`

---

### Task 4: Entrada no Academy, registro e publicação

**Files:**
- Modify: `academy/index.html` (card "Curso 3 · DeFi" na aba Cursos, ao lado do Curso 2, nos dois lugares onde o Curso 2 aparece: `ac-card` e `ac-level`; texto "DeFi do zero ao avançado · 1 de 14 módulos disponível")
- Create: `docs/curso-3-defi-2026-12-06.md` (registro: o que existe, `ATLAS_CURSO`, camadas, ids `dN`, como acrescentar um módulo, versões `cab-N`/`defi-N`)
- Modify: `CLAUDE.md` (uma linha apontando para o registro, no padrão das outras)
- Modify: memória `academy-curso-artigo-biblioteca.md` (Curso 3 · DeFi existe, formato do Curso 1)

- [ ] **Step 1: Card e registro** conforme acima.
- [ ] **Step 2: Conferir** `http://localhost:8779/academy/?atlas-dev=1`: o card abre o Curso 3; o Curso 1 e o Curso 2 abrem como antes.
- [ ] **Step 3: Publicar** — commit, `git push origin HEAD:main`, `cd /c/Users/junio/Desktop/atlas && git pull --ff-only`; avisar o dono depois, com o que ficou para os módulos 1–13.
