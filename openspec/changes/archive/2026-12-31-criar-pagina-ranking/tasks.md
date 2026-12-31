# Tasks

## 1. API do ranking

- [x] 1.1 Acrescentar `listar()` e `listarSemPontuacao()` a `ranking-repository.ts`; verificar com testes: 19 linhas, 13 com clube, Ponte Preta sem clube, e Capivariano, Juventus e Noroeste sem pontuação
- [x] 1.2 Criar `shared/types/ranking.ts` e `ranking-service.ts`; verificar com testes: ordem por posição, clubes sem posição por pontos e nome, nome do portal para participantes e da fonte para os demais, nulos preservados e, sem linhas, `semPontuacao` vazia
- [x] 1.3 Criar `GET /api/ranking` e montá-la em `app.ts`; verificar com testes: dados iniciais, banco vazio, falha com resposta 500 sem detalhes e ausência de caminhos de arquivos

## 2. Página

- [x] 2.1 Criar `descreverPosicao` e `descreverVariacao` em `formatacao.ts`; verificar com testes: posição, subida, queda, uma posição, zero e, nas duas, nulo
- [x] 2.2 Extrair `Cabecalho` de `TabelaClassificacao.tsx` e aceitar clube nulo em `Escudo`; verificar com `npm run typecheck` e, no navegador, que a Classificação e a página inicial continuam iguais
- [x] 2.3 Criar `TabelaRanking.tsx`, com os nomes completos das colunas, o destaque, a legenda e a nota sobre "n/d", e a classe `.participante` em `estilo.css`; verificar com `npm run typecheck`
- [x] 2.4 Criar `services/ranking.ts` e `pages/Ranking.tsx`, com os textos de origem; em `main.tsx`, incluir a rota `/ranking` entre as prontas e, em `areas.ts`, marcá-la como sem páginas internas; atualizar o teste de `areas.ts` e verificar no navegador os cenários da spec, o link "Ver ranking completo" e o uso pelo teclado
- [x] 2.5 Atualizar a descrição no `README.md`

## 3. Verificação integrada

- [x] 3.1 Executar `npm run typecheck`, `npm test` e `npm run build`, e registrar o tamanho do JavaScript antes e depois
- [x] 3.2 Conferir o build de produção em 360 px e 1240 px, com os dados atuais e com bancos temporários sem ranking, sem a procedência do ranking e com todos os dados preenchidos: sem rolagem horizontal da página, sem erros no console e com a tabela igual à de `fontes/ranking-da-fpf-e-clubes-paulistas-2027.md`; verificar que o banco padrão não mudou
