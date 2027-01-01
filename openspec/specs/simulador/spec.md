# simulador Specification

## Purpose

Define como o visitante simula os placares das rodadas da primeira fase ainda sem resultado e vê o efeito na classificação, sem alterar os dados oficiais.

## Requirements

### Requirement: Próxima rodada
O simulador DEVE (MUST) usar uma única rodada: a primeira da primeira fase com jogos agendados ou em andamento. Jogos adiados não contam, e jogos remarcados não fazem uma rodada antiga voltar a ser a próxima, salvo se só restarem jogos remarcados: vale então a menor rodada entre eles. O visitante não escolhe a rodada.

#### Scenario: Dados iniciais
- **WHEN** o visitante abre `/simulador` com os dados atuais
- **THEN** a página mostra os 8 jogos da rodada 1, na ordem de data, horário e mandante

#### Scenario: Jogo remarcado de rodada antiga
- **WHEN** um jogo da rodada 1 foi remarcado e está agendado, e a rodada 3 é a primeira com os demais jogos a realizar
- **THEN** a rodada simulada é a 3, e o jogo da rodada 1 não aparece entre os jogos a simular

#### Scenario: Só restam jogos remarcados
- **WHEN** os únicos jogos a realizar são remarcados, das rodadas 2 e 5
- **THEN** a rodada simulada é a 2, e só os jogos dela têm campos

#### Scenario: Sem rodada a simular
- **WHEN** os jogos da primeira fase estão todos encerrados ou adiados
- **THEN** a página informa que não há rodada da primeira fase a simular e oferece um link para a Classificação, sem campos nem tabela

### Requirement: Placares informados
Cada jogo agendado ou em andamento da rodada DEVE (MUST) mostrar data, horário e situação e ter um campo de gols para cada clube, vazio ao abrir e alterável à vontade, que aceita só números inteiros de 0 a 99. Um jogo entra na conta quando os dois campos estão preenchidos. A página informa quantos placares estão completos e tem um botão que limpa todos.

#### Scenario: Placar incompleto
- **WHEN** o visitante informa só os gols do mandante
- **THEN** o jogo não entra na conta, o campo vazio não vale zero, e a página indica que falta um dos placares desse jogo

#### Scenario: Valor inválido
- **WHEN** o visitante digita uma letra, um sinal ou um terceiro algarismo
- **THEN** o campo mantém o valor anterior

#### Scenario: Limpar
- **WHEN** há placares informados e o visitante aciona "Limpar placares"
- **THEN** todos os campos ficam vazios, e a classificação simulada volta a ser igual à atual

#### Scenario: Jogo em andamento
- **WHEN** um jogo da rodada está em andamento com placar parcial registrado
- **THEN** ele aparece como "Em andamento" e pode ser simulado, e o placar parcial não preenche os campos nem entra na conta

### Requirement: Resultados oficiais preservados
Jogos da rodada já encerrados ou adiados DEVEM (MUST) aparecer separados, sem campos de placar. Os encerrados entram na conta com o resultado oficial; os adiados ficam fora. A simulação NÃO DEVE (MUST NOT) alterar nenhum dado do portal.

#### Scenario: Rodada em parte encerrada
- **WHEN** a próxima rodada tem 2 jogos encerrados, 1 adiado e 5 agendados
- **THEN** só os 5 agendados têm campos, e os outros 3 aparecem em "Fora da simulação", com o resultado ou a situação

#### Scenario: Dados oficiais intactos
- **WHEN** o visitante simula a rodada e depois abre Jogos e Classificação
- **THEN** as duas páginas mostram os mesmos dados de antes, sem os placares simulados

### Requirement: Resultados considerados
A simulação DEVE (MUST) partir dos resultados oficiais da primeira fase até a rodada simulada ou até a rodada em que a página de Classificação abre, a que for maior. A página informa essa rodada.

#### Scenario: Rodada seguinte
- **WHEN** as rodadas 1 a 3 estão encerradas, e a rodada simulada é a 4
- **THEN** contam os resultados das rodadas 1 a 3 e os que já houver na 4

#### Scenario: Só restam jogos remarcados
- **WHEN** todas as rodadas têm resultados, e os únicos jogos a realizar são remarcados, das rodadas 2 e 5
- **THEN** a simulação da rodada 2 parte dos 62 resultados das rodadas 1 a 8, como a tabela que a página de Classificação mostra ao abrir

### Requirement: Classificação simulada
A cada mudança que complete, altere ou desfaça um placar, a página DEVE (MUST) recalcular a classificação com os resultados oficiais considerados e os placares completos, com a pontuação, os desempates e as zonas do regulamento armazenado. A tabela mostra também a posição de cada clube antes da simulação.

#### Scenario: Um placar
- **WHEN** com os dados atuais, o visitante informa Corinthians 2 x 1 Novorizontino
- **THEN** o Corinthians fica em 1º com 3 pontos, o Novorizontino em 16º, na zona de rebaixamento, e os outros 14 clubes na faixa do 2º ao 15º
- **AND** a posição anterior de todos é a faixa do 1º ao 16º

#### Scenario: Placar alterado
- **WHEN** o visitante troca esse placar por 1 x 1
- **THEN** a tabela é recalculada sem outra ação, e os dois clubes ficam com 1 ponto cada

#### Scenario: Nenhum placar completo
- **WHEN** a página é aberta
- **THEN** a tabela simulada é igual à atual, e a página informa isso

#### Scenario: Antes do primeiro resultado
- **WHEN** não há resultado oficial nem placar completo
- **THEN** as duas tabelas mostram os clubes zerados, e a página informa que ainda não há resultados, no lugar do aviso de empate pendente
- **AND** ao completar o primeiro placar, só a tabela simulada passa a mostrar os empates pendentes e os motivos

#### Scenario: Fim da primeira fase
- **WHEN** o visitante simula todos os jogos da rodada 8
- **THEN** a página mostra zonas e não chama nenhum clube de classificado ou rebaixado

### Requirement: Diferença entre simulada e atual
A página DEVE (MUST) mostrar a classificação simulada e a atual, calculada só com os resultados oficiais considerados. A simulada é identificada por texto e por aparência própria, que não dependa só da cor. Nenhuma das duas é atribuída à FPF.

#### Scenario: Comparação
- **WHEN** há placares informados
- **THEN** a tabela simulada tem o título "Classificação simulada" e a marca de simulação, e a tabela atual continua na página, sem os placares simulados

### Requirement: Empates na simulação
Os empates pendentes da simulação DEVEM (MUST) seguir a regra da classificação: mesma faixa de posições, ordem alfabética e motivo. A página informa que o simulador não recebe cartões e que, por isso, empates que dependam deles ou de sorteio continuam pendentes.

#### Scenario: Placares iguais em todos os jogos
- **WHEN** com os dados atuais, o visitante informa 1 x 0 nos 8 jogos
- **THEN** os 8 vencedores ficam na faixa do 1º ao 8º e os 8 perdedores na do 9º ao 16º, com o aviso de que faltam dados de cartões

### Requirement: Jogos que não entram na conta
Quando houver, a página DEVE (MUST) informar quantos jogos de outras rodadas, até a considerada, estão sem resultado e quantos jogos encerrados de rodadas posteriores a ela ficaram fora da conta. Também avisa quando jogos da primeira fase com data passada estão sem resultado.

#### Scenario: Rodada anterior incompleta
- **WHEN** a rodada simulada é a 3 e há 1 jogo adiado da rodada 1
- **THEN** a página informa que 1 jogo de outra rodada está sem resultado e não entra na conta

#### Scenario: Jogo antecipado
- **WHEN** as rodadas 1 a 3 têm resultados, a rodada simulada é a 4 e há 1 jogo da rodada 8 já encerrado
- **THEN** ele não entra em nenhuma das duas tabelas, e a página informa isso

#### Scenario: Base desatualizada
- **WHEN** a data dos jogos da rodada simulada já passou, e eles continuam agendados
- **THEN** a página avisa que os dados podem estar desatualizados e quantos jogos da primeira fase estão sem resultado

### Requirement: Diferença em relação à tabela publicada
A simulação DEVE (MUST) partir do cálculo pelos resultados, mesmo que haja tabela publicada pela FPF. Se a publicada mais recente divergir do cálculo ou for de uma rodada sem resultados carregados, a página avisa. Pontos perdidos por punição não são descontados.

#### Scenario: Tabela publicada diferente
- **WHEN** a tabela publicada mais recente, da rodada 3, dá 4 pontos a um clube e o cálculo dá 7
- **THEN** a simulação parte de 7 pontos, e a página avisa que a tabela publicada da rodada 3 difere do cálculo, com um link para a Classificação

#### Scenario: Publicação sem os resultados
- **WHEN** há tabela publicada da rodada 4 e nenhum jogo encerrado dessa rodada
- **THEN** a página avisa que os resultados da rodada 4 ainda não foram carregados

#### Scenario: Sem diferença
- **WHEN** não há tabela publicada, ou a mais recente coincide com o cálculo
- **THEN** nenhum desses avisos aparece

### Requirement: Simulação não salva
A página DEVE (MUST) informar que os placares não são salvos e se perdem ao sair dela ou recarregá-la.

#### Scenario: Retorno à página
- **WHEN** o visitante informa placares, abre outra área e volta ao Simulador
- **THEN** os campos estão vazios

### Requirement: Estados e origem do simulador
A página DEVE (MUST) informar o carregamento e, em caso de falha, permitir nova tentativa. Sem regulamento, clubes ou jogos da primeira fase, informa o motivo e não mostra campos. Com a simulação disponível, mostra a origem e as datas dos jogos e do regulamento, sem caminhos de arquivos do projeto.

#### Scenario: Falha da API
- **WHEN** a consulta falha
- **THEN** a página informa o problema e oferece o botão "Tentar novamente"

#### Scenario: Sem regulamento
- **WHEN** o banco não tem o regulamento
- **THEN** a página informa que, sem ele, não há como calcular a classificação

#### Scenario: Banco vazio
- **WHEN** a API é consultada com as tabelas criadas e vazias
- **THEN** ela responde com sucesso, sem jogos e com o motivo

### Requirement: Uso em telas pequenas e por teclado
Em uma tela de 360 px, a página NÃO DEVE (MUST NOT) ter rolagem horizontal; as tabelas rolam dentro da própria área. Todos os campos são alcançáveis pelo teclado, na ordem dos jogos, e identificados por clube e confronto para tecnologias assistivas.

#### Scenario: Celular
- **WHEN** a página é aberta em uma tela de 360 px
- **THEN** cada confronto aparece com os nomes dos clubes e os dois campos, sem rolagem horizontal da página

#### Scenario: Leitor de tela
- **WHEN** o foco chega ao campo do mandante de Corinthians x Novorizontino
- **THEN** o campo é lido como gols do Corinthians nesse confronto

#### Scenario: Atualização anunciada
- **WHEN** um placar é completado
- **THEN** a quantidade de placares completos é anunciada sem tirar o foco do campo
