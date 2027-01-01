# Spec Delta

## MODIFIED Requirements

### Requirement: Minhas simulações
O portal DEVE (MUST) ter a página `/simulacoes`, com acesso pelo menu da conta, no cabeçalho, e por "Minha conta", que lista as simulações da conta, da alterada mais recentemente para a mais antiga, com nome, rodada, quantidade de placares e data da última alteração.

#### Scenario: Lista vazia
- **WHEN** a conta não tem simulações
- **THEN** a página informa isso e oferece um link para o simulador

#### Scenario: Visitante sem sessão
- **WHEN** um visitante sem sessão abre `/simulacoes`
- **THEN** a página informa que é preciso entrar e, depois da entrada, ele volta à lista

#### Scenario: Falha na consulta
- **WHEN** a consulta falha
- **THEN** a página informa a falha e permite tentar de novo, sem dizer que não há simulações

### Requirement: Falhas ao salvar
Nenhuma falha ao salvar DEVE (MUST) apagar os placares dos campos ou gravar só parte deles. A página informa o motivo e como continuar.

#### Scenario: Sessão terminada
- **WHEN** a sessão deixa de valer antes de o visitante salvar
- **THEN** nada é salvo, a página pede para entrar de novo, e os placares continuam nos campos

#### Scenario: Sessão terminada com o login desativado
- **WHEN** a sessão deixa de valer, e o portal está sem forma de entrada configurada
- **THEN** a página informa que a sessão terminou, que o login não está disponível e que os placares continuam na aba

#### Scenario: Falha vista ao voltar
- **WHEN** o visitante salva, vai a outra página antes da resposta, e a gravação falha
- **THEN** ao voltar ao simulador, ele encontra o aviso da falha e os placares nos campos

#### Scenario: Servidor sem resposta
- **WHEN** a gravação não é respondida em 10 segundos
- **THEN** a página trata isso como falha e permite tentar de novo

#### Scenario: Tabela alterada
- **WHEN** um jogo da simulação deixou de existir enquanto o simulador estava aberto
- **THEN** nada é salvo, a página explica o motivo e permite atualizar os jogos, mantendo os demais placares

#### Scenario: Falha no servidor
- **WHEN** a gravação falha
- **THEN** a página informa que não foi possível salvar e permite tentar de novo, e uma simulação já existente continua como estava

#### Scenario: Limite de simulações
- **WHEN** uma conta com 50 simulações tenta salvar mais uma
- **THEN** nada é salvo, e a página informa o limite e orienta a excluir uma, com um link para "Minhas simulações"
- **AND** alterar as existentes continua possível
