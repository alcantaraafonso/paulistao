# Spec Delta

## ADDED Requirements

### Requirement: Mata-mata a definir
Enquanto uma fase do mata-mata não tiver todos os seus jogos na tabela, ou o regulamento não definir quantos são, a página DEVE (MUST) mostrar, depois da lista, os confrontos dessa fase como previstos no regulamento, com as suas regras. Informa também que clubes, datas e horários ainda serão definidos e a origem das regras. Nenhum clube é apontado como provável participante. A seção não muda com os filtros.

#### Scenario: Dados iniciais
- **WHEN** a página é aberta com os dados iniciais
- **THEN** a seção "Mata-mata" mostra, nesta ordem, Quartas de Final, com 1º x 8º, 2º x 7º, 3º x 6º e 4º x 5º colocados, Semifinal, com melhor campanha x 4ª melhor e 2ª x 3ª melhores, e Fase Final, entre o vencedor da semifinal da melhor com a 4ª melhor campanha e o da semifinal da 2ª com a 3ª
- **AND** os confrontos das Quartas de Final e da Semifinal trazem os nomes do regulamento, Grupos A a F
- **AND** cita o regulamento da FPF, sem caminhos de arquivos do projeto

#### Scenario: Formato da final
- **WHEN** a Fase Final é exibida com os dados iniciais
- **THEN** a página informa que o formato, jogo único ou ida e volta, será confirmado pela FPF
- **AND** explica que, em ida e volta, é campeão quem somar mais pontos nos dois jogos e que, com pontos iguais, a decisão é nos pênaltis, sem citar saldo de gols

#### Scenario: Só a final pendente
- **WHEN** todos os jogos das quartas e das semifinais estão na tabela, e nenhum da Fase Final
- **THEN** a seção mostra só a Fase Final, e a origem de cada finalista é entendida sem conhecer os Grupos E e F

#### Scenario: Fase definida
- **WHEN** os quatro jogos das quartas de final estão na tabela
- **THEN** eles aparecem na lista de jogos, e a seção mostra só Semifinal e Fase Final

#### Scenario: Fase definida em parte
- **WHEN** só dois dos quatro jogos das quartas de final estão na tabela
- **THEN** eles aparecem na lista, e a seção continua mostrando os quatro confrontos previstos, com o aviso de que os já definidos estão na lista de jogos

#### Scenario: Final sem formato confirmado
- **WHEN** um jogo da Fase Final está na tabela, mas o regulamento armazenado ainda traz o formato a confirmar
- **THEN** ele aparece na lista, e a Fase Final continua na seção

#### Scenario: Final em ida e volta
- **WHEN** o regulamento armazenado define a final em dois jogos, e só a ida está na tabela
- **THEN** a Fase Final continua na seção, e deixa de aparecer quando a volta também estiver na tabela

#### Scenario: Tudo definido
- **WHEN** o formato da final está definido e todas as fases têm os seus jogos na tabela
- **THEN** a seção e o acesso a ela não aparecem

#### Scenario: Com filtro
- **WHEN** o visitante filtra pelo clube Santos
- **THEN** a seção continua igual, e a quantidade de jogos encontrados não a inclui

#### Scenario: Regulamento sem o mata-mata
- **WHEN** o regulamento armazenado não traz os confrontos do mata-mata, ou a tabela de jogos não foi carregada
- **THEN** a seção não aparece, e o restante da página não muda

### Requirement: Acesso ao mata-mata
Quando a seção "Mata-mata" existir, a página DEVE (MUST) oferecer, antes da lista de jogos, o botão "Ver mata-mata", que leva à seção e move o foco para o título dela, inclusive pelo teclado e com filtros aplicados.

#### Scenario: Botão
- **WHEN** o visitante aciona "Ver mata-mata"
- **THEN** o título "Mata-mata" fica visível e recebe o foco, e o endereço da página não muda

#### Scenario: Celular
- **WHEN** a página é aberta em uma tela de 360 px
- **THEN** o botão, os confrontos e as regras ficam visíveis, sem rolagem horizontal da página
