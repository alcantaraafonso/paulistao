# classificacao Specification

## Purpose

Define como o portal calcula e apresenta a classificação da primeira fase do Paulistão 2027: pontuação, desempates, zonas, tabela publicada pela FPF e consulta por rodada.

## Requirements

### Requirement: Cálculo pelos resultados
A classificação DEVE (MUST) reunir os 16 clubes em uma tabela única, calculada somente com os jogos encerrados da primeira fase e com a pontuação do regulamento. Cada clube tem pontos, jogos, vitórias, empates, derrotas, gols pró, gols contra e saldo.

#### Scenario: Vitória e derrota
- **WHEN** o único jogo encerrado é Corinthians 2 x 1 Novorizontino
- **THEN** o Corinthians tem 3 pontos, 1 jogo, 1 vitória, 2 gols pró, 1 contra e saldo 1, e o Novorizontino tem 0 ponto, 1 derrota e saldo -1

#### Scenario: Empate
- **WHEN** um jogo termina 1 x 1
- **THEN** cada clube soma 1 ponto e 1 empate

#### Scenario: Jogos que não contam
- **WHEN** há um jogo em andamento com placar, um adiado e um encerrado das quartas de final
- **THEN** nenhum deles altera a classificação

### Requirement: Critérios de desempate
Clubes com os mesmos pontos DEVEM (MUST) ser separados pelos critérios do regulamento armazenado, na ordem em que ele os traz: vitórias, saldo de gols, gols marcados, menos cartões vermelhos, menos cartões amarelos e sorteio. Cada critério só se aplica aos clubes que continuam empatados no anterior.

#### Scenario: Vitórias antes do saldo
- **WHEN** dois clubes têm 3 pontos, um com 1 vitória e saldo -2 e outro com 3 empates e saldo 0
- **THEN** o clube com 1 vitória fica à frente

#### Scenario: Cartões
- **WHEN** dois clubes empatam até em gols marcados, todos os seus jogos têm cartões registrados e um deles recebeu menos vermelhos
- **THEN** o clube com menos vermelhos fica à frente

#### Scenario: Ordem vinda do regulamento
- **WHEN** o regulamento armazenado traz o saldo de gols antes das vitórias
- **THEN** a classificação segue essa ordem, sem mudança no código

### Requirement: Empate pendente
Quando faltar o dado de algum clube empatado ou o critério for o sorteio, o desempate DEVE (MUST) parar nesse critério. Os clubes ocupam a mesma faixa de posições, em ordem alfabética, e a página avisa que o empate está pendente e por quê. O dado ausente nunca vale zero.

#### Scenario: Cartões ausentes
- **WHEN** dois clubes disputam o 3º lugar, empatados até em gols marcados, e falta o registro de cartões de um jogo de um deles
- **THEN** ambos aparecem na faixa do 3º ao 4º lugar, em ordem alfabética, com o aviso de que faltam dados de cartões

#### Scenario: Cartões amarelos não substituem os vermelhos
- **WHEN** faltam os cartões vermelhos de um clube empatado
- **THEN** os cartões amarelos não são usados para desempatar

#### Scenario: Sorteio
- **WHEN** dois clubes empatam em todos os critérios anteriores ao sorteio
- **THEN** eles continuam empatados, e o aviso informa que o desempate depende de sorteio da FPF

### Requirement: Zonas da tabela
A tabela DEVE (MUST) marcar as zonas do regulamento, com legenda, e informar que elas indicam a posição na rodada, e não vaga ou rebaixamento confirmado. A marcação não pode depender só da cor. Uma faixa de empate pendente que cruze o limite de uma zona não é marcada.

#### Scenario: Zonas do regulamento
- **WHEN** a tabela é exibida sem empates pendentes
- **THEN** do 1º ao 8º lugar aparece a zona de quartas de final, no 15º e no 16º a de rebaixamento, e as demais posições ficam sem marcação

#### Scenario: Empate no limite da zona
- **WHEN** dois clubes ocupam a faixa do 8º ao 9º lugar
- **THEN** nenhum dos dois é marcado na zona de quartas de final

#### Scenario: Empate dentro da zona
- **WHEN** dois clubes ocupam a faixa do 3º ao 4º lugar
- **THEN** ambos são marcados na zona de quartas de final

#### Scenario: Fim da primeira fase
- **WHEN** todos os 64 jogos da primeira fase estão encerrados
- **THEN** a página continua mostrando zonas e não chama nenhum clube de classificado ou rebaixado

### Requirement: Tabela publicada pela FPF
Quando houver classificação publicada pela FPF para a rodada exibida, ela DEVE (MUST) aparecer no lugar da calculada, identificada como publicada. As diferenças entre as duas são listadas por clube e campo. Só há comparação se a rodada tiver algum jogo encerrado registrado.

#### Scenario: Pontos diferentes
- **WHEN** a tabela publicada da rodada 3 dá 4 pontos a um clube e o cálculo dá 7
- **THEN** a página mostra 4 pontos e informa a diferença, com os dois valores

#### Scenario: Posição dentro da faixa
- **WHEN** a tabela publicada põe em 4º um clube que o cálculo deixa na faixa do 3º ao 4º lugar
- **THEN** a posição não é listada como diferença

#### Scenario: Publicação de outra rodada
- **WHEN** há tabela publicada da rodada 3 e o visitante consulta a rodada 4
- **THEN** a página mostra a classificação calculada da rodada 4, identificada como calculada

#### Scenario: Posições repetidas na publicação
- **WHEN** a tabela publicada traz dois clubes em 3º lugar e nenhum em 4º
- **THEN** ambos aparecem na faixa do 3º ao 4º lugar, e a página informa que a tabela publicada mantém o empate

#### Scenario: Publicação sem os resultados
- **WHEN** há tabela publicada da rodada 4 e nenhum jogo encerrado dessa rodada
- **THEN** a página mostra a tabela publicada e informa que os resultados da rodada ainda não foram carregados, sem listar diferenças

### Requirement: Consulta por rodada
A página DEVE (MUST) permitir a escolha de qualquer rodada com resultado ou tabela publicada e abrir na última antes da primeira sem nenhum dos dois; se a rodada 1 não tiver nenhum, abre na mais recente disponível. A classificação calculada usa os jogos encerrados até a rodada, com os resultados registrados hoje, e a página informa quantos jogos faltam até ela.

#### Scenario: Rodada anterior
- **WHEN** há resultados até a rodada 5 e o visitante escolhe a rodada 2
- **THEN** a tabela mostra somente os resultados das rodadas 1 e 2, e a página informa a rodada considerada

#### Scenario: Rodada de abertura
- **WHEN** há resultados nas rodadas 1 a 5 e em nenhuma outra
- **THEN** a página abre na rodada 5

#### Scenario: Jogo antecipado
- **WHEN** há resultados nas rodadas 1 a 3 e em um jogo antecipado da rodada 8
- **THEN** a página abre na rodada 3, e a rodada 8 continua entre as opções

#### Scenario: Só um jogo antecipado
- **WHEN** o único resultado é de um jogo antecipado da rodada 8
- **THEN** a página abre na rodada 8 e informa quantos jogos faltam até ela

#### Scenario: Rodada incompleta
- **WHEN** a rodada 3 é exibida com 1 jogo adiado e 2 agendados até ela
- **THEN** a página informa que faltam 3 jogos até essa rodada

#### Scenario: Jogo adiado realizado depois
- **WHEN** um jogo da rodada 2 é encerrado depois da rodada 4
- **THEN** ele passa a contar na classificação calculada da rodada 2 e das seguintes
- **AND** uma rodada com tabela publicada continua mostrando a publicada, com as diferenças

#### Scenario: Rodadas sem resultado
- **WHEN** as rodadas 6 a 8 não têm resultado nem tabela publicada
- **THEN** elas não aparecem entre as opções

### Requirement: Classificação antes da estreia
Sem resultado nem tabela publicada, a página DEVE (MUST) mostrar os 16 clubes zerados, em ordem alfabética, e informar que ainda não há resultados.

#### Scenario: Dados iniciais
- **WHEN** o visitante abre `/classificacao` com os dados atuais
- **THEN** a página mostra os 16 clubes na faixa do 1º ao 16º lugar, sem zona marcada e sem escolha de rodada
- **AND** o texto sobre a falta de resultados ocupa o lugar do aviso de empate pendente

### Requirement: Regras exibidas
A página DEVE (MUST) mostrar os pontos por vitória, empate e derrota, os critérios de desempate na ordem do regulamento e a versão do regulamento usada.

#### Scenario: Regulamento atual
- **WHEN** a página é aberta com os dados atuais
- **THEN** ela mostra vitória 3, empate 1, derrota 0, os seis critérios na ordem oficial e a publicação 33619 da FPF

### Requirement: Origem da classificação
A página DEVE (MUST) informar se a tabela é calculada ou publicada, a origem, a data da coleta e a data de referência dos jogos e do regulamento e, quando exibida, as da tabela publicada. Caminhos de arquivos do projeto não aparecem.

#### Scenario: Tabela calculada
- **WHEN** a classificação exibida é calculada
- **THEN** a página cita as origens dos jogos e do regulamento, com as datas, sem atribuir a tabela à FPF

#### Scenario: Tabela publicada
- **WHEN** a classificação exibida é a publicada
- **THEN** a página cita também a origem e as datas dessa publicação

### Requirement: Estados da página de classificação
A página DEVE (MUST) informar o carregamento e, em caso de falha, permitir nova tentativa. Se faltar o regulamento, os clubes ou os jogos da primeira fase, a classificação não é calculada, e a página informa o motivo.

#### Scenario: Falha da API
- **WHEN** a consulta falha
- **THEN** a página informa o problema e oferece o botão "Tentar novamente"

#### Scenario: Sem regulamento
- **WHEN** o banco não tem o regulamento
- **THEN** a página informa que, sem ele, não há pontuação nem critérios de desempate, e não mostra tabela

#### Scenario: Banco vazio
- **WHEN** a API é consultada com as tabelas criadas e vazias
- **THEN** ela responde com sucesso, sem classificação e com o motivo

### Requirement: Classificação em telas pequenas
Em uma tela de 360 px, a página NÃO DEVE (MUST NOT) ter rolagem horizontal. Todas as colunas continuam acessíveis por rolagem dentro da tabela, inclusive pelo teclado, com a posição e o clube sempre visíveis.

#### Scenario: Celular
- **WHEN** a página é aberta em uma tela de 360 px
- **THEN** posição, clube e pontos aparecem sem rolagem, e as demais colunas são alcançadas rolando a tabela

#### Scenario: Significado das colunas
- **WHEN** um leitor de tela percorre o cabeçalho da tabela
- **THEN** cada abreviação é lida pelo nome completo, como "Pontos" para PTS

### Requirement: Evolução das posições
A página DEVE (MUST) mostrar, em gráfico, a posição de todos os clubes em cada rodada com resultado ou tabela publicada. Toda rodada com dados tem um marcador por clube, e o gráfico não muda com a rodada escolhida para a tabela de classificação. Os mesmos dados DEVEM (MUST) estar disponíveis em uma tabela de posições. Em um empate pendente, o gráfico usa a primeira posição da faixa e informa isso.

#### Scenario: Abertura
- **WHEN** há resultados até a rodada 5
- **THEN** o gráfico mostra os 16 clubes nas rodadas 1 a 5, com o 1º lugar no topo

#### Scenario: Troca da rodada da tabela
- **WHEN** há resultados até a rodada 5 e o visitante escolhe a rodada 2 na tabela de classificação
- **THEN** o gráfico continua com as rodadas 1 a 5 e com os mesmos clubes em destaque

#### Scenario: Empate pendente
- **WHEN** dois clubes ocupam a faixa do 3º ao 4º lugar em uma rodada
- **THEN** o gráfico põe ambos no 3º lugar, um texto explica que clubes empatados ficam no mesmo ponto, e a tabela de posições mostra "3º–4º"

#### Scenario: Rodada sem dados no meio
- **WHEN** há resultados nas rodadas 1 a 3 e em um jogo antecipado da rodada 8
- **THEN** o gráfico deixa as rodadas 4 a 7 vazias, sem linha que ligue a rodada 3 à 8, e mostra a rodada 8 com marcadores

#### Scenario: Uma única rodada
- **WHEN** só a rodada 1 tem resultado
- **THEN** o gráfico mostra a posição de cada clube como um ponto

#### Scenario: Sem resultados
- **WHEN** a classificação está disponível e nenhuma rodada tem resultado ou tabela publicada
- **THEN** a seção informa que o gráfico aparece após a primeira rodada com resultado, sem escolha de clubes nem tabela de posições

#### Scenario: Classificação indisponível
- **WHEN** falta o regulamento, os clubes ou os jogos da primeira fase
- **THEN** a página informa o motivo e não mostra a seção de evolução

#### Scenario: Tela pequena
- **WHEN** a página é aberta em uma tela de 360 px
- **THEN** o gráfico, a escolha dos clubes e a tabela de posições não causam rolagem horizontal da página

### Requirement: Clubes em destaque na evolução
O gráfico DEVE (MUST) destacar até três clubes escolhidos pelo visitante, cada um com cor e forma de marcador próprias, repetidas no botão de escolha, para que a identificação não dependa só da cor. Ao abrir, ficam em destaque os três primeiros da rodada em que a página abre. Um novo clube ocupa o primeiro lugar livre; sem lugar livre, substitui o terceiro.

#### Scenario: Destaques iniciais
- **WHEN** a página abre na rodada 5
- **THEN** os três primeiros da rodada 5 estão em destaque, com cores e marcadores diferentes entre si

#### Scenario: Quarto clube
- **WHEN** três clubes estão em destaque e o visitante escolhe um quarto
- **THEN** ele recebe a cor e o marcador do terceiro, que deixa o destaque, e os outros dois mantêm os seus

#### Scenario: Lugar livre
- **WHEN** o visitante retira o primeiro dos três clubes em destaque e escolhe outro
- **THEN** o novo clube recebe a cor e o marcador do que saiu, e os outros dois mantêm os seus

### Requirement: Origem e rodadas incompletas na evolução
A seção de evolução DEVE (MUST) informar quais rodadas usam a tabela publicada pela FPF, com a origem e as datas dessa publicação, e que as demais são calculadas. Uma rodada calculada em que faltem jogos até ela é marcada no gráfico e na tabela de posições, com a quantidade de jogos que faltam.

#### Scenario: Rodada publicada entre calculadas
- **WHEN** há resultados até a rodada 5, tabela publicada só da rodada 3, e a tabela de classificação mostra a rodada 5
- **THEN** a seção de evolução informa que a rodada 3 usa a tabela publicada, com origem e datas, e que as demais são calculadas

#### Scenario: Só rodadas calculadas
- **WHEN** nenhuma rodada tem tabela publicada
- **THEN** a seção informa que as posições são calculadas, sem atribuí-las à FPF

#### Scenario: Rodada incompleta
- **WHEN** as rodadas 1 a 3 estão completas e a rodada 8 tem só um jogo antecipado encerrado
- **THEN** a rodada 8 aparece marcada, e um texto informa quantos jogos faltam até ela
