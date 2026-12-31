# Tasks

## 1. API de jogos

- [x] 1.1 Mover `clubeSchema`, `jogoSchema` e `fonteSchema` para `shared/types/comum.ts` e atualizar os imports; verificar com `npm run typecheck` e com os testes atuais
- [x] 1.2 Mover as regras comuns de `inicio-service.ts` para `services/jogos.ts`; verificar que os testes atuais da página inicial passam sem alteração
- [x] 1.3 Criar `shared/types/jogos.ts`, `services/jogos-service.ts` e `GET /api/jogos`; verificar com testes: ordem com e sem horário e sem data, fases na ordem do regulamento, próximos jogos iguais aos da página inicial, contagem de jogos sem resultado, banco vazio e os 64 jogos dos dados iniciais, sem caminhos de arquivos na origem

## 2. Carregamento e erro

- [x] 2.1 Criar `useConsulta` e `EstadoConsulta`; verificar com `npm run typecheck` e, no navegador, na tarefa 3.3: carregamento, falha e nova tentativa

## 3. Página

- [x] 3.1 Criar `filtros-jogos.ts`; verificar com testes: cada filtro, combinação, valor inválido, troca de fase, duas fases com a mesma rodada, sem correspondência, agrupamento por dia em São Paulo e em Lisboa, jogo sem horário, jogo sem data e o grupo dos próximos jogos, com e sem filtro
- [x] 3.2 Criar `FiltrosJogos`, `AvisoDesatualizado` e `mostrarFase` em `ListaJogos`; verificar com `npm run typecheck` e que a página inicial continua igual
- [x] 3.3 Criar `pages/Jogos.tsx`, com a rota `/jogos` sem páginas internas; verificar no navegador os cenários da spec, o uso pelo teclado, o botão "Ir para os próximos jogos" e o botão voltar, e atualizar o teste de `areas.ts`
- [x] 3.4 Atualizar no `CLAUDE.md` o escopo de Jogos e a estrutura de pastas, e a descrição no `README.md`; verificar que os arquivos citados existem

## 4. Verificação integrada

- [x] 4.1 Executar `npm run typecheck`, `npm test` e `npm run build`, e registrar o tamanho do JavaScript antes e depois
- [x] 4.2 Conferir o build de produção em 360 px e 1240 px, com os dados atuais e com bancos temporários com jogos encerrados, em andamento, adiados, sem data e de outra fase: sem rolagem horizontal, sem erros no console e com a quantidade de jogos igual à do banco; verificar que o banco padrão não mudou
