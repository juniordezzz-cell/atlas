# Curso 3 · DeFi — desenho

Data: 06/12/2026. Situação: aprovado pelo dono em 06/12/2026 (camadas como
atalhos, sem filtro).

## Intenção e porquê

O dono quer que o Curso 3 seja **o melhor curso do site**: DeFi do zero ao
avançado, para quem nunca investiu e também para quem já usa DeFi há anos.

Por que importa para ele:

- DeFi é o assunto mais complexo do ATLAS. Os Cursos 1 e 2 só passam por ele:
  o Curso 1 tem um módulo (m6) e partes do m3; o Curso 2 é sobre tokenização.
- Ele aprende vendo. Estudar já é chato;
  texto massivo sobre blockchain e cálculo afasta. **Quadros que se mexem e
  interativos** deixam o estudo gostoso. Por isso o formato escolhido é o do
  Curso 1, mesmo ficando diferente do Curso 2.
- Quase ninguém em português explica as diferenças práticas: Aave × Morpho ×
  Kamino, Pyth × Chainlink, BTC × WBTC × cbBTC, Base × Arbitrum. O Curso 3
  aprofunda nesses nomes concretos.

## Objetivos

1. 14 módulos, do iniciante ao avançado, no formato do Curso 1.
2. Cada módulo em **três camadas**, nesta ordem: **Entender** (conceito em
   linguagem de leigo), **Fazer** (a operação passo a passo, com exercício numa
   ferramenta do ATLAS), **Aprofundar** (comparação entre protocolos, riscos,
   estratégias).
3. Temas que o Curso 1 já tem voltam **por outro ângulo** (prática, comparação,
   estratégia), nunca como repetição da mesma aula.
4. Interativos novos onde o aluno precisa mexer nos números para entender.
5. Toda aula com quadro, "Exemplo com números" e mini glossário, como o padrão
   do Curso 1 desde 02/12/2026.

## Não objetivos

- **Não mexer no Curso 1** (nem conteúdo, nem ordem). Ele segue como introdução.
- Não refazer o Curso 2 neste formato.
- Não ensinar a comprar tokens (LINK, PYTH, KMNO…): o assunto é o conceito
  (o que um oráculo faz), não o token como investimento.

## Anti-objetivos (fracasso mesmo que funcione)

- Paredes de texto: aula que é só leitura.
- Número real sem fonte e data, ou afirmação recente sem conferir na web.
- Estratégia arriscada apresentada como receita (pool com ação tokenizada,
  loop no máximo): entra como estudo de caso, com os riscos na frente.
- Repetir aulas do Curso 1 em vez de mandar o aluno para elas.
- Quebrar o Curso 1 ao reaproveitar o motor dele.

## Restrições

- Formato do Curso 1: página `index.html` com o iframe do curso, aulas em
  blocos (`p`, `analogy`, `example`, `data`, `table`, `summary`, `figure`,
  `scene`, `interactive`, `terms`), abas Aulas · Laboratórios · Infográficos ·
  Avaliação · Fontes, quadro-resumo nas aulas sem figura.
- Toda página nova leva `atlas-auth` + `atlas-secure` (tudo exige login).
- Site linkável: cada módulo liga para as ferramentas e aulas relacionadas
  (Curso 1, Curso 2, artigos) e entra no mapa `core/ui/atlas-listas.js`.
- Interface e texto em português, tom do registro de 17/11, visual sereno.
- Arquivos com versão no endereço (`?v=`), como o Curso 1 desde 02/12.
- Funciona no celular (375 px) sem rolagem lateral.
- Fatos recentes conferidos na web antes de escrever; cada `data` com fonte e
  data de consulta. Números inventados marcados como exemplo.
- Publicação módulo a módulo na main (regra do dono desde 30/11).

## Abordagens consideradas

| | Como | Troca | Decisão |
|---|---|---|---|
| A | Formato do Curso 2 (dossiê, uma página por módulo) | motor pronto e versionado; interativos fracos | descartada |
| **B** | **Formato do Curso 1 (aulas em blocos, quadros, interativos)** | **mais trabalho de interativo; fica diferente do Curso 2** | **escolhida pelo dono** |
| C | Híbrido (casca do Curso 2, interativos novos dentro) | o melhor dos dois, porém o dobro de peças | descartada |

Motivo do dono (06/12): o formato do Curso 1 é superior para quem aprende
vendo; o Curso 2 ficou "profissional" por falar de Wall Street. A diferença
entre os cursos é aceita.

## Arquitetura (decisão minha, sujeita a correção)

**Motor compartilhado, dados próprios.** O Curso 3 mora em
`academy/trilhas/defi/` (ao lado de `trilhas/tokenizacao/`):

```
academy/trilhas/defi/index.html         casca com menu do ATLAS + iframe
academy/trilhas/defi/curso/index.html   carrega o motor do Curso 1 e os dados abaixo
academy/trilhas/defi/curso/dados/       course.js, content/mN.js, quadros.js, labs, interativos-defi.js
```

O motor (`academy/nivel-1/curso/assets/`) passa a ler de uma configuração do
curso em vez de valores fixos. Pontos fixos encontrados hoje e que precisam
virar configuração:

- chave do progresso `atlas-academy-v1` → uma por curso
  (`atlas-academy-defi-v1`), senão os dois cursos misturam progresso;
- "último módulo" fixo em `m10` (botões anterior/próximo, visão geral);
- textos "Curso 1" / "Nível 1" / "Trilha de estudos";
- gráficos extras presos a `m2` etc. em `academy.js`;
- mapa de relacionados em `cabecalho.js`.

Interativos novos ficam num arquivo próprio do Curso 3, registrados no mesmo
padrão (`html[kind]()` + `ligar[kind](fig)`), para não inchar o arquivo do
Curso 1.

**Regra de segurança:** antes de publicar o primeiro módulo, o Curso 1 é
conferido (10 módulos abrem, progresso antigo continua, interativos e quadros
funcionam). Se a configuração ficar arriscada demais, o plano B é **copiar** o
motor para o Curso 3 e aceitar a duplicação.

## As três camadas na tela

As aulas de cada módulo aparecem em três blocos com título: **Entender**,
**Fazer**, **Aprofundar**. No topo do módulo, três atalhos levam a cada bloco.

Não é um filtro que esconde aulas: o Curso 1 teve um filtro Iniciante /
Intermediário / Avançado e ele foi **removido em 20/10/2026**. Atalho mantém
tudo visível e deixa o avançado pular o começo.

## Os 14 módulos

Cada linha: o que o módulo tem que o Curso 1 não tem. A lista exata de aulas
fica para o construtor, com 8 a 14 aulas por módulo.

| # | Módulo | Conteúdo central | Interativo novo (proposta) | Prática no ATLAS |
|---|---|---|---|---|
| 0 | Mapa do DeFi | o que é DeFi, o caminho do curso, pré-requisitos com links para as aulas do Curso 1 | mapa clicável das camadas do DeFi | — |
| 1 | Redes | L1 × L2; Ethereum × Base × Arbitrum × Solana × BNB Chain: taxa, tempo, quem valida, como sai da L2 | a mesma operação em 5 redes (taxa e tempo) | Mercado · DeFi |
| 2 | Carteiras a fundo | extensão × celular × hardware (Ledger × Trezor), carteira inteligente, multisig, conectar a um site, ler uma assinatura | simulador de assinatura: aprovar, permit, assinatura perigosa | — |
| 3 | Corretoras | CEX × DEX × agregador (Jupiter, 1inch, CoW), ordem a mercado × limite, entrar e sair para reais no Brasil (Resoluções BCB 519–521) | rota de um swap pelo agregador | Mercado · Tokens |
| 4 | Embrulhados e pontes | BTC × WBTC × cbBTC × tBTC; ETH × WETH; USDC nativo × USDC.e; quem guarda o original | comparador de custódia dos BTC embrulhados | — |
| 5 | Staking e restaking | LST (stETH, wstETH, jitoSOL, mSOL), taxa de troca que cresce, restaking (EigenLayer, rsETH) e seus incidentes | LST que valoriza contra o ETH ao longo do tempo | Rendimentos |
| 6 | Stablecoins no DeFi | USDC/USDT como base; USDS/sUSDS e DAI (Sky), USDe/sUSDe (Ethena), GHO, crvUSD; usar como garantia, render, pool estável; depegs | como cada stable segura o US$ 1 (mecanismo lado a lado) | Rendimentos |
| 7 | Oráculos | o que é; push × pull; Chainlink, Pyth, RedStone, Chronicle; manipulação de preço e liquidação | push × pull e um ataque de manipulação | — |
| 8 | Empréstimo a fundo | Aave (V3, V4 com centro e raios), Morpho (mercados isolados, cofres com curador), Kamino, Spark, Euler, Fluid, Jupiter Lend; cofres e agregadores como seção | comparador: a mesma operação em Aave, Morpho e Kamino | Fundamentos de Protocolo |
| 9 | Alavancagem e loops | Kamino Multiply, eMode, rendimento líquido = rendimento × alavancagem − custo × (alavancagem − 1), liquidações reais | calculadora do loop com preço de liquidação | — |
| 10 | Pools a fundo | v2 × faixa concentrada × estável, Uniswap v4, Raydium/Orca/Meteora, Aerodrome, impermanent loss na faixa | (usa o Simulador do ATLAS) | Scanner + Simulador de Pools |
| 11 | Derivativos | perpétuos em DEX (Hyperliquid), funding, opções; Deribit (corretora centralizada, da Coinbase) × opções on-chain; proteger uma pool | funding e liquidação de um perpétuo; gráfico de ganho da opção | Radar de Baleias |
| 12 | Ações e RWA no DeFi | xStocks como garantia (Kamino) e em pool (Raydium); a SpaceX com até 8 tokens; MSTRx; estudo de caso com os riscos (fim de semana, oráculo, liquidez rasa) | o "buraco" de preço no fim de semana | — |
| 13 | Segurança e risco | avaliar um protocolo: auditoria, poderes de administrador, governança, histórico de ataques; teste final do curso | checklist de risco de um protocolo | Fundamentos de Protocolo |

Pontos a conferir na web quando o módulo for escrito: Hyperliquid e Derive
(m11); o caso rsETH de abril de 2026 (m5/m8; o número de US$ 190 mi veio de uma
fonte só); se brasileiros podem comprar o token de SpaceX da Ondo (m12).

## Abas de cada módulo

- **Aulas:** as três camadas.
- **Laboratórios:** os exercícios nas ferramentas do ATLAS (link direto e
  roteiro do que fazer) e os simuladores maiores.
- **Infográficos:** os quadros e figuras do módulo reunidos.
- **Avaliação:** perguntas do módulo; conclusão exige acerto total, como no
  Curso 1.
- **Fontes:** automática, a partir das fontes das aulas.

## Ligações

- Card "Curso 3 · DeFi" na aba Cursos do Academy.
- Curso 1 m3/m6 e Curso 2 m5 ganham "Aprofunde no Curso 3" (no card de
  relacionados, sem mudar as aulas do Curso 1).
- `AtlasListas.APRENDA`: ferramentas de DeFi (Scanner, Simulador, Fundamentos,
  Radar) passam a apontar para o módulo do Curso 3 correspondente.

## Ordem de construção

1. Motor configurável + casca do Curso 3 + módulo 0, com o Curso 1 conferido.
2. Módulos 1 a 13 em sequência, cada um publicado na main ao ficar pronto.
3. Teste final e ligações.

## Deixado ao construtor

Nomes de arquivos dentro de `dados/`; a lista exata de aulas e quais aulas
ganham interativo; o desenho visual de cada interativo (dentro do visual do
Curso 1); se um interativo proposto não fizer sentido, trocar por outro e dizer.
