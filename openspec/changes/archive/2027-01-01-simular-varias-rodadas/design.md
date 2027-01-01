# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). Situação atual:

- `simulador-service.ts` escolhe uma rodada e entrega só os jogos e resultados dela. `ateRodada` é a maior entre a rodada simulada e a `rodadaInicial` da Classificação, que só segue a sequência contínua de rodadas com resultado desde a 1.
- `pages/Simulador.tsx` guarda os placares por id de jogo, e `resultadosSimulados(jogos, placares)` aceita qualquer lista de jogos. Os ids já bastam para várias rodadas.
- `classificar()` não muda.

## Goals / Non-Goals

**Goals:**

- Trocar de rodada na hora, sem nova consulta.
- Manter uma só regra para a rodada de abertura e para a rodada considerada.

**Non-Goals:**

- Estrutura para o mata-mata ou para o salvamento. Cada proposta acrescenta o que precisar.

## Decisions

### 1. A API entrega todas as rodadas; o navegador recorta

| Campo | Conteúdo |
| --- | --- |
| `motivo`, `regulamento`, `clubes`, `publicada`, `jogosSemResultado`, `fontes` | como hoje |
| `rodadaAbertura` | rodada em que o simulador abre, ou nula |
| `rodadaDisputada` | última rodada disputada (decisão 2), ou nula se não houver |
| `totalRodadas` | número da última rodada da primeira fase; zero se não houver o que simular |
| `jogos` | todos os jogos da primeira fase, por rodada, data, horário e mandante |
| `resultados` | todos os resultados oficiais da primeira fase, cada um com a sua `rodada` |

Saem `rodada`, `ateRodada`, `fora`, `outrosSemResultado` e `encerradosDepois`: passam a depender da rodada escolhida e são calculados no navegador. São 64 jogos no total.

Com `motivo` preenchido, inclusive `sem-rodada`, `rodadaAbertura`, `rodadaDisputada` e `publicada` são nulas, `totalRodadas` e `jogosSemResultado` são zero, e `jogos` e `resultados` vêm vazios, como hoje.

*Alternativa:* uma consulta por rodada. Exigiria rede a cada passo, e o navegador precisaria juntar as respostas de qualquer forma, porque a classificação soma todas.

### 2. Rodada considerada

`considerada(escolhida) = maior entre a escolhida e rodadaDisputada`. Ela garante que voltar à rodada 1 para simular um jogo adiado não apaga da tabela as rodadas 2 e 3, já disputadas.

`rodadaDisputada` é calculada em `simulador-service.ts`. Percorre as rodadas a partir da 1 e para na primeira sem nenhum resultado que ainda tenha jogo agendado ou em andamento, não remarcado. Vale a última com resultado antes dessa parada.

| Situação | `rodadaDisputada` |
| --- | --- |
| Rodadas 1 a 3 disputadas, 4 agendada | 3 |
| O mesmo, com um jogo antecipado da 8 encerrado | 3 |
| Rodadas 1 e 3 a 5 encerradas, 2 inteira adiada, 6 agendada | 5 |
| Só restam os jogos adiados da rodada 2 | 8 |
| O único resultado é um jogo antecipado da 8 | nula: ele só conta ao chegar à 8 |

Deixa de usar `rodadaInicial` da Classificação, que para antes de uma rodada inteira adiada e vale 8 no último caso. A página de Classificação não muda: nesses casos raros, ela pode abrir em uma rodada diferente da considerada pelo simulador, e cada página informa a sua.

A classificação atual usa `considerada(rodadaAbertura)`, sem placares, e não muda ao passar as rodadas. A coluna "Ant." vira "Atual", porque a comparação deixa de ser só com a rodada anterior.

*Alternativa:* comparar com a rodada anterior da própria simulação. Mostraria a evolução passo a passo, mas a pergunta do visitante é o que muda em relação a hoje.

### 3. Rodada de abertura

O serviço usa `primeiraRodadaPendente`, sem mudança. Se ela for nula e houver jogos adiados, abre na menor rodada entre eles. `sem-rodada` passa a significar que todos os jogos estão encerrados. A regra da página inicial não muda.

### 4. Funções puras em `client/simulacao.ts`

- `rodadasSimulaveis(jogos)`: rodadas com ao menos um jogo não encerrado, em ordem.
- `considerada(escolhida, rodadaDisputada)`.
- `encerradosSoNaSimulada`: resultados oficiais posteriores à rodada da classificação atual que já entraram na simulada.
- `contarFora`: jogos de outras rodadas sem placar e encerrados posteriores, para os avisos.
- `limparRodada(placares, jogos)`.

`resultadosSimulados` continua igual e recebe os jogos não encerrados até a rodada considerada.

### 5. Interface

- `components/PassadorDeRodadas.tsx`: botão "Rodada anterior", seletor nativo e botão "Próxima rodada". Cada opção do seletor mostra o preenchimento, como "Rodada 5 (3 de 8)". O componente recebe as rodadas, a escolhida e a função de troca; não conhece placares.
- Nos limites, os botões usam `aria-disabled` em vez de `disabled`, para o foco não se perder. Com uma única rodada, o passador não aparece.
- Um texto em `role="status"` informa "Rodada 5 de 8: 3 de 8 placares completos".
- Depois dos jogos, um botão "Ir para a rodada 6" evita voltar ao alto da página no celular. Ele leva ao título da rodada e move o foco, com a função `irPara`, hoje privada de `pages/Jogos.tsx`, que passa para um arquivo comum. A troca usa `flushSync`, para que o título e os avisos da nova rodada já estejam na tela quando o foco se mover.
- "Limpar esta rodada" age na hora. "Limpar todas as rodadas" só aparece com placares em mais de uma rodada e pede confirmação com `window.confirm`, porque pode apagar até 64 placares.
- Sem placar na conta, a página diz "Nenhum placar entrou na conta", e só acrescenta que a tabela é igual à atual quando as duas usam os mesmos resultados. Se houver resultados oficiais só na simulada, informa quantos.
- Mudam também os textos "os jogos estão encerrados ou adiados", que passa a citar só os encerrados, e "Carregando a próxima rodada…", que vira "Carregando o simulador…".
- "Fora da simulação" vira "Resultados oficiais", porque só restam nele os jogos encerrados.
- `SITUACOES` já tem "Adiado". Um jogo adiado sem data mostra "Data a definir".

### 6. Escopo e documentos

Alterar o PRD (seções 2, 4, 5.4, 7 e 8.3), o `CLAUDE.md` (apresentação, Simulador e fora do escopo) e `docs/regulamento.md`. `fontes/regulamento_paulista_2027.md` não muda, por ser documento de origem. A seção 20.2 dele, "Simulador da próxima rodada", é uma orientação para o desenvolvimento, e não uma regra da FPF: `docs/regulamento.md` vai registrar que o alcance do simulador é decisão do portal e que, só nesse ponto, não segue a fonte. As demais orientações da seção continuam valendo.

A simulação do mata-mata continua listada como fora do escopo até a proposta dela, que fará a sua própria mudança.

## Risks / Trade-offs

- [Um jogo adiado pode ganhar data, mandante ou resultado diferentes depois] → O simulador não grava nada; ao recarregar, vale o dado oficial.
- [Rodadas puladas deixam clubes com jogos a menos] → Aviso com a quantidade e a coluna de jogos na tabela.
- [Muitos placares se perdem ao sair da página] → O aviso continua até a proposta do salvamento.
- [O formato da API muda] → Só a página do Simulador a usa, e os dois são publicados juntos.
