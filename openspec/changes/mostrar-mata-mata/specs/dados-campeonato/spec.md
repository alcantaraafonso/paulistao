# Spec Delta

## MODIFIED Requirements

### Requirement: Regulamento como dado
Pontuação, ordem dos critérios de desempate, zonas da primeira fase e confrontos e regras de cada fase do mata-mata DEVEM (MUST) ser armazenados como dados do regulamento, com a identificação da sua versão. O mata-mata DEVE (MUST) trazer todas as fases posteriores à primeira, uma vez cada e na ordem do regulamento, cada uma com ao menos um confronto de dois participantes; a carga recusa o que fugir disso.

#### Scenario: Regulamento carregado
- **WHEN** o regulamento é consultado no banco após a carga
- **THEN** ele traz vitória 3, empate 1 e derrota 0, os seis critérios de desempate na ordem oficial, a zona de quartas de final do 1º ao 8º lugar e a de rebaixamento no 15º e 16º

#### Scenario: Mata-mata carregado
- **WHEN** o regulamento é consultado no banco após a carga
- **THEN** ele traz quatro confrontos nas Quartas de Final, dois na Semifinal e um na Fase Final
- **AND** cada confronto das duas primeiras fases tem um jogo, e a quantidade de jogos da final fica nula, por depender de confirmação da FPF

#### Scenario: Fase inválida
- **WHEN** o arquivo traz, no mata-mata, uma fase que não consta no regulamento, repetida ou fora de ordem, ou deixa de trazer uma delas
- **THEN** a carga termina com erro, indica o arquivo e a fase, e o banco permanece como estava

#### Scenario: Confronto incompleto
- **WHEN** o arquivo traz uma fase do mata-mata sem confrontos ou um confronto com um só participante
- **THEN** a carga termina com erro e indica o arquivo, e o banco permanece como estava
