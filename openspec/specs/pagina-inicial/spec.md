# pagina-inicial Specification

## Purpose

Define o que a página inicial do portal apresenta ao visitante: o andamento do campeonato, os próximos jogos, a pontuação dos principais clubes no Ranking FPF e o acesso ao simulador.

## Requirements

### Requirement: Apresentação do campeonato
A página inicial DEVE (MUST) abrir com o nome do campeonato, a fase e a rodada atuais, a quantidade de jogos encerrados sobre o total, os gols marcados, os clubes participantes e os jogos adiados. Os gols consideram somente jogos encerrados.

#### Scenario: Campeonato não iniciado
- **WHEN** a página é aberta com os dados iniciais, sem resultados
- **THEN** ela mostra Primeira Fase, rodada 1, 0 de 64 jogos encerrados, 0 gols, 16 clubes e 0 adiados

#### Scenario: Campeonato em andamento
- **WHEN** os 8 jogos da rodada 1 estão encerrados e os da rodada 2, agendados
- **THEN** ela mostra a rodada 2, 8 de 64 jogos encerrados e a soma dos gols desses 8 jogos

#### Scenario: Jogos não carregados
- **WHEN** o ranking está carregado, mas não há jogos no banco
- **THEN** a página mostra só o nome e a imagem do campeonato, sem fase, rodada ou números, e o bloco de jogos informa que não há jogos para exibir

### Requirement: Rodada atual
A rodada atual DEVE (MUST) ser a primeira com jogos agendados ou em andamento. Jogos adiados não contam, e jogos remarcados não fazem uma rodada antiga voltar a ser a atual, salvo se só restarem jogos remarcados: vale então a menor rodada entre eles. Sem jogos a realizar, vale a última rodada.

#### Scenario: Jogo adiado
- **WHEN** a rodada 1 tem 7 jogos encerrados e 1 adiado, e a rodada 2 está agendada
- **THEN** a rodada atual é a 2

#### Scenario: Jogo remarcado
- **WHEN** um jogo da rodada 1 foi remarcado e está agendado, e a rodada 3 é a primeira com os demais jogos a realizar
- **THEN** a rodada atual é a 3

#### Scenario: Só restam jogos remarcados
- **WHEN** os únicos jogos a realizar são remarcados, das rodadas 2 e 5
- **THEN** a rodada atual é a 2

#### Scenario: Todos os jogos encerrados
- **WHEN** os 64 jogos estão encerrados
- **THEN** a rodada atual é a 8

### Requirement: Próximos jogos
A página DEVE (MUST) mostrar até 8 próximos jogos em ordem de data e horário. São próximos os jogos agendados ou em andamento cujo dia, em São Paulo, é hoje ou posterior, ou ainda não foi definido. No mesmo dia, jogos sem horário ficam depois dos demais; jogos sem data ficam por último. O desempate é pelo nome do mandante, em ordem alfabética.

#### Scenario: Antes da estreia
- **WHEN** a página é aberta em 31/12/2026 com os dados iniciais
- **THEN** ela mostra os 8 jogos da rodada 1, começando por Corinthians x Novorizontino

#### Scenario: Jogos no mesmo horário
- **WHEN** os 8 jogos da rodada 8 são os próximos, todos às 20:30
- **THEN** eles aparecem na ordem alfabética dos mandantes, de Botafogo a Primavera

#### Scenario: Jogo de hoje já iniciado
- **WHEN** um jogo agendado para hoje já passou do horário e não tem resultado
- **THEN** ele continua entre os próximos jogos

#### Scenario: Jogo adiado
- **WHEN** um jogo está adiado
- **THEN** ele não aparece entre os próximos jogos

### Requirement: Últimos jogos realizados
Quando não houver próximos jogos, a página DEVE (MUST) mostrar no lugar deles até 8 jogos encerrados, do mais recente para o mais antigo, com placar e título próprio. No mesmo horário, vale a ordem alfabética dos mandantes.

#### Scenario: Fim da tabela
- **WHEN** todos os jogos estão encerrados
- **THEN** o bloco passa a se chamar "Últimos resultados" e mostra os 8 jogos mais recentes com os placares

#### Scenario: Nenhum jogo a mostrar
- **WHEN** não há próximos jogos nem jogos encerrados
- **THEN** o bloco informa que não há jogos para exibir

### Requirement: Informações de cada jogo
Cada jogo DEVE (MUST) mostrar os escudos e nomes dos clubes, a rodada, a situação, a data e o horário no fuso do navegador, e o placar e o estádio quando conhecidos. Informação ausente não é deduzida.

#### Scenario: Jogo completo
- **WHEN** Corinthians x Novorizontino é exibido em um navegador no fuso de São Paulo
- **THEN** aparecem 09/01/2027, 16:00, rodada 1, Agendado e Neo Química Arena

#### Scenario: Horário não definido
- **WHEN** Palmeiras x Ferroviária, da rodada 5, é exibido
- **THEN** aparecem 24/01/2027 e "horário a definir", em qualquer fuso

#### Scenario: Estádio desconhecido
- **WHEN** a fonte não informa o estádio
- **THEN** o jogo aparece sem estádio, e nenhum estádio é suposto

#### Scenario: Escudo indisponível
- **WHEN** a imagem do escudo não carrega
- **THEN** a sigla do clube aparece no lugar; se a sigla também faltar, aparece um espaço neutro, sem sigla inventada, e o nome continua visível

### Requirement: Aviso de resultados pendentes
A página DEVE (MUST) avisar quando houver jogos agendados ou em andamento cujo dia já passou em São Paulo, informando quantos são. O aviso fica junto da fase e da rodada, antes dos jogos.

#### Scenario: Base desatualizada
- **WHEN** dois jogos de ontem continuam agendados
- **THEN** a página avisa que os dados podem estar desatualizados e que 2 jogos com data passada estão sem resultado
- **AND** esses jogos não aparecem entre os próximos

#### Scenario: Rodada diferente da dos próximos jogos
- **WHEN** a rodada 1 já passou sem resultados e os próximos jogos são da rodada 2
- **THEN** a página mostra a rodada 1 com o aviso ao lado, e cada próximo jogo indica a rodada 2

#### Scenario: Base em dia
- **WHEN** nenhum jogo com data passada está sem resultado
- **THEN** o aviso não aparece

### Requirement: Gráfico do Ranking FPF
A página DEVE (MUST) mostrar um gráfico de barras com a pontuação de Corinthians, Palmeiras, Santos e São Paulo, os clubes em destaque definidos para o portal, da maior para a menor. As barras partem do zero, com o valor visível em cada uma.

#### Scenario: Dados iniciais
- **WHEN** a página é aberta com os dados iniciais
- **THEN** o gráfico mostra Palmeiras 15.480, Corinthians 14.206, São Paulo 12.442 e Santos 10.272

#### Scenario: Clube sem pontuação
- **WHEN** um clube em destaque não tem pontuação na fonte
- **THEN** ele fica fora do gráfico, e a página informa seu nome e "sem pontuação informada"

#### Scenario: Ranking não carregado
- **WHEN** não há pontuação de nenhum clube em destaque
- **THEN** o bloco informa que o ranking não está disponível, sem gráfico vazio

#### Scenario: Leitor de tela
- **WHEN** a página é lida por uma tecnologia assistiva
- **THEN** os clubes e valores do gráfico estão disponíveis em texto

### Requirement: Origem dos dados exibidos
A página DEVE (MUST) informar a origem e a data dos jogos e do ranking. No ranking, informa que a pontuação é do Ranking Nacional de Clubes da CBF e nunca a atribui à FPF. Caminhos de arquivos do projeto não aparecem para o visitante.

#### Scenario: Origem do ranking
- **WHEN** o gráfico é exibido com os dados iniciais
- **THEN** a página informa Ranking Nacional de Clubes (RNC) 2027 da CBF, com referência em 07/12/2026, e que a FPF não publica um ranking próprio

#### Scenario: Origem dos jogos
- **WHEN** os jogos são exibidos com os dados iniciais
- **THEN** a página informa "Tabela de Jogos do Paulistão 2027; estádios conforme sites dos clubes e o Terra" e a coleta em 30/12/2026, sem citar arquivos de `fontes/`

### Requirement: Chamada para o simulador
A página DEVE (MUST) ter uma chamada que explique o simulador e leve a `/simulador`.

#### Scenario: Acesso ao simulador
- **WHEN** o visitante aciona a chamada
- **THEN** o portal abre `/simulador`

### Requirement: Estados da página inicial
A página DEVE (MUST) informar quando está carregando, quando a consulta falha e quando não há dados carregados.

#### Scenario: Carregamento
- **WHEN** a consulta está em andamento
- **THEN** a página informa que os dados estão sendo carregados

#### Scenario: Falha
- **WHEN** a consulta falha
- **THEN** a página mostra uma mensagem de erro em português e a opção de tentar novamente

#### Scenario: Nova tentativa
- **WHEN** o visitante tenta de novo e a consulta funciona
- **THEN** o erro some e o conteúdo aparece

#### Scenario: Banco sem carga
- **WHEN** o banco não tem jogos nem ranking
- **THEN** a página avisa que os dados do campeonato ainda não foram carregados

### Requirement: Página inicial em telas pequenas
A página inicial DEVE (MUST) ser legível e utilizável em telas a partir de 360 px de largura, sem rolagem horizontal da página.

#### Scenario: Celular
- **WHEN** a página é aberta em uma tela de 360 px
- **THEN** os blocos ficam empilhados, e nomes, placares e valores do gráfico permanecem visíveis

### Requirement: Imagem do campeonato
A apresentação do campeonato DEVE (MUST) mostrar a marca "Paulistão 2027" sobre um fundo em degradê azul, inteira, sem distorção e sem borda visível entre a marca e o fundo. O nome do campeonato e os demais dados continuam em texto, sem ficar sobre a imagem.

#### Scenario: Computador
- **WHEN** a página é aberta em uma tela de 1240 px
- **THEN** a imagem aparece à direita do nome, da rodada e dos números, com a marca inteira visível

#### Scenario: Celular
- **WHEN** a página é aberta em uma tela de 360 px
- **THEN** a imagem aparece acima do nome do campeonato, na largura disponível e sem causar rolagem horizontal

#### Scenario: Aviso de resultados pendentes
- **WHEN** o aviso de resultados pendentes é exibido junto da rodada
- **THEN** a imagem mantém a proporção e continua inteira

#### Scenario: Consulta em andamento ou com falha
- **WHEN** os dados estão sendo carregados ou a consulta falha
- **THEN** a imagem e o nome do campeonato continuam visíveis

#### Scenario: Carregamento da imagem
- **WHEN** a imagem ainda não terminou de carregar
- **THEN** o espaço dela já está reservado, e o conteúdo não muda de lugar quando ela aparece

#### Scenario: Imagem indisponível
- **WHEN** a imagem não carrega
- **THEN** ela some do hero sem deixar um espaço vazio, e o nome e os dados continuam visíveis

#### Scenario: Leitor de tela
- **WHEN** a página é lida por uma tecnologia assistiva
- **THEN** o nome do campeonato é lido uma única vez, pelo título, e a imagem é ignorada
