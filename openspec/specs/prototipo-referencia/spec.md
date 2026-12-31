# prototipo-referencia Specification

## Purpose

Mantém o protótipo validado disponível e executável em pasta própria, como referência de telas e regras durante a construção do portal.

## Requirements

### Requirement: Protótipo isolado do portal
O protótipo DEVE (MUST) ficar inteiramente em `prototipo/`, com seus próprios comandos, e não pode depender do código nem das dependências do portal.

#### Scenario: Protótipo e portal ao mesmo tempo
- **WHEN** o protótipo é iniciado dentro de `prototipo/` com o portal também em execução
- **THEN** o protótipo responde em `http://localhost:3027` e o portal, na sua própria porta

#### Scenario: Protótipo sem dependências instaladas
- **WHEN** o protótipo é iniciado sem a instalação das dependências do portal
- **THEN** ele funciona normalmente

### Requirement: Comportamento preservado
A mudança de pasta NÃO DEVE (MUST NOT) alterar telas, regras ou dados do protótipo.

#### Scenario: Testes do protótipo
- **WHEN** `npm test` é executado dentro de `prototipo/`
- **THEN** todos os testes que passavam antes da mudança continuam passando

#### Scenario: Atualização de dados
- **WHEN** o usuário aciona "Atualizar dados" no protótipo sem alteração em `fontes/dados`
- **THEN** o protótipo lê os arquivos de `fontes/dados`, na raiz do projeto, e informa que não há novidades

#### Scenario: Demonstração
- **WHEN** `npm run demo` é executado dentro de `prototipo/`
- **THEN** a demonstração com dados fictícios responde em `http://localhost:3028`
