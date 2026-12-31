# Spec Delta

## ADDED Requirements

### Requirement: Comissão técnica dos clubes
O banco DEVE (MUST) armazenar o nome, a função e a ordem na fonte de cada integrante da comissão técnica, com procedência própria. Integrantes que a fonte não confirma como atuais não são carregados, e a conversão avisa quantos ficaram de fora. A carga recusa integrante de clube inexistente.

#### Scenario: Dados iniciais
- **WHEN** a carga é executada com os dados atuais
- **THEN** o banco passa a ter 50 integrantes, de 14 clubes, com um técnico em cada um

#### Scenario: Comissão não confirmada
- **WHEN** a comissão do São Paulo é convertida de `fontes/dados`
- **THEN** só o técnico, Rafael Guanaes, é gravado, a conversão avisa que 42 integrantes do clube não foram confirmados, e os arquivos de `fontes/` não mudam

#### Scenario: Integrante que deixou o clube
- **WHEN** um integrante sai dos arquivos e a carga é repetida
- **THEN** ele deixa de existir no banco, e as simulações não mudam

#### Scenario: Clube inexistente
- **WHEN** o arquivo traz um integrante de um clube que não existe
- **THEN** a carga termina com erro, indica o arquivo e o clube, e o banco permanece como estava

## MODIFIED Requirements

### Requirement: Carga inicial
`npm run db:seed` DEVE (MUST) carregar regulamento, clubes, estádios, jogadores, comissão técnica, jogos, classificação publicada e ranking a partir de arquivos JSON do projeto, sem acessar a internet.

#### Scenario: Banco vazio
- **WHEN** a carga é executada em um banco recém-criado
- **THEN** o banco passa a ter 16 clubes, 398 jogadores, 64 jogos em 8 rodadas e 19 clubes no ranking, dos quais 13 disputam o Paulistão 2027

#### Scenario: Banco sem tabelas
- **WHEN** a carga é executada antes da migration
- **THEN** ela termina com erro e orienta a executar `npm run db:migrate`

### Requirement: Dados ausentes
Informações que a fonte não traz DEVEM (MUST) permanecer nulas ou ausentes, nunca preenchidas com zero ou valor deduzido, e a carga DEVE (MUST) avisar o que falta.

#### Scenario: Avisos da carga
- **WHEN** a carga termina com os dados atuais
- **THEN** ela lista a quantidade de jogadores sem data de nascimento, gols e participações, e de jogos sem estádio, resultado e cartões
- **AND** informa que os 16 clubes estão sem sigla e que não há classificação publicada

#### Scenario: Avisos do ranking
- **WHEN** a carga termina com os dados atuais
- **THEN** ela avisa que Capivariano, Juventus e Noroeste estão sem pontuação e que Velo Clube, XV de Piracicaba, Santo André e Primavera estão sem posições e variação

#### Scenario: Avisos da comissão técnica
- **WHEN** a carga termina com os dados atuais
- **THEN** ela avisa que Capivariano e Juventus estão sem comissão técnica

#### Scenario: Idade informada
- **WHEN** a fonte traz somente a idade de um jogador em 2026
- **THEN** a data de nascimento fica nula e nenhuma data é estimada
