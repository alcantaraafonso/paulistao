# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). Situação atual:

- `classificar()`, em `src/shared/classificacao`, é pura e recebe a lista de resultados: "quem chama decide quais jogos contam". Serve ao simulador sem mudança.
- `classificacao-service.ts` já trata a falta de dados (`motivo`), as tabelas publicadas e as divergências por rodada.
- A regra da próxima rodada existe dentro de `rodadaAtual`, em `inicio-service.ts`, aplicada a todas as fases.
- As tabelas `simulacao*` já existem no banco e continuam sem uso até a próxima proposta.

## Goals / Non-Goals

**Goals:**

- Recalcular na hora, sem ida ao servidor.
- Ter uma só regra de próxima rodada e uma só de classificação em todo o portal.

**Non-Goals:**

- Preparar código para o salvamento. A próxima proposta acrescenta o que precisar.

## Decisions

### 1. Uma rota própria, e o cálculo no navegador

`GET /api/simulador` entrega tudo o que a página precisa:

| Campo | Conteúdo |
| --- | --- |
| `motivo` | `sem-regulamento`, `sem-clubes`, `sem-jogos`, `sem-rodada` ou nulo |
| `rodada` | rodada a simular, ou nula |
| `regulamento`, `clubes` | os mesmos de `/api/classificacao` |
| `jogos` | jogos agendados ou em andamento da rodada |
| `fora` | jogos encerrados ou adiados da rodada |
| `ateRodada` | última rodada cujos resultados contam (decisão 2), ou nula |
| `resultados` | resultados oficiais da primeira fase até `ateRodada`, com cartões quando houver |
| `outrosSemResultado` | quantos jogos até `ateRodada`, fora os da rodada simulada, não estão encerrados |
| `encerradosDepois` | quantos jogos posteriores a `ateRodada` já estão encerrados |
| `jogosSemResultado` | quantos jogos da primeira fase têm data passada e estão sem resultado |
| `publicada` | nula, ou a rodada da tabela publicada mais recente e o aviso: `diverge` ou `sem-resultados` |
| `fontes` | procedência dos jogos e do regulamento, sem caminhos |

Com `motivo` preenchido, `rodada`, `ateRodada` e `publicada` são nulas, as listas de jogos e resultados são vazias e as contagens, zero.

*Alternativa:* juntar `/api/jogos` e `/api/classificacao` no navegador. Faltariam os cartões e a marca de jogo remarcado, e a regra da próxima rodada iria para o cliente.

### 2. Até que rodada os resultados contam

As duas tabelas consideram os resultados oficiais até `ateRodada`, a maior entre a rodada simulada e a `rodadaInicial` de `ClassificacaoService`, em que a página de Classificação abre.

- No caso comum, é a própria rodada simulada, como pede o PRD: "classificação projetada ao término da rodada simulada".
- Quando só restam jogos remarcados de rodadas antigas, é a última rodada disputada. Assim nenhum resultado já conhecido se perde, e a tabela atual parte do mesmo ponto da página de Classificação.
- Um jogo antecipado isolado continua fora das duas, com aviso, porque `rodadaInicial` já o ignora. A exceção é ele ser o único resultado do campeonato: a página de Classificação então abre na rodada dele, e a simulação também o considera.

*Alternativa:* só até a rodada simulada. Com jogos remarcados da rodada 2 no fim da fase, as rodadas 3 a 8 sumiriam da conta.

*Alternativa:* somar todo jogo encerrado, como faz o protótipo. Com um jogo antecipado, a tabela simulada não bateria com a que a página de Classificação mostrará ao fim da rodada.

### 3. Serviço

`simulador-service.ts` recebe `ClassificacaoService` (motivo, regulamento, clubes, rodada inicial, divergências e fontes), o repositório da classificação (fase e jogos com cartões), o de jogos (jogos com clubes e marca de remarcado), cada um com `Pick` do que usa, e `agora`.

- `resultadoOficial` passa a ser exportada de `classificacao-service.ts`.
- A parte de `rodadaAtual` que escolhe a primeira rodada pendente de uma lista de jogos vira `primeiraRodadaPendente`, em `services/jogos.ts`, usada por Início e Simulador. Início não muda de comportamento.
- `publicada` olha a rodada mais recente com tipo `publicada` na classificação: `diverge` se houver divergências, `sem-resultados` se a rodada não tiver jogo encerrado.

### 4. Tipo do resultado

`Resultado`, hoje uma interface em `classificar.ts`, passa a derivar de `resultadoSchema`, em `shared/types/classificacao.ts`, porque trafega pela API. `classificar.ts` importa o tipo; quem o importava de lá passa a importar do novo lugar.

### 5. Estado dos placares

`client/simulacao.ts` reúne as funções puras: aceitar ou recusar o texto de um campo, listar os placares completos como resultados (com `cartoes` nulos) e contar completos e incompletos. A página guarda o texto dos campos por jogo em `useState` e calcula o resto a cada renderização, sem `useEffect` nem cópia da tabela no estado. São 16 clubes e no máximo 64 resultados: o custo é desprezível.

O campo é de texto com `inputMode="numeric"`. O tipo `number` aceita "1e1" e "-", e muda o valor ao rolar a página.

Cartões nulos fazem o desempate de quem teve jogo simulado parar nos cartões, como manda a regra do dado ausente. Entre clubes sem jogo simulado, os cartões oficiais, se completos, continuam valendo. `docs/regulamento.md` diz hoje que a simulação nunca resolve os critérios 4 a 6, e será corrigido.

### 6. Interface

- `pages/Simulador.tsx`: consulta com `useConsulta` e `EstadoConsulta`, avisos, e duas colunas a partir de 1200 px: placares à esquerda e classificação simulada à direita. Em telas menores, uma abaixo da outra. Depois, a classificação atual e as origens.
- `components/PlacaresSimulados.tsx`: um grupo por jogo, rotulado pelo confronto, com data, horário, situação, escudos, nomes e os dois campos, a contagem em `role="status"` e "Limpar placares". Usa a grade `.confronto` já existente.
- "Fora da simulação" usa `ListaJogos`.
- `TabelaClassificacao` ganha `anteriores`, opcional: as linhas antes da simulação. Com ela, aparece a última coluna, "Ant.", lida como "Posição antes da simulação". As outras páginas não a informam e não mudam.
- `avisarEmpates`, que já existe na tabela, é falso enquanto a tabela não tiver nenhum jogo na conta; um texto sobre a falta de resultados ocupa o lugar do aviso, como na Classificação. Depois disso, clubes que ainda não jogaram aparecem com o motivo "sorteio", que é o que os critérios produzem.
- Os textos dos motivos e os nomes das situações dos jogos, hoje privados de `pages/Classificacao.tsx` e de `ListaJogos.tsx`, passam para `client/textos.ts`, usado por todos. O motivo `sem-rodada` é só do Simulador.
- A tabela simulada fica em uma área com borda tracejada e a etiqueta "Simulação".
- `/simulador` passa a ser área sem páginas internas: `/simulador/qualquer-coisa` mostra a página não encontrada.

*Alternativa para "Ant.":* setas de subida e descida, como no protótipo. Com empates pendentes elas enganam: antes da estreia todos estão na faixa do 1º ao 16º, e quem vence apareceria sem variação. Mostrar a posição anterior é sempre exato.

## Risks / Trade-offs

- [Na rodada 1, poucos placares geram faixas largas de empate] → É o resultado correto das regras; o motivo aparece abaixo da tabela, e um texto explica a falta de cartões.
- [O visitante perde os placares ao sair] → Aviso na página, até a proposta do salvamento.
- [Os dados oficiais mudam com a página aberta] → A simulação continua com os dados do carregamento; recarregar atualiza.
- [Extrair a regra da próxima rodada mexe na página inicial] → Os testes atuais de `inicio-service` cobrem os casos e devem passar sem alteração.
