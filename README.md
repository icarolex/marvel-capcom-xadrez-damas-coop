# Marvel vs Capcom: Xadrez e Damas — servidor online (relay)

um jogo de @icarolex

Servidor enxuto igual ao dos outros jogos (Teletropa/Mata Fechada/Bahia em
Chamas): Node puro, zero dependências. Ele NÃO roda o jogo — só cria a sala
com código de 5 letras e repassa as mensagens entre os 2 jogadores.
O anfitrião escolhe jogo/modo/times e os lances sincronizam nos dois.

- WebSocket em `/coop`, saúde em `/saude`.
- Protocolo: `criar`, `entrar {codigo}`, `reconectar {codigo,papel,token}`,
  `sair`, `ping`; qualquer outra mensagem é repassada ao parceiro com
  campo `de` (`host`/`guest`). Sala guardada 30 min se alguém cair
  (WhatsApp, app fechado) para reconectar com o mesmo código/token.
- Teste com dois clientes: `npm test` (sala, config xadrez Extreme com
  times/skins, lance, captura, especial, revanche damas com combo,
  queda + reconexão, sala cheia, código errado).

## Publicar (só com o ok do Alex — ainda NÃO publicado)
1. Criar repo no GitHub `icarolex/marvel-capcom-xadrez-damas-coop` com esta pasta.
2. Render → New Web Service → esse repo → plano **Free** (render.yaml já pronto).
3. Endereço esperado: `https://marvel-capcom-xadrez-damas-coop.onrender.com`
   (o jogo já aponta para `wss://marvel-capcom-xadrez-damas-coop.onrender.com/coop`).
4. Conferir `/saude` e jogar uma partida de verdade antes de anunciar.

## Grátis e limites do Render free
- R$ 0, sem cartão, igual aos outros jogos.
- Dorme após 15 min sem ninguém jogando; a primeira sala do dia demora
  cerca de 1 min para acordar (depois fica rápido).
- 750 horas grátis/mês por conta (compartilhadas com os outros jogos);
  partida de xadrez/damas gasta pouquíssimo, sobra de monte.
