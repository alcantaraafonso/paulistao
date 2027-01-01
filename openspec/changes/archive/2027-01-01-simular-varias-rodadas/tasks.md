# Tasks

## 1. API

- [x] 1.1 Mudar `shared/types/simulador.ts` e `simulador-service.ts` para entregar todas as rodadas; verificar com testes: dados iniciais (64 jogos, abertura na 1), adiado, remarcado, antecipado, só remarcados, só adiados, todos encerrados com os campos vazios, cada linha da tabela de `rodadaDisputada` do design, rodadas disputadas com jogos faltando, jogos de outra fase, tabela publicada, cada motivo, banco vazio e ausência de caminhos de arquivos

## 2. Interface

- [x] 2.1 Ampliar `client/simulacao.ts`; verificar com testes: rodadas do passador, rodada considerada antes da estreia, ao avançar e ao voltar a uma rodada antiga, placares posteriores fora da conta, avisos com e sem placar, resultado oficial só na simulada, limpeza de uma rodada, jogo adiado simulado e 8 rodadas completas com 8 jogos por clube
- [x] 2.2 Criar `PassadorDeRodadas.tsx`, mover `irPara` para um arquivo comum e atualizar `PlacaresSimulados.tsx`, `TabelaClassificacao.tsx` (nome da coluna) e `pages/Simulador.tsx`, com os textos citados no design; verificar no navegador os cenários da spec, o foco nos limites, o anúncio da rodada e a confirmação aceita e recusada
- [x] 2.3 Atualizar a frase da chamada do simulador em `pages/Inicio.tsx`

## 3. Documentação

- [x] 3.1 Atualizar o escopo em `docs/PRD.md` e `CLAUDE.md` e as regras do Simulador em `docs/regulamento.md`; corrigir o propósito em `openspec/specs/simulador/spec.md`, que o arquivamento não altera; verificar que nenhum documento fora de `fontes/` e do histórico de `openspec/` ainda limita a simulação à próxima rodada

## 4. Verificação integrada

- [x] 4.1 Executar `npm run typecheck`, `npm test` e `npm run build`
- [x] 4.2 Conferir o build de produção em 360 px e 1240 px, com os dados atuais e com bancos temporários no meio do campeonato, só com remarcados, só com adiados, com uma rodada inteira adiada, com um antecipado como único resultado, só com a rodada 8 pendente, tudo encerrado e sem dados: sem rolagem horizontal, sem nomes cortados, sem erros no console, com as outras páginas iguais às da `main`, salvo a frase da página inicial, e com os bancos idênticos antes e depois
