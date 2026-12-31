# ranking Specification

## Purpose

Define como o portal apresenta o ranking dos clubes paulistas em 2027: ordem, informações de cada clube, destaque dos participantes do Paulistão, dados ausentes e origem da pontuação.

## Requirements

### Requirement: Tabela do ranking
A página DEVE (MUST) mostrar todos os clubes do ranking armazenado, inclusive os que não disputam o Paulistão 2027, com posição entre os paulistas, nome, pontos, posição no ranking nacional e variação nele em relação a 2026. A ordem é a da posição entre os paulistas. Os clubes sem posição ficam no fim, da maior para a menor pontuação e, no empate, em ordem alfabética.

#### Scenario: Dados iniciais
- **WHEN** o visitante abre `/ranking` com os dados iniciais
- **THEN** a tabela mostra 19 clubes, de Palmeiras, 1º em São Paulo, 2º no Brasil e com 15.480 pontos, a Primavera, com 125 pontos

#### Scenario: Clube fora do campeonato
- **WHEN** a tabela é exibida
- **THEN** Ponte Preta aparece em 9º e Ituano em 11º, sem que as posições dos demais mudem

#### Scenario: Clubes sem posição
- **WHEN** a tabela é exibida com os dados iniciais
- **THEN** Velo Clube, XV de Piracicaba, Santo André e Primavera aparecem nessa ordem, depois da Portuguesa, sem posição calculada pelo portal

#### Scenario: Nome do clube participante
- **WHEN** a fonte do ranking chama um participante de "Botafogo-SP"
- **THEN** ele aparece como "Botafogo", o nome usado no restante do portal

### Requirement: Variação de posições
A variação DEVE (MUST) ser apresentada como a do ranking nacional em relação a 2026, e não como mudança entre os paulistas. Ela distingue subida, queda, ausência de mudança e dado não informado, sem depender só de cor ou de símbolo para quem usa leitor de tela.

#### Scenario: Ranking da variação
- **WHEN** a tabela é exibida
- **THEN** um texto visível junto dela informa que a variação é a do ranking nacional em relação a 2026

#### Scenario: Subida e queda
- **WHEN** Mirassol, com variação 9, e São Paulo, com variação -5, são exibidos
- **THEN** aparecem "▲ 9" e "▼ 5", lidos como "subiu 9 posições" e "caiu 5 posições"

#### Scenario: Uma posição
- **WHEN** Palmeiras, com variação 1, é exibido
- **THEN** aparece "▲ 1", lido como "subiu 1 posição"

#### Scenario: Sem mudança
- **WHEN** Ferroviária, com variação 0, é exibida
- **THEN** aparece "=", lido como "sem mudança"

### Requirement: Participantes do Paulistão 2027
A tabela DEVE (MUST) destacar os clubes que disputam o Paulistão 2027, com legenda. O destaque não pode depender só da cor e também está disponível para leitores de tela.

#### Scenario: Destaque
- **WHEN** a tabela é exibida com os dados iniciais
- **THEN** 13 clubes aparecem destacados, com a legenda "Disputa o Paulistão 2027", e Ponte Preta, Ituano, Inter de Limeira, Velo Clube, XV de Piracicaba e Santo André, sem destaque

#### Scenario: Escudos
- **WHEN** um clube fora do campeonato é exibido
- **THEN** ele aparece sem escudo, com o espaço neutro usado no portal, e sem link para página de clube

### Requirement: Dados não informados
Posição, variação ou pontuação que a fonte não traz DEVE (MUST) aparecer como não disponível, nunca como zero ou valor deduzido. Os participantes que não constam no ranking são citados fora da tabela.

#### Scenario: Posições ausentes
- **WHEN** Primavera é exibida
- **THEN** as duas posições e a variação aparecem como "n/d", lido como "não disponível", com uma nota que explica a abreviação, e os 125 pontos aparecem

#### Scenario: Participantes sem pontuação
- **WHEN** a página é aberta com os dados iniciais
- **THEN** ela informa que Capivariano, Juventus e Noroeste estão sem pontuação informada, e eles não aparecem na tabela

#### Scenario: Todos os dados presentes
- **WHEN** nenhum clube tem dado ausente e todos os participantes constam no ranking
- **THEN** a nota sobre "n/d" e a lista de clubes sem pontuação não aparecem

### Requirement: Origem do ranking
Com o ranking carregado, a página DEVE (MUST) informar que a pontuação é do Ranking Nacional de Clubes da CBF, com a data da coleta e a de referência, que a FPF não publica um ranking próprio e que o ranking não interfere na classificação, nos desempates nem no simulador. A pontuação nunca é atribuída à FPF, e caminhos de arquivos do projeto não aparecem.

#### Scenario: Dados iniciais
- **WHEN** a página é aberta com os dados iniciais
- **THEN** ela cita o Ranking Nacional de Clubes (RNC) 2027 da CBF, com coleta em 31/12/2026 e referência em 07/12/2026, sem citar arquivos de `fontes/`
- **AND** informa que a FPF não publica um ranking próprio e que o ranking não interfere na classificação, nos desempates nem no simulador

#### Scenario: Procedência não registrada
- **WHEN** há linhas de ranking, mas o banco não tem a origem nem as datas
- **THEN** a página ainda informa que a pontuação é do Ranking Nacional de Clubes da CBF, que a FPF não publica um ranking próprio e que ele não interfere no campeonato, sem mostrar datas

#### Scenario: Abrangência da lista
- **WHEN** a página é aberta
- **THEN** ela informa que a tabela traz os clubes paulistas citados na fonte, sem afirmar que são todos os do estado

### Requirement: Estados da página do ranking
A página DEVE (MUST) informar o carregamento, permitir nova tentativa em caso de falha e informar quando o ranking não foi carregado.

#### Scenario: Carregamento
- **WHEN** a consulta está em andamento
- **THEN** a página informa que o ranking está sendo carregado

#### Scenario: Falha e nova tentativa
- **WHEN** a consulta falha e o visitante aciona "Tentar novamente" com a API disponível
- **THEN** a mensagem de erro some e a tabela aparece

#### Scenario: Ranking não carregado
- **WHEN** o banco não tem linhas de ranking, com ou sem clubes
- **THEN** a página informa que o ranking ainda não foi carregado, sem tabela, sem a lista de participantes sem pontuação e sem os textos de origem

#### Scenario: Endereço interno inexistente
- **WHEN** o visitante abre `/ranking/nao-existe`
- **THEN** a página informa que não foi encontrada, e nenhuma área do menu aparece como atual

### Requirement: Ranking em telas pequenas
Em uma tela de 360 px, a página NÃO DEVE (MUST NOT) ter rolagem horizontal. Todas as colunas são acessíveis, se preciso por rolagem dentro da tabela, inclusive pelo teclado, com a posição e o clube sempre visíveis.

#### Scenario: Celular
- **WHEN** a página é aberta em uma tela de 360 px
- **THEN** posição, clube e pontos aparecem sem rolagem, e as demais colunas são alcançadas na tabela

#### Scenario: Significado das colunas
- **WHEN** um leitor de tela percorre o cabeçalho
- **THEN** cada abreviação é lida pelo nome completo, como "Posição entre os clubes paulistas" para SP, "Posição no ranking nacional" para Brasil e "Variação no ranking nacional em relação a 2026" para Var.
