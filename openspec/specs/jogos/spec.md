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

### Requirement: Mata-mata a definir
Enquanto uma fase do mata-mata não tiver todos os seus jogos na tabela, ou o regulamento não definir quantos são, a página DEVE (MUST) mostrar, depois da lista, os confrontos dessa fase como previstos no regulamento, com as suas regras. Informa também que clubes, datas e horários ainda serão definidos e a origem das regras. Nenhum clube é apontado como provável participante. A seção não muda com os filtros.

#### Scenario: Dados iniciais
- **WHEN** a página é aberta com os dados iniciais
- **THEN** a seção "Mata-mata" mostra, nesta ordem, Quartas de Final, com 1º x 8º, 2º x 7º, 3º x 6º e 4º x 5º colocados, Semifinal, com melhor campanha x 4ª melhor e 2ª x 3ª melhores, e Fase Final, entre o vencedor da semifinal da melhor com a 4ª melhor campanha e o da semifinal da 2ª com a 3ª
- **AND** os confrontos das Quartas de Final e da Semifinal trazem os nomes do regulamento, Grupos A a F
- **AND** cita o regulamento da FPF, sem caminhos de arquivos do projeto

#### Scenario: Formato da final
- **WHEN** a Fase Final é exibida com os dados iniciais
- **THEN** a página informa que o formato, jogo único ou ida e volta, será confirmado pela FPF
- **AND** explica que, em ida e volta, é campeão quem somar mais pontos nos dois jogos e que, com pontos iguais, a decisão é nos pênaltis, sem citar saldo de gols

#### Scenario: Só a final pendente
- **WHEN** todos os jogos das quartas e das semifinais estão na tabela, e nenhum da Fase Final
- **THEN** a seção mostra só a Fase Final, e a origem de cada finalista é entendida sem conhecer os Grupos E e F

#### Scenario: Fase definida
- **WHEN** os quatro jogos das quartas de final estão na tabela
- **THEN** eles aparecem na lista de jogos, e a seção mostra só Semifinal e Fase Final

#### Scenario: Fase definida em parte
- **WHEN** só dois dos quatro jogos das quartas de final estão na tabela
- **THEN** eles aparecem na lista, e a seção continua mostrando os quatro confrontos previstos, com o aviso de que os já definidos estão na lista de jogos

#### Scenario: Final sem formato confirmado
- **WHEN** um jogo da Fase Final está na tabela, mas o regulamento armazenado ainda traz o formato a confirmar
- **THEN** ele aparece na lista, e a Fase Final continua na seção

#### Scenario: Final em ida e volta
- **WHEN** o regulamento armazenado define a final em dois jogos, e só a ida está na tabela
- **THEN** a Fase Final continua na seção, e deixa de aparecer quando a volta também estiver na tabela

#### Scenario: Tudo definido
- **WHEN** o formato da final está definido e todas as fases têm os seus jogos na tabela
- **THEN** a seção e o acesso a ela não aparecem

#### Scenario: Com filtro
- **WHEN** o visitante filtra pelo clube Santos
- **THEN** a seção continua igual, e a quantidade de jogos encontrados não a inclui

#### Scenario: Regulamento sem o mata-mata
- **WHEN** o regulamento armazenado não traz os confrontos do mata-mata, ou a tabela de jogos não foi carregada
- **THEN** a seção não aparece, e o restante da página não muda

### Requirement: Acesso ao mata-mata
Quando a seção "Mata-mata" existir, a página DEVE (MUST) oferecer, antes da lista de jogos, o botão "Ver mata-mata", que leva à seção e move o foco para o título dela, inclusive pelo teclado e com filtros aplicados.

#### Scenario: Botão
- **WHEN** o visitante aciona "Ver mata-mata"
- **THEN** o título "Mata-mata" fica visível e recebe o foco, e o endereço da página não muda

#### Scenario: Celular
- **WHEN** a página é aberta em uma tela de 360 px
- **THEN** o botão, os confrontos e as regras ficam visíveis, sem rolagem horizontal da página
