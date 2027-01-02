# Proposal

## Why

O simulador termina na rodada 8 e não responde à pergunta seguinte do torcedor: quem o meu time enfrenta e até onde ele chega. Com todas as rodadas simuladas, já há o necessário para montar as quartas de final, a semifinal e a final.

## What Changes

- Nova seção "Mata-mata simulado" no Simulador, depois da classificação simulada. Ela abre quando todos os jogos da primeira fase têm resultado oficial ou placar completo, e antes disso informa quantos faltam.
- O mata-mata continua disponível depois do fim da primeira fase, com os resultados oficiais, até o primeiro jogo oficial do mata-mata entrar na tabela.
- Os confrontos e os mandos saem da classificação simulada e do regulamento. A semifinal e a final usam a melhor campanha, que soma os resultados de todas as fases anteriores. Um jogo decidido nos pênaltis conta como empate, o que é uma interpretação do portal, porque o regulamento não trata desse ponto.
- O visitante informa os placares do mata-mata. Em caso de empate, marca quem venceu nos pênaltis, sem placar dos pênaltis.
- **Empates na classificação ou na campanha:** quando só cartões ou sorteio resolveriam, o visitante escolhe a ordem, e a tela identifica a escolha como dele.
- **Final:** o visitante escolhe entre jogo único e ida e volta, com o aviso de que a FPF ainda não confirmou o formato. Quando o regulamento importado trouxer o formato, a escolha some.
- Mudar um placar refaz os confrontos seguintes. Um placar só vale para os clubes e o mando para os quais foi informado.
- O mata-mata é guardado na aba e salvo na conta, junto com a simulação. Uma simulação pode ter só placares do mata-mata, e "Minhas simulações" passa a contá-los.
- "Limpar mata-mata", e "Limpar todas as rodadas" passa a limpar também o mata-mata.
- Os confrontos do regulamento importado passam a ter as posições em número, além do texto. É preciso repetir a carga dos dados.

### Fora desta mudança

- **Simular com jogos oficiais do mata-mata na tabela.** A partir do primeiro deles, a seção sai do simulador. Juntar resultados oficiais e simulados nessas fases exige guardar quem venceu nos pênaltis, dado que a tabela de jogos ainda não tem, e pede outra proposta.
- Data, horário, estádio e prorrogação nos jogos simulados.
- Simular só o mata-mata, com uma classificação montada à mão.
- Probabilidades e projeções.
- A seção "Mata-mata" da página de Jogos.

## Capabilities

### New Capabilities

- `simulador-mata-mata`: como a simulação continua nas quartas, na semifinal e na final, a partir da classificação simulada.

### Modified Capabilities

- `simulador`: a página continua útil depois do fim da primeira fase, para o mata-mata, e "Limpar todas as rodadas" apaga também o mata-mata.
- `simulacoes-salvas`: a simulação salva passa a incluir o mata-mata, que também conta como placar para salvar e na lista.
- `dados-campeonato`: o regulamento carregado traz as posições de cada confronto do mata-mata, conferidas na carga.
- `conta`: a página de privacidade cita o mata-mata entre os dados das simulações salvas.

## Impact

- **Dados:** `fontes/dados/fpf/regulamento.json`, `converter.ts`, `esquemas.ts`, `validar.ts` e o `regulamento.json` do seed. Quem já tem o portal precisa executar `npm run db:migrate` e `npm run db:seed`.
- **Banco:** uma migration acrescenta uma coluna a `simulacao`. As simulações já salvas continuam iguais.
- **API:** `/api/simulador` ganha os confrontos do mata-mata e deixa de vir vazio quando só ele resta a simular, e `/api/simulacoes` passa a receber e devolver o mata-mata da simulação.
- **Cliente:** módulo novo `mata-mata.ts`, componentes novos da seção, e ajustes em `rascunho.ts`, `SalvarSimulacao.tsx`, `PlacaresSimulados.tsx`, `pages/Simulador.tsx` e `pages/Privacidade.tsx`. O cálculo da classificação não muda.
- **Documentos:** `docs/PRD.md`, `docs/regulamento.md`, `docs/estrutura-dados.md`, `README.md`, `prototipo/README.md`, com o formato do regulamento, e `CLAUDE.md`.
- **Dependências:** nenhuma nova.
