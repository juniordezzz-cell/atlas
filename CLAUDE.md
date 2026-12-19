# Contexto compartilhado com Codex

Leia [AGENTS.md](AGENTS.md). Para Scanner Pools, a referência vigente é
[scanner-regras-design de 26/09](docs/superpowers/specs/2026-09-26-scanner-regras-design.md).
Histórico, decisões, arquivos, testes e limitações estão no
[registro de implementação](docs/scanner-pools-2026-09-26.md).
Documentos anteriores descrevem comportamento já substituído.

Repositórios de terceiros (o que cada um faz e onde está):
[referencias/REPOSITORIOS.md](referencias/REPOSITORIOS.md). Visual novo das
Ferramentas (cenário + cards 3D): [registro de 15/10](docs/visual-ferramentas-2026-10-15.md).
Academy (abas + curso Nível 1 em iframe): [registro de 20/10](docs/academy-2026-10-20.md).
Finanças "lançar falando" (Oráculo, centavos, só o lançado): [registro de 23/10](docs/financas-2026-10-23.md).
Bancada de Ferramentas (8 calculadoras do site antigo, `_comum/`, build do quadro): [registro de 08/11](docs/ferramentas-bancada-2026-11-08.md).
APIs do site e roteador de dados (`core/atlas-dados.js`): [docs/apis/](docs/apis/README.md).
Ferramenta Medo e Ganância (gráfico com o índice + 5 abas, Agora por ciclo de queda, Lightweight Charts): [registro de 14/11](docs/ferramenta-medo-ganancia-2026-11-14.md).
Moldura única do site (trilho recolhível, grupos, submenu central espelhado): [registro de 15/11](docs/moldura-2026-11-15.md).
Interface em português e cor de ação única (`--atlas-acao`): [registro de 15/11](docs/portugues-e-cor-de-acao-2026-11-15.md).
Tom do texto e telas vazias ("Primeiros passos"): [registro de 17/11](docs/tom-e-telas-vazias-2026-11-17.md).
Plano de venda **futuro** (não implementado; Grátis + Premium, preços mínimos): [registro de 17/11](docs/plano-de-venda-futuro-2026-11-17.md).
Pendências adiadas (CSP, auditoria de segurança, depois do domínio próprio): [pendências futuras](docs/pendencias-futuras.md).
Simulador de Pools de Liquidez (ferramenta própria, lê as pools do Scanner; desde 29/11 tem "Tempo na faixa" e faixa guardada por par; desde 30/11 gráfico com zoom, datas e 15m/1h/4h/D/S, e o quadro de dias também nas Estratégias): [registro de 17/11](docs/simulador-de-pool-2026-11-17.md).
Desempenho do site (ícone de 2,1 MB → 32 KB, fundo animado enxuto, revisão das ferramentas): [registro de 18/11](docs/desempenho-2026-11-18.md).
Mercado objetivo (Panorama: ciclo, dinheiro e RWA; saíram altas/quedas, alertas, Análises e Rendimentos): [registro de 18/11](docs/mercado-objetivo-2026-11-18.md) — **substituído** pela reforma de 26/11.
Mercado reformado (abas DeFi · Tokens · RWA · Rendimentos centralizadas, mapa de calor, Hyperliquid): [registro de 26/11](docs/mercado-painel-2026-11-26.md).
Forma suave (escala única de cantos em `core/ui/atlas-shell.css`, superfícies no lugar das seções abertas, uma animação de entrada só, Mercado sem piscar): [registro de 27/11](docs/forma-suave-2026-11-27.md).
Mercado · Rendimentos como vitrine de pools (top 10 por nota/razão, busca por ativo, tabela com filtros): [registro de 29/11](docs/rendimentos-pools-2026-11-29.md).
Fundamentos de Protocolo (ferramenta nova: volume, taxas, receita do token e anos de receita, 7/30/90 dias e 1 ano): [registro de 28/11](docs/fundamentos-2026-11-28.md).
Hub de Ferramentas (pages/ferramentas.html virou um quadro com as 4 seções lado a lado e cards compactos com busca; menu lateral em ordem alfabética): [registro de 30/11](docs/ferramentas-hub-2026-11-30.md).
Radar de Baleias (Hyperliquid: Panorama long×short, Movimentos, Minhas, Do Claude em `claude.json`, ficha com compras/vendas no gráfico; coletor de 30 min no GitHub Actions grava na branch `radar-dados`): [registro de 04/12](docs/radar-de-baleias-2026-12-04.md).
Curso 3 · DeFi (formato do Curso 1 com motor compartilhado via `window.ATLAS_CURSO`, aulas em camadas Entender/Fazer/Aprofundar, ids `d0`…`d13`; os 14 módulos no ar desde 09/12, com caixa "Base no Curso 1" e listas destacadas): [registro de 06/12](docs/curso-3-defi-2026-12-06.md).
Netlify (netlify.toml, secret ATLAS_ORIGENS nas funções do Supabase, passos no Firebase): [registro de 19/12](docs/netlify-2026-12-19.md).
