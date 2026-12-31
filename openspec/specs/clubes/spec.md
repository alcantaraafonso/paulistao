# clubes Specification

## Purpose

Define como o portal apresenta os clubes que disputam o Paulistão 2027: a lista de participantes e a página de cada um, com informações institucionais, elenco, comissão técnica, dados ausentes e origem.

## Requirements

### Requirement: Lista de clubes
`/clubes` DEVE (MUST) mostrar todos os participantes do Paulistão 2027, em ordem alfabética, com escudo, nome e cidade, e levar à página de cada um. Clubes que só constam no ranking não aparecem.

#### Scenario: Dados iniciais
- **WHEN** o visitante abre `/clubes` com os dados iniciais
- **THEN** a página mostra 16 clubes, de Botafogo, de Ribeirão Preto, a São Paulo, sem Ponte Preta nem Ituano

#### Scenario: Abrir um clube
- **WHEN** o visitante escolhe Santos na lista
- **THEN** o portal abre `/clubes/santos`

### Requirement: Informações do clube
`/clubes/:id` DEVE (MUST) mostrar escudo, nome, nome no regulamento, cidade, fundação e site oficial do clube. O que a fonte não traz aparece como "não disponível na fonte". A página oferece acesso à lista de clubes e aos jogos do clube.

#### Scenario: Informações completas
- **WHEN** o visitante abre `/clubes/santos`
- **THEN** a página mostra Santos Futebol Clube, cidade Santos, fundação em 14 de abril de 1912 e um link para o site oficial

#### Scenario: Informações ausentes
- **WHEN** o visitante abre `/clubes/noroeste`
- **THEN** a fundação e o site oficial aparecem como "não disponível na fonte"

#### Scenario: Jogos do clube
- **WHEN** o visitante aciona "Ver jogos do clube" na página do Santos
- **THEN** o portal abre a página de jogos com o filtro do Santos aplicado

### Requirement: Elenco
A página do clube DEVE (MUST) mostrar todos os jogadores armazenados, separados em goleiros, defensores, meio-campistas e atacantes, com nome e posição como na fonte. Em cada grupo, vêm primeiro os jogadores com número, em ordem crescente, e depois os demais; números iguais e jogadores sem número seguem a ordem alfabética. Posição ausente ou desconhecida fica em um grupo à parte.

#### Scenario: Grupos
- **WHEN** a página do Santos é exibida com os dados iniciais
- **THEN** ela mostra 35 jogadores: 5 goleiros, 10 defensores, 12 meio-campistas e 8 atacantes

#### Scenario: Ordem no grupo
- **WHEN** os goleiros do Santos são exibidos
- **THEN** aparecem Diógenes (1), João Paulo (34), Rodrigo Falcão (67), Gabriel Brazão (77) e João Pedro, sem número, nessa ordem

#### Scenario: Números iguais
- **WHEN** os atacantes do Mirassol são exibidos com os dados iniciais
- **THEN** Fernandinho aparece antes de Galdino, ambos com o 17, e André Luis antes de Zé Roberto, ambos com o 99

#### Scenario: Mais de uma posição
- **WHEN** a fonte informa "Zagueiro / volante"
- **THEN** o jogador aparece uma única vez, entre os defensores, com a posição escrita como na fonte

#### Scenario: Posição desconhecida
- **WHEN** um jogador não tem posição ou tem uma que o portal não reconhece
- **THEN** ele aparece no grupo "Outras posições"

#### Scenario: Elenco não carregado
- **WHEN** o clube não tem jogadores armazenados
- **THEN** a página informa que o elenco não está disponível na fonte, sem tabela

### Requirement: Dados dos jogadores
Número, idade, gols e participações no Paulistão DEVEM (MUST) aparecer quando ao menos um jogador do elenco tiver o dado; nesse caso, quem não o tem aparece com "n/d". Um dado que falta a todo o elenco é citado em uma nota, sem coluna. A idade é calculada pela data de nascimento, no dia atual em São Paulo. Nenhum valor ausente aparece como zero.

#### Scenario: Número em parte do elenco
- **WHEN** a página do Santos é exibida com os dados iniciais
- **THEN** a coluna de número aparece, com "n/d", lido como "não disponível", para os 8 jogadores sem número

#### Scenario: Dado ausente em todo o elenco
- **WHEN** a página do Capivariano é exibida com os dados iniciais
- **THEN** só há as colunas de jogador e posição, e uma nota informa que a fonte não traz número, data de nascimento, gols e participações no Paulistão

#### Scenario: Idade
- **WHEN** um jogador nasceu em 10/01/2000 e a página é aberta em 09/01/2027 e em 10/01/2027
- **THEN** a idade é 26 no primeiro dia e 27 no segundo

#### Scenario: Zero informado
- **WHEN** a fonte informa que um jogador fez 0 gols
- **THEN** aparece 0, e não "n/d"

### Requirement: Comissão técnica
A página do clube DEVE (MUST) mostrar os integrantes da comissão técnica por função, com o técnico em primeiro lugar e as demais funções na ordem da fonte. Funções que só diferem em maiúsculas formam um único grupo, com a primeira grafia da fonte. A página informa que a comissão pode ter mudado desde a coleta e, se só houver o técnico, que só ele está confirmado nas fontes.

#### Scenario: Só o técnico
- **WHEN** a página do Santos é exibida com os dados iniciais
- **THEN** a comissão mostra Cuca como técnico e informa que só ele está confirmado nas fontes

#### Scenario: São Paulo
- **WHEN** a página do São Paulo é exibida com os dados iniciais
- **THEN** a comissão mostra só Rafael Guanaes, como técnico, com a mesma informação

#### Scenario: Comissão com várias funções
- **WHEN** a página do Novorizontino é exibida com os dados iniciais
- **THEN** Enderson Moreira aparece primeiro, como técnico, e Luís Fernando Flores, Ben Hur Moreira e Paulinho aparecem juntos, sob "Auxiliar Técnico"

#### Scenario: Comissão ausente
- **WHEN** a página do Capivariano ou do Juventus é exibida com os dados iniciais
- **THEN** ela informa que a comissão técnica não está disponível na fonte

### Requirement: Origem dos dados dos clubes
As páginas de clubes DEVEM (MUST) informar a origem e a data da coleta dos dados que exibem, sem citar caminhos de arquivos do projeto. A página do clube também informa que o elenco pode ter mudado desde a coleta.

#### Scenario: Página do clube
- **WHEN** a página do Santos é exibida com os dados iniciais
- **THEN** ela cita o regulamento da FPF e os sites oficiais dos clubes, com coleta em 30/12/2026, sem o texto `fontes/`

### Requirement: Clube inexistente
Um clube que não disputa o campeonato ou não existe DEVE (MUST) ser informado como não encontrado, e não como falha.

#### Scenario: Página
- **WHEN** o visitante abre `/clubes/ituano`
- **THEN** a página informa que o clube não foi encontrado entre os participantes carregados no portal e oferece um link para a lista de clubes
- **AND** o título da aba é "Clube não encontrado | Portal Paulistão 2027", e Clubes continua como a área atual do menu

#### Scenario: Endereço malformado
- **WHEN** o visitante abre `/clubes/Santos!`
- **THEN** a página informa que o clube não foi encontrado, sem mensagem de falha

#### Scenario: Banco vazio
- **WHEN** o visitante abre `/clubes/santos` antes da carga dos dados
- **THEN** a página mostra a mesma mensagem e o link para a lista, que informa que os clubes ainda não foram carregados

#### Scenario: API
- **WHEN** `/api/clubes/ituano` é acessada
- **THEN** a resposta tem status 404 e o corpo em JSON `{ "error": "Clube não encontrado" }`

#### Scenario: Endereço abaixo do clube
- **WHEN** o visitante abre `/clubes/santos/nao-existe`
- **THEN** a página e o título da aba informam que ela não foi encontrada

### Requirement: Estados das páginas de clubes
As páginas de clubes DEVEM (MUST) informar o carregamento e permitir nova tentativa em caso de falha. A lista informa quando os clubes não foram carregados.

#### Scenario: Falha e nova tentativa
- **WHEN** a consulta falha e o visitante aciona "Tentar novamente" com a API disponível
- **THEN** a mensagem de erro some e o conteúdo aparece

#### Scenario: Clubes não carregados
- **WHEN** o visitante abre `/clubes` com o banco vazio
- **THEN** a página informa que a lista de clubes ainda não foi carregada

#### Scenario: Troca de clube
- **WHEN** o visitante passa da página de um clube para a de outro
- **THEN** os dados do primeiro não aparecem enquanto os do segundo são carregados

### Requirement: Clubes em telas pequenas
Em uma tela de 360 px, as páginas de clubes NÃO DEVEM (MUST NOT) ter rolagem horizontal, e todo o conteúdo é acessível, inclusive pelo teclado.

#### Scenario: Celular
- **WHEN** a lista e a página do Santos são abertas em uma tela de 360 px
- **THEN** não há rolagem horizontal da página, e número, jogador e posição aparecem sem rolar a tabela
