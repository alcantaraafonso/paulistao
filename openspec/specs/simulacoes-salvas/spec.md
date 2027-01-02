# simulacoes-salvas Specification

## Purpose

Define como as simulações de cada visitante são armazenadas, separadas dos dados oficiais e preservadas entre execuções e cargas de dados.

## Requirements

### Requirement: Simulações separadas dos dados oficiais
Simulações e placares simulados DEVEM (MUST) ficar em tabelas próprias, e sua gravação, alteração ou exclusão NÃO DEVE (MUST NOT) alterar dados oficiais.

#### Scenario: Placar simulado
- **WHEN** um placar simulado é gravado para um jogo agendado
- **THEN** o jogo oficial continua agendado e sem placar

#### Scenario: Exclusão de simulação
- **WHEN** uma simulação é excluída
- **THEN** seus placares também são excluídos, e os jogos e clubes oficiais permanecem

### Requirement: Placares simulados únicos e completos
Ao ser salva, uma simulação DEVE (MUST) ter ao menos um placar, das rodadas ou do mata-mata, e no máximo um por jogo, com os gols dos dois clubes, de 0 a 99.

#### Scenario: Placar repetido
- **WHEN** se tenta gravar um segundo placar para o mesmo jogo na mesma simulação
- **THEN** a gravação é recusada

#### Scenario: Jogo inexistente
- **WHEN** se tenta gravar, entre os placares das rodadas, um jogo que não existe ou não é da primeira fase
- **THEN** a gravação é recusada

#### Scenario: Placares incompletos
- **WHEN** o visitante salva com 5 placares completos e 2 incompletos
- **THEN** só os 5 são salvos, a página informa que 2 ficaram de fora, e eles continuam nos campos
- **AND** a página indica que há alterações não salvas por causa deles, e abrir outra simulação pede confirmação

#### Scenario: Nenhum placar completo
- **WHEN** o visitante tenta salvar sem nenhum placar completo, nem nas rodadas nem no mata-mata
- **THEN** nada é salvo, e a página informa que falta ao menos um

### Requirement: Simulações preservadas
As simulações DEVEM (MUST) continuar disponíveis após reiniciar o portal e após repetir a carga dos dados oficiais. Placares de jogos retirados dos arquivos só saem das simulações por uma opção explícita de quem executa a carga.

#### Scenario: Nova carga
- **WHEN** a carga inicial é repetida com simulações gravadas
- **THEN** as simulações e seus placares permanecem iguais

#### Scenario: Jogo simulado retirado dos arquivos
- **WHEN** a carga tentaria remover um jogo usado em uma simulação
- **THEN** a carga termina com erro, identifica o jogo e a opção para prosseguir e não altera o banco

#### Scenario: Retirada explícita
- **WHEN** a carga é repetida com a opção de retirar os placares simulados
- **THEN** só os placares dos jogos retirados saem das simulações, os demais ficam iguais, e o comando informa os jogos e quantos placares saíram

### Requirement: Simulação associada à conta
Toda simulação DEVE (MUST) pertencer à conta que a salvou, e só essa conta pode listá-la, abri-la, alterá-la ou excluí-la. Ela registra o nome, a rodada escolhida e as datas de criação e da última alteração.

#### Scenario: Sem sessão
- **WHEN** chega um pedido para salvar, listar, abrir ou excluir sem uma sessão válida
- **THEN** ele é recusado, e nada muda

#### Scenario: Simulação de outra conta
- **WHEN** alguém tenta abrir, alterar ou excluir uma simulação de outra conta
- **THEN** a resposta é a mesma de uma simulação que não existe, e nada muda

#### Scenario: Outro aparelho
- **WHEN** o visitante salva em um aparelho e entra na mesma conta em outro
- **THEN** a simulação aparece na lista com os mesmos placares

### Requirement: Salvar no simulador
Com sessão, o simulador DEVE (MUST) permitir salvar os placares completos de todas as rodadas e a rodada escolhida, com um nome de 1 a 60 caracteres, já sugerido. Sem sessão, oferece a entrada no lugar, se houver alguma forma configurada.

#### Scenario: Primeira gravação
- **WHEN** o visitante com sessão informa placares em duas rodadas, mantém o nome sugerido e salva
- **THEN** a simulação é criada com os placares das duas, e a página confirma e mostra o nome dela

#### Scenario: Visitante sem sessão
- **WHEN** um visitante sem sessão escolhe "Entrar para salvar" e conclui a entrada
- **THEN** ele volta ao simulador com os placares preenchidos e pode salvar
- **AND** nada é salvo antes disso

#### Scenario: Nome inválido
- **WHEN** o visitante apaga o nome ou deixa só espaços e tenta salvar
- **THEN** nada é salvo, e a página indica o erro no campo

#### Scenario: Acionamento repetido
- **WHEN** o visitante aciona "Salvar" duas vezes seguidas
- **THEN** só uma simulação é criada

#### Scenario: Login não configurado
- **WHEN** o portal está sem forma de entrada configurada, e o visitante não tem sessão
- **THEN** o simulador funciona sem a opção de salvar

#### Scenario: Login desativado com sessão válida
- **WHEN** o portal passa a funcionar sem forma de entrada configurada, e o visitante ainda tem sessão
- **THEN** ele continua podendo salvar, listar, abrir e excluir as suas simulações

### Requirement: Minhas simulações
O portal DEVE (MUST) ter a página `/simulacoes`, com acesso pelo menu da conta, no cabeçalho, e por "Minha conta", que lista as simulações da conta, da alterada mais recentemente para a mais antiga, com nome, rodada, quantidade de placares, somados os do mata-mata, e data da última alteração.

#### Scenario: Placares do mata-mata
- **WHEN** uma simulação tem 64 placares das rodadas e 7 do mata-mata
- **THEN** a lista informa 71 placares

#### Scenario: Lista vazia
- **WHEN** a conta não tem simulações
- **THEN** a página informa isso e oferece um link para o simulador

#### Scenario: Visitante sem sessão
- **WHEN** um visitante sem sessão abre `/simulacoes`
- **THEN** a página informa que é preciso entrar e, depois da entrada, ele volta à lista

#### Scenario: Falha na consulta
- **WHEN** a consulta falha
- **THEN** a página informa a falha e permite tentar de novo, sem dizer que não há simulações

### Requirement: Abrir uma simulação salva
Abrir uma simulação DEVE (MUST) levar ao simulador com os placares e a rodada salvos. O resultado oficial prevalece sobre o placar simulado do mesmo jogo, e a página informa quantos foram substituídos.

#### Scenario: Continuar depois
- **WHEN** o visitante abre uma simulação salva na rodada 5
- **THEN** o simulador abre na rodada 5 com todos os placares salvos, e a classificação é calculada com eles

#### Scenario: Jogo encerrado depois de salvar
- **WHEN** a simulação tem Corinthians 2 x 1 Novorizontino, e o resultado oficial depois foi 0 x 0
- **THEN** o jogo aparece em "Resultados oficiais" com 0 x 0, só esse resultado entra na conta, e a página informa que 1 placar deu lugar ao resultado oficial

#### Scenario: Rodada salva já encerrada
- **WHEN** todos os jogos da rodada salva já têm resultado oficial
- **THEN** o simulador abre na próxima rodada

#### Scenario: Placares não salvos na aba
- **WHEN** há alterações não salvas no simulador, e o visitante abre outra simulação
- **THEN** a página pede confirmação e, sem ela, nada muda

#### Scenario: Saída antes de abrir
- **WHEN** o visitante escolhe abrir uma simulação e, antes da resposta, vai ao simulador e informa placares
- **THEN** a abertura é cancelada, e os placares informados continuam nos campos

#### Scenario: Falha ao abrir
- **WHEN** a simulação não pode ser carregada
- **THEN** a lista informa a falha, e os placares que estavam no simulador continuam nele

### Requirement: Excluir uma simulação salva
O visitante DEVE (MUST) poder excluir cada simulação na lista, após confirmar.

#### Scenario: Exclusão confirmada
- **WHEN** o visitante confirma a exclusão
- **THEN** a simulação e seus placares são apagados, e as outras continuam na lista

#### Scenario: Exclusão recusada
- **WHEN** o visitante não confirma
- **THEN** nada muda

#### Scenario: Simulação aberta no simulador
- **WHEN** o visitante exclui a simulação que está aberta no simulador da mesma aba
- **THEN** os placares continuam nos campos, como uma simulação não salva
- **AND** abrir outra simulação pede confirmação antes de substituí-los

#### Scenario: Falha ao excluir
- **WHEN** a exclusão falha
- **THEN** a página informa que nada foi excluído, a simulação continua na lista, e o visitante pode tentar de novo

#### Scenario: Já excluída em outro aparelho
- **WHEN** o visitante tenta abrir ou excluir uma simulação que já não existe
- **THEN** ela sai da lista, e a página informa isso

#### Scenario: Sessão terminada na lista
- **WHEN** a sessão deixa de valer, e o visitante tenta abrir ou excluir uma simulação
- **THEN** nada muda na conta, e a página pede para entrar de novo, se houver alguma forma configurada

### Requirement: Falhas ao salvar
Nenhuma falha ao salvar DEVE (MUST) apagar os placares dos campos ou gravar só parte deles. A página informa o motivo e como continuar.

#### Scenario: Sessão terminada
- **WHEN** a sessão deixa de valer antes de o visitante salvar
- **THEN** nada é salvo, a página pede para entrar de novo, e os placares continuam nos campos

#### Scenario: Sessão terminada com o login desativado
- **WHEN** a sessão deixa de valer, e o portal está sem forma de entrada configurada
- **THEN** a página informa que a sessão terminou, que o login não está disponível e que os placares continuam na aba

#### Scenario: Falha vista ao voltar
- **WHEN** o visitante salva, vai a outra página antes da resposta, e a gravação falha
- **THEN** ao voltar ao simulador, ele encontra o aviso da falha e os placares nos campos

#### Scenario: Servidor sem resposta
- **WHEN** a gravação não é respondida em 10 segundos
- **THEN** a página trata isso como falha e permite tentar de novo

#### Scenario: Tabela alterada
- **WHEN** um jogo da simulação deixou de existir enquanto o simulador estava aberto
- **THEN** nada é salvo, a página explica o motivo e permite atualizar os jogos, mantendo os demais placares

#### Scenario: Falha no servidor
- **WHEN** a gravação falha
- **THEN** a página informa que não foi possível salvar e permite tentar de novo, e uma simulação já existente continua como estava

#### Scenario: Limite de simulações
- **WHEN** uma conta com 50 simulações tenta salvar mais uma
- **THEN** nada é salvo, e a página informa o limite e orienta a excluir uma, com um link para "Minhas simulações"
- **AND** alterar as existentes continua possível

### Requirement: Saída da conta com simulação aberta
Ao sair ou excluir a conta, os placares na aba DEVEM (MUST) continuar nos campos como uma simulação não salva, sem o nome nem a ligação com a simulação da conta.

#### Scenario: Sair
- **WHEN** o visitante abre uma simulação salva, sai da conta e volta ao simulador
- **THEN** os placares continuam nos campos, sem o nome da simulação
- **AND** a simulação salva continua na conta

### Requirement: Acesso em telas pequenas e por teclado
Em uma tela de 360 px, a lista, as opções de salvar e a confirmação NÃO DEVEM (MUST NOT) causar rolagem horizontal da página, mesmo com nomes longos sem espaços. Todas as ações são alcançáveis pelo teclado, e os resultados são anunciados a tecnologias assistivas.

#### Scenario: Ações da lista
- **WHEN** um leitor de tela chega aos botões de uma simulação
- **THEN** cada botão é lido com a ação e o nome da simulação

#### Scenario: Resultado anunciado
- **WHEN** a simulação é salva
- **THEN** a confirmação é anunciada sem tirar o foco do botão
- **AND** quando a ação faz o próprio botão sumir, o foco vai para a mensagem ou para o título da rodada

### Requirement: Simulação aberta no simulador
Depois de salvar ou abrir uma simulação, o simulador DEVE (MUST) mostrar o nome dela e se há alterações não salvas, e permitir salvar nela ou começar outra.

#### Scenario: Salvar alterações
- **WHEN** o visitante abre uma simulação, muda um placar e o nome e salva as alterações
- **THEN** a mesma simulação passa a ter o placar e o nome novos, e a data da última alteração muda

#### Scenario: Nova simulação
- **WHEN** o visitante escolhe "Nova simulação" com alterações não salvas
- **THEN** a página pede confirmação e, só se ela for dada, esvazia os campos, sem mudar a simulação salva

#### Scenario: Mudança durante a gravação
- **WHEN** o visitante muda um placar enquanto a gravação está em andamento
- **THEN** a página continua indicando que há alterações não salvas

#### Scenario: Troca durante a gravação
- **WHEN** o visitante salva uma simulação e, antes da resposta, abre outra, começa uma nova ou sai da conta
- **THEN** a ação só segue depois que a gravação termina, sem misturar nomes nem placares
- **AND** se a gravação falhar, abrir outra ou começar uma nova pede confirmação antes, informando que os placares não foram salvos

#### Scenario: Nome alterado e não salvo
- **WHEN** o visitante muda o nome de uma simulação aberta e recarrega a página
- **THEN** o nome novo continua no campo, e a página indica que há alterações não salvas

#### Scenario: Excluída em outro lugar
- **WHEN** o visitante salva alterações em uma simulação que já foi excluída
- **THEN** a página informa isso, mantém os placares e permite salvá-los em uma simulação nova

### Requirement: Confirmação ao salvar
Quando a gravação dá certo, o portal DEVE (MUST) mostrar um aviso temporário verde com o texto "Simulação salva com sucesso". Sem nenhum placar completo, nada é salvo, e o aviso temporário é vermelho: "Nada foi salvo: informe ao menos um placar completo." Os avisos somem sozinhos, podem ser fechados antes e não trazem nada que se perca com eles. As demais falhas não usam esse aviso: ficam na página.

#### Scenario: Aviso temporário
- **WHEN** a simulação é salva
- **THEN** o aviso verde aparece sem mover o foco nem o conteúdo da página e some depois de alguns segundos

#### Scenario: Sem placar completo
- **WHEN** o visitante aciona "Salvar" sem placares ou só com placares incompletos
- **THEN** nada é salvo, o aviso vermelho aparece e some depois de alguns segundos, e nenhuma mensagem sobre isso fica fixa na página

#### Scenario: Placar incompleto deixado de fora
- **WHEN** a simulação é salva com um placar incompleto
- **THEN** o aviso é o mesmo, e a situação da simulação, na página, informa que 1 placar incompleto não pode ser salvo

#### Scenario: Um aviso por vez
- **WHEN** o aviso vermelho está na tela, e o visitante completa um placar e salva
- **THEN** o aviso verde toma o lugar do vermelho

#### Scenario: Tempo para ler
- **WHEN** o ponteiro do mouse ou o foco do teclado está no aviso, ou o visitante está em outra janela
- **THEN** ele não some, nem quando o visitante volta à janela com o ponteiro ou o foco ainda no aviso

#### Scenario: Toque no aviso
- **WHEN** o visitante toca no texto do aviso, no celular
- **THEN** o aviso não fica preso na tela e some depois de alguns segundos

#### Scenario: Fechar pelo teclado
- **WHEN** o foco está no aviso, e o visitante aciona "Fechar" ou a tecla Esc
- **THEN** o aviso sai, e o foco vai para o conteúdo da página

#### Scenario: Simulação que deixa de estar na conta
- **WHEN** o visitante sai da conta, exclui a conta ou exclui a simulação aberta no simulador com o aviso verde ainda na tela
- **THEN** o aviso sai, e fica só a mensagem da ação

#### Scenario: Confirmação em outra página
- **WHEN** o visitante salva e vai a outra página do portal antes da resposta
- **THEN** o aviso aparece na página em que ele estiver

#### Scenario: Falha
- **WHEN** a gravação falha
- **THEN** nenhum aviso temporário aparece, e a mensagem no simulador continua até a próxima ação
- **AND** o aviso de uma gravação anterior, se ainda estiver na tela, sai

### Requirement: Mata-mata na simulação salva
Ao salvar, a simulação DEVE (MUST) incluir os placares completos do mata-mata, os vencedores nos pênaltis, a ordem escolhida nos empates e o formato da final. Ao abri-la, tudo volta ao simulador, e os confrontos são refeitos com os resultados oficiais mais recentes. Os confrontos, os classificados e o campeão não são gravados.

#### Scenario: Continuar depois
- **WHEN** o visitante salva uma simulação com o mata-mata completo e a abre em outro aparelho
- **THEN** os confrontos, os placares, as escolhas e o campeão são os mesmos

#### Scenario: Simulação anterior ao mata-mata
- **WHEN** o visitante abre uma simulação salva antes de o mata-mata existir
- **THEN** ela abre com os mesmos placares e com o mata-mata vazio

#### Scenario: Resultado oficial muda um confronto
- **WHEN** a simulação é aberta depois que um resultado oficial mudou a ordem da classificação
- **THEN** os placares dos confrontos que mudaram não entram na conta, e a seção informa quantos são
- **AND** salvar de novo não os apaga da simulação

#### Scenario: Mata-mata oculto
- **WHEN** a seção do mata-mata não aparece, e o visitante altera e salva uma simulação que tem mata-mata
- **THEN** o mata-mata salvo continua como estava

#### Scenario: Mata-mata oculto que cita um clube retirado
- **WHEN** a seção não aparece, a simulação salva tem um placar de um clube, fase ou confronto do mata-mata que deixou de existir, e o visitante muda só um placar das rodadas e salva
- **THEN** a mudança é salva, e o mata-mata continua na conta como estava

#### Scenario: Mata-mata mudado antes de ficar oculto
- **WHEN** o visitante muda o mata-mata, não salva, a seção deixa de aparecer, e ele salva
- **THEN** o mata-mata mudado também é salvo

#### Scenario: Só placares do mata-mata
- **WHEN** a primeira fase terminou, e o visitante informa só placares do mata-mata e salva
- **THEN** a simulação é criada e reabre com eles

#### Scenario: Pedido de uma versão anterior da página
- **WHEN** uma aba aberta antes desta versão altera uma simulação sem informar o mata-mata
- **THEN** os placares das rodadas mudam, e o mata-mata salvo continua como estava

#### Scenario: Formato da final confirmado depois
- **WHEN** a simulação tem a final em ida e volta, e o regulamento passa a definir jogo único
- **THEN** ela abre, pode ser alterada e pode ser salva de novo

#### Scenario: Placar incompleto no mata-mata
- **WHEN** o visitante salva com um placar incompleto em um confronto do mata-mata
- **THEN** ele fica de fora, continua no campo e é somado aos placares incompletos informados na página

#### Scenario: Placar incompleto fora da tela
- **WHEN** há um placar incompleto em um confronto do mata-mata que não está na tela naquele momento, e o visitante salva
- **THEN** ele continua somado aos incompletos, a página indica que há alterações não salvas, e abrir outra simulação pede confirmação

#### Scenario: Empate sem vencedor nos pênaltis
- **WHEN** o visitante salva com 1 x 1 nas quartas, sem marcar quem venceu nos pênaltis
- **THEN** o placar é salvo, e ao reabrir a pergunta continua sem resposta

#### Scenario: Alteração no mata-mata
- **WHEN** o visitante abre uma simulação e muda só uma escolha do mata-mata
- **THEN** a página indica que há alterações não salvas, e abrir outra simulação pede confirmação

#### Scenario: Mata-mata inválido
- **WHEN** chega um pedido com um clube, uma fase ou um confronto que não existe, com o mesmo clube dos dois lados, com dois placares para o mesmo jogo, com um vencedor nos pênaltis que não está no jogo ou com um clube repetido na ordem de um empate ou em dois empates da mesma fase
- **THEN** ele é recusado, e nada é gravado

#### Scenario: Clube ou confronto retirado dos dados
- **WHEN** uma simulação salva tem placares de um clube ou confronto que deixou de existir nos dados oficiais
- **THEN** ela abre sem eles e pode ser salva de novo
