# Spec Delta

## MODIFIED Requirements

### Requirement: Acesso à conta
Quando houver forma de entrada configurada, todas as páginas DEVEM (MUST) mostrar "Entrar" no cabeçalho, sem sessão. Com sessão, haja ou não forma configurada, mostram "Olá," e o começo do e-mail, em um botão que abre um menu com "Minha conta", "Minhas simulações" e "Sair". Uma falha ao consultar a sessão não impede o uso do portal.

#### Scenario: Depois de entrar
- **WHEN** o visitante de e-mail `maria.silva@exemplo.com` conclui a entrada
- **THEN** o cabeçalho passa a mostrar "Olá, maria.silva", sem que ele precise recarregar a página

#### Scenario: Abrir e fechar o menu
- **WHEN** o visitante abre o menu e aciona Esc
- **THEN** o menu fecha, e o foco volta ao botão
- **AND** ele também fecha ao clicar fora, ao sair com o foco ou ao escolher um link

#### Scenario: Tecnologias assistivas
- **WHEN** um leitor de tela chega ao botão
- **THEN** ele informa o nome completo e se o menu está aberto ou fechado

#### Scenario: Falha na consulta
- **WHEN** a consulta da sessão falha
- **THEN** o restante da página funciona, e o cabeçalho mostra "Entrar"

#### Scenario: Tela pequena
- **WHEN** o portal é aberto em uma tela de 360 px
- **THEN** o acesso à conta e as sete áreas do menu continuam acessíveis, sem rolagem horizontal da página, mesmo com um e-mail longo

#### Scenario: Já entrou
- **WHEN** um visitante com sessão abre `/entrar`
- **THEN** ele vai para a página de origem, se houver uma válida, ou para `/conta`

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

#### Scenario: Nome no cabeçalho
- **WHEN** o visitante abre a página de privacidade
- **THEN** ela informa que o começo do e-mail aparece no cabeçalho, só para quem entrou na conta

## ADDED Requirements

### Requirement: Sair pelo cabeçalho
O visitante DEVE (MUST) poder sair da conta pelo menu do cabeçalho, a partir de qualquer página. A escolha leva a "Minha conta", que encerra a sessão com as mesmas regras do botão dela e informa o resultado.

#### Scenario: Saída concluída
- **WHEN** o visitante escolhe "Sair" no menu, na página de Jogos
- **THEN** ele vai para "Minha conta", que confirma a saída, e o cabeçalho volta a mostrar "Entrar"

#### Scenario: Pedido executado uma vez
- **WHEN** ele sai pelo menu, entra de novo e recarrega a página ou usa o botão Voltar do navegador
- **THEN** a sessão nova continua

#### Scenario: Abertura em andamento
- **WHEN** ele escolhe abrir uma simulação e, antes da resposta, sai pelo menu
- **THEN** a abertura é cancelada, e nenhuma simulação da conta fica aberta no simulador

#### Scenario: Gravação que falha durante a saída
- **WHEN** ele sai durante uma gravação, e ela falha
- **THEN** a saída termina, e a página informa que a simulação não foi salva e que os placares continuam no simulador

#### Scenario: Falha ao sair pelo menu
- **WHEN** a saída falha
- **THEN** "Minha conta" informa a falha, e a sessão continua como estava
