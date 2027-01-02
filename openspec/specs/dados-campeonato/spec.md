# dados-campeonato Specification

## Purpose

Define os dados oficiais do Paulistão 2027 que o portal armazena, de onde eles vêm, como são carregados sem duplicação e como a falta de informação é tratada.

## Requirements

### Requirement: Criação do banco por migration
`npm run db:migrate` DEVE (MUST) criar o banco no caminho definido por `DATABASE_PATH`, com padrão `./data/portalpaulistao2027.db`, e aplicar somente as migrations pendentes.

#### Scenario: Primeira execução
- **WHEN** o comando é executado sem banco existente
- **THEN** o arquivo e sua pasta são criados com todas as tabelas

#### Scenario: Nova execução
- **WHEN** o comando é executado de novo sem migrations novas
- **THEN** ele termina com sucesso e os dados existentes não mudam

### Requirement: Carga inicial
`npm run db:seed` DEVE (MUST) carregar regulamento, clubes, estádios, jogadores, comissão técnica, jogos, classificação publicada e ranking a partir de arquivos JSON do projeto, sem acessar a internet.

#### Scenario: Banco vazio
- **WHEN** a carga é executada em um banco recém-criado
- **THEN** o banco passa a ter 16 clubes, 398 jogadores, 64 jogos em 8 rodadas e 19 clubes no ranking, dos quais 13 disputam o Paulistão 2027

#### Scenario: Banco sem tabelas
- **WHEN** a carga é executada antes da migration
- **THEN** ela termina com erro e orienta a executar `npm run db:migrate`

### Requirement: Carga repetível
A carga DEVE (MUST) poder ser repetida: ela atualiza os registros existentes, inclui os novos e remove dados oficiais que saíram dos arquivos, sem duplicar nada.

#### Scenario: Repetição sem mudança
- **WHEN** a carga é executada duas vezes com os mesmos arquivos
- **THEN** as quantidades e os identificadores dos registros permanecem iguais

#### Scenario: Resultado novo
- **WHEN** um jogo dos arquivos passa a ter placar e a carga é repetida
- **THEN** o mesmo jogo passa a ter o placar no banco, sem criar outro registro

#### Scenario: Jogador que deixou o clube
- **WHEN** um jogador sai dos arquivos e a carga é repetida
- **THEN** ele deixa de existir no banco

### Requirement: Carga íntegra
A carga DEVE (MUST) validar todos os arquivos antes de gravar e ser aplicada por inteiro ou não ser aplicada. Cada rodada da classificação publicada precisa trazer todos os clubes participantes, uma única vez, com posições entre 1 e o total de clubes, e existir na primeira fase da tabela de jogos.

#### Scenario: Arquivo inválido
- **WHEN** um arquivo traz um jogo com clube inexistente
- **THEN** a carga termina com erro, indica o arquivo e o motivo, e o banco permanece como estava

#### Scenario: Classificação publicada incompleta
- **WHEN** a classificação publicada da rodada 3 traz só 15 dos 16 clubes
- **THEN** a carga termina com erro, indica a rodada e o clube que falta, e o banco permanece como estava

#### Scenario: Rodada publicada inexistente
- **WHEN** a classificação publicada é da rodada 9 e a primeira fase tem 8 rodadas
- **THEN** a carga termina com erro e indica a rodada

### Requirement: Procedência dos dados
O portal DEVE (MUST) armazenar a fonte, a data da coleta e a data de referência de cada conjunto de dados carregado.

#### Scenario: Procedência do ranking
- **WHEN** a procedência do ranking é consultada no banco
- **THEN** ela informa o Ranking Nacional de Clubes (RNC) da CBF para 2027, com referência em 07/12/2026, e não atribui a pontuação à FPF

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

### Requirement: Regulamento como dado
Pontuação, ordem dos critérios de desempate, zonas da primeira fase e confrontos e regras de cada fase do mata-mata DEVEM (MUST) ser armazenados como dados do regulamento, com a identificação da sua versão. O mata-mata DEVE (MUST) trazer todas as fases posteriores à primeira, uma vez cada e na ordem do regulamento, cada uma com ao menos um confronto de dois participantes; a carga recusa o que fugir disso.

#### Scenario: Regulamento carregado
- **WHEN** o regulamento é consultado no banco após a carga
- **THEN** ele traz vitória 3, empate 1 e derrota 0, os seis critérios de desempate na ordem oficial, a zona de quartas de final do 1º ao 8º lugar e a de rebaixamento no 15º e 16º

#### Scenario: Mata-mata carregado
- **WHEN** o regulamento é consultado no banco após a carga
- **THEN** ele traz quatro confrontos nas Quartas de Final, dois na Semifinal e um na Fase Final
- **AND** cada confronto das duas primeiras fases tem um jogo, e a quantidade de jogos da final fica nula, por depender de confirmação da FPF

#### Scenario: Fase inválida
- **WHEN** o arquivo traz, no mata-mata, uma fase que não consta no regulamento, repetida ou fora de ordem, ou deixa de trazer uma delas
- **THEN** a carga termina com erro, indica o arquivo e a fase, e o banco permanece como estava

#### Scenario: Confronto incompleto
- **WHEN** o arquivo traz uma fase do mata-mata sem confrontos ou um confronto com um só participante
- **THEN** a carga termina com erro e indica o arquivo, e o banco permanece como estava

### Requirement: Jogos consistentes
O banco DEVE (MUST) recusar jogos inconsistentes, inclusive por gravação direta.

#### Scenario: Clube contra si mesmo
- **WHEN** se tenta gravar um jogo com o mesmo clube como mandante e visitante
- **THEN** a gravação é recusada

#### Scenario: Placar incompatível com a situação
- **WHEN** se tenta gravar um jogo encerrado sem placar completo ou um jogo agendado com placar
- **THEN** a gravação é recusada

### Requirement: Data e horário dos jogos
O horário dos jogos DEVE (MUST) ser armazenado em UTC, no formato ISO 8601. Quando só a data for conhecida, o horário fica nulo.

#### Scenario: Jogo com horário
- **WHEN** a fonte informa 09/01/2027 às 16h em São Paulo
- **THEN** o banco registra o início como `2027-01-09T19:00:00.000Z`

#### Scenario: Jogo sem horário definido
- **WHEN** a fonte informa somente 24/01/2027 para Palmeiras x Ferroviária
- **THEN** o banco registra a data `2027-01-24` e o horário nulo

### Requirement: Clubes do ranking fora do campeonato
O ranking DEVE (MUST) aceitar clubes que não disputam o Paulistão 2027, sem criá-los como clubes participantes.

#### Scenario: Clube de fora
- **WHEN** o ranking é carregado com Ponte Preta e Ituano
- **THEN** ambos ficam no ranking sem vínculo com um clube participante, e o total de clubes continua 16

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

### Requirement: Posições nos confrontos do mata-mata
O regulamento carregado DEVE (MUST) trazer, em cada confronto do mata-mata, as posições numéricas dos dois participantes entre os clubes que chegam à fase, da melhor para a pior campanha, além do texto exibido. A primeira é a do mandante do jogo único ou da volta. A carga recusa posições repetidas, faltantes, fora de ordem ou que não correspondam a quem avança da fase anterior.

#### Scenario: Dados atuais
- **WHEN** a carga é executada com os arquivos do projeto
- **THEN** as quartas trazem 1 x 8, 2 x 7, 3 x 6 e 4 x 5, a semifinal 1 x 4 e 2 x 3, e a final 1 x 2

#### Scenario: Posição repetida
- **WHEN** dois confrontos da mesma fase citam a mesma posição
- **THEN** a carga termina com erro, cita a fase, e o banco permanece como estava

#### Scenario: Posições fora de ordem
- **WHEN** um confronto das quartas traz 8 x 1, no lugar de 1 x 8
- **THEN** a carga termina com erro, cita a fase, e o banco permanece como estava

#### Scenario: Quantidade de jogos
- **WHEN** uma fase do mata-mata informa 3 jogos por confronto
- **THEN** a carga termina com erro: só são aceitos 1, 2 ou o formato ainda não definido

#### Scenario: Fases que não se encaixam
- **WHEN** as quartas têm quatro confrontos, e a semifinal cita a posição 5
- **THEN** a carga termina com erro, cita a fase, e o banco permanece como estava
