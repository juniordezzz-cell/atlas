/* ============================================================
   ATLAS · sw.js — service worker

   POR QUE ISTO EXISTE
   -------------------
   Os dados do ATLAS já vivem no navegador: nada é buscado num servidor
   para o painel funcionar. Mas os ARQUIVOS do site ainda vinham da
   rede — então abrir o ATLAS sem conexão dava página em branco. Um
   sistema de patrimônio que só abre com internet é um sistema que não
   está disponível justamente no avião, no elevador, no interior.

   Este arquivo resolve isso e mais nada. Não sincroniza, não envia
   notificação push, não manda dado para lugar nenhum.

   A ESTRATÉGIA: REDE PRIMEIRO, CACHE COMO REDE DE SEGURANÇA
   ---------------------------------------------------------
   A tentação é servir do cache primeiro (mais rápido). Seria a decisão
   errada aqui. Um cache-first faz o usuário rodar a versão ANTIGA do
   sistema até o cache expirar — e num app que calcula dinheiro, correr
   código velho depois de uma correção é risco real. Como tudo é local
   e o servidor está a milissegundos, a rede primeiro custa quase nada
   e garante que a versão correta é sempre a que roda.

   O cache entra quando a rede falha. É exatamente o caso do offline.

   O QUE NÃO É CACHEADO
   --------------------
   Chamadas de API (CoinGecko, GeckoTerminal, câmbio) passam direto.
   Preço guardado é preço errado — e o AtlasHttp já tem o próprio cache
   com TTL, que sabe o que está velho. Duas camadas de cache
   discordando sobre a cotação é como um sistema financeiro mente sem
   querer.

   Fontes e Chart.js NÃO são mais exceção: eles passaram a ser
   servidos pelo próprio ATLAS (assets/fonts, assets/vendor), então
   caem na regra normal e entram no cache offline como qualquer
   arquivo nosso.
   ============================================================ */

/* Sobe a cada mudança que precise chegar a quem já abriu o ATLAS: a
   ativação apaga todo cache de versão diferente (ver o "activate"
   abaixo). v4 = terceira auditoria, fase 1 — o status da faixa deixou
   de ser um campo gravado, e as telas passaram a carregar arquivos
   novos (core/atlas-precos.js). Sem o bump, o dashboard continuaria
   servindo o HTML antigo, sem esses <script>, e o alerta de faixa
   simplesmente não apareceria.

   v5 = fases 2 e 3. Saiu o provedor do DefiLlama, entraram a fonte
   secundária de preço (core/providers/geckoterminal.js) e o registro
   central de ativos (core/atlas-tokens.js), e o RWA mudou de modelo.
   O HTML de cinco telas ganhou <script> novo — sem o bump, elas
   continuariam sendo servidas do cache sem esses arquivos, e o
   sintoma seria "a correção não pegou".

   v6 = fases 4 e 5. Entraram o livro de caixa (wallets/walletCaixa.js)
   e a tela Carteiras & Movimentações, e TODA página que tem carteira
   passou a carregar o livro. Sem o bump, a tela nova abriria sem o
   arquivo que produz o saldo dela.

   v7 = fechamento das fases 4 e 5. Trade, Hold e RWA passaram a
   debitar e creditar o caixa, e o Trade ganhou capital em dólar
   (sizeUSD/pnlUSD). Quem rodasse a versão anterior de um desses
   stores abriria posição sem tirar dinheiro do caixa.

   v29 = a rota principal (index.html) deixou de pular a apresentação
   nas visitas seguintes — o desvio para pages/login.html saiu, e o
   boot volta a rodar sempre. O index.html vive na CASCA ("./"): sem o
   bump, quem já abriu o ATLAS continuaria recebendo do cache o HTML
   antigo, com o redirect, e "a correção não pegaria".

   v30 = o caixa passou a valer a PREÇO DE MERCADO no centro
   (AtlasConsolidation.caixaMercadoDe), então o chip do header, o
   Patrimônio Total do Dashboard e a tela de Carteiras mostram o mesmo
   número. Mexeu em atlas-consolidation.js, walletSelector.js,
   dashboard.js e carteiras.js — o bump garante que a versão nova
   chegue a quem já tinha o ATLAS aberto.

   v31 = o Dashboard ganhou o caixa na curva de Evolução (série
   derivada do extrato) e a Distribuição por Categoria passou a incluir
   o Caixa disponível com a quebra por ativo (nível 2). Mexeu em
   atlas-consolidation.js, data.js, dashboard.js.

   v32 = a bancada de Ferramentas. O menu central (core/ui/atlas-shell.js)
   ganhou o item "Ferramentas", e nasceu a página pages/ferramentas.html
   que lista as tools (a primeira é o Finanças). atlas-shell.js roda em
   TODA página — sem o bump, quem já abriu o ATLAS continuaria recebendo
   do cache a versão sem o novo item de menu, e o botão não apareceria. */
/* v33 = o Academy virou a central
   de mercado (command center + página dedicada por ativo). O módulo foi
   reescrito (academy/index.html, academy/js/*, academy/css/academy.css) e
   ganhou uma camada de provedores nova (core/providers/*: coinpaprika,
   binance, coinlore, defillama, feargreed, id-map, e a cadeia de fallback
   no registry). Sem o bump, quem já abriu o ATLAS continuaria recebendo do
   cache o Academy antigo. */
/* v34 = o dashboard do Academy virou o Global Command Center (3 colunas
   com globo central em Canvas, abas Mercado/DeFi/RWA/Analytics/Yields e
   metricas de TVL/RWA/yields via DefiLlama). Entrou academy/js/academy-globe.js
   e o DefiLlama ganhou dados de DeFi/RWA. Bump para a versao nova chegar. */
/* v53 = entrou a ferramenta Pulse (Ferramentas/pulse/) com card em
   pages/ferramentas.html, ao lado do Finanças. */
/* v54 = Pulse virou Scanner Pools (Ferramentas/scanner-pools/) e toda
   ferramenta passou a exigir login (core/atlas-secure.js). */
/* v55 = modo dev sem login em core/atlas-secure.js (só localhost, ?atlas-dev=1). */
/* v56 = a sidebar das telas de pages/ deixa de mostrar o nome da seção ao
   lado de "ATLAS" (invadia o título) — regra em core/ui/atlas-shell.css. */
/* v57 = efeitos do Magic UI em core/ui/atlas-magic.{css,js} (spotlight nos
   cards, feixe na borda, contagem dos totais), carregados pelo atlas-shell.js;
   atlas-flash.js ignora o número enquanto ele conta. */
/* v58 = blur-fade nas entradas (atlas-effects.css) e fita de cotações
   (.atlas-marquee em atlas-magic.css) no Command Center do Academy. */
/* v59 = correções de segurança SEC-001/002/012 (escape de HTML no
   Dashboard, DeFi, RWA, Finanças e Scanner Pools). */
/* v60 = visual sereno (themes/atlas-sereno.css): fundo liso, seções
   abertas, faixa de números; sai spotlight/feixe do Magic UI. */
/* v61 = modo demonstração (core/atlas-demo.js), correções de celular e
   datas locais. */
/* v62 = Central RWA (RWA/js/central.js + core/atlas-supabase-config.js):
   primeira tela que lê o backend central-rwa/ no Supabase. */
/* v63 = abas Eventos e Agentes da Central RWA (Fases 3 e 4). */
/* v64 = agentes por cesta, com página própria (#/agentes/:id). */
/* v73 = o ATLAS não tem mais teses (core/entities/theses.js saiu; Hold,
   Trade, RWA e Oráculo sem o conceito) e as contas fecham com o extrato
   (token em caixa no resultado, vendas do Hold, pools encerradas). */
/* v74 = Scanner Pools lê as pools do coletor (Ferramentas/scanner-pools/
   servidor.js + visões scanner_* no Supabase); painéis de manutenção saíram. */
/* v75 = Scanner Pools: Descobrir enxuto (rede/plataforma em menu), menus
   escuros, volume do dia = 24h, nota pelo funil do método (Guia 16). */
/* v76 = Dashboard filtra pela carteira do seletor ("Todas as carteiras"
   por padrão), Distribuição por Plataforma no lugar de Categoria e os
   dois donuts em 3D (js/donut3d.js). Rentabilidade sobre o capital
   próprio (juros compostos ao fechar e reabrir), caixa por rede cobre a
   ponte entre redes, eixo da Evolução com degrau proporcional e a
   bateria pages/testes-contas.html. Supervisor ganha a verificação 6
   (fórmulas refeitas por outro caminho) e Hold/Trade entram no gráfico
   por rede como "Sem rede informada". */
/* v77 = rentabilidade sobre o dinheiro que trabalhou (parado não conta,
   reabrir não duplica), renda passiva medida (taxas geradas, ritmo
   real), extrato com desempate pela ordem de lançamento. */
/* v78 = ícone do token em todo lugar (core/atlas-token-icons.js):
   DeFi, Hold, RWA, Carteiras e Dashboard marcam a bolinha com
   data-atlas-token e a imagem entra por cima das iniciais. */
/* v90 = entrou a Calculadora de Market Cap (Ferramentas/calculadora-
   market-cap/), ferramenta de estudo na seção nova "Estudar o mercado"
   da bancada. */
/* v91 = Calculadora de Market Cap para iniciante: resposta direta em
   frases, régua em "% do tamanho" com barra, pergunta comum e dicionário. */
/* v92 = Calculadora de Market Cap cai para a CoinPaprika quando a
   CoinGecko dá limite (busca, ficha e ranking). */
/* v93 = a central de mercado saiu do Academy para mercado/ (item
   "Mercado" no menu); o Academy ficou limpo, à espera dos cursos. */
/* v94 = Calculadora de Market Cap sem a aba "Valer como" (pedido do dono). */
/* v95 = Calculadora de Market Cap ganha o modo Batalha (2 a 4 tokens no
   mesmo alvo, com veredito) e a aba "Simular investimento". */
/* v96 = troca de página sem tela preta: a trava de login (core/atlas-secure.js)
   só esconde a página antes do primeiro login e liga @view-transition. */
/* v97 = o Academy virou central com abas (Início, Cursos, Artigos, Links,
   Papers) e recebeu o curso da pasta AtlasAcademy como Nível 1
   (academy/nivel-1/, curso num iframe em academy/nivel-1/curso/). */
/* v98 = a bancada de Ferramentas ganhou 8 ferramentas vindas do site antigo
   (Conversor e Câmbio, Escada, Lucro Cripto, Simulador de Trade, Estratégia
   de Pool, Staking, Juros Compostos, Comparador de Ativos) em 4 seções.
   Registro: docs/ferramentas-bancada-2026-11-08.md */
/* v99 (na main) = a Central RWA saiu (o backend deixou o Supabase): a página
   RWA perdeu as abas Central RWA, Eventos e Agentes e abre no Dashboard. */
/* v99 (nesta branch) = roteador de dados (core/atlas-dados.js) para as 8 ferramentas da
   bancada: reserva por tipo de dado, pausa da fonte que der limite e último
   valor guardado. Mapa das fontes: docs/apis/. */
/* v100 = entrou a ferramenta Medo e Ganância (Ferramentas/medo-e-ganancia/), na
   seção "Estudar o mercado": gráfico com o índice como indicador (Lightweight
   Charts em assets/vendor/) e 7 abas de estudo. O roteador ganhou velasLongas
   e medoGanancia. Registro: docs/ferramenta-medo-ganancia-2026-11-14.md */
/* v101 = Medo e Ganância ganha a aba Agora (situação do token hoje, momentos
   parecidos e tempo até o alvo; Ferramentas/medo-e-ganancia/aba-agora.js). */
/* v102 = Medo e Ganância com 5 abas (Agora, Gráfico, Estudo, Ondas de pânico,
   Aportes) e a aba Agora contando ciclos de queda, com 3m/6m/1a/2a por ciclo. */
/* v103 = junção da main (saída da Central RWA, Laboratório de Agentes,
   Estúdio, moldura única do menu, capas finais das Ferramentas) com as
   Ferramentas pelo roteador e a pílula do Hold com caixa.
   As duas linhas tinham usado "v99"; o número novo garante cache limpo
   para quem estava em qualquer uma delas. */
/* v100 (na main) = Mercado vira a página principal; Ferramentas e Academy
   ganham grupo próprio no menu e Relatórios vai para as Configurações. */
/* v104 = junção desta branch (v103) com a v100 da main. Número acima das
   duas para limpar o cache de quem estava em qualquer uma. */
/* v101 (na main) = Simulador de Pools de Liquidez como ferramenta própria e
   desempenho (ícone de 32 KB, fundo animado enxuto, Oráculo e Finanças leves). */
/* v105 = junção desta branch (v104) com a v101 da main. */
/* v106 = junção com a main das calculadoras em duas colunas (Lucro, Staking…)
   e do retrato embutido enxuto do DCA e das Estratégias. */
/* v107 = junção com a main das mensagens sem termos técnicos (Comparador,
   Conversor e Trade sem "carregando" eterno; abas do Trade no celular). */
/* v108 = Mercado reformado: abas DeFi · Tokens · RWA · Rendimentos centralizadas,
   mapa de calor no lugar do globo (academy-globe.js saiu), provedor da
   Hyperliquid e pools do Scanner na aba Rendimentos. */
/* v109 = junção com a main (moldura em lista única, Mercado objetivo de 18/11
   substituído pela reforma de 26/11, Ferramentas pelo roteador com a Coinbase
   no câmbio). */
/* v110 = forma suave: escala única de cantos (core/ui/atlas-shell.css),
   superfícies no lugar das seções abertas, uma animação de entrada só e
   Mercado trocando de aba sem apagar a tela. */
/* v111 = ferramenta Radar de Baleias (Ferramentas/radar-de-baleias/): baleias
   da Hyperliquid, movimentos, carteiras acompanhadas e ficha com gráfico. */
/* v112 = moldura sem deslizar ao abrir a página: as transições do trilho e
   do padding só ligam depois da montagem (html.atm-pronta). */
/* v113 = Radar de Baleias na largura inteira da tela (tabela do Panorama
   sem corte). */
/* v114 = Radar: estrela em Movimentos e Do Claude; Minhas na nuvem
   (atlas_users/{uid}/radar/minhas, junção entre aparelhos). */
/* v115 = Ciclos de Preço no hub de ferramentas e na navegação. */
/* v116 = Ciclos de Preço · projeções e Máquina do Tempo */
var VERSAO = "atlas-v116";
var CACHE = VERSAO;

/* A casca: o que precisa existir para o ATLAS abrir sem rede. Não é o
   site inteiro — as telas de módulo entram no cache conforme forem
   visitadas, que é o comportamento honesto para quem nunca abriu o
   DeFi e não deveria pagar o download dele. */
var CASCA = [
  "./",
  "mercado/index.html",   /* página principal desde 17/11/2026 */
  "pages/dashboard.html",
  "pages/offline.html",
  "manifest.webmanifest",
  "assets/iconeatlas.png",
  /* As fontes entram na casca agora que são NOSSAS. Enquanto vinham do
     Google, o fetch abaixo as deixava passar por serem de outra origem
     — e a promessa de "abre sem internet" valia para o layout mas não
     para a tipografia: as colunas de números perdiam a monoespaçada e
     desalinhavam. */
  "themes/atlas-fonts.css",
  "assets/fonts/inter-latin.woff2",
  "assets/fonts/jetbrains-mono-latin.woff2",
  "themes/atlas-theme.css",
  "themes/atlas-effects.css",
  "themes/atlas-sereno.css",
  "core/atlas-storage.js",
  "core/settings.js",
  "core/i18n.js",
  "core/currency.js",
  "core/atlas-boot.js"
];

self.addEventListener("install", function (e) {
  /* addAll falha inteiro se UM arquivo falhar, e aí o service worker
     nunca instala. Cada um por si: melhor uma casca parcial do que
     nenhuma. */
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return Promise.all(CASCA.map(function (u) {
        return c.add(u).catch(function () { return null; });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (nomes) {
      return Promise.all(nomes.map(function (n) {
        /* Versão anterior sai na hora. Deixar cache velho conviver com
           o novo é como um arquivo antigo volta a ser servido meses
           depois, sem ninguém entender por quê. */
        return n === CACHE ? null : caches.delete(n);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function ehApi(url) {
  return /coingecko|defillama|exchangerate|frankfurter|api\./i.test(url);
}

self.addEventListener("fetch", function (e) {
  var req = e.request;

  /* Só GET. POST não se repete de cache sem mudar o significado. */
  if (req.method !== "GET") return;

  var url = req.url;

  /* Fora da origem: só sobra API agora. Deixa passar — o
     navegador já sabe cachear o que é cacheável, e API cacheada aqui
     seria preço errado servido como certo. */
  if (new URL(url).origin !== self.location.origin || ehApi(url)) return;

  /* ------------------------------------------------------------
     REDE PRIMEIRO DE VERDADE — o detalhe que faltava

     `fetch(req)` cru NÃO garante ida à rede: ele passa pelo cache HTTP
     do navegador antes. Um servidor estático que não manda
     Cache-Control (o `python -m http.server` do desenvolvimento é
     exatamente isso) faz o navegador aplicar cache heurístico, e a
     resposta vem do disco sem nem tocar no servidor.

     Foi um erro MEDIDO durante a auditoria: com o data.js do DeFi já
     corrigido em disco e servido corretamente por HTTP, a página
     continuou executando a versão anterior mesmo depois de recarregar.
     Ou seja: a estratégia documentada aqui como "rede primeiro,
     porque rodar código velho num app que calcula dinheiro é risco
     real" não estava valendo — o cache-first que este arquivo diz
     recusar acontecia uma camada abaixo dele.

     `cache: "no-cache"` não desliga o cache: obriga uma REVALIDAÇÃO
     condicional. Arquivo sem mudança volta como 304, quase sem custo;
     arquivo alterado volta inteiro. O offline continua funcionando —
     revalidação sem rede falha, e o .catch() abaixo serve o cache.
     ------------------------------------------------------------ */
  /* ------------------------------------------------------------
     PÁGINA HTML: SEMPRE INTEIRA ("reload"), NUNCA REVALIDADA

     Medido em 08/10/2026 no Chrome do dono: com o Hold já publicado
     (hold-88 no servidor), a navegação continuava abrindo a página
     anterior (hold-87) mesmo após vários F5. A revalidação ("no-cache")
     aceita o 304 de uma cópia velha — o CDN do GitHub Pages guarda o
     HTML por 10 min — e a página antiga carregava os scripts antigos.
     Para o HTML (poucos KB) baixar inteiro custa nada e garante o
     código novo; os .js/.css do Hold levam ?v= no endereço, então a
     revalidação deles basta.
     ------------------------------------------------------------ */
  var ehPagina = req.mode === "navigate" || req.destination === "document";
  e.respondWith(
    fetch(req, { cache: ehPagina ? "reload" : "no-cache" }).then(function (res) {
      /* Guarda uma cópia do que veio bem. Resposta de erro não entra:
         cachear um 404 é transformar um problema momentâneo em
         permanente. */
      if (res && res.ok) {
        var copia = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copia); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        /* Navegação sem rede e sem cache da página exata: entrega
           offline.html.

           A versão anterior entregava o dashboard.html aqui, e estava
           errada. Servido sob /trade/index.html, os caminhos relativos
           dele (css/…, js/…) passam a apontar para dentro de /trade/ —
           a página chegava sem estilo e sem script. URL de um módulo,
           conteúdo de outro, aparência de nada.

           offline.html não tem dependência nenhuma: CSS inline e um
           único link absoluto. Não há como quebrar. */
        if (req.mode === "navigate") {
          return caches.match("pages/offline.html").then(function (o) {
            return o || Response.error();
          });
        }
        return Response.error();
      });
    })
  );
});
