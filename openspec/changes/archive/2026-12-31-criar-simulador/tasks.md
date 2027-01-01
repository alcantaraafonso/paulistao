# Tasks

## 1. API

- [x] 1.1 Criar `resultadoSchema` e derivar dele o tipo `Resultado`; extrair `primeiraRodadaPendente` para `services/jogos.ts` e usá-la em `inicio-service.ts`; verificar que os testes atuais passam sem mudança de expectativa
- [x] 1.2 Criar `shared/types/simulador.ts`, `simulador-service.ts` e a rota `GET /api/simulador`, montados em `app.ts`; verificar com testes: dados iniciais, jogo adiado, em andamento, remarcado e antecipado, só um antecipado antes da estreia, rodada em parte encerrada, só remarcados com as demais rodadas encerradas (62 resultados, a mesma tabela em que a Classificação abre), sem rodada a simular, rodada anterior incompleta, jogos com data passada na primeira fase e em outra, tabela publicada igual, divergente, sem resultados e mais de uma publicada, cada motivo, banco vazio e ausência de caminhos de arquivos

## 2. Interface

- [x] 2.1 Criar `client/simulacao.ts` com testes: valores aceitos e recusados, zero, placar incompleto, limpeza e os cenários de classificação da spec calculados com `classificar`
- [x] 2.2 Mover os textos dos motivos e das situações para `client/textos.ts`; acrescentar `anteriores` a `TabelaClassificacao` e criar `PlacaresSimulados.tsx`; verificar que as páginas de Classificação, Jogos e Início continuam iguais às da `main`
- [x] 2.3 Criar `services/simulador.ts` e `pages/Simulador.tsx`, com a rota em `main.tsx` e a área sem páginas internas em `areas.ts`; verificar no navegador os cenários da spec, inclusive endereço inexistente, teclado e nomes lidos por leitor de tela

## 3. Documentação

- [x] 3.1 Atualizar `docs/regulamento.md`, na parte do Simulador (até que rodada os resultados contam e desempate por cartões), e a estrutura de pastas do `CLAUDE.md`

## 4. Verificação integrada

- [x] 4.1 Executar `npm run typecheck`, `npm test` e `npm run build`
- [x] 4.2 Conferir o build de produção em 360 px e 1240 px, com os dados atuais e com bancos temporários no meio do campeonato, na rodada 8, só com jogos remarcados, com jogo em andamento, sem rodada a simular, com tabela publicada divergente e sem dados: sem rolagem horizontal da página, sem erros no console, com as outras páginas iguais às da `main` e com o banco idêntico antes e depois de simular
