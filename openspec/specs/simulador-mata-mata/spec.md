# simulador-mata-mata Specification

## Purpose

Define como a simulação continua nas quartas de final, na semifinal e na final, a partir da classificação simulada, sem alterar os dados oficiais.

## Requirements

### Requirement: Abertura do mata-mata
O Simulador DEVE (MUST) mostrar a seção "Mata-mata simulado" depois da classificação simulada. Os confrontos aparecem quando todos os jogos da primeira fase têm resultado oficial ou placar completo, seja qual for a rodada escolhida. Até lá, a seção informa quantos jogos faltam, sem campos. Ela deixa de existir quando o primeiro jogo oficial do mata-mata entra na tabela.

#### Scenario: Primeira fase incompleta
- **WHEN** com os dados atuais, o visitante completa os placares das rodadas 1 a 7
- **THEN** a seção informa que faltam 8 jogos da primeira fase para montar o mata-mata, sem confrontos nem campos

#### Scenario: Primeira fase completa
- **WHEN** o visitante completa o último placar que faltava
- **THEN** a seção mostra as quartas de final, e a mudança é anunciada sem tirar o foco do campo

#### Scenario: Volta a uma rodada anterior
- **WHEN** o mata-mata está aberto, e o visitante escolhe a rodada 3 no passador
- **THEN** os confrontos não mudam, e a seção informa que eles usam os jogos das 8 rodadas

#### Scenario: Placar da primeira fase apagado
- **WHEN** o visitante esvazia um placar da rodada 5 com o mata-mata preenchido
- **THEN** os confrontos somem, e a seção informa que falta 1 jogo e que o mata-mata preenchido continua guardado
- **AND** ao repetir o mesmo placar, os confrontos voltam com os placares do mata-mata como estavam

#### Scenario: Primeira fase encerrada
- **WHEN** todos os jogos da primeira fase têm resultado oficial, e a tabela não tem jogos do mata-mata
- **THEN** a seção mostra os confrontos montados só com os resultados oficiais, e o visitante pode simulá-los

#### Scenario: Primeiro jogo oficial do mata-mata
- **WHEN** um jogo das quartas de final entra na tabela oficial
- **THEN** a seção não aparece mais, mesmo que reste um jogo adiado da primeira fase a simular

#### Scenario: Sem os confrontos do regulamento
- **WHEN** o regulamento armazenado não traz as posições dos confrontos
- **THEN** a seção não aparece, e o restante do simulador funciona

### Requirement: Confrontos e mandos
Os confrontos DEVEM (MUST) seguir as posições definidas no regulamento armazenado: nas quartas, pela classificação simulada ao fim da primeira fase; nas fases seguintes, pela campanha de quem avançou, que soma os resultados de todas as fases anteriores com a pontuação e os desempates do regulamento. O clube de melhor campanha é o mandante, e um jogo decidido nos pênaltis conta como empate na campanha.

#### Scenario: Quartas de final
- **WHEN** a primeira fase está completa e sem empates pendentes até o 8º lugar
- **THEN** os confrontos são 1º x 8º, 2º x 7º, 3º x 6º e 4º x 5º, com o mais bem colocado como mandante

#### Scenario: Semifinal
- **WHEN** os quatro vencedores das quartas estão definidos
- **THEN** a melhor campanha enfrenta a 4ª melhor, e a 2ª enfrenta a 3ª, com os pontos das quartas somados

#### Scenario: Campanha alterada nas quartas
- **WHEN** o 1º colocado, com 16 pontos, avança nos pênaltis, e o 2º, com 15, vence no tempo normal
- **THEN** eles chegam à semifinal com 17 e 18 pontos, e o antigo 2º passa a ter a melhor campanha

#### Scenario: Interpretação do portal
- **WHEN** a semifinal está montada
- **THEN** a seção informa que, na campanha, o portal conta como empate o jogo decidido nos pênaltis, porque o regulamento não trata desse ponto

#### Scenario: Mando da final a definir
- **WHEN** os dois finalistas têm a mesma campanha, e a ordem entre eles ainda não foi escolhida
- **THEN** a final mostra os dois clubes, informa que o mando depende da escolha e não tem campos de placar

#### Scenario: Fase ainda sem participantes
- **WHEN** falta definir algum vencedor das quartas
- **THEN** a semifinal mostra "Melhor campanha x 4ª melhor campanha" e "2ª melhor campanha x 3ª melhor campanha", sem campos

### Requirement: Ordem escolhida nos empates
Quando um empate pendente impedir a definição de um participante ou do mando, a seção DEVE (MUST) pedir ao visitante que escolha o clube de cada posição em disputa, explicar o motivo e identificar a ordem como escolha dele. Nenhuma ordem vem preenchida. A escolha vale só para aquele grupo de empatados e não altera a tabela da classificação simulada.

#### Scenario: Empate na última vaga
- **WHEN** três clubes terminam empatados do 7º ao 9º lugar, e só cartões resolveriam
- **THEN** a seção pede o 7º e depois o 8º, só entre os três, e os confrontos dessas posições ficam a definir até a escolha
- **AND** os confrontos 3º x 6º e 4º x 5º já podem ser simulados

#### Scenario: Empate que não interfere
- **WHEN** os únicos empates pendentes são do 10º ao 12º lugar
- **THEN** nenhuma escolha é pedida

#### Scenario: Última posição do grupo
- **WHEN** dois clubes estão empatados no 2º e 3º lugares, e o visitante escolhe o 2º
- **THEN** o outro clube fica em 3º sem outra escolha

#### Scenario: Empate na campanha
- **WHEN** dois semifinalistas têm a mesma campanha até em gols marcados
- **THEN** a seção pede a ordem entre eles, mesmo que o visitante já tenha escolhido uma ordem para os dois na primeira fase

#### Scenario: Empatados mudam
- **WHEN** o visitante escolhe o 8º entre dois clubes, e depois um placar inclui um terceiro clube no empate
- **THEN** a escolha anterior não vale, e a seção pede outra

#### Scenario: Mesmos empatados em outras posições
- **WHEN** três clubes empatam do 2º ao 4º, o visitante escolhe o primeiro e o segundo deles, e um placar de outro clube leva o mesmo grupo para o 3º ao 5º
- **THEN** a ordem entre os três continua a mesma, sem nova escolha

#### Scenario: Tabela da classificação
- **WHEN** o visitante escolhe a ordem de um empate
- **THEN** a tabela simulada continua mostrando a faixa de posições e o motivo do empate

### Requirement: Placares do mata-mata
Cada jogo com os dois clubes definidos DEVE (MUST) ter um campo de gols para cada um, com as mesmas regras dos placares das rodadas. Em um confronto de jogo único, vence quem fizer mais gols. Com empate, a seção pede quem venceu nos pênaltis, e o confronto só se define depois dessa escolha. A escolha vale só para os placares em que foi feita: mudar os gols de qualquer jogo do confronto a apaga. Saldo de gols e posição na tabela nunca substituem os pênaltis.

#### Scenario: Vitória no tempo normal
- **WHEN** o visitante informa 2 x 1 em um jogo das quartas
- **THEN** o mandante é identificado como vencedor do confronto, sem pedido de pênaltis

#### Scenario: Empate
- **WHEN** o visitante informa 1 x 1
- **THEN** a seção pergunta quem venceu nos pênaltis, com os dois clubes como opções e nenhum marcado, e o confronto continua sem vencedor até a escolha

#### Scenario: Empate desfeito
- **WHEN** o visitante marca o vencedor nos pênaltis e troca o placar de 1 x 1 para 0 x 1
- **THEN** a pergunta some, e o visitante do jogo passa a ser o vencedor

#### Scenario: Outro empate
- **WHEN** o visitante marca o vencedor nos pênaltis de um 1 x 1 e troca o placar para 2 x 2
- **THEN** a seção pergunta de novo quem venceu, sem opção marcada, e o confronto fica sem vencedor até a escolha

#### Scenario: Placar incompleto
- **WHEN** o visitante informa os gols de um só clube e vai para outro jogo
- **THEN** o campo que falta fica com borda vermelha e aviso em texto, como nas rodadas, e o confronto continua sem vencedor

### Requirement: Formato da final
Enquanto o regulamento armazenado não definir quantos jogos tem a final, a seção DEVE (MUST) pedir ao visitante que escolha entre jogo único e ida e volta, sem opção marcada, com o aviso de que o formato ainda será confirmado pela FPF. Em ida e volta, o clube de melhor campanha é mandante da volta, e vence quem somar mais pontos nos dois jogos; com pontos iguais, a decisão é nos pênaltis.

#### Scenario: Formato não escolhido
- **WHEN** os dois finalistas estão definidos, e o visitante ainda não escolheu o formato
- **THEN** a final mostra os clubes e as duas opções, sem campos de placar

#### Scenario: Ida e volta com uma vitória de cada lado
- **WHEN** o visitante informa 3 x 0 para um clube na ida e 1 x 0 para o outro na volta
- **THEN** a seção pergunta quem venceu nos pênaltis, sem usar o saldo de gols

#### Scenario: Vitória e empate
- **WHEN** um clube vence a ida, e a volta termina empatada
- **THEN** ele é o campeão, sem pênaltis

#### Scenario: Troca de formato
- **WHEN** o visitante preenche a ida e a volta e passa para jogo único
- **THEN** a final mostra um jogo, com o mando da melhor campanha e os campos vazios
- **AND** ao voltar para ida e volta sem preencher o jogo único, os dois placares reaparecem; se ele foi preenchido, só o da volta reaparece

#### Scenario: Formato confirmado
- **WHEN** o regulamento armazenado passa a definir a final em jogo único
- **THEN** a opção e o aviso somem, e a final tem um jogo, mesmo em uma simulação salva com ida e volta

### Requirement: Campeão simulado
Definido o vencedor da final, a seção DEVE (MUST) mostrar o campeão da simulação, com um texto que deixe claro que é uma simulação do visitante. A seção inteira tem a aparência própria das áreas simuladas, que não depende só da cor, e nada nela é atribuído à FPF.

#### Scenario: Campeão
- **WHEN** o visitante completa a final
- **THEN** a seção mostra "Campeão na sua simulação", com o clube, e o resultado é anunciado sem mover o foco

#### Scenario: Dados oficiais intactos
- **WHEN** o visitante simula o mata-mata até o campeão e abre Jogos e Classificação
- **THEN** as duas páginas mostram os mesmos dados de antes

### Requirement: Mudança nos confrontos
Um placar do mata-mata DEVE (MUST) valer só para o jogo, os clubes e o mando para os quais foi informado. Quando uma mudança anterior altera o confronto, os campos do novo confronto aparecem vazios, e a seção informa quantos placares preenchidos, mesmo que de um lado só, não entram na conta naquele momento. Eles voltam se o confronto voltar a ser o mesmo, até que outro placar ocupe o lugar.

#### Scenario: Vencedor trocado
- **WHEN** a semifinal está preenchida, e o visitante muda o vencedor de um jogo das quartas
- **THEN** os campos dos confrontos com outros clubes aparecem vazios, e a seção informa quantos placares não entram na conta e como eles voltam

#### Scenario: Mudança desfeita
- **WHEN** ele desfaz a mudança sem preencher o novo confronto
- **THEN** os placares da semifinal e da final voltam a aparecer, e o aviso some

#### Scenario: Confronto mantido
- **WHEN** um placar das rodadas muda, e os confrontos das quartas continuam os mesmos
- **THEN** os placares das quartas continuam preenchidos

### Requirement: Mata-mata guardado na aba
Os placares, as escolhas e o formato da final DEVEM (MUST) continuar na aba do navegador nas mesmas condições dos placares das rodadas. Quando houver algo preenchido, a seção permite limpar só o mata-mata, depois de uma confirmação.

#### Scenario: Retorno à página
- **WHEN** o visitante preenche o mata-mata e recarrega a página, abre outra área e volta ou entra na conta
- **THEN** o mata-mata continua como estava

#### Scenario: Aba aberta antes desta versão
- **WHEN** a aba tem placares guardados por uma versão do portal sem o mata-mata
- **THEN** os placares continuam nos campos, e o mata-mata começa vazio

#### Scenario: Limpar mata-mata
- **WHEN** o visitante aciona "Limpar mata-mata" e confirma
- **THEN** os placares, as escolhas e o formato da final são apagados, inclusive os que estavam fora da conta, e os placares das rodadas continuam
- **AND** o foco vai para o título da seção

#### Scenario: Limpar com a primeira fase incompleta
- **WHEN** o mata-mata tem algo guardado, e falta um placar da primeira fase
- **THEN** "Limpar mata-mata" continua disponível

#### Scenario: Limpeza recusada
- **WHEN** ele não confirma
- **THEN** nada muda

### Requirement: Mata-mata em telas pequenas e por teclado
Em uma tela de 360 px, a seção NÃO DEVE (MUST NOT) causar rolagem horizontal da página. Todos os campos e escolhas são alcançáveis pelo teclado, na ordem das fases, e identificados por fase, confronto e clube para tecnologias assistivas.

#### Scenario: Celular
- **WHEN** a página é aberta em uma tela de 360 px com o mata-mata preenchido até o campeão
- **THEN** as fases aparecem uma abaixo da outra, com os nomes dos clubes inteiros

#### Scenario: Leitor de tela
- **WHEN** o foco chega às opções de pênaltis de um jogo das quartas
- **THEN** elas são lidas como um grupo, com a pergunta, a fase e os dois clubes

#### Scenario: Foco ao mudar o vencedor
- **WHEN** o visitante digita um placar que muda os confrontos seguintes
- **THEN** o foco continua no campo em que ele está
