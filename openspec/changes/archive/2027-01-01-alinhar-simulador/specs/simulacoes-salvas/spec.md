# Spec Delta

## MODIFIED Requirements

### Requirement: Confirmação ao salvar
Quando a gravação dá certo, o portal DEVE (MUST) mostrar um aviso temporário verde com o texto "Simulação salva com sucesso". Sem nenhum placar completo, nada é salvo, e o aviso temporário é vermelho: "Nada foi salvo: informe ao menos um placar completo." Os avisos somem sozinhos, podem ser fechados antes e não trazem nada que se perca com eles. As demais falhas não usam esse aviso: ficam na página.

#### Scenario: Aviso temporário
- **WHEN** a simulação é salva
- **THEN** o aviso verde aparece sem mover o foco nem o conteúdo da página e some depois de alguns segundos

#### Scenario: Sem placar completo
- **WHEN** o visitante aciona "Salvar" sem placares ou só com placares incompletos
- **THEN** nada é salvo, o aviso vermelho aparece e some depois de alguns segundos, e nenhuma mensagem sobre isso fica fixa na página

#### Scenario: Placar incompleto deixado de fora
- **WHEN** a simulação é salva com um placar incompleto
- **THEN** o aviso é o mesmo, e a situação da simulação, na página, informa que 1 placar incompleto não pode ser salvo

#### Scenario: Um aviso por vez
- **WHEN** o aviso vermelho está na tela, e o visitante completa um placar e salva
- **THEN** o aviso verde toma o lugar do vermelho

#### Scenario: Tempo para ler
- **WHEN** o ponteiro do mouse ou o foco do teclado está no aviso, ou o visitante está em outra janela
- **THEN** ele não some, nem quando o visitante volta à janela com o ponteiro ou o foco ainda no aviso

#### Scenario: Toque no aviso
- **WHEN** o visitante toca no texto do aviso, no celular
- **THEN** o aviso não fica preso na tela e some depois de alguns segundos

#### Scenario: Fechar pelo teclado
- **WHEN** o foco está no aviso, e o visitante aciona "Fechar" ou a tecla Esc
- **THEN** o aviso sai, e o foco vai para o conteúdo da página

#### Scenario: Simulação que deixa de estar na conta
- **WHEN** o visitante sai da conta, exclui a conta ou exclui a simulação aberta no simulador com o aviso verde ainda na tela
- **THEN** o aviso sai, e fica só a mensagem da ação

#### Scenario: Confirmação em outra página
- **WHEN** o visitante salva e vai a outra página do portal antes da resposta
- **THEN** o aviso aparece na página em que ele estiver

#### Scenario: Falha
- **WHEN** a gravação falha
- **THEN** nenhum aviso temporário aparece, e a mensagem no simulador continua até a próxima ação
- **AND** o aviso de uma gravação anterior, se ainda estiver na tela, sai
