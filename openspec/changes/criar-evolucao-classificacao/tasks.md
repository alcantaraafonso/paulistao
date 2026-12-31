# Tasks

## 1. Gráfico de linhas

- [ ] 1.1 Confirmar que `criar-classificacao` está implementada e arquivada; verificar que `openspec/specs/classificacao/spec.md` existe e que `GET /api/classificacao` responde com `rodadas` e `rodadaInicial`
- [ ] 1.2 Criar `LineChart.tsx`; verificar com `npm run typecheck` e que ele não cita clube nem posição; no navegador, na tarefa 2.2

## 2. Evolução das posições

- [ ] 2.1 Criar a montagem das séries e a troca de destaques como funções puras; verificar com testes: rodadas 1 a 5, rodadas 4 a 7 sem dados, uma única rodada, empate pendente, troca do terceiro clube com as cores dos outros mantidas e retirada de um destaque
- [ ] 2.2 Criar `EvolucaoClassificacao.tsx` e incluí-lo em `pages/Classificacao.tsx`; verificar no navegador os cenários da spec, o uso pelo teclado e nenhum erro no console ao sair da página e voltar; conferir as três cores com o validador da skill `dataviz`
- [ ] 2.3 Atualizar no `CLAUDE.md` o escopo da Classificação e a seção de gráficos; verificar que os arquivos citados existem

## 3. Verificação integrada

- [ ] 3.1 Executar `npm run typecheck`, `npm test` e `npm run build`, e registrar o tamanho do JavaScript antes e depois
- [ ] 3.2 Conferir o build de produção em 360 px e 1240 px, com os dados atuais e com bancos temporários: sem rolagem horizontal da página, sem erros no console e com as posições do gráfico iguais às das tabelas; verificar que o banco padrão não mudou
