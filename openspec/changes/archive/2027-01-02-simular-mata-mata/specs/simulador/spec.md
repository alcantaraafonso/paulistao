# Spec Delta

## MODIFIED Requirements

### Requirement: Próxima rodada
Sem uma simulação em andamento na aba, o simulador DEVE (MUST) abrir na primeira rodada da primeira fase com jogos agendados ou em andamento. Jogos adiados não contam para essa escolha, e jogos remarcados não fazem uma rodada antiga voltar a ser a próxima, salvo se só restarem jogos remarcados: vale então a menor rodada entre eles. Se só restarem jogos adiados, abre na menor rodada entre eles.

#### Scenario: Dados iniciais
- **WHEN** o visitante abre `/simulador` com os dados atuais
- **THEN** a página mostra os 8 jogos da rodada 1, na ordem de data, horário e mandante, e permite chegar até a rodada 8

#### Scenario: Jogo remarcado de rodada antiga
- **WHEN** um jogo da rodada 1 foi remarcado e está agendado, e a rodada 3 é a primeira com os demais jogos a realizar
- **THEN** a página abre na rodada 3, e o jogo remarcado pode ser simulado voltando à rodada 1

#### Scenario: Só restam jogos remarcados
- **WHEN** os únicos jogos a realizar são remarcados, das rodadas 2 e 5
- **THEN** a página abre na rodada 2, e o passador tem só as rodadas 2 e 5

#### Scenario: Só restam jogos adiados
- **WHEN** os únicos jogos sem resultado são adiados, das rodadas 3 e 6
- **THEN** a página abre na rodada 3, e os dois podem ser simulados

#### Scenario: Volta com placares guardados
- **WHEN** o visitante estava na rodada 3, com ou sem placares informados, e recarrega a página ou abre outra área e volta ao Simulador
- **THEN** a página abre na rodada 3
- **AND** se a rodada 3 não tiver mais jogos sem resultado, abre na próxima rodada, como em uma simulação nova

#### Scenario: Simulação salva com a fase encerrada
- **WHEN** o visitante abre uma simulação salva, os jogos da primeira fase estão todos encerrados, e a tabela não tem jogos do mata-mata
- **THEN** o simulador abre sem campos de rodada, com o mata-mata da simulação montado pelos resultados oficiais
- **AND** se já houver jogo do mata-mata na tabela, a página informa que não há o que simular, e a simulação continua na conta

#### Scenario: Sem rodada a simular
- **WHEN** os jogos da primeira fase estão todos encerrados, e a tabela já tem jogos do mata-mata ou o regulamento não traz os confrontos
- **THEN** a página informa que não há rodada da primeira fase a simular e oferece um link para a Classificação, sem campos nem tabela

#### Scenario: Só resta o mata-mata
- **WHEN** os jogos da primeira fase estão todos encerrados, e a tabela não tem jogos do mata-mata
- **THEN** a página informa que a primeira fase terminou e mostra o mata-mata, a opção de salvar e a classificação atual, sem jogos, passador nem classificação simulada

### Requirement: Placares informados
Cada jogo sem resultado oficial da rodada escolhida DEVE (MUST) mostrar data, horário e situação e ter um campo de gols para cada clube, vazio em uma simulação nova e alterável à vontade, que aceita só números inteiros de 0 a 99. Um jogo pode entrar na conta quando os dois campos estão preenchidos. A página informa quantos placares da rodada estão completos e permite limpar só a rodada escolhida ou todas.

#### Scenario: Placar incompleto
- **WHEN** o visitante informa só os gols do mandante
- **THEN** o jogo não entra na conta, o campo vazio não vale zero, e a página indica que falta um dos placares desse jogo

#### Scenario: Passagem ao próximo jogo com placar incompleto
- **WHEN** o visitante informa só os gols de um time e passa para outro jogo
- **THEN** o campo que falta fica com borda vermelha, ao lado do aviso em texto, e é identificado como inválido para tecnologias assistivas
- **AND** a borda some ao completar o placar ou esvaziar os dois campos

#### Scenario: Entre os dois campos do mesmo jogo
- **WHEN** o visitante informa os gols do mandante e vai ao campo do visitante
- **THEN** nenhum campo fica com borda vermelha

#### Scenario: Valor inválido
- **WHEN** o visitante digita uma letra, um sinal ou um terceiro algarismo
- **THEN** o campo mantém o valor anterior

#### Scenario: Limpar
- **WHEN** há placares nas rodadas 1 e 2, e o visitante aciona "Limpar resultados" na rodada 2
- **THEN** só os campos da rodada 2 ficam vazios, e a classificação é recalculada

#### Scenario: Limpar placar substituído pelo oficial
- **WHEN** uma simulação aberta tem placares de jogos já encerrados, e o visitante limpa todas as rodadas
- **THEN** esses placares também são apagados, e o aviso sobre eles some

#### Scenario: Apagar só os substituídos
- **WHEN** a página avisa que há placares substituídos por resultados oficiais, inclusive depois do fim da primeira fase, e o visitante aciona o botão do aviso e confirma
- **THEN** só esses placares são apagados, o aviso some, e o foco vai para o primeiro título da simulação

#### Scenario: Limpar todas
- **WHEN** há placares em mais de uma rodada, e o visitante aciona "Limpar todas as rodadas"
- **THEN** a página pede confirmação e, só se ela for dada, esvazia todos os campos das rodadas e, se houver, os placares, as escolhas e o formato da final do mata-mata simulado
- **AND** a pergunta cita o mata-mata quando ele tem algo preenchido

#### Scenario: Jogo em andamento
- **WHEN** um jogo da rodada está em andamento com placar parcial registrado
- **THEN** ele aparece como "Em andamento" e pode ser simulado, e o placar parcial não preenche os campos nem entra na conta

#### Scenario: Jogo adiado
- **WHEN** a rodada escolhida tem um jogo adiado
- **THEN** ele aparece como "Adiado", tem campos de placar e entra na conta se os dois forem preenchidos

### Requirement: Classificação simulada
A cada mudança de placar ou de rodada, a página DEVE (MUST) recalcular a classificação com os resultados e placares considerados, com a pontuação, os desempates e as zonas do regulamento armazenado. A tabela mostra também a posição de cada clube na classificação atual, sem placares simulados.

#### Scenario: Um placar
- **WHEN** com os dados atuais, o visitante informa Corinthians 2 x 1 Novorizontino
- **THEN** o Corinthians fica em 1º com 3 pontos, o Novorizontino em 16º, na zona de rebaixamento, e os outros 14 clubes na faixa do 2º ao 15º
- **AND** a posição atual de todos é a faixa do 1º ao 16º

#### Scenario: Placar alterado
- **WHEN** o visitante troca esse placar por 1 x 1
- **THEN** a tabela é recalculada sem outra ação, e os dois clubes ficam com 1 ponto cada

#### Scenario: Nenhum placar completo
- **WHEN** a página é aberta sem placares guardados
- **THEN** a tabela simulada é igual à atual, e a página informa que nenhum placar entrou na conta

#### Scenario: Sem placar em rodada com jogo antecipado
- **WHEN** as rodadas 1 a 3 estão encerradas, 1 jogo da rodada 8 também, e o visitante escolhe a 8 sem informar placares
- **THEN** a página informa que nenhum placar entrou na conta e que a simulada inclui 1 resultado oficial que não está na atual, sem dizer que as tabelas são iguais

#### Scenario: Antes do primeiro resultado
- **WHEN** não há resultado oficial nem placar completo
- **THEN** as duas tabelas mostram os clubes zerados, e a página informa que ainda não há resultados, no lugar do aviso de empate pendente
- **AND** ao completar o primeiro placar, só a tabela simulada passa a mostrar os empates pendentes e os motivos

#### Scenario: Fim da primeira fase
- **WHEN** o visitante simula todos os jogos até a rodada 8
- **THEN** cada clube tem 8 jogos na tabela, e a tabela mostra zonas, sem chamar nenhum clube de classificado ou rebaixado
- **AND** os participantes, vencedores e campeão do mata-mata aparecem só na seção dele, identificados como parte da simulação
