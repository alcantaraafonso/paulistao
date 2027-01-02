# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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

#### Scenario: Limpar todas
- **WHEN** há placares em mais de uma rodada, e o visitante aciona "Limpar todas as rodadas"
- **THEN** a página pede confirmação e, só se ela for dada, esvazia todos os campos

#### Scenario: Jogo em andamento
- **WHEN** um jogo da rodada está em andamento com placar parcial registrado
- **THEN** ele aparece como "Em andamento" e pode ser simulado, e o placar parcial não preenche os campos nem entra na conta

#### Scenario: Jogo adiado
- **WHEN** a rodada escolhida tem um jogo adiado
- **THEN** ele aparece como "Adiado", tem campos de placar e entra na conta se os dois forem preenchidos
