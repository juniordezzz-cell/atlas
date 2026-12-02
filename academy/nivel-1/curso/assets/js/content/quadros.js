/* ATLAS Academy · Curso 1 · quadros das aulas sem figura (02/12/2026)

   Regra dos quadros completos (pedido do dono): nenhuma aula deixa a metade
   direita da tela vazia, e todo quadro fecha com um mini glossário.
   As 28 aulas que não tinham figura, cena ou interativo ganham aqui um
   quadro em HTML, desenhado por AcademyRender.quadro.

   Fatos: só o que já está no texto da própria aula (fontes da aula). Nada
   novo entra aqui sem fonte. Chave: "<módulo>:<id da aula>".
   tabela:true → a tabela da aula sobe para o quadro (coluna da direita). */
window.AcademyQuadros = {
  /* ---------- Módulo 1 · Criptografia ---------- */
  "m1:computacao-quantica": {
    rotulo: "Linha do tempo", titulo: "A ameaça quântica, sem alarde",
    fatos: [["Hoje", "As assinaturas das criptomoedas usam criptografia de chave pública"],
            ["Ago/2024", "NIST publica os primeiros padrões pós-quânticos"],
            ["Assinaturas", "FIPS 204 (ML-DSA) e FIPS 205 (SLH-DSA)"],
            ["Quando chega?", "Ninguém sabe se, ou quando, haverá máquina capaz"],
            ["Bitcoin", "Endereço nunca usado para enviar esconde a chave pública"]],
    caixa: "**Por que já se fala nisso:** trocar as assinaturas de uma rede inteira leva anos e exige acordo de muita gente. Por isso o trabalho começa antes da ameaça.",
    mini: [["NIST", "órgão de padrões técnicos dos EUA."], ["Pós-quântica", "criptografia feita para resistir a computadores quânticos."]],
    fonte: "NIST, conforme as fontes desta aula"
  },
  "m1:dominio-da-assinatura": {
    rotulo: "Antes de assinar", titulo: "Quatro perguntas para toda permissão",
    check: [["Quem recebe a permissão?", "o endereço do aplicativo (spender)"], ["Para qual token?", "a moeda que ele poderá gastar"],
            ["Com que limite?", "um valor fixo ou tudo o que você tem"], ["Por quanto tempo?", "com prazo ou sem fim"]],
    caixa: "**Pense no cheque em branco:** a assinatura é sua e vale. O problema é o que outra pessoa escreve nele depois.",
    mini: [["Domínio", "o contexto da assinatura: rede, aplicativo, operação e valores."], ["Nonce", "número usado uma única vez, para a assinatura não ser repetida."], ["Allowance", "autorização para um aplicativo gastar seus tokens depois."]]
  },

  /* ---------- Módulo 2 · Blockchain ---------- */
  "m2:disponibilidade-de-dados": {
    rotulo: "Comparação", titulo: "Onde ficam os dados do rollup",
    fatos: [["Dados na L1", "Qualquer pessoa recalcula tudo e sai sozinha"], ["Dados fora da L1", "Mais barato, mas você confia em quem guarda"],
            ["13/03/2024", "Atualização Dencun do Ethereum"], ["Blobs (EIP-4844)", "Espaço de dados mais barato, pensado para rollups"]],
    caixa: "**A pergunta certa:** além de a conta estar certa, eu consigo baixar os dados e conferir sem pedir licença ao operador?",
    mini: [["Rollup", "rede que executa transações fora da L1 e publica o resultado nela."], ["L1", "a rede base, como o Ethereum."]]
  },
  "m2:mev-e-ordem": {
    rotulo: "Passo a passo", titulo: "Como funciona um ataque sanduíche",
    check: [["Você envia uma troca", "aceitando até 5% de diferença de preço"], ["Um robô vê a ordem na fila", "antes de ela entrar no bloco"],
            ["Ele compra antes de você", "e empurra o preço para perto do seu limite"], ["Você compra no pior preço aceito", "a sua tolerância virou o lucro dele"],
            ["Ele vende logo depois", "e embolsa a diferença"]],
    caixa: "**Defesa:** tolerância de preço apertada, simular a operação antes e usar envio protegido.",
    mini: [["MEV", "lucro de quem escolhe a ordem das transações no bloco."], ["Mempool", "a fila de transações esperando entrar num bloco."], ["Slippage", "a diferença de preço que você aceita numa troca."]]
  },
  "m2:forks-e-governanca": {
    rotulo: "Quem decide", titulo: "Os papéis numa mudança de regras",
    fatos: [["Desenvolvedores", "Propõem a mudança"], ["Quem roda nós", "Escolhe se atualiza ou não"], ["Validadores e mineradores", "Produzem os blocos"],
            ["Usuários", "Decidem qual rede usar"], ["Governança por token", "Poucos detentores grandes podem concentrar o voto"]],
    caixa: "**Atenção:** código aberto não quer dizer decisão distribuída. Uma votação aprovada por três carteiras grandes é decisão de poucos.",
    mini: [["Fork", "mudança de regras de uma rede."], ["Divisão", "quando parte recusa a mudança e surgem duas redes."]]
  },
  "m2:avaliar-uma-rede": {
    rotulo: "Checklist", titulo: "Seis perguntas para qualquer rede", tabela: true,
    mini: [["Nó", "computador que guarda a rede e confere as regras."], ["Finalidade", "momento em que um pagamento não pode mais ser desfeito."], ["Ponte", "sistema que leva moedas de uma rede para outra."]]
  },

  /* ---------- Módulo 3 · Carteiras ---------- */
  "m3:recuperacao-e-heranca": {
    rotulo: "Plano", titulo: "Seu plano de recuperação", tabela: true,
    mini: [["Frase de recuperação", "as palavras que recriam a carteira em qualquer aparelho."], ["Passphrase", "senha extra somada à frase."], ["Carteira fria", "carteira que fica fora da internet."]]
  },
  "m3:poderes-do-contrato": {
    rotulo: "Leia o contrato", titulo: "Poderes que o dono pode ter", tabela: true,
    mini: [["Mint", "criar tokens novos."], ["Proxy", "contrato que pode ter o código trocado depois."], ["Diluição", "sua parte vale menos porque surgiram mais tokens."]]
  },

  /* ---------- Módulo 4 · Bitcoin ---------- */
  "m4:privacidade": {
    rotulo: "Na prática", titulo: "O que revela quem você é",
    fatos: [["Bitcoin é", "Pseudônimo: todos veem as transações, ninguém vê nomes"], ["Endereço repetido", "Facilita ligar suas transações"],
            ["Várias entradas juntas", "Revelam que eram do mesmo dono"], ["Recomendação", "Um endereço novo a cada recebimento"]],
    caixa: "**Exemplo:** juntar a moeda do salário com a recebida de um amigo para pagar algo mostra a quem olhar que as duas são suas.",
    mini: [["Pseudônimo", "identificado por um código, não pelo nome."], ["Entrada", "moeda recebida antes que está sendo gasta agora."]]
  },
  "m4:segwit-e-taproot": {
    rotulo: "Linha do tempo", titulo: "Como o Bitcoin se atualiza",
    fatos: [["Ago/2017", "Ativação do SegWit"], ["Nov/2021", "Ativação do Taproot"], ["bc1q…", "Endereço SegWit versão 0, formato bech32"],
            ["bc1p…", "Endereço Taproot (versão 1), formato bech32m"], ["Compatível", "Nós antigos continuam aceitando os blocos novos"]],
    caixa: "**O jeito do Bitcoin:** mudar devagar, sem obrigar ninguém. Quem quer usa o recurso novo; quem não quer continua funcionando.",
    mini: [["BIP", "proposta formal de melhoria do Bitcoin."], ["Endereço", "o código para onde alguém manda bitcoin para você."]]
  },
  "m4:emissao-e-preco": {
    rotulo: "Comparação", titulo: "O que a regra diz e o que não diz",
    fatos: [["A regra diz", "Quantos bitcoins vão existir e quando"], ["A regra não diz", "Quanto cada um vai valer"],
            ["O preço vem de", "Quem quer comprar e quem quer vender"], ["Halving", "Data conhecida com anos de antecedência"]],
    caixa: "**Leitura:** oferta fixa e previsível convive com quedas fortes e longas. Escassez sozinha não garante preço.",
    mini: [["Halving", "quando a recompensa dos mineradores cai pela metade."], ["Demanda", "quanta gente quer comprar, e a que preço."]]
  },

  /* ---------- Módulo 5 · Smart contracts ---------- */
  "m5:composicao": {
    rotulo: "Peças de Lego", titulo: "Quando as peças quebram juntas", tabela: true,
    mini: [["Oráculo", "serviço que leva preços de fora para dentro da blockchain."], ["Empréstimo-relâmpago", "empréstimo pego e devolvido na mesma transação."], ["Lastro", "o que garante o valor de algo."]]
  },
  "m5:assinar-mensagens": {
    rotulo: "Compare", titulo: "Login ou permissão de gasto?",
    fatos: [["Login", "Prova que você é dono do endereço; não custa gas nem move nada"], ["Permissão disfarçada", "Vale como aprovação de gasto usada depois por outra pessoa"],
            ["Sinal de alerta", "Aparecem valor, prazo e um endereço de \"spender\""]],
    caixa: "**Regra prática:** se a carteira mostra valores e um spender, não é login. Feche e desconfie do site.",
    mini: [["Gas", "a taxa paga para a rede processar uma transação."], ["Spender", "o endereço autorizado a gastar seus tokens."]]
  },
  "m5:web3": {
    rotulo: "Compare", titulo: "O que muda e o que fica igual",
    fatos: [["Muda: a conta", "É a sua chave, não um cadastro numa empresa"], ["Muda: os dados", "Ficam numa rede pública"], ["Muda: os programas", "Rodam sem dono que possa desligar"],
            ["Fica: os sites", "Continuam sendo servidores comuns"], ["Fica: os erros", "Não há central de atendimento para desfazer"]],
    caixa: "**Em resumo:** a Web3 troca a confiança em empresas pela confiança em código e chaves. O cuidado continua com você.",
    mini: [["Web3", "aplicativos em que conta, dados e regras ficam numa blockchain."], ["Autocustódia", "você mesmo guarda a chave do seu dinheiro."]]
  },

  /* ---------- Módulo 6 · DeFi ---------- */
  "m6:oraculo-e-peg": {
    rotulo: "Riscos escondidos", titulo: "Três jeitos de o preço trair",
    check: [["Oráculo atrasado", "o preço do contrato não acompanha o mercado"], ["Descolamento da paridade", "o que deveria valer US$ 1 deixa de valer"],
            ["Correlação que some", "dois ativos que andavam juntos se separam"]],
    caixa: "**Exemplo:** token de staking líquido como garantia para pegar ETH. Numa corrida de saques ele cai 5% contra o ETH, e o fator de saúde despenca sem o ETH ter mexido.",
    mini: [["HF", "fator de saúde: abaixo de 1, a posição pode ser liquidada."], ["Depeg", "quando um ativo perde a paridade que deveria ter."], ["Staking líquido", "token que representa ETH em staking e pode ser negociado."]]
  },
  "m6:roteiro": {
    rotulo: "Checklist", titulo: "Antes de entrar numa estratégia", tabela: true,
    mini: [["Timelock", "prazo obrigatório antes de uma mudança no contrato valer."], ["Liquidação", "venda forçada da garantia quando a dívida fica grande demais."]]
  },

  /* ---------- Módulo 7 · Stablecoins ---------- */
  "m7:regulacao": {
    rotulo: "Linha do tempo", titulo: "As leis das stablecoins",
    fatos: [["30/06/2024", "MiCA: regras de stablecoins valem na União Europeia"], ["30/12/2024", "MiCA: o restante do regulamento entra em vigor"],
            ["18/07/2025", "EUA: GENIUS Act vira lei"], ["O que exigem", "Reservas e autorização para emitir"]],
    caixa: "**Para ir além:** o que a lei GENIUS exige, item por item, está no Curso 2, módulo 5 · Stablecoins por dentro.",
    mini: [["MiCA", "regulamento europeu para criptoativos."], ["Lastro um para um", "um dólar de reserva para cada token emitido."]]
  },
  "m7:concentracao": {
    rotulo: "Conta rápida", titulo: "Cinco pools, um risco só",
    fatos: [["Parece", "Cinco protocolos diferentes, risco espalhado"], ["Na verdade", "Todos dependem da mesma stablecoin"], ["Se ela tropeça", "As cinco posições sofrem juntas"],
            ["2023", "No susto do USDC, pools e empréstimos com USDC caíram juntos"]],
    caixa: "**Diversificar de verdade** é variar também a stablecoin e o tipo de lastro, não só o protocolo.",
    mini: [["Concentração", "muito dinheiro dependendo de uma coisa só."], ["Garantia", "o que fica travado para cobrir uma dívida."]]
  },
  "m7:ler-relatorio": {
    rotulo: "Checklist", titulo: "Cinco perguntas para o relatório", tabela: true,
    mini: [["Atestação", "confere uma afirmação num dia; não examina a empresa toda."], ["Auditoria", "exame completo das contas."], ["Resgate", "trocar o token de volta por dólar no emissor."]]
  },

  /* ---------- Módulo 8 · RWA ---------- */
  "m8:regulacao": {
    rotulo: "Pelo mundo", titulo: "Quem já regula RWAs",
    fatos: [["Primeiros", "Singapura, Emirados Árabes, Hong Kong e Suíça"], ["União Europeia", "Começando a regular"], ["Estados Unidos", "À espera de orientação da SEC"],
            ["Regra geral", "O token herda as regras do ativo que representa"]],
    caixa: "**Leitura:** token de ação continua sendo, para o regulador, um valor mobiliário. Tokenizar não tira o ativo da lei.",
    mini: [["RWA", "ativo do mundo real levado para a blockchain."], ["Valor mobiliário", "investimento regulado, como ações e cotas de fundos."]],
    fonte: "ethereum.org, conforme as fontes desta aula"
  },
  "m8:perguntas": {
    rotulo: "Checklist", titulo: "Seis respostas antes do rendimento", tabela: true,
    mini: [["Custodiante", "quem guarda o ativo de verdade."], ["Titularidade", "em nome de quem o ativo está registrado."]]
  },
  "m8:liquidez": {
    rotulo: "Exemplo", titulo: "Tentando vender 10 tokens de um prédio",
    fatos: [["Quem pode comprar", "Só investidores cadastrados"], ["Ofertas", "Três"], ["Preço oferecido", "15% abaixo do valor estimado"],
            ["Lição", "Transferível não quer dizer líquido"]],
    caixa: "**Antes de contar com a saída:** confira volume negociado, quantos compradores existem e as regras de transferência.",
    mini: [["Liquidez", "facilidade de vender rápido sem perder no preço."], ["Lista de permitidos", "só endereços aprovados podem receber o token."]]
  },

  /* ---------- Módulo 9 · Investimentos e risco ---------- */
  "m9:mapa-de-risco": {
    rotulo: "Ferramenta", titulo: "Mapa de risco de uma posição", tabela: true,
    mini: [["Concentração", "quanto da carteira depende de uma coisa só."], ["Emissor", "quem promete pagar pelo ativo."]]
  },
  "m9:vieses": {
    rotulo: "Comportamento", titulo: "Quatro armadilhas e a defesa",
    check: [["Comprar porque todo mundo compra", "a euforia aparece quando o risco é maior"], ["Vender em pânico no fundo", "transforma queda em perda"],
            ["Não aceitar realizar uma perda", "segurar à espera de \"voltar ao preço\""], ["Dobrar a aposta", "aumentar a posição para recuperar"]],
    caixa: "**A defesa:** regras escritas antes, com alvo, tamanho e rebalanceamento, para não decidir no calor do momento.",
    mini: [["Viés", "atalho do cérebro que leva a decisões ruins."], ["Rebalancear", "voltar a carteira às proporções planejadas."]]
  },
  "m9:custos": {
    rotulo: "Conta", titulo: "Do rendimento bruto ao que sobra",
    fatos: [["Rendimento", "10%"], ["Custos somados", "−4%"], ["O que sobra", "6%"],
            ["Entram na conta", "Corretora, diferença entre compra e venda, rede, saque e impostos"]],
    caixa: "**Giro alto custa caro:** mexer toda semana paga taxa a cada troca e pode gerar imposto. Menos movimento costuma render mais.",
    mini: [["Spread", "diferença entre o preço de compra e o de venda."], ["Giro", "quantas vezes você troca de posição."]]
  },

  /* ---------- Módulo 10 · Sistema financeiro ---------- */
  "m10:integracao": {
    rotulo: "Exercício final", titulo: "R$ 1.000 para Portugal em USDC", tabela: true,
    mini: [["Liquidação", "o momento em que o dinheiro realmente muda de dono."], ["USDC", "stablecoin em dólar da Circle (Curso 2, módulo 5)."]]
  },
  "m10:dolar-digital": {
    rotulo: "Troca de riscos", titulo: "O que se ganha e o que se assume",
    fatos: [["Ganha", "Proteção contra a inflação local"], ["Ganha", "Receber pagamentos do exterior"], ["Assume", "O risco do emissor, empresa privada estrangeira"],
            ["Assume", "Riscos de corretora e de regras locais"]],
    caixa: "**Por que importa:** é talvez o uso mais concreto das criptomoedas hoje, em países com inflação alta ou controle de câmbio.",
    mini: [["Controle de câmbio", "limite do governo para comprar moeda estrangeira."], ["Emissor", "empresa que cria a stablecoin e guarda as reservas."]]
  },
  "m10:interoperabilidade": {
    rotulo: "O desafio", titulo: "Cada conexão soma custo e risco",
    fatos: [["Hoje", "Várias blockchains, stablecoins e sistemas que não conversam"], ["Para passar de um ao outro", "Pontes, corretoras ou bancos"],
            ["Cada conexão", "Mais um ponto de confiança e de custo"]],
    caixa: "**A promessa** de um sistema financeiro na internet depende de resolver essa fragmentação com segurança.",
    mini: [["Interoperabilidade", "sistemas diferentes conseguindo trocar valor entre si."], ["Ponte", "sistema que leva moedas de uma rede para outra."]]
  }
};
