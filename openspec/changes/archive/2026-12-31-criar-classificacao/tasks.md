# Tasks

## 1. Cálculo compartilhado

- [x] 1.1 Criar `src/shared/classificacao/criterios.ts`, usá-lo na validação do seed e no tipo da coluna `criterios_desempate`; verificar que os testes do seed passam e que `npm run db:generate` não gera migration
- [x] 1.2 Criar `src/shared/classificacao/classificar.ts` com `classificar` e `zonaDe`; verificar com testes unitários: vitória, empate e derrota, vitórias antes do saldo, cartões, ordem trocada no regulamento, cartões ausentes sem uso dos amarelos, sorteio, empate de três clubes que se divide, faixa dentro e no limite da zona, e 16 clubes sem resultado

## 2. Carga dos dados

- [x] 2.1 Validar, em `validar.ts`, que cada rodada publicada existe na primeira fase e traz cada clube uma vez, com posições entre 1 e o total de clubes; verificar com testes para 15 clubes, rodada 9 e posição 17, e que `npm run db:seed` aceita os dados atuais

## 3. API da classificação

- [x] 3.1 Criar `src/shared/types/classificacao.ts` com os schemas Zod e os tipos da resposta; verificar com `npm run typecheck`
- [x] 3.2 Criar `classificacao-repository.ts` e ampliar `procedencia-repository.ts`; verificar com testes sobre o seed em memória: 16 clubes, 64 jogos da primeira fase, regulamento, cartões gravados em um jogo e as origens
- [x] 3.3 Mover `semCaminhos` para `services/origem.ts`; verificar que os testes da página inicial passam sem alteração
- [x] 3.4 Criar `classificacao-service.ts`; verificar com testes: jogos em andamento, adiados e das quartas fora da conta, corte por rodada, jogo adiado realizado depois, rodadas disponíveis, rodada de abertura (sequência completa, jogo antecipado e só jogo antecipado), jogos pendentes, tabela publicada com e sem diferenças, publicada sem resultados, posição dentro da faixa, posições publicadas repetidas, antes da estreia e cada motivo de bloqueio
- [x] 3.5 Criar a rota `GET /api/classificacao` e montá-la em `app.ts`; verificar com testes de rota para banco carregado, banco vazio e falha interna, validando a resposta com o schema, e que `/api/inicio` não mudou

## 4. Página da classificação

- [x] 4.1 Criar `TabelaClassificacao.tsx` com colunas, faixas, zonas, legenda e aviso de empate, inclusive o de posições repetidas na publicação; verificar com `npm run typecheck` e, no navegador, na tarefa 4.2
- [x] 4.2 Criar `services/classificacao.ts` e `pages/Classificacao.tsx`, com escolha da rodada, jogos que faltam, diferenças, regras e origens, e ligar a rota em `main.tsx`; verificar no navegador a página com os dados atuais e com resultados até a rodada 5, um empate no limite da zona, posições publicadas repetidas, os nomes completos das colunas para leitores de tela e que as demais áreas continuam em construção
- [x] 4.3 Ajustar `areas.ts` e `Moldura.tsx` para áreas sem páginas internas; verificar com testes de `areaDe` para `/classificacao`, `/classificacao/x` e `/clubes/santos`, e no navegador o título da aba e o menu em `/classificacao/x`
- [x] 4.4 Tratar carregamento, falha com nova tentativa e cada motivo de bloqueio; verificar cada estado no navegador

## 5. Documentação

- [x] 5.1 Atualizar no `CLAUDE.md` a estrutura de pastas e no `README.md` a descrição do portal; verificar que os arquivos e pastas citados existem

## 6. Verificação integrada

- [x] 6.1 Executar `npm run typecheck`, `npm test` e `npm run build`, e registrar o tamanho do JavaScript antes e depois
- [x] 6.2 Conferir o build de produção em 360 px e 1240 px, com os dados atuais e com bancos temporários (rodada incompleta, 64 jogos encerrados, tabela publicada com diferenças): sem rolagem horizontal da página, sem erros no console e com os números iguais aos do cálculo feito à parte
- [x] 6.3 Verificar que o banco padrão e os arquivos do seed não mudaram
