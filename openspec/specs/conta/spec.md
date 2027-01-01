# conta Specification

## Purpose

Define como o visitante entra no portal com o Google ou com um código enviado por e-mail, como a sessão dele é mantida e encerrada, e como os dados da conta são informados e excluídos.

## Requirements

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

### Requirement: Acesso à conta
Quando houver forma de entrada configurada, todas as páginas DEVEM (MUST) mostrar no cabeçalho "Entrar", sem sessão, ou "Minha conta", com sessão. Uma falha ao consultar a sessão não impede o uso do portal.

#### Scenario: Depois de entrar
- **WHEN** o visitante conclui a entrada
- **THEN** o cabeçalho passa a mostrar "Minha conta", sem que ele precise recarregar a página

#### Scenario: Falha na consulta
- **WHEN** a consulta da sessão falha
- **THEN** o restante da página funciona, e o cabeçalho mostra "Entrar"

#### Scenario: Tela pequena
- **WHEN** o portal é aberto em uma tela de 360 px
- **THEN** o acesso à conta e as sete áreas do menu continuam acessíveis, sem rolagem horizontal da página

#### Scenario: Já entrou
- **WHEN** um visitante com sessão abre `/entrar`
- **THEN** ele vai para a página de origem, se houver uma válida, ou para `/conta`

### Requirement: Carregamento e falhas
As páginas de entrada, da conta e de privacidade DEVEM (MUST) informar o carregamento e a falha da consulta, com a opção de tentar de novo. Nessas páginas, uma falha nunca é apresentada como falta de sessão; no cabeçalho, ela mostra "Entrar".

#### Scenario: Falha ao abrir a conta
- **WHEN** a consulta falha ao abrir `/conta`
- **THEN** a página informa a falha e permite tentar de novo, sem dizer que é preciso entrar

#### Scenario: Falha ao sair ou excluir
- **WHEN** a saída ou a exclusão falha
- **THEN** a página informa que a ação não foi concluída, e a sessão continua como estava

#### Scenario: Sessão encerrada em outro lugar
- **WHEN** o visitante tenta excluir a conta com uma sessão que já não vale
- **THEN** nada é excluído, e a página informa que é preciso entrar de novo

#### Scenario: Privacidade sem a consulta
- **WHEN** a consulta falha ao abrir `/privacidade`
- **THEN** o texto, que é o mesmo com ou sem login configurado, continua visível, e só o contato fica com o aviso de falha

### Requirement: Formas de entrada configuradas
A página de entrada DEVE (MUST) oferecer só as formas configuradas no servidor. Uma configuração incompleta impede o início do portal, com uma mensagem que cita a variável que falta, sem mostrar segredos.

#### Scenario: Nenhuma configurada
- **WHEN** o portal compilado inicia sem Google e sem e-mail configurados
- **THEN** ele funciona normalmente, o cabeçalho não mostra "Entrar", e `/entrar` informa que o login não está disponível

#### Scenario: Só uma configurada
- **WHEN** só o e-mail está configurado
- **THEN** a página de entrada oferece só o código por e-mail

#### Scenario: Configuração incompleta
- **WHEN** o identificador do Google é informado sem o segredo
- **THEN** o portal não inicia e cita a variável que falta

#### Scenario: Variáveis em branco
- **WHEN** as variáveis de entrada existem, mas estão vazias
- **THEN** elas valem como não informadas, e o portal inicia sem login
- **AND** o mesmo vale para a porta, que volta a ser a padrão

#### Scenario: Desenvolvimento sem servidor de e-mail
- **WHEN** `npm run dev` é usado sem servidor de e-mail configurado
- **THEN** a entrada por e-mail fica disponível, e o código aparece no terminal em vez de ser enviado

### Requirement: Código por e-mail
O visitante DEVE (MUST) poder entrar informando o e-mail e o código de 6 algarismos enviado a ele. O código vale por 10 minutos, uma única vez e só no navegador que o pediu.

#### Scenario: Primeira entrada
- **WHEN** um e-mail sem conta recebe o código, e o visitante o informa corretamente
- **THEN** a conta é criada, e a sessão começa

#### Scenario: Conta existente
- **WHEN** o e-mail já tem conta, mesmo escrito com maiúsculas diferentes
- **THEN** o visitante entra na mesma conta

#### Scenario: E-mail digitado errado
- **WHEN** o visitante está no passo do código e escolhe "Usar outro e-mail"
- **THEN** ele volta ao passo do e-mail e pode pedir um código para outro endereço ou voltar ao código já enviado

#### Scenario: Código incompleto
- **WHEN** o visitante envia um código que não tem 6 algarismos
- **THEN** a página indica o erro no campo, e nenhuma tentativa é gasta

#### Scenario: Código errado
- **WHEN** o visitante informa um código errado e ainda há tentativas
- **THEN** a entrada é recusada, e a página informa quantas tentativas restam e permite corrigir

#### Scenario: Página recarregada
- **WHEN** o visitante pede o código e recarrega a página antes de ele vencer
- **THEN** a página continua no passo do código, com o e-mail informado, sem deslocar o foco

#### Scenario: Código vencido ou já usado
- **WHEN** o visitante informa um código vencido ou já usado
- **THEN** a entrada é recusada, e a página orienta a pedir outro

#### Scenario: Outro navegador
- **WHEN** o código certo é informado em um navegador que não o pediu
- **THEN** a entrada é recusada

#### Scenario: Falha no envio
- **WHEN** o servidor de e-mail recusa a mensagem ou não responde
- **THEN** a página informa que não foi possível enviar e permite tentar de novo, sem detalhes internos
- **AND** um código anterior ainda válido continua valendo

#### Scenario: E-mail inválido
- **WHEN** o texto informado não é um endereço de e-mail
- **THEN** nada é enviado, e a página indica o erro no campo

### Requirement: Limites contra abuso
A entrada por e-mail DEVE (MUST) limitar tentativas e envios: 5 tentativas por código, um envio por minuto e 5 por hora para o mesmo e-mail, e 20 por hora para o mesmo endereço de rede. Ao atingir um limite de envio, a página informa quando tentar de novo.

#### Scenario: Muitas tentativas
- **WHEN** o visitante erra o mesmo código 5 vezes
- **THEN** o código deixa de valer, mesmo que a sexta tentativa esteja certa, e a página orienta a pedir outro

#### Scenario: Muitos envios
- **WHEN** o mesmo e-mail pede um segundo código antes de 1 minuto
- **THEN** nada é enviado, o código anterior continua valendo, e a página informa quanto tempo falta

#### Scenario: Pedidos simultâneos
- **WHEN** vários pedidos para o mesmo e-mail chegam ao mesmo tempo
- **THEN** só um código é enviado

#### Scenario: Conta não revelada
- **WHEN** alguém pede um código para um e-mail qualquer
- **THEN** a resposta é a mesma, exista ou não uma conta com ele

### Requirement: Entrada com Google
O visitante DEVE (MUST) poder entrar com a conta do Google, e o portal pede só a identificação e o e-mail. A conta é reconhecida pelo identificador permanente do Google, e não pelo e-mail.

#### Scenario: Entrada concluída
- **WHEN** o visitante autoriza o acesso no Google
- **THEN** ele volta ao portal com a sessão iniciada

#### Scenario: Escolha da conta
- **WHEN** o visitante escolhe entrar com o Google, mesmo logo depois de sair do portal
- **THEN** o Google mostra a escolha da conta

#### Scenario: Desistência
- **WHEN** o visitante cancela na tela do Google
- **THEN** ele volta à página de entrada, que informa que a entrada não foi concluída e permite tentar de novo

#### Scenario: Retorno não iniciado neste navegador
- **WHEN** o retorno do Google chega sem corresponder a um pedido feito neste navegador há no máximo 10 minutos
- **THEN** nenhuma sessão começa

#### Scenario: Google indisponível
- **WHEN** a confirmação com o Google falha ou demora mais de 10 segundos
- **THEN** o visitante volta à página de entrada com um aviso, sem detalhes internos

#### Scenario: Falha inesperada na volta
- **WHEN** ocorre uma falha interna na volta do Google
- **THEN** o visitante vê a página de entrada com um aviso, e não uma resposta técnica

#### Scenario: E-mail alterado no Google
- **WHEN** quem já entrou com o Google muda o e-mail da conta Google para outro que o Google garante, ainda sem conta no portal, e entra de novo
- **THEN** ele entra na mesma conta, que passa a usar o e-mail novo, e o antigo deixa de dar acesso a ela
- **AND** as outras sessões da conta são encerradas, inclusive as abertas pelo e-mail antigo

#### Scenario: E-mail novo já usado em outra conta
- **WHEN** o e-mail novo do Google já pertence a outra conta do portal
- **THEN** ele entra na conta de sempre, nada é unido nem alterado, e ele volta à página de origem como em qualquer entrada
- **AND** "Minha conta" avisa, enquanto durar essa sessão, que o e-mail novo pertence a outra conta

### Requirement: Mesma conta pelas duas formas
O e-mail registrado na conta DEVE (MUST) levar a ela pelas duas formas. Ligar uma conta Google ou trocar o e-mail da conta só acontece quando o Google garante a posse do endereço: os do Gmail ou de organizações que usam o Google.

#### Scenario: Código e depois Google
- **WHEN** um visitante criou a conta com o código em um endereço do Gmail e depois entra com o Google
- **THEN** ele entra na mesma conta

#### Scenario: Google sem garantia do e-mail
- **WHEN** uma conta Google ainda não ligada usa um e-mail de outro provedor
- **THEN** nenhuma conta é criada nem ligada, e a página orienta a entrar com o código, se essa forma estiver disponível

#### Scenario: E-mail novo sem garantia
- **WHEN** quem já tem a conta ligada muda o e-mail no Google para um que o Google não garante
- **THEN** ele entra na mesma conta, e o e-mail registrado não muda

#### Scenario: E-mail já ligado a outra conta Google
- **WHEN** o e-mail já pertence a uma conta ligada a outro identificador do Google
- **THEN** a entrada é recusada, e a ligação existente não muda

### Requirement: Retorno à página de origem
Depois de entrar, o visitante DEVE (MUST) voltar à página em que escolheu "Entrar". Só endereços do próprio portal são aceitos.

#### Scenario: Volta à origem
- **WHEN** o visitante escolhe "Entrar" em `/clubes/santos` e conclui a entrada por qualquer das formas
- **THEN** ele volta a `/clubes/santos`

#### Scenario: Nova tentativa depois de um erro
- **WHEN** o visitante parte de `/clubes/santos`, desiste no Google e conclui a entrada em seguida
- **THEN** ele volta a `/clubes/santos`

#### Scenario: Endereço externo
- **WHEN** o endereço de retorno aponta para outro site, mesmo disfarçado de endereço interno
- **THEN** ele é ignorado, e o visitante vai para `/conta`

### Requirement: Sessão
A sessão DEVE (MUST) durar 30 dias a partir da entrada e continuar após reiniciar o portal. O identificador dela não fica acessível aos scripts da página e não pode ser recuperado a partir do banco. Cada aparelho tem a sua.

#### Scenario: Nova visita
- **WHEN** o visitante fecha o navegador e volta em 10 dias
- **THEN** ele continua na conta

#### Scenario: Sessão vencida
- **WHEN** passam 30 dias da entrada
- **THEN** o portal volta a mostrar "Entrar", sem erro, e a sessão é apagada do banco em poucos minutos, ou quando o portal iniciar

#### Scenario: Nova entrada no mesmo navegador
- **WHEN** alguém entra em um navegador que já tinha uma sessão
- **THEN** a sessão anterior daquele navegador deixa de valer

#### Scenario: Sair
- **WHEN** o visitante escolhe "Sair"
- **THEN** a sessão daquele aparelho deixa de valer no servidor, e as de outros aparelhos continuam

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
