# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
