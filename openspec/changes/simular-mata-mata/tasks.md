# Tasks

## 1. Regulamento

- [x] 1.1 Acrescentar `posicoes` aos confrontos em `fontes/dados/fpf/regulamento.json`, `converter.ts`, `esquemas.ts` e `faseMataMataSchema`, e conferi-las em `validar.ts`; verificar com testes: dados atuais, posição repetida, faltante, em ordem trocada, fases que não se encaixam, mais posições do que clubes e `jogosPorConfronto` 3, e que `npm run db:seed:gerar` só muda `regulamento.json`; atualizar o formato em `prototipo/README.md` e verificar que os testes do protótipo passam
- [x] 1.2 Entregar `mataMata` em `/api/simulador`; verificar com testes: dados atuais, regulamento sem confrontos, sem `posicoes`, tabela com um jogo das quartas, com a primeira fase em aberto e encerrada, primeira fase encerrada sem jogos do mata-mata (`rodadaAbertura` nula e 64 resultados) e cada `motivo`, e que a resposta de `/api/jogos` continua válida com e sem `posicoes`
- [x] 1.3 Atualizar "Mata-mata", "Regulamento como dado" e "Simulador" em `docs/regulamento.md`; verificar que o texto não diz mais que as regras do mata-mata são só para exibição nem que ele está fora do simulador, e que a contagem dos pênaltis na campanha aparece como interpretação do portal

## 2. Montagem dos confrontos

- [x] 2.1 Criar `client/mata-mata.ts` com a montagem das fases e a campanha; verificar com testes: primeira fase incompleta, quartas, semifinal com a ordem alterada pelos pontos das quartas, pênaltis contados como empate, final, campeão, dados oficiais misturados com placares e primeira fase só com resultados oficiais
- [x] 2.2 Acrescentar a ordem dos empates; verificar com testes: grupo que cruza o 8º lugar, grupo fora das vagas, última posição por exclusão, grupo que muda de clubes, mesmo grupo em outra faixa, troca de um clube já escolhido, escolhas que se cruzam, todos os 16 empatados e empate na campanha da semifinal e da final
- [x] 2.3 Acrescentar placares, pênaltis e formato da final; verificar com testes: placar de outro confronto, de mando invertido e desfeito, contagem dos que ficam de fora em cada causa, vencedor nos pênaltis ignorado sem igualdade, final sem formato, em jogo único, em ida e volta com 3 x 0 e 0 x 1, com vitória e empate, com o mando a definir, troca de formato ida e volta, com e sem o jogo único preenchido, e formato definido pelo regulamento

## 3. Rascunho e gravação

- [x] 3.1 Incluir o mata-mata em `rascunho.ts`; verificar com testes: conteúdo guardado por uma aba da versão atual, mudança durante a gravação, saída da conta, abertura de simulação com e sem mata-mata, nova simulação, limpeza, descarte de clubes, fases e confrontos que deixaram de existir e nenhum descarte com `mataMata` nulo na API
- [x] 3.2 Criar a migration e incluir o mata-mata no contrato, no repositório e no serviço de simulações; verificar com testes: salvar, alterar e abrir, campo ausente e nulo ao alterar, cada recusa da decisão 6, só placares do mata-mata, nenhum placar, jogo 2 com jogo único definido, placar de um confronto que já não vale, quantidade na lista e simulação gravada antes da migration, e que `git diff` mostra só a migration nova
- [x] 3.3 Atualizar `pages/Privacidade.tsx`, `docs/estrutura-dados.md` (Persistência e Simulações) e a parte de simulações de `docs/regulamento.md`; verificar que os três citam o que é guardado do mata-mata

## 4. Interface

- [x] 4.1 Extrair `CamposDoPlacar.tsx` de `PlacaresSimulados.tsx`; verificar no navegador que as rodadas continuam iguais às da `main`, inclusive borda vermelha, foco e textos
- [x] 4.2 Criar `MataMataSimulado.tsx` e `OrdemDosEmpates.tsx` e usá-los em `pages/Simulador.tsx`; verificar no navegador os cenários de `simulador-mata-mata`, com mouse e só com teclado, o foco durante a digitação e os anúncios, e a página com a primeira fase encerrada, com e sem jogo oficial das quartas
- [x] 4.3 Acrescentar "Limpar mata-mata" e estender "Limpar todas as rodadas" e a contagem de incompletos; verificar no navegador com confirmação aceita e recusada, com placares fora da conta e sem nada preenchido
- [x] 4.4 Atualizar `docs/PRD.md` (seções 2, 4, 5.4, 7 e 8.3), `README.md`, `CLAUDE.md` e o propósito de `openspec/specs/simulador/spec.md`; verificar que nenhum documento fora de `fontes/` e do histórico de `openspec/` ainda diz que o mata-mata não é simulado

## 5. Verificação integrada

- [x] 5.1 Executar `npm run typecheck`, `npm test` e `npm run build`
- [x] 5.2 Conferir o build em 360 px e 1240 px, em bancos temporários: dados atuais até o campeão, meio do campeonato, última rodada em aberto, primeira fase encerrada, um jogo das quartas na tabela, banco sem `posicoes` e sem dados; salvar, reabrir em outra sessão e reabrir depois de um resultado oficial que muda a ordem; sem rolagem horizontal nem erros no console, com as outras páginas iguais às da `main` e as tabelas oficiais idênticas antes e depois

## 6. Correções da revisão do código

- [x] 6.1 Não enviar o mata-mata oculto que não mudou na aba, contar os incompletos fora da tela e apagar a escolha dos pênaltis ao mudar os gols; verificar com testes que reproduzem cada caso
- [x] 6.2 Acrescentar o botão que apaga os placares substituídos, citar as escolhas nas confirmações e usar um só esquema para a quantidade de jogos por confronto; verificar no navegador em 360 px e 1240 px, com a primeira fase em aberto e encerrada
- [x] 6.3 Executar `npm run typecheck`, `npm test` e `npm run build`
