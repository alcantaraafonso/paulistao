# Spec Delta

## ADDED Requirements

### Requirement: Posições nos confrontos do mata-mata
O regulamento carregado DEVE (MUST) trazer, em cada confronto do mata-mata, as posições numéricas dos dois participantes entre os clubes que chegam à fase, da melhor para a pior campanha, além do texto exibido. A primeira é a do mandante do jogo único ou da volta. A carga recusa posições repetidas, faltantes, fora de ordem ou que não correspondam a quem avança da fase anterior.

#### Scenario: Dados atuais
- **WHEN** a carga é executada com os arquivos do projeto
- **THEN** as quartas trazem 1 x 8, 2 x 7, 3 x 6 e 4 x 5, a semifinal 1 x 4 e 2 x 3, e a final 1 x 2

#### Scenario: Posição repetida
- **WHEN** dois confrontos da mesma fase citam a mesma posição
- **THEN** a carga termina com erro, cita a fase, e o banco permanece como estava

#### Scenario: Posições fora de ordem
- **WHEN** um confronto das quartas traz 8 x 1, no lugar de 1 x 8
- **THEN** a carga termina com erro, cita a fase, e o banco permanece como estava

#### Scenario: Quantidade de jogos
- **WHEN** uma fase do mata-mata informa 3 jogos por confronto
- **THEN** a carga termina com erro: só são aceitos 1, 2 ou o formato ainda não definido

#### Scenario: Fases que não se encaixam
- **WHEN** as quartas têm quatro confrontos, e a semifinal cita a posição 5
- **THEN** a carga termina com erro, cita a fase, e o banco permanece como estava
