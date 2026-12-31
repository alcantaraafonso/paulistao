# Tasks

## 1. Mover o protótipo

- [ ] 1.1 Encerrar o servidor do protótipo, registrar os hashes dos arquivos e o resultado de `npm test`; verificar que a porta 3027 está livre e que os testes passam antes da mudança
- [ ] 1.2 Mover `src`, `public`, `config`, `demo`, `test`, `dados`, `package.json` e `README.md` para `prototipo/`; verificar pelos hashes que nenhum arquivo se perdeu ou mudou
- [ ] 1.3 Ajustar `pastaFontes` para `../fontes/dados` e os caminhos e comandos do `prototipo/README.md`; verificar que `npm test` passa em `prototipo/` e que "Atualizar dados" informa que não há novidades
- [ ] 1.4 Iniciar o protótipo e a demonstração a partir de `prototipo/`; verificar que as portas 3027 e 3028 respondem e que os escudos carregam
- [ ] 1.5 Reescrever o `.gitignore` com regras ancoradas na raiz (`/data/`, `/dist/`, `/prototipo/dados/`, `/prototipo/demo/fontes/`, `/prototipo/demo/dados/`); verificar, em uma pasta temporária com git, que `fontes/dados` não é ignorada e que as pastas geradas são

## 2. Base do projeto

- [ ] 2.1 Criar `package.json` com `engines` em Node 24 ou superior e instalar as dependências do design, sem `@fastify/cookie` e Chart.js; verificar que `better-sqlite3` abre um banco em memória
- [ ] 2.2 Criar `tsconfig.json` em modo `strict` e a configuração do Vitest limitada a `src/`; verificar que `npm run typecheck` e `npm test` rodam com um teste mínimo e não executam os testes do protótipo
- [ ] 2.3 Criar o teste de limites entre `client`, `server` e `shared`; verificar que ele falha com um import proibido temporário e passa sem ele

## 3. Banco e migrations

- [ ] 3.1 Criar `schema.ts` com as tabelas e restrições do design e gerar a primeira migration com `npm run db:generate`; verificar que gerar de novo não produz mudanças
- [ ] 3.2 Criar a abertura da conexão, com `foreign_keys` e `journal_mode = WAL`, e o `npm run db:migrate`; verificar por teste a criação do arquivo e da pasta, o uso de `DATABASE_PATH` e a repetição sem efeito
- [ ] 3.3 Testar a integridade dos jogos: clube contra si mesmo e placar incompatível com a situação são recusados
- [ ] 3.4 Testar as tabelas de simulação: visitante obrigatório, placar único por jogo, jogo inexistente recusado, faixa de posições no empate, exclusão em cascata e dados oficiais intactos

## 4. Dados iniciais

- [ ] 4.1 Definir os schemas Zod dos arquivos do seed; verificar por teste que recusam jogo com clube inexistente e critério de desempate desconhecido
- [ ] 4.2 Criar `npm run db:seed:gerar`, que converte `fontes/dados` e copia os 16 escudos; verificar que executar duas vezes gera arquivos idênticos e que os exemplos de data das specs (com e sem horário) são respeitados
- [ ] 4.3 Criar `npm run db:seed`, com validação prévia, transação única e remoção do que saiu dos arquivos; verificar por teste 16 clubes, 398 jogadores, 64 jogos em 8 rodadas e 19 clubes no ranking, 13 deles participantes
- [ ] 4.4 Testar a repetição da carga: mesmas quantidades e identificadores, placar novo atualiza o jogo, jogador retirado some e simulações permanecem iguais
- [ ] 4.5 Testar as falhas da carga: arquivo inválido, banco sem tabelas e jogo retirado que está em uso por simulação terminam com mensagem clara e sem alterar o banco
- [ ] 4.6 Exibir os avisos de dados ausentes calculados na carga; verificar por teste os avisos do ranking, dos clubes sem sigla, dos jogadores, dos jogos e da classificação publicada
- [ ] 4.7 Testar a procedência gravada (ranking atribuído à CBF, com referência em 07/12/2026) e o regulamento carregado (pontos, seis critérios na ordem e zonas)

## 5. Servidor

- [ ] 5.1 Criar `app.ts` com injeção manual e a rota `GET /api/status` em routes, services e repositories, com o contrato Zod em `src/shared/types`; verificar por teste as respostas com banco carregado e vazio
- [ ] 5.2 Tratar rota inexistente e falha interna; verificar por teste o 404 em JSON para GET e POST e o 500 sem detalhes internos
- [ ] 5.3 Servir a interface compilada na mesma porta; verificar por teste que `/clubes/santos` entrega a página e que `/api/nao-existe` não
- [ ] 5.4 Criar `index.ts` com `PORT` e a verificação do banco; verificar que o processo termina com orientação quando o banco não existe, sem criar arquivo, e quando falta migration

## 6. Interface

- [ ] 6.1 Configurar Vite, React, React Router e Bootstrap com o proxy de `/api`; verificar que `npm run build` gera `dist/client` e `dist/server`
- [ ] 6.2 Criar a página inicial provisória com carregamento, erro com nova tentativa, banco vazio e quantidades; verificar os quatro estados no navegador, no computador e no celular
- [ ] 6.3 Criar a página de endereço não encontrado com link para o início; verificar no navegador

## 7. Execução e documentação

- [ ] 7.1 Criar `npm run dev` com os dois processos; verificar `/` e `/api/status` na porta 5173 e que Ctrl+C libera as portas 5173 e 3000
- [ ] 7.2 Criar o `README.md` da raiz com requisitos, instalação, comandos, variáveis de ambiente e link para o protótipo; verificar executando os comandos na ordem descrita
- [ ] 7.3 Renomear `claude.md` para `CLAUDE.md` e atualizar "Estrutura Física": remover a árvore antiga do protótipo e descrever a estrutura como criada; verificar que a árvore corresponde às pastas existentes e que os comandos listados existem no `package.json`

## 8. Verificação integrada

- [ ] 8.1 Em um banco novo indicado por `DATABASE_PATH`, executar `npm run typecheck`, `npm test`, `npm run build`, `npm run db:migrate`, `npm run db:seed` duas vezes e `npm start`; verificar as quantidades em `/api/status`, a página inicial no navegador sem erros e o 404 em JSON
- [ ] 8.2 Executar o portal e o protótipo ao mesmo tempo; verificar que as portas 3000 e 3027 respondem e que os testes do protótipo continuam passando
