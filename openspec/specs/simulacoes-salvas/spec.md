# simulacoes-salvas Specification

## Purpose

Define como as simulações de cada visitante são armazenadas, separadas dos dados oficiais e preservadas entre execuções e cargas de dados.

## Requirements

### Requirement: Simulações separadas dos dados oficiais
Simulações, placares simulados e classificações simuladas DEVEM (MUST) ficar em tabelas próprias, e sua gravação ou exclusão NÃO DEVE (MUST NOT) alterar dados oficiais.

#### Scenario: Placar simulado
- **WHEN** um placar simulado é gravado para um jogo agendado
- **THEN** o jogo oficial continua agendado e sem placar

#### Scenario: Exclusão de simulação
- **WHEN** uma simulação é excluída
- **THEN** seus placares e sua classificação também são excluídos, e os jogos e clubes oficiais permanecem

### Requirement: Simulação associada ao visitante
Toda simulação DEVE (MUST) registrar o identificador anônimo do navegador que a criou e a rodada simulada.

#### Scenario: Simulação sem visitante
- **WHEN** se tenta gravar uma simulação sem o identificador do visitante
- **THEN** a gravação é recusada

### Requirement: Placares simulados únicos e completos
Uma simulação DEVE (MUST) ter no máximo um placar por jogo oficial, com os gols dos dois clubes.

#### Scenario: Placar repetido
- **WHEN** se tenta gravar um segundo placar para o mesmo jogo na mesma simulação
- **THEN** a gravação é recusada

#### Scenario: Jogo inexistente
- **WHEN** se tenta gravar um placar para um jogo que não existe
- **THEN** a gravação é recusada

### Requirement: Empates na classificação simulada
A classificação simulada DEVE (MUST) permitir registrar a faixa de posições de clubes com empate pendente.

#### Scenario: Empate pendente
- **WHEN** dois clubes ficam empatados entre o 8º e o 9º lugar, sem critério disponível para o desempate
- **THEN** a classificação simulada registra a faixa do 8º ao 9º lugar para ambos

### Requirement: Simulações preservadas
As simulações DEVEM (MUST) continuar disponíveis após reiniciar o portal e após repetir a carga dos dados oficiais.

#### Scenario: Nova carga
- **WHEN** a carga inicial é repetida com simulações gravadas
- **THEN** as simulações, seus placares e suas classificações permanecem iguais

#### Scenario: Jogo simulado retirado dos arquivos
- **WHEN** a carga tentaria remover um jogo usado em uma simulação
- **THEN** a carga termina com erro, identifica o jogo e não altera o banco
