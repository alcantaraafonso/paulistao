# Spec Delta

## ADDED Requirements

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
Cada página DEVE (MUST) ter um título próprio na aba do navegador. Ao trocar de página dentro do portal, o foco DEVE (MUST) ir para o conteúdo e a página, para o topo.

#### Scenario: Título da aba
- **WHEN** o visitante abre `/jogos`
- **THEN** o título da aba é "Jogos | Portal Paulistão 2027"

#### Scenario: Foco após a troca
- **WHEN** o visitante escolhe uma área no menu
- **THEN** o foco vai para o conteúdo da nova página, exibida a partir do topo

#### Scenario: Primeira abertura
- **WHEN** uma página é aberta diretamente pelo endereço
- **THEN** o foco não é deslocado, e o atalho para o conteúdo continua sendo o primeiro item do teclado

### Requirement: Áreas em construção
Uma área do menu que ainda não foi implementada DEVE (MUST) informar que está em construção e oferecer um link para o início, sem mostrar dados fictícios.

#### Scenario: Simulador ainda não implementado
- **WHEN** o visitante abre `/simulador` antes de a área existir
- **THEN** a página mostra o título Simulador e informa que ela está em construção

## REMOVED Requirements

### Requirement: Página inicial provisória
**Reason**: a página provisória só confirmava a comunicação com a API até a Landing Page existir.
**Migration**: os estados de carregamento, erro e banco vazio passam para a capacidade `pagina-inicial`. As quantidades do banco continuam disponíveis em `GET /api/status`.
