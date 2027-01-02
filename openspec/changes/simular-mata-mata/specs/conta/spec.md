# Spec Delta

## MODIFIED Requirements

### Requirement: Informação sobre os dados
O portal DEVE (MUST) ter uma página de privacidade, com link no rodapé e na página de entrada, que informa quais dados guarda, para quê, por quanto tempo, com quem os compartilha, como excluí-los e um contato. No banco ficam só identificadores internos, o e-mail, o identificador do Google, quando usado, as datas da conta e das sessões, o aviso de e-mail já usado em outra conta e as simulações salvas.

#### Scenario: Antes de entrar
- **WHEN** o visitante abre a página de entrada
- **THEN** ela informa que a conta guarda o e-mail e oferece o link para a privacidade

#### Scenario: Dados guardados
- **WHEN** um visitante entra com o Google
- **THEN** o portal não guarda nome, foto nem credenciais de acesso à conta Google

#### Scenario: Simulações salvas
- **WHEN** o visitante abre a página de privacidade
- **THEN** ela informa que cada simulação salva guarda o nome, a rodada, os placares, as escolhas do mata-mata e as datas, até ser excluída
- **AND** informa que os placares e as escolhas não salvos ficam só na aba do navegador, que pode copiá-los ou restaurá-los ao duplicar ou reabrir a aba

#### Scenario: Dados temporários
- **WHEN** um visitante pede um código
- **THEN** o e-mail e o endereço de rede ficam só na memória do servidor, por pouco mais de 1 hora no máximo, e a página de privacidade informa isso

#### Scenario: Nova carga dos dados oficiais
- **WHEN** a carga dos dados do campeonato é repetida
- **THEN** contas, sessões e simulações permanecem iguais, salvo os placares de jogos retirados por opção explícita de quem executa a carga

#### Scenario: Registro do servidor
- **WHEN** ocorre uma falha na entrada ou ao salvar uma simulação
- **THEN** o registro do servidor traz o tipo da falha, sem o e-mail, o código, o nome da simulação nem segredos

#### Scenario: Nome no cabeçalho
- **WHEN** o visitante abre a página de privacidade
- **THEN** ela informa que o começo do e-mail aparece no cabeçalho, só para quem entrou na conta
