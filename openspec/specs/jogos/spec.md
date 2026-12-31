# jogos Specification

## Purpose

Define como o portal apresenta as partidas do Paulistão 2027: ordem, informações de cada jogo, filtros, origem dos dados e avisos sobre o que falta.

## Requirements

### Requirement: Lista de jogos
A página DEVE (MUST) mostrar todas as partidas armazenadas, de qualquer situação, agrupadas por dia, do mais antigo para o mais recente. No mesmo dia, valem o horário e, no empate, a ordem alfabética dos mandantes. Jogos sem horário ficam no fim do dia, e jogos sem data, no fim da lista, em um grupo próprio.

#### Scenario: Dados iniciais
- **WHEN** o visitante abre `/jogos` com os dados iniciais, em um navegador no fuso de São Paulo
- **THEN** a página mostra 64 jogos, de 09/01/2027 a 14/02/2027, começando por Corinthians x Novorizontino

#### Scenario: Jogo sem horário
- **WHEN** os jogos de 24/01/2027 são exibidos
- **THEN** Palmeiras x Ferroviária é o último do dia, com "horário a definir"

#### Scenario: Jogo sem data
- **WHEN** um jogo não tem data definida
- **THEN** ele aparece no fim, no grupo "Data a definir"

#### Scenario: Navegador em outro fuso
- **WHEN** Portuguesa x São Paulo, de 14/01/2027 às 21:30 em São Paulo, é exibido em um navegador em Lisboa
- **THEN** ele aparece no dia 15/01/2027, às 00:30

### Requirement: Informações da partida
Cada partida DEVE (MUST) mostrar data e horário no fuso do navegador, escudos e nomes dos clubes, fase, rodada e situação, e o placar e o estádio quando conhecidos. Informação ausente não é deduzida, nem pelo mandante.

#### Scenario: Jogo agendado
- **WHEN** Corinthians x Novorizontino é exibido com os dados iniciais
- **THEN** aparecem 09/01/2027, 16:00, Primeira Fase, rodada 1, Agendado e Neo Química Arena, sem placar

#### Scenario: Jogo encerrado
- **WHEN** um jogo está encerrado em 2 x 1
- **THEN** aparecem o placar e a situação Encerrado

#### Scenario: Jogo adiado
- **WHEN** um jogo está adiado
- **THEN** ele aparece com a situação Adiado, na data registrada, ou no grupo "Data a definir" se não houver data

#### Scenario: Estádio desconhecido
- **WHEN** a fonte não informa o estádio de um jogo do Corinthians como mandante
- **THEN** o jogo aparece sem estádio, mesmo que outro jogo do clube tenha

### Requirement: Acesso aos próximos jogos
Quando houver jogos já passados antes do próximo jogo da lista exibida, a página DEVE (MUST) oferecer o botão "Ir para os próximos jogos", que leva ao dia desse jogo e move o foco para o título do dia. São próximos os mesmos jogos da página inicial: agendados ou em andamento, de hoje em diante ou sem data.

#### Scenario: Campeonato em andamento
- **WHEN** a página é aberta em 20/01/2027, com as rodadas 1 a 3 encerradas
- **THEN** a lista começa em 09/01/2027, e o botão leva ao dia 20/01/2027

#### Scenario: Antes da estreia
- **WHEN** a página é aberta em 31/12/2026 com os dados iniciais
- **THEN** o botão não aparece, porque a lista já começa pelos próximos jogos

#### Scenario: Com filtro
- **WHEN** as rodadas 1 a 3 estão encerradas e o visitante filtra por um clube
- **THEN** o botão leva ao dia do próximo jogo desse clube

#### Scenario: Sem próximos jogos na lista
- **WHEN** todos os jogos exibidos estão encerrados
- **THEN** o botão não aparece

### Requirement: Filtros
A página DEVE (MUST) permitir filtrar por fase, rodada, clube e data, em qualquer combinação, e informar quantos jogos foram encontrados. As opções vêm das partidas armazenadas. A rodada oferece as da fase escolhida ou, sem fase, as de todas, e trocar a fase retira uma rodada que não exista nela.

#### Scenario: Clube
- **WHEN** o visitante escolhe Santos com os dados iniciais
- **THEN** a página mostra os 8 jogos do Santos, como mandante ou visitante

#### Scenario: Combinação
- **WHEN** o visitante escolhe a rodada 1 e o clube Santos
- **THEN** a página mostra só Santos x Guarani e informa 1 jogo

#### Scenario: Mesma rodada em duas fases
- **WHEN** há jogos da rodada 1 na Primeira Fase e nas quartas de final, e o visitante escolhe só a rodada 1
- **THEN** aparecem os jogos das duas fases, cada um com a sua, e escolher uma fase deixa só os dela

#### Scenario: Data
- **WHEN** o visitante escolhe 09/01/2027, em um navegador no fuso de São Paulo
- **THEN** a página mostra os 4 jogos desse dia

#### Scenario: Sem correspondência
- **WHEN** nenhum jogo atende à combinação escolhida
- **THEN** a página informa que nenhum jogo corresponde aos filtros

#### Scenario: Limpar filtros
- **WHEN** o visitante aciona "Limpar filtros"
- **THEN** todos os jogos voltam a aparecer

### Requirement: Filtros no endereço
Os filtros escolhidos DEVEM (MUST) constar no endereço da página, e abri-lo reproduz a consulta. O filtro de data vale para o dia no fuso de quem abre o endereço. Um valor que não esteja entre as opções é ignorado. Trocar um filtro não move o foco nem a rolagem.

#### Scenario: Endereço compartilhado
- **WHEN** o visitante abre `/jogos?rodada=1&clube=santos`
- **THEN** a página abre com os dois filtros aplicados

#### Scenario: Valor inválido
- **WHEN** o visitante abre `/jogos?rodada=99&clube=santos`
- **THEN** a rodada é ignorada, e a página mostra os 8 jogos do Santos

#### Scenario: Botão voltar
- **WHEN** o visitante vem do início, troca dois filtros e aciona o botão voltar do navegador
- **THEN** ele volta ao início, sem passar por cada troca de filtro

### Requirement: Origem e lacunas dos jogos
A página DEVE (MUST) informar a origem, a data da coleta e a data de referência dos jogos, sem caminhos de arquivos do projeto. Informa também quantos jogos estão sem estádio na fonte e avisa quantos com data passada em São Paulo, agendados ou em andamento, estão sem resultado. As duas contagens são da tabela completa e não mudam com os filtros.

#### Scenario: Dados iniciais
- **WHEN** a página é aberta em 31/12/2026 com os dados iniciais
- **THEN** ela cita a Tabela de Jogos do Paulistão 2027, com coleta e referência em 30/12/2026, e informa que 49 dos 64 jogos estão sem estádio informado
- **AND** não há aviso de resultados pendentes

#### Scenario: Contagens com filtro
- **WHEN** o visitante filtra pelo clube Mirassol
- **THEN** a página continua informando que 49 dos 64 jogos estão sem estádio informado

#### Scenario: Base desatualizada
- **WHEN** dois jogos de ontem continuam agendados
- **THEN** a página avisa que os dados podem estar desatualizados e que 2 jogos com data passada estão sem resultado

### Requirement: Estados da página de jogos
A página DEVE (MUST) informar o carregamento, permitir nova tentativa em caso de falha e informar quando os jogos ainda não foram carregados.

#### Scenario: Falha
- **WHEN** a consulta falha
- **THEN** a página informa o problema e oferece o botão "Tentar novamente"

#### Scenario: Banco sem jogos
- **WHEN** o banco não tem jogos
- **THEN** a página informa que a tabela de jogos ainda não foi carregada, sem mostrar filtros

#### Scenario: Endereço interno inexistente
- **WHEN** o visitante abre `/jogos/nao-existe`
- **THEN** a página informa que não foi encontrada, e nenhuma área do menu aparece como atual

### Requirement: Jogos em telas pequenas
Em uma tela de 360 px, os filtros e a lista DEVEM (MUST) ser utilizáveis sem rolagem horizontal da página, inclusive pelo teclado.

#### Scenario: Celular
- **WHEN** a página é aberta em uma tela de 360 px
- **THEN** os filtros, os nomes dos clubes, os placares e os estádios ficam visíveis, sem rolagem horizontal
