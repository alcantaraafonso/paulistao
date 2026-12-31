# Spec Delta

## ADDED Requirements

### Requirement: Evolução das posições
A página DEVE (MUST) mostrar, em gráfico, a posição de todos os clubes em cada rodada com resultado ou tabela publicada. Toda rodada com dados tem um marcador por clube, e o gráfico não muda com a rodada escolhida para a tabela de classificação. Os mesmos dados DEVEM (MUST) estar disponíveis em uma tabela de posições. Em um empate pendente, o gráfico usa a primeira posição da faixa e informa isso.

#### Scenario: Abertura
- **WHEN** há resultados até a rodada 5
- **THEN** o gráfico mostra os 16 clubes nas rodadas 1 a 5, com o 1º lugar no topo

#### Scenario: Troca da rodada da tabela
- **WHEN** há resultados até a rodada 5 e o visitante escolhe a rodada 2 na tabela de classificação
- **THEN** o gráfico continua com as rodadas 1 a 5 e com os mesmos clubes em destaque

#### Scenario: Empate pendente
- **WHEN** dois clubes ocupam a faixa do 3º ao 4º lugar em uma rodada
- **THEN** o gráfico põe ambos no 3º lugar, um texto explica que clubes empatados ficam no mesmo ponto, e a tabela de posições mostra "3º–4º"

#### Scenario: Rodada sem dados no meio
- **WHEN** há resultados nas rodadas 1 a 3 e em um jogo antecipado da rodada 8
- **THEN** o gráfico deixa as rodadas 4 a 7 vazias, sem linha que ligue a rodada 3 à 8, e mostra a rodada 8 com marcadores

#### Scenario: Uma única rodada
- **WHEN** só a rodada 1 tem resultado
- **THEN** o gráfico mostra a posição de cada clube como um ponto

#### Scenario: Sem resultados
- **WHEN** a classificação está disponível e nenhuma rodada tem resultado ou tabela publicada
- **THEN** a seção informa que o gráfico aparece após a primeira rodada com resultado, sem escolha de clubes nem tabela de posições

#### Scenario: Classificação indisponível
- **WHEN** falta o regulamento, os clubes ou os jogos da primeira fase
- **THEN** a página informa o motivo e não mostra a seção de evolução

#### Scenario: Tela pequena
- **WHEN** a página é aberta em uma tela de 360 px
- **THEN** o gráfico, a escolha dos clubes e a tabela de posições não causam rolagem horizontal da página

### Requirement: Clubes em destaque na evolução
O gráfico DEVE (MUST) destacar até três clubes escolhidos pelo visitante, cada um com cor e forma de marcador próprias, repetidas no botão de escolha, para que a identificação não dependa só da cor. Ao abrir, ficam em destaque os três primeiros da rodada em que a página abre. Um novo clube ocupa o primeiro lugar livre; sem lugar livre, substitui o terceiro.

#### Scenario: Destaques iniciais
- **WHEN** a página abre na rodada 5
- **THEN** os três primeiros da rodada 5 estão em destaque, com cores e marcadores diferentes entre si

#### Scenario: Quarto clube
- **WHEN** três clubes estão em destaque e o visitante escolhe um quarto
- **THEN** ele recebe a cor e o marcador do terceiro, que deixa o destaque, e os outros dois mantêm os seus

#### Scenario: Lugar livre
- **WHEN** o visitante retira o primeiro dos três clubes em destaque e escolhe outro
- **THEN** o novo clube recebe a cor e o marcador do que saiu, e os outros dois mantêm os seus

### Requirement: Origem e rodadas incompletas na evolução
A seção de evolução DEVE (MUST) informar quais rodadas usam a tabela publicada pela FPF, com a origem e as datas dessa publicação, e que as demais são calculadas. Uma rodada calculada em que faltem jogos até ela é marcada no gráfico e na tabela de posições, com a quantidade de jogos que faltam.

#### Scenario: Rodada publicada entre calculadas
- **WHEN** há resultados até a rodada 5, tabela publicada só da rodada 3, e a tabela de classificação mostra a rodada 5
- **THEN** a seção de evolução informa que a rodada 3 usa a tabela publicada, com origem e datas, e que as demais são calculadas

#### Scenario: Só rodadas calculadas
- **WHEN** nenhuma rodada tem tabela publicada
- **THEN** a seção informa que as posições são calculadas, sem atribuí-las à FPF

#### Scenario: Rodada incompleta
- **WHEN** as rodadas 1 a 3 estão completas e a rodada 8 tem só um jogo antecipado encerrado
- **THEN** a rodada 8 aparece marcada, e um texto informa quantos jogos faltam até ela
