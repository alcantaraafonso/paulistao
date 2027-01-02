# Estrutura de dados

Como o portal armazena, carrega e formata os dados. As tabelas estão definidas em `src/server/db/schema.ts`.

---

## Persistência

O SQLite armazena os dados oficiais do Paulistão e também:

- Contas dos visitantes e suas sessões
- Simulações salvas por cada conta, com os placares simulados e as escolhas do mata-mata

Regras:

- As simulações permanecem disponíveis após reiniciar a aplicação.
- Resultados simulados nunca alteram os dados oficiais: ficam em tabelas próprias.
- O cliente envia somente o nome, a rodada escolhida e os placares completos. O servidor grava tudo em uma única transação.
- A classificação simulada, os confrontos do mata-mata e o campeão não são gravados: são refeitos a partir dos placares, das escolhas e dos resultados oficiais mais recentes.
- Cada conta vê somente as próprias simulações.
- Ao excluir uma conta, o banco exclui também as suas sessões e simulações.
- Ativar `foreign_keys` e `journal_mode = WAL` ao abrir a conexão.
- Alterar o schema somente por migration.

---

## Contas

- `usuario`: identificador interno (UUID), e-mail em minúsculas, identificador do Google, quando usado, e data de criação.
- `sessao`: SHA-256 do valor do cookie, conta, início, vencimento e o aviso de que o e-mail atual do Google pertence a outra conta. Vale por 30 dias. As vencidas são apagadas ao iniciar o portal e a cada minuto.
- Os códigos de entrada, os e-mails não confirmados e os limites de envio ficam só na memória do servidor, por pouco mais de 1 hora, no máximo. Reiniciar o portal invalida os códigos pendentes.
- A carga dos dados oficiais não altera contas nem sessões.
- Além das simulações, nenhum outro dado do visitante é guardado.

---

## Simulações

- `simulacao`: identificador interno (UUID), conta, nome de 1 a 60 caracteres, rodada escolhida, mata-mata e datas de criação e da última alteração. Cada conta pode ter até 50, e cada uma tem ao menos um placar, das rodadas ou do mata-mata.
- `simulacao_jogo`: placar de um jogo da primeira fase na simulação, com gols de 0 a 99. O placar de um jogo que já terminou continua guardado, mas o resultado oficial prevalece na conta.
- `simulacao.mata_mata`: JSON, nulo quando não há nada preenchido. Traz:
  - `placares`: no máximo um por jogo, identificado por fase, ordem do confronto na fase e jogo (1, ou 2 na volta), com os clubes, os gols e quem venceu nos pênaltis. Só vale para os clubes e o mando gravados. Um placar de um confronto que mudou continua guardado, fora da conta;
  - `escolhas`: por fase, os clubes de um empate e a ordem escolhida pelo visitante;
  - `jogosNaFinal`: formato escolhido, 1 ou 2 jogos, enquanto o regulamento não o define.
- O servidor confere se as fases, os confrontos e os clubes existem, e não se os confrontos ainda são esses: quem os monta é o navegador.
- Os placares e as escolhas não salvos ficam só na aba do navegador, em `sessionStorage`, e não chegam ao servidor.

---

## Dados Iniciais

Carregados por seed a partir de arquivos JSON em `src/server/db/seed/`: regulamento, clubes, estádios, jogadores, comissão técnica, jogos, classificação publicada pela FPF e Ranking FPF. Os cartões de cada jogo, quando houver, entram junto com o jogo.

- O seed pode ser executado várias vezes sem duplicar dados nem apagar simulações.
- Um jogo usado em simulações não sai do banco: se ele faltar nos arquivos, a carga termina com erro e não altera nada. A opção `--retirar-simulados` retira das simulações só os placares desses jogos e informa quantos saíram.
- **Não inventar dados.** Se faltar elenco, placar ou pontuação, deixar o campo nulo e avisar.
- Registrar nos arquivos a fonte e a data de referência de cada conjunto de dados.
- Guardar datas em UTC (ISO 8601) e exibir no fuso do navegador. Se só o dia do jogo for conhecido, deixar o horário nulo.
- Guardar a data de nascimento dos jogadores e calcular a idade. Se a fonte só trouxer a idade, deixar a data nula, sem estimar.
- Carregar só a comissão técnica que a fonte confirma como atual. Do São Paulo, apenas o técnico: o site ainda mostrava a comissão anterior na coleta. A lista de clubes nessa situação está em `converter.ts`.
- Guardar os escudos dos clubes como arquivos locais em `src/client/public/escudos/`. Exibir a sigla do clube se a imagem faltar. As fontes atuais não trazem siglas: avisar na carga, sem inventá-las.
