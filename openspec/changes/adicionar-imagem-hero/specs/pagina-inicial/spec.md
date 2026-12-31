# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
