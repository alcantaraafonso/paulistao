# Spec Delta

## MODIFIED Requirements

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
