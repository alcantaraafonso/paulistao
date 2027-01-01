# Spec Delta

## REMOVED Requirements

### Requirement: Alterar uma simulação salva

**Reason**: "Salvar como nova" sai do simulador, por ter pouca utilidade.
**Migration**: As demais regras continuam em "Simulação aberta no simulador". Para criar uma variação, o visitante começa uma simulação nova.

## ADDED Requirements

### Requirement: Simulação aberta no simulador
Depois de salvar ou abrir uma simulação, o simulador DEVE (MUST) mostrar o nome dela e se há alterações não salvas, e permitir salvar nela ou começar outra.

#### Scenario: Salvar alterações
- **WHEN** o visitante abre uma simulação, muda um placar e o nome e salva as alterações
- **THEN** a mesma simulação passa a ter o placar e o nome novos, e a data da última alteração muda

#### Scenario: Nova simulação
- **WHEN** o visitante escolhe "Nova simulação" com alterações não salvas
- **THEN** a página pede confirmação e, só se ela for dada, esvazia os campos, sem mudar a simulação salva

#### Scenario: Mudança durante a gravação
- **WHEN** o visitante muda um placar enquanto a gravação está em andamento
- **THEN** a página continua indicando que há alterações não salvas

#### Scenario: Troca durante a gravação
- **WHEN** o visitante salva uma simulação e, antes da resposta, abre outra, começa uma nova ou sai da conta
- **THEN** a ação só segue depois que a gravação termina, sem misturar nomes nem placares
- **AND** se a gravação falhar, abrir outra ou começar uma nova pede confirmação antes, informando que os placares não foram salvos

#### Scenario: Nome alterado e não salvo
- **WHEN** o visitante muda o nome de uma simulação aberta e recarrega a página
- **THEN** o nome novo continua no campo, e a página indica que há alterações não salvas

#### Scenario: Excluída em outro lugar
- **WHEN** o visitante salva alterações em uma simulação que já foi excluída
- **THEN** a página informa isso, mantém os placares e permite salvá-los em uma simulação nova

### Requirement: Confirmação ao salvar
Quando a gravação dá certo, o portal DEVE (MUST) confirmar com um aviso temporário que cita o nome da simulação e quantos placares incompletos ficaram de fora. O aviso some sozinho, pode ser fechado antes e não traz nada que se perca com ele. Falhas não usam esse aviso: ficam na página.

#### Scenario: Aviso temporário
- **WHEN** a simulação é salva
- **THEN** o aviso aparece sem mover o foco nem o conteúdo da página e some depois de alguns segundos

#### Scenario: Tempo para ler
- **WHEN** o ponteiro ou o foco está no aviso
- **THEN** ele não some

#### Scenario: Confirmação em outra página
- **WHEN** o visitante salva e vai a outra página do portal antes da resposta
- **THEN** o aviso aparece na página em que ele estiver

#### Scenario: Falha
- **WHEN** a gravação falha
- **THEN** nenhum aviso temporário aparece, e a mensagem no simulador continua até a próxima ação

## MODIFIED Requirements

### Requirement: Acesso em telas pequenas e por teclado
Em uma tela de 360 px, a lista, as opções de salvar e a confirmação NÃO DEVEM (MUST NOT) causar rolagem horizontal da página, mesmo com nomes longos sem espaços. Todas as ações são alcançáveis pelo teclado, e os resultados são anunciados a tecnologias assistivas.

#### Scenario: Ações da lista
- **WHEN** um leitor de tela chega aos botões de uma simulação
- **THEN** cada botão é lido com a ação e o nome da simulação

#### Scenario: Resultado anunciado
- **WHEN** a simulação é salva
- **THEN** a confirmação é anunciada sem tirar o foco do botão
- **AND** quando a ação faz o próprio botão sumir, o foco vai para a mensagem ou para o título da rodada
