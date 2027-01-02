# aplicacao-web Specification

## Purpose

Define como o portal entrega a API e a interface pela mesma origem, como informa o próprio estado e como responde a endereços inexistentes e a falhas.

## Requirements

### Requirement: API e interface na mesma origem
Em produção, um único processo DEVE (MUST) servir a API sob `/api` e a interface na mesma porta. A porta é definida por `PORT`, com padrão `3000`.

#### Scenario: Início em produção
- **WHEN** o portal é compilado com `npm run build` e iniciado com `npm start`
- **THEN** `http://localhost:3000/` entrega a interface e `http://localhost:3000/api/status` entrega JSON

#### Scenario: Porta configurada
- **WHEN** o portal é iniciado com `PORT=4000`
- **THEN** a API e a interface respondem na porta 4000

### Requirement: Ambiente de desenvolvimento
`npm run dev` DEVE (MUST) iniciar a interface e a API juntas, e a interface DEVE (MUST) acessar a API por caminho relativo.

#### Scenario: Desenvolvimento
- **WHEN** `npm run dev` é executado
- **THEN** `http://localhost:5173/` entrega a interface e `http://localhost:5173/api/status` entrega a resposta da API

#### Scenario: Encerramento
- **WHEN** o comando é interrompido com Ctrl+C
- **THEN** a interface e a API são encerradas e as portas ficam livres

### Requirement: Rotas da interface
Todo endereço acessado por GET que não pertença à API nem a um arquivo existente DEVE (MUST) entregar a interface, para que ela resolva a rota.

#### Scenario: Acesso direto a uma rota da interface
- **WHEN** o visitante abre `/clubes/santos` diretamente no navegador
- **THEN** o servidor responde 200 com a página da interface

#### Scenario: Rota que a interface não conhece
- **WHEN** a interface recebe um endereço sem página correspondente
- **THEN** ela informa que a página não foi encontrada e oferece um link para o início

### Requirement: Rota de API inexistente
Uma rota inexistente sob `/api` DEVE (MUST) responder 404 em JSON e nunca a página da interface.

#### Scenario: GET em rota inexistente
- **WHEN** `/api/nao-existe` é acessada
- **THEN** a resposta tem status 404, tipo JSON e o corpo `{ "error": "Recurso não encontrado" }`

#### Scenario: Outro método em rota inexistente
- **WHEN** é feito um POST em um endereço inexistente
- **THEN** a resposta tem status 404 e o mesmo corpo em JSON

### Requirement: Estado da aplicação
`GET /api/status` DEVE (MUST) informar que a API está disponível e as quantidades de clubes, jogadores, jogos, rodadas e clubes no ranking armazenadas no banco.

#### Scenario: Banco carregado
- **WHEN** a rota é consultada após a carga inicial
- **THEN** a resposta tem status 200 e informa 16 clubes, 398 jogadores, 64 jogos, 8 rodadas e 19 clubes no ranking

#### Scenario: Banco sem carga
- **WHEN** a rota é consultada com as tabelas criadas e vazias
- **THEN** a resposta tem status 200 e todas as quantidades são zero

### Requirement: Banco não preparado
O portal NÃO DEVE (MUST NOT) iniciar com um banco inexistente ou com migrations pendentes, nem criar ou alterar o banco por conta própria.

#### Scenario: Banco inexistente
- **WHEN** o portal é iniciado sem o arquivo do banco
- **THEN** o processo termina com erro, orienta a executar `npm run db:migrate` e nenhum arquivo é criado

#### Scenario: Migration pendente
- **WHEN** o portal é iniciado com um banco que não tem a migration mais recente
- **THEN** o processo termina com erro e a mesma orientação

### Requirement: Falha interna
Uma falha inesperada na API DEVE (MUST) responder 500 em JSON, sem expor detalhes internos ao visitante.

#### Scenario: Erro inesperado
- **WHEN** ocorre uma exceção durante o atendimento de uma rota da API
- **THEN** a resposta tem status 500 e uma mensagem genérica, e o detalhe fica somente no registro do servidor

### Requirement: Navegação principal
Todas as páginas DEVEM (MUST) mostrar um cabeçalho com o nome do portal e o menu das sete áreas: Início, Jogos, Classificação, Simulador, Análises, Clubes e Ranking FPF. A área atual fica identificada também para tecnologias assistivas.

#### Scenario: Troca de área
- **WHEN** o visitante escolhe Jogos no menu
- **THEN** o portal abre `/jogos` sem recarregar a página, e Jogos passa a ser a área atual

#### Scenario: Página dentro de uma área
- **WHEN** o visitante está em `/clubes/santos`
- **THEN** Clubes é a área atual do menu

#### Scenario: Tela pequena
- **WHEN** o portal é aberto em uma tela de 360 px
- **THEN** as sete áreas continuam acessíveis, sem rolagem horizontal da página

#### Scenario: Uso do teclado
- **WHEN** o visitante navega pelo teclado
- **THEN** há um atalho para pular direto ao conteúdo, e o foco é sempre visível

### Requirement: Identificação da página ao navegar
Cada página DEVE (MUST) ter um título próprio na aba do navegador; em uma página interna, ele identifica o conteúdo, e não só a área. Ao trocar de página dentro do portal, o foco DEVE (MUST) ir para o conteúdo e a página, para o topo.

#### Scenario: Título da aba
- **WHEN** o visitante abre `/jogos`
- **THEN** o título da aba é "Jogos | Portal Paulistão 2027"

#### Scenario: Título de uma página interna
- **WHEN** o visitante abre `/clubes/santos` e depois volta para `/clubes`
- **THEN** o título da aba é "Santos | Portal Paulistão 2027" e, na volta, "Clubes | Portal Paulistão 2027"

#### Scenario: Título antes de o conteúdo chegar
- **WHEN** a página de um clube está sendo carregada ou a consulta falha
- **THEN** o título da aba é o da área, "Clubes | Portal Paulistão 2027"

#### Scenario: Foco após a troca
- **WHEN** o visitante escolhe uma área no menu
- **THEN** o foco vai para o conteúdo da nova página, exibida a partir do topo

#### Scenario: Primeira abertura
- **WHEN** uma página é aberta diretamente pelo endereço
- **THEN** o foco não é deslocado, e o atalho para o conteúdo continua sendo o primeiro item do teclado

#### Scenario: Endereço inexistente em área sem páginas internas
- **WHEN** o visitante abre `/classificacao/nao-existe`
- **THEN** a página e o título da aba informam que ela não foi encontrada, e nenhuma área do menu aparece como atual

### Requirement: Cor do cabeçalho
O cabeçalho, em todas as páginas, e a apresentação do campeonato, na página inicial, DEVEM (MUST) usar um degradê em tons de azul, em harmonia com a imagem do campeonato. Os textos sobre ele DEVEM (MUST) ter, em qualquer ponto do degradê, contraste de pelo menos 4,5 para 1, e o indicador de foco, de pelo menos 3 para 1.

#### Scenario: Página inicial
- **WHEN** o visitante abre `/`
- **THEN** o cabeçalho e a apresentação do campeonato aparecem em degradê, com os mesmos tons de azul

#### Scenario: Demais páginas
- **WHEN** o visitante abre `/jogos`
- **THEN** o cabeçalho aparece com o mesmo degradê da página inicial

#### Scenario: Legibilidade
- **WHEN** o menu, o título, a rodada e os números são exibidos
- **THEN** cada texto tem contraste de pelo menos 4,5 para 1 com o tom mais claro do degradê

### Requirement: Aviso de área em construção
Uma área do menu que ainda não foi implementada DEVE (MUST) informar que está em construção e oferecer um link para o início, sem mostrar dados fictícios.

#### Scenario: Análises ainda não implementada
- **WHEN** o visitante abre `/analises` antes de a área existir
- **THEN** a página mostra o título Análises, informa que ela está em construção e oferece o link para o início

### Requirement: Aparência dos botões e dos campos
Os botões principais DEVEM (MUST) ser azuis, em um tom dos degradês do portal, em todas as páginas. O vermelho, nos botões, indica exclusão ou a limpeza de placares informados. Campos e listas de escolha têm fundo branco e borda com contraste de pelo menos 3 para 1, e os textos dos botões, de pelo menos 4,5 para 1.

#### Scenario: Ação principal
- **WHEN** o visitante vê "Salvar alterações", "Entrar" ou "Abrir"
- **THEN** o botão é azul

#### Scenario: Exclusão
- **WHEN** o visitante vê "Excluir" ou "Excluir a conta"
- **THEN** o botão é vermelho e diferente do principal

#### Scenario: Limpeza de placares
- **WHEN** o visitante vê "Limpar resultados" ou "Limpar todas as rodadas"
- **THEN** o botão é vermelho, como o de excluir, e "Limpar filtros", em Jogos, continua neutro

#### Scenario: Campo com erro
- **WHEN** um campo tem erro
- **THEN** a borda vermelha prevalece sobre a borda comum, e o erro também é informado em texto
