/* Curso 3 · DeFi — quadros das aulas sem figura, cena ou interativo
   (mesma regra do Curso 1: nenhuma aula deixa a coluna da direita vazia, e
   todo quadro fecha com um mini glossário). Chave: "<módulo>:<id da aula>".
   Fatos: só o que está no texto da própria aula. */
window.AcademyQuadros = {
  /* ---------- Módulo 0 · Mapa do DeFi ---------- */
  "d0:o-que-resolve": {
    rotulo: "Comparação", titulo: "O que muda quando sai o banco",
    fatos: [["Acesso", "Qualquer carteira, a qualquer hora, sem cadastro"],
            ["Transparência", "Saldos e regras podem ser conferidos por todos"],
            ["Encaixe", "Um protocolo usa o outro como peça"],
            ["Erro seu", "Ninguém desfaz"],
            ["Golpe ou falha", "Ninguém devolve"]],
    caixa: "**O risco muda de lugar:** sai do banco e vai para o código, para o preço e para quem usa.",
    mini: [["Sem permissão", "ninguém precisa aprovar seu uso."], ["Composabilidade", "protocolos que se encaixam como blocos."]]
  },
  "d0:ja-sabe": {
    rotulo: "Antes de seguir", titulo: "Você está pronto se sabe dizer",
    check: [["O que é health factor?", "Curso 1, módulo 6"], ["Por que a pool x·y=k dá impermanent loss?", "Curso 1, módulo 6"],
            ["O que acontece num depeg?", "Curso 1, módulo 7"], ["O que uma permissão (allowance) autoriza?", "Curso 1, módulo 3"]],
    caixa: "**Travou em alguma?** Abra a aula indicada antes de seguir. O resto do curso parte dali.",
    mini: [["Protocolo", "contratos que prestam um serviço."], ["Composabilidade", "protocolos que se encaixam como blocos."]]
  },
  "d0:laboratorios": {
    rotulo: "Na prática", titulo: "Um laboratório por módulo",
    fatos: [["Scanner de Pools", "Módulo 10"], ["Simulador de Pools", "Módulo 10"],
            ["Fundamentos de Protocolo", "Módulos 8 e 13"], ["Radar de Baleias", "Módulo 11"], ["Mercado · DeFi", "Módulo 1"]],
    caixa: "**Sem risco:** nenhum laboratório conecta sua carteira nem envia transação. Você observa e calcula com números reais.",
    mini: [["Taxas geradas", "tudo o que os usuários pagam ao protocolo."], ["Receita do protocolo", "a parte das taxas que fica com o protocolo."]]
  },
  "d0:ler-protocolo": {
    rotulo: "Antes de depositar", titulo: "Cinco perguntas, cinco minutos",
    check: [["O que ele faz?", "a categoria"], ["Onde roda?", "as redes"], ["Quanto tem depositado?", "o tamanho"],
            ["De onde vem o rendimento?", "juros, taxas ou emissão de token"], ["Já foi atacado?", "busque o nome + exploit"]],
    caixa: "**Sinal de alerta:** rendimento alto pago no token do próprio protocolo, com pouco tempo de vida e sem histórico.",
    mini: [["Categoria", "o tipo de serviço do protocolo."], ["Exploit", "ataque que usa uma falha para tirar dinheiro."]],
    fonte: "DefiLlama, consultada em 06/12/2026"
  },
  "d0:onde-mora": {
    rotulo: "Em números", titulo: "Os maiores, em 06/12/2026",
    fatos: [["Lido", "US$ 13,61 bi · staking líquido"], ["Aave V3", "US$ 12,72 bi · empréstimo"], ["Morpho Blue", "US$ 7,89 bi · empréstimo"],
            ["Total do DeFi", "US$ 57,9 bi, sem contagem dupla"]],
    caixa: "**Por que as categorias somam mais que o total:** o stETH depositado na Aave é o mesmo ETH que está na Lido.",
    mini: [["Contagem dupla", "o mesmo depósito em dois protocolos."], ["Categoria", "o tipo de serviço do protocolo."]],
    fonte: "DefiLlama, consultada em 06/12/2026"
  },

  /* ---------- Módulo 1 · Redes ---------- */
  "d1:o-que-e-rede": {
    rotulo: "Em resumo", titulo: "Três serviços, quatro diferenças",
    fatos: [["Registra", "num livro que ninguém apaga"], ["Cobra", "a taxa, na moeda da rede"], ["Confirma", "depois disso, não volta atrás"],
            ["Compare por", "custo, tempo, quem valida e quanto DeFi tem"]],
    caixa: "**Nenhuma rede ganha em tudo:** a mais barata e rápida costuma ter menos gente validando.",
    mini: [["Validador", "quem confere e monta os blocos."], ["Finalidade", "quando a operação não volta mais."]]
  },
  "d1:escolher-rede": {
    rotulo: "Antes de operar", titulo: "Quatro perguntas, nesta ordem",
    check: [["O protocolo existe nessa rede?", "Kamino só na Solana; Aave em várias"], ["Tem liquidez?", "pool rasa cobra no preço"],
            ["Quanto a taxa pesa?", "taxa ÷ valor da operação"], ["Como eu saio?", "a corretora aceita essa rede?"]],
    caixa: "**A taxa é a última pergunta:** rede barata sem o protocolo certo sai mais cara no fim.",
    mini: [["Liquidez", "quanto dinheiro há na pool."], ["Gás", "a taxa paga à rede."]]
  },
  "d1:gas-na-pratica": {
    rotulo: "Na carteira", titulo: "Com que moeda se paga a taxa",
    fatos: [["Ethereum", "ETH"], ["Base", "ETH"], ["Arbitrum One", "ETH"], ["Solana", "SOL"], ["BNB Chain", "BNB"]],
    caixa: "**Regra prática:** ao mandar tokens para uma rede nova, mande junto uns poucos dólares da moeda dela.",
    mini: [["Gás", "a taxa paga à rede."], ["Taxa de prioridade", "gorjeta para passar na frente."]]
  },
  "d1:quem-valida": {
    rotulo: "Comparação", titulo: "Rápida ou resistente",
    fatos: [["Mais validadores", "mais difícil travar ou censurar"], ["Menos validadores", "blocos mais rápidos"],
            ["BNB Chain", "um bloco a cada 0,45 s"], ["Ethereum", "um bloco a cada 12 s"]],
    caixa: "**Numa L2:** o sequenciador único pode parar a rede, mas não roubar; o Ethereum permite contestar e forçar a saída.",
    mini: [["Validador", "quem confere e monta os blocos."], ["Sequenciador", "quem ordena as transações na L2."]],
    fonte: "BNB Chain e ethereum.org, 2026"
  },
  "d1:seguranca-l2": {
    rotulo: "Estágios da L2BEAT", titulo: "Quem ainda pode mexer na L2",
    fatos: [["Estágio 0", "a equipe controla e pode mudar as regras"], ["Estágio 1", "provas funcionam; conselho ainda pode intervir"],
            ["Estágio 2", "só o código manda"], ["Base e Arbitrum One", "Estágio 1"]],
    caixa: "**Transação forçada:** se o sequenciador ignorar você, envie pelo Ethereum. A Base inclui em até 12 h; a Arbitrum, em até 1 dia.",
    mini: [["Estágio de uma L2", "nota de 0 a 2 da L2BEAT."], ["Transação forçada", "enviada pela L1, a L2 é obrigada a incluir."]],
    fonte: "L2BEAT, consultada em 06/12/2026"
  },
  "d1:dinheiro-por-rede": {
    rotulo: "Em números", titulo: "Cada rede, um público",
    fatos: [["Ethereum", "dinheiro grande, liquidez e histórico"], ["Solana", "trocas rápidas e memecoins"], ["Base", "usuários da Coinbase"],
            ["BNB Chain", "usuários da Binance"], ["Tron", "US$ 3,69 bi, quase tudo USDT"]],
    caixa: "**Para quem deposita muito,** a taxa pesa pouco; liquidez e segurança pesam mais.",
    mini: [["Liquidez", "quanto dinheiro há na pool."], ["L2", "rede sobre o Ethereum, como Base e Arbitrum."]],
    fonte: "DefiLlama, consultada em 06/12/2026"
  },
  /* ---------- Módulo 2 · Carteiras a fundo ---------- */
  "d2:tipos": {
    rotulo: "Comparação", titulo: "Onde a chave mora",
    fatos: [["Extensão", "computador · prática e mais exposta"], ["Celular", "aparelho mais fechado · dia a dia"], ["Hardware", "fora da internet · para guardar"]],
    caixa: "**Nenhuma carteira protege de assinar errado.** A de hardware só garante que ninguém assina sem você apertar o botão.",
    mini: [["Carteira quente", "chave em aparelho conectado."], ["Carteira fria", "chave fora da internet."]]
  },
  "d2:hardware": {
    rotulo: "Na hora de comprar", titulo: "Três regras antes de pagar",
    check: [["Só no site oficial ou revendedor autorizado", "nada de marketplace"], ["Nunca use frase que veio na caixa", "você cria a sua"], ["Prefira tela legível", "é onde você confere o que assina"]],
    caixa: "**Aparelho de verdade nunca vem com as 24 palavras prontas.** Se vier, é golpe.",
    mini: [["Frase de recuperação", "as palavras que recriam a chave."], ["Chip de segurança", "guarda o segredo sem deixá-lo sair."]],
    fonte: "Preços de lista de 2026; variam por loja"
  },
  "d2:conectar": {
    rotulo: "Checklist", titulo: "Antes de clicar em Conectar",
    check: [["Endereço oficial nos favoritos", "app.aave.com, app.uniswap.org"], ["Nada de anúncio ou link de rede social", "entre pelos favoritos"], ["Carteira de dia a dia", "nunca o cofre num site novo"], ["Desconecte ao terminar", "nas configurações da carteira"]],
    caixa: "**Conectar é seguro. Assinar é que pede atenção.**",
    mini: [["Assinatura", "confirmação com a sua chave."], ["Phishing", "site falso que imita o verdadeiro."]]
  },
  "d2:revogar": {
    rotulo: "Na prática", titulo: "O que revogar primeiro",
    check: [["Aprovações ilimitadas", "valem para todo o saldo"], ["Sites que você não reconhece", "podem ser de golpe"], ["Protocolos que você parou de usar", "uma falha futura ainda alcança você"]],
    caixa: "**Para só olhar, não conecte:** cole o endereço público no verificador.",
    mini: [["Revogar", "cancelar uma aprovação."], ["Aprovação", "permissão para gastar seus tokens."]]
  },
  "d2:esquema": {
    rotulo: "Exemplo", titulo: "US$ 30.000 em três carteiras",
    fatos: [["Cofre · Trezor", "US$ 27.000"], ["Dia a dia · Rabby", "US$ 2.800"], ["Teste · descartável", "US$ 200"]],
    caixa: "**A frase do cofre fica em papel ou metal**, nunca em foto, e-mail, nuvem ou bloco de notas.",
    mini: [["Carteira fria", "chave fora da internet."], ["Frase de recuperação", "as palavras que recriam a chave."]]
  },
  "d2:delegacao": {
    rotulo: "Sinal de alerta", titulo: "Pedido de delegação",
    fatos: [["Vem de um site", "quase sempre golpe"], ["Vem da própria carteira", "pode ser legítimo"], ["Destino sem nome conhecido", "recuse"], ["Efeito", "a conta obedece ao contrato, até nos depósitos futuros"]],
    caixa: "**Mais de 80% das delegações** foram para um mesmo contrato ladrão, segundo a Wintermute.",
    mini: [["Delegação de conta", "o endereço passa a obedecer a um contrato."], ["Phishing", "site falso que imita o verdadeiro."]],
    fonte: "Wintermute, via The Block, 2025"
  }
};
