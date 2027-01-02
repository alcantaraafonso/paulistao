# simulador Specification

## Purpose

Define como o visitante simula os placares das rodadas da primeira fase ainda sem resultado e vê o efeito na classificação, de onde parte o mata-mata simulado, sem alterar os dados oficiais.

## Requirements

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

### Requirement: Resultados oficiais preservados
Jogos já encerrados da rodada escolhida DEVEM (MUST) aparecer separados, com o resultado oficial e sem campos de placar. A simulação NÃO DEVE (MUST NOT) alterar nenhum dado oficial, mesmo quando é salva.

#### Scenario: Rodada em parte encerrada
- **WHEN** a rodada escolhida tem 2 jogos encerrados, 1 adiado e 5 agendados
- **THEN** os 5 agendados e o adiado têm campos, e os 2 encerrados aparecem em "Resultados oficiais"

#### Scenario: Dados oficiais intactos
- **WHEN** o visitante simula várias rodadas e depois abre Jogos e Classificação
- **THEN** as duas páginas mostram os mesmos dados de antes, sem os placares simulados

### Requirement: Resultados considerados
A classificação simulada DEVE (MUST) considerar os resultados oficiais e os placares completos da primeira fase até a rodada escolhida ou até a última disputada, a que for maior. Um jogo antecipado isolado não torna a sua rodada disputada, e uma rodada inteira adiada não interrompe a contagem. A página informa a rodada considerada. Placares de rodadas posteriores a ela continuam guardados, mas não entram na conta.

#### Scenario: Rodada seguinte
- **WHEN** as rodadas 1 a 3 estão encerradas, e a rodada escolhida é a 4
- **THEN** contam os resultados das rodadas 1 a 3, os que já houver na 4 e os placares completos da 4

#### Scenario: Várias rodadas
- **WHEN** há placares completos nas rodadas 4, 5 e 6, e a rodada escolhida é a 6
- **THEN** a tabela soma os resultados oficiais e os placares das três rodadas
- **AND** ao voltar para a 5, os placares da 6 deixam de contar e continuam preenchidos

#### Scenario: Placar de rodada anterior alterado
- **WHEN** o visitante altera um placar da rodada 4 e volta para a 6
- **THEN** a tabela da rodada 6 já reflete a alteração

#### Scenario: Só restam jogos remarcados
- **WHEN** todas as rodadas têm resultados, e os únicos jogos a realizar são remarcados, das rodadas 2 e 5
- **THEN** a simulação parte dos 62 resultados das rodadas 1 a 8, e soma os placares dos dois jogos em qualquer das duas rodadas

#### Scenario: Rodada inteira adiada
- **WHEN** as rodadas 1 e 3 a 5 estão encerradas, a 2 está inteira adiada, e o visitante volta da rodada 6 para a 2
- **THEN** a tabela continua com os 32 resultados das rodadas disputadas e soma os placares da 2

#### Scenario: Jogo antecipado como único resultado
- **WHEN** o único jogo encerrado é da rodada 8, e a rodada escolhida é a 1
- **THEN** a tabela usa só os placares da rodada 1, e o resultado da 8 entra quando ela é escolhida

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

### Requirement: Diferença entre simulada e atual
A página DEVE (MUST) mostrar a classificação simulada e a atual. A atual usa só os resultados oficiais até a rodada de abertura do simulador ou a última disputada, a que for maior, e não muda com a rodada escolhida. A simulada é identificada pelo título e por aparência própria, que não dependa só da cor. Nenhuma das duas é atribuída à FPF.

#### Scenario: Comparação
- **WHEN** há placares informados
- **THEN** a tabela simulada tem o título "Classificação simulada", sem outra etiqueta, a rodada considerada e uma borda tracejada, e a tabela atual continua na página, sem os placares simulados

#### Scenario: Troca de rodada
- **WHEN** o visitante avança da rodada 4 para a 6
- **THEN** a tabela atual e a coluna com a posição atual continuam iguais

### Requirement: Empates na simulação
Os empates pendentes da simulação DEVEM (MUST) seguir a regra da classificação: mesma faixa de posições, ordem alfabética e motivo. A página informa que o simulador não recebe cartões e que, por isso, empates que dependam deles ou de sorteio continuam pendentes.

#### Scenario: Placares iguais em todos os jogos
- **WHEN** com os dados atuais, o visitante informa 1 x 0 nos 8 jogos
- **THEN** os 8 vencedores ficam na faixa do 1º ao 8º e os 8 perdedores na do 9º ao 16º, com o aviso de que faltam dados de cartões

### Requirement: Jogos que não entram na conta
Quando houver, a página DEVE (MUST) informar quantos jogos de outras rodadas, até a considerada, estão sem resultado e sem placar completo, e quantos jogos encerrados de rodadas posteriores a ela ficaram fora da conta. Também avisa quando jogos da primeira fase com data passada estão sem resultado.

#### Scenario: Rodada anterior incompleta
- **WHEN** a rodada escolhida é a 3 e há 1 jogo adiado da rodada 1, sem placar
- **THEN** a página informa que 1 jogo de outra rodada está sem placar e não entra na conta
- **AND** o aviso some quando o visitante completa o placar desse jogo

#### Scenario: Rodada pulada
- **WHEN** com os dados atuais, o visitante vai direto à rodada 3
- **THEN** a página informa que 16 jogos de outras rodadas estão sem placar

#### Scenario: Jogo antecipado
- **WHEN** as rodadas 1 a 3 têm resultados, a rodada escolhida é a 4 e há 1 jogo da rodada 8 já encerrado
- **THEN** ele não entra em nenhuma das duas tabelas, e a página informa isso
- **AND** passa a entrar na simulada quando a rodada escolhida é a 8

#### Scenario: Base desatualizada
- **WHEN** a data dos jogos da rodada de abertura já passou, e eles continuam agendados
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

### Requirement: Placares guardados na aba
Os placares informados, mesmo incompletos, e a rodada escolhida DEVEM (MUST) continuar na mesma aba do navegador ao sair do Simulador, recarregar a página ou entrar na conta, até a aba ser fechada. Não são enviados ao servidor sem que o visitante salve. A página informa que eles se perdem ao fechar a aba.

#### Scenario: Retorno à página
- **WHEN** o visitante informa placares, abre outra área e volta ao Simulador, ou recarrega a página
- **THEN** os campos continuam preenchidos, e a classificação simulada é a mesma

#### Scenario: Entrada na conta
- **WHEN** um visitante sem sessão informa placares e entra pelo Google ou pelo código, a partir do Simulador ou do cabeçalho
- **THEN** ao voltar ao Simulador, os placares estão como antes, e nada foi salvo na conta

#### Scenario: Outra aba
- **WHEN** o visitante abre o Simulador em uma aba nova, sem duplicar a atual
- **THEN** os campos estão vazios, e os da primeira aba não mudam

#### Scenario: Navegador sem armazenamento
- **WHEN** o navegador não permite guardar os placares na aba
- **THEN** o simulador funciona, inclusive ao ir a outra página do portal e voltar ou ao abrir uma simulação salva
- **AND** a página avisa que os placares se perdem ao recarregá-la ou ao sair do portal para entrar com o Google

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

### Requirement: Passador de rodadas
Depois dos jogos, a página DEVE (MUST) permitir avançar, voltar e escolher diretamente qualquer rodada da primeira fase com ao menos um jogo sem resultado oficial. Ela informa a rodada escolhida, o total de rodadas e quantos placares de cada uma estão completos. Rodadas com todos os jogos encerrados ficam fora. Trocar de rodada preserva os placares, e rodadas incompletas não impedem de avançar.

#### Scenario: Avançar e voltar
- **WHEN** o visitante completa 3 placares da rodada 1, avança para a 2 e volta
- **THEN** os 3 placares da rodada 1 continuam preenchidos

#### Scenario: Limites
- **WHEN** a rodada escolhida é a primeira ou a última do passador
- **THEN** a ação de voltar ou a de avançar, respectivamente, fica indisponível

#### Scenario: Rodadas encerradas no meio
- **WHEN** a rodada 1 tem 1 jogo adiado, as rodadas 2 e 3 estão encerradas, e a rodada escolhida é a 4
- **THEN** voltar leva à rodada 1, e a página informa "Rodada 1 de 8"

#### Scenario: Uma única rodada
- **WHEN** só a rodada 8 tem jogos sem resultado
- **THEN** a página mostra a rodada 8, sem opções de avançar ou voltar

#### Scenario: Teclado e leitor de tela
- **WHEN** o visitante avança pelo teclado
- **THEN** a nova rodada é anunciada, e o foco não se perde, mesmo na última rodada

#### Scenario: Avançar ao fim da lista
- **WHEN** o visitante aciona a seta de avançar, depois dos jogos da rodada 1
- **THEN** a página mostra a rodada 2 a partir do título dela, que recebe o foco

#### Scenario: Escolha direta
- **WHEN** o visitante escolhe a rodada 5 na lista de rodadas
- **THEN** a página mostra a rodada 5, a nova rodada é anunciada, e o foco continua à vista, na lista

### Requirement: Largura da coluna da rodada
O bloco de salvar a simulação, o passador e os botões de limpar DEVEM (MUST) ter a mesma largura da lista de jogos da rodada. O nome da simulação e o botão de salvar dividem uma linha, e o passador e "Limpar resultados", outra. Em telas com menos de 576 px, cada um ocupa a largura toda, um abaixo do outro.

#### Scenario: Tela larga
- **WHEN** quem entrou na conta abre o Simulador em uma tela de 1240 px
- **THEN** o bloco de salvar e a linha do passador começam e terminam nos mesmos pontos da lista de jogos, e a rodada escolhida é lida por inteiro no passador

#### Scenario: Celular
- **WHEN** a página é aberta em uma tela de 360 px
- **THEN** o campo do nome, o botão de salvar, o passador e "Limpar resultados" ocupam, cada um, a largura da lista de jogos, sem rolagem horizontal

#### Scenario: Placares em outra rodada
- **WHEN** há placares em outra rodada além da escolhida
- **THEN** "Limpar todas as rodadas" aparece abaixo da linha do passador, na mesma largura

#### Scenario: Uma única rodada a simular
- **WHEN** só uma rodada tem jogos sem resultado, e o passador não aparece
- **THEN** "Limpar resultados" ocupa a linha sozinho
