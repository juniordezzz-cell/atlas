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
    mini: [["Contagem dupla", "o mesmo depósito em dois protocolos."], ["Restaking", "reusar um ativo em staking para garantir outros serviços."]],
    fonte: "DefiLlama, consultada em 06/12/2026"
  }
};
