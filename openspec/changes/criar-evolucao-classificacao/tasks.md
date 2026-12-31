# Tasks

## 1. Gráfico de linhas

- [x] 1.1 Confirmar que `criar-classificacao` está implementada e arquivada; verificar que `openspec/specs/classificacao/spec.md` existe e que `GET /api/classificacao` responde com `rodadas` e `rodadaInicial`
- [x] 1.2 Criar `LineChart.tsx` com as props do design; verificar com `npm run typecheck` e que ele não cita clube nem posição; no navegador, na tarefa 2.3

## 2. Evolução das posições

- [x] 2.1 Criar `src/client/evolucao.ts` com a montagem das séries e a troca de destaques; verificar com testes:
  - séries: rodadas 1 a 5, rodadas 4 a 7 sem dados, uma única rodada, antes da estreia (`rodada` nula), empate pendente, rodada publicada entre calculadas e rodada incompleta com asterisco
  - destaques: quarto clube no lugar do terceiro, retirada, novo clube no lugar livre, e cor e marcador dos outros mantidos
- [x] 2.2 Mover `Origem` de `pages/Classificacao.tsx` para `components/Origem.tsx`; verificar com `npm run typecheck` e que as fontes da página continuam iguais
- [x] 2.3 Criar `EvolucaoClassificacao.tsx`, com o estilo da tabela de posições, e incluí-lo em `pages/Classificacao.tsx`; verificar no navegador os cenários da spec, o uso pelo teclado, que a troca da rodada não altera o gráfico e nenhum erro no console ao sair da página e voltar; conferir as três cores com o validador da skill `dataviz`
- [x] 2.4 Atualizar no `CLAUDE.md` o escopo da Classificação, a seção de gráficos e a estrutura de pastas; verificar que os arquivos citados existem

## 3. Verificação integrada

- [x] 3.1 Executar `npm run typecheck`, `npm test` e `npm run build`, e registrar o tamanho do JavaScript antes e depois
- [x] 3.2 Conferir o build de produção em 360 px e 1240 px, com os dados atuais e com bancos temporários, incluindo uma rodada 1 com muitos empates, uma rodada publicada e uma incompleta: sem rolagem horizontal da página, sem erros no console e com as posições do gráfico iguais às das tabelas; verificar que o banco padrão não mudou
