# Spec Delta

## MODIFIED Requirements

### Requirement: Diferença entre simulada e atual
A página DEVE (MUST) mostrar a classificação simulada e a atual. A atual usa só os resultados oficiais até a rodada de abertura do simulador ou a última disputada, a que for maior, e não muda com a rodada escolhida. A simulada é identificada pelo título e por aparência própria, que não dependa só da cor. Nenhuma das duas é atribuída à FPF.

#### Scenario: Comparação
- **WHEN** há placares informados
- **THEN** a tabela simulada tem o título "Classificação simulada", sem outra etiqueta, a rodada considerada e uma borda tracejada, e a tabela atual continua na página, sem os placares simulados

#### Scenario: Troca de rodada
- **WHEN** o visitante avança da rodada 4 para a 6
- **THEN** a tabela atual e a coluna com a posição atual continuam iguais

### Requirement: Passador de rodadas
Depois dos jogos, a página DEVE (MUST) permitir avançar, voltar e escolher diretamente qualquer rodada da primeira fase com ao menos um jogo sem resultado oficial. Ela informa a rodada escolhida, o total de rodadas e quantos placares de cada uma estão completos. Rodadas com todos os jogos encerrados ficam fora. Trocar de rodada preserva os placares, e rodadas incompletas não impedem de avançar.

#### Scenario: Avançar e voltar
- **WHEN** o visitante completa 3 placares da rodada 1, avança para a 2 e volta
- **THEN** os 3 placares da rodada 1 continuam preenchidos

#### Scenario: Limites
- **WHEN** a rodada escolhida é a primeira ou a última do passador
- **THEN** a ação de voltar ou a de avançar, respectivamente, fica indisponível

#### Scenario: Rodadas encerradas no meio
- **WHEN** a rodada 1 tem 1 jogo adiado, as rodadas 2 e 3 estão encerradas, e a rodada escolhida é a 4
- **THEN** voltar leva à rodada 1, e a página informa "Rodada 1 de 8"

#### Scenario: Uma única rodada
- **WHEN** só a rodada 8 tem jogos sem resultado
- **THEN** a página mostra a rodada 8, sem opções de avançar ou voltar

#### Scenario: Teclado e leitor de tela
- **WHEN** o visitante avança pelo teclado
- **THEN** a nova rodada é anunciada, e o foco não se perde, mesmo na última rodada

#### Scenario: Avançar ao fim da lista
- **WHEN** o visitante aciona a seta de avançar, depois dos jogos da rodada 1
- **THEN** a página mostra a rodada 2 a partir do título dela, que recebe o foco

#### Scenario: Escolha direta
- **WHEN** o visitante escolhe a rodada 5 na lista de rodadas
- **THEN** a página mostra a rodada 5, a nova rodada é anunciada, e o foco continua à vista, na lista
