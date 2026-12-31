# Estrutura de dados

Como o portal armazena, carrega e formata os dados. As tabelas estão definidas em `src/server/db/schema.ts`.

---

## Persistência

O SQLite armazena os dados oficiais do Paulistão e também:

- Simulações realizadas
- Resultados simulados dos jogos
- Classificações geradas a partir das simulações

Regras:

- As simulações permanecem disponíveis após reiniciar a aplicação.
- Resultados simulados nunca alteram os dados oficiais: ficam em tabelas próprias.
- O cliente envia somente os placares. O servidor recalcula a classificação e grava tudo em uma única transação.
- Como não há login, cada navegador recebe um identificador anônimo (UUID) em cookie `httpOnly`, e cada visitante vê somente as próprias simulações.
- Ativar `foreign_keys` e `journal_mode = WAL` ao abrir a conexão.
- Alterar o schema somente por migration.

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
