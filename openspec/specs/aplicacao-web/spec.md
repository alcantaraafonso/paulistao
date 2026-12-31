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

### Requirement: Página inicial provisória
A página inicial provisória DEVE (MUST) mostrar o resultado da consulta ao estado da aplicação, tratando carregamento, erro e banco vazio.

#### Scenario: API disponível
- **WHEN** o visitante abre `/` com o banco carregado
- **THEN** a página informa que a API está disponível e mostra as quantidades recebidas

#### Scenario: API indisponível
- **WHEN** a consulta falha
- **THEN** a página mostra uma mensagem de erro em português e a opção de tentar novamente

#### Scenario: Banco vazio
- **WHEN** todas as quantidades recebidas são zero
- **THEN** a página avisa que os dados iniciais ainda não foram carregados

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
