# Spec Delta

## ADDED Requirements

### Requirement: Evolução das posições
A página DEVE (MUST) mostrar, em gráfico, a posição de todos os clubes em cada rodada com resultado ou tabela publicada, com destaque para até três clubes escolhidos pelo visitante. Os mesmos dados DEVEM (MUST) estar disponíveis em tabela. Em um empate pendente, o gráfico usa a primeira posição da faixa e informa isso.

#### Scenario: Abertura
- **WHEN** há resultados até a rodada 5
- **THEN** o gráfico mostra os 16 clubes nas rodadas 1 a 5, com o 1º lugar no topo e destaque para os três primeiros da rodada em que a página abre

#### Scenario: Escolha de clubes
- **WHEN** três clubes estão em destaque e o visitante escolhe um quarto
- **THEN** ele substitui o terceiro, e os outros dois mantêm suas cores

#### Scenario: Sem resultados
- **WHEN** a classificação está disponível e nenhuma rodada tem resultado ou tabela publicada
- **THEN** o lugar do gráfico informa que ele aparece após a primeira rodada com resultado

#### Scenario: Rodada sem dados no meio
- **WHEN** há resultados nas rodadas 1 a 3 e em um jogo antecipado da rodada 8
- **THEN** o gráfico deixa as rodadas 4 a 7 vazias, sem linha que ligue a rodada 3 à 8

#### Scenario: Uma única rodada
- **WHEN** só a rodada 1 tem resultado
- **THEN** o gráfico mostra a posição de cada clube como um ponto

#### Scenario: Classificação indisponível
- **WHEN** falta o regulamento, os clubes ou os jogos da primeira fase
- **THEN** a página informa o motivo e não mostra a seção de evolução

#### Scenario: Tela pequena
- **WHEN** a página é aberta em uma tela de 360 px
- **THEN** o gráfico, a escolha dos clubes e a tabela de posições não causam rolagem horizontal da página
