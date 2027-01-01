# Estrutura de dados

Como o portal armazena, carrega e formata os dados. As tabelas estão definidas em `src/server/db/schema.ts`.

---

## Persistência

O SQLite armazena os dados oficiais do Paulistão e também:

- Simulações realizadas
- Resultados simulados dos jogos
- Classificações geradas a partir das simulações
- Contas dos visitantes e suas sessões

Regras:

- As simulações permanecem disponíveis após reiniciar a aplicação.
- Resultados simulados nunca alteram os dados oficiais: ficam em tabelas próprias.
- O cliente envia somente os placares. O servidor recalcula a classificação e grava tudo em uma única transação.
- Cada visitante verá somente as próprias simulações. A tabela `simulacao` ainda prevê um identificador anônimo do navegador: a mudança que criar o salvamento vai trocá-lo pela conta.
- Ao excluir uma conta, o banco exclui também as suas sessões.
- Ativar `foreign_keys` e `journal_mode = WAL` ao abrir a conexão.
- Alterar o schema somente por migration.

---

## Contas

- `usuario`: identificador interno (UUID), e-mail em minúsculas, identificador do Google, quando usado, e data de criação. Nenhum outro dado do visitante é guardado.
- `sessao`: SHA-256 do valor do cookie, conta, início, vencimento e o aviso de que o e-mail atual do Google pertence a outra conta. Vale por 30 dias. As vencidas são apagadas ao iniciar o portal e a cada minuto.
- Os códigos de entrada, os e-mails não confirmados e os limites de envio ficam só na memória do servidor, por pouco mais de 1 hora, no máximo. Reiniciar o portal invalida os códigos pendentes.
- A carga dos dados oficiais não altera contas nem sessões.

---

## Dados Iniciais

Carregados por seed a partir de arquivos JSON em `src/server/db/seed/`: regulamento, clubes, estádios, jogadores, comissão técnica, jogos, classificação publicada pela FPF e Ranking FPF. Os cartões de cada jogo, quando houver, entram junto com o jogo.

- O seed pode ser executado várias vezes sem duplicar dados nem apagar simulações.
- **Não inventar dados.** Se faltar elenco, placar ou pontuação, deixar o campo nulo e avisar.
- Registrar nos arquivos a fonte e a data de referência de cada conjunto de dados.
- Guardar datas em UTC (ISO 8601) e exibir no fuso do navegador. Se só o dia do jogo for conhecido, deixar o horário nulo.
- Guardar a data de nascimento dos jogadores e calcular a idade. Se a fonte só trouxer a idade, deixar a data nula, sem estimar.
- Carregar só a comissão técnica que a fonte confirma como atual. Do São Paulo, apenas o técnico: o site ainda mostrava a comissão anterior na coleta. A lista de clubes nessa situação está em `converter.ts`.
- Guardar os escudos dos clubes como arquivos locais em `src/client/public/escudos/`. Exibir a sigla do clube se a imagem faltar. As fontes atuais não trazem siglas: avisar na carga, sem inventá-las.
