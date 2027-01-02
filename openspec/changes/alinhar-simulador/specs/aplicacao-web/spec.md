# Spec Delta

## MODIFIED Requirements

### Requirement: Aparência dos botões e dos campos
Os botões principais DEVEM (MUST) ser azuis, em um tom dos degradês do portal, em todas as páginas. O vermelho, nos botões, indica exclusão ou a limpeza de placares informados. Campos e listas de escolha têm fundo branco e borda com contraste de pelo menos 3 para 1, e os textos dos botões, de pelo menos 4,5 para 1.

#### Scenario: Ação principal
- **WHEN** o visitante vê "Salvar alterações", "Entrar" ou "Abrir"
- **THEN** o botão é azul

#### Scenario: Exclusão
- **WHEN** o visitante vê "Excluir" ou "Excluir a conta"
- **THEN** o botão é vermelho e diferente do principal

#### Scenario: Limpeza de placares
- **WHEN** o visitante vê "Limpar resultados" ou "Limpar todas as rodadas"
- **THEN** o botão é vermelho, como o de excluir, e "Limpar filtros", em Jogos, continua neutro

#### Scenario: Campo com erro
- **WHEN** um campo tem erro
- **THEN** a borda vermelha prevalece sobre a borda comum, e o erro também é informado em texto
