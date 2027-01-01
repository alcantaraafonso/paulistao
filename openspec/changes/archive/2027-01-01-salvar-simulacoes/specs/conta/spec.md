# Spec Delta

## MODIFIED Requirements

### Requirement: Login opcional
O portal DEVE (MUST) permitir consultar todas as áreas e usar o simulador sem login. Só a página da conta e as simulações salvas exigem uma sessão.

#### Scenario: Visitante sem conta
- **WHEN** um visitante sem sessão abre qualquer área do menu, inclusive o Simulador, e informa placares
- **THEN** tudo funciona como para quem entrou, sem pedido de login

#### Scenario: Salvar sem sessão
- **WHEN** um visitante sem sessão quer salvar a simulação
- **THEN** só então a página oferece a entrada, e os placares continuam nos campos

#### Scenario: Minha conta sem sessão
- **WHEN** um visitante sem sessão abre `/conta`
- **THEN** a página informa que é preciso entrar e oferece o link para `/entrar`

### Requirement: Ações só a partir do portal
Pedir ou confirmar um código, sair, excluir a conta e salvar, alterar ou excluir uma simulação DEVEM (MUST) ser recusados quando o pedido não parte de uma página do próprio portal.

#### Scenario: Pedido de outro site
- **WHEN** outro site tenta uma dessas ações pelo navegador do visitante
- **THEN** o pedido é recusado, e nada muda

### Requirement: Exclusão da conta
O visitante DEVE (MUST) poder excluir a própria conta em "Minha conta", após confirmar. A exclusão apaga os dados da conta, todas as sessões e todas as simulações salvas e não altera os dados oficiais.

#### Scenario: Exclusão confirmada
- **WHEN** o visitante confirma a exclusão
- **THEN** a conta, as sessões e as simulações dela são apagadas, e ele volta a ser um visitante sem sessão em todos os aparelhos

#### Scenario: Exclusão recusada
- **WHEN** o visitante não confirma
- **THEN** nada muda

#### Scenario: Nova entrada depois da exclusão
- **WHEN** ele entra de novo com o mesmo e-mail
- **THEN** uma conta nova é criada, sem simulações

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
- **THEN** ela informa que cada simulação salva guarda o nome, a rodada, os placares e as datas, até ser excluída
- **AND** informa que os placares não salvos ficam só na aba do navegador, que pode copiá-los ou restaurá-los ao duplicar ou reabrir a aba

#### Scenario: Dados temporários
- **WHEN** um visitante pede um código
- **THEN** o e-mail e o endereço de rede ficam só na memória do servidor, por pouco mais de 1 hora no máximo, e a página de privacidade informa isso

#### Scenario: Nova carga dos dados oficiais
- **WHEN** a carga dos dados do campeonato é repetida
- **THEN** contas, sessões e simulações permanecem iguais, salvo os placares de jogos retirados por opção explícita de quem executa a carga

#### Scenario: Registro do servidor
- **WHEN** ocorre uma falha na entrada ou ao salvar uma simulação
- **THEN** o registro do servidor traz o tipo da falha, sem o e-mail, o código, o nome da simulação nem segredos
