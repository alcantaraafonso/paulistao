# Spec Delta

## MODIFIED Requirements

### Requirement: Carga íntegra
A carga DEVE (MUST) validar todos os arquivos antes de gravar e ser aplicada por inteiro ou não ser aplicada. Cada rodada da classificação publicada precisa trazer todos os clubes participantes, uma única vez, com posições entre 1 e o total de clubes, e existir na primeira fase da tabela de jogos.

#### Scenario: Arquivo inválido
- **WHEN** um arquivo traz um jogo com clube inexistente
- **THEN** a carga termina com erro, indica o arquivo e o motivo, e o banco permanece como estava

#### Scenario: Classificação publicada incompleta
- **WHEN** a classificação publicada da rodada 3 traz só 15 dos 16 clubes
- **THEN** a carga termina com erro, indica a rodada e o clube que falta, e o banco permanece como estava

#### Scenario: Rodada publicada inexistente
- **WHEN** a classificação publicada é da rodada 9 e a primeira fase tem 8 rodadas
- **THEN** a carga termina com erro e indica a rodada
