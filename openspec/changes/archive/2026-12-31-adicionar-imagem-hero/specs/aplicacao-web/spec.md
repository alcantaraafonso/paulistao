# Spec Delta

## ADDED Requirements

### Requirement: Cor do cabeçalho
O cabeçalho, em todas as páginas, e a apresentação do campeonato, na página inicial, DEVEM (MUST) usar um degradê em tons de azul, em harmonia com a imagem do campeonato. Os textos sobre ele DEVEM (MUST) ter, em qualquer ponto do degradê, contraste de pelo menos 4,5 para 1, e o indicador de foco, de pelo menos 3 para 1.

#### Scenario: Página inicial
- **WHEN** o visitante abre `/`
- **THEN** o cabeçalho e a apresentação do campeonato aparecem em degradê, com os mesmos tons de azul

#### Scenario: Demais páginas
- **WHEN** o visitante abre `/jogos`
- **THEN** o cabeçalho aparece com o mesmo degradê da página inicial

#### Scenario: Legibilidade
- **WHEN** o menu, o título, a rodada e os números são exibidos
- **THEN** cada texto tem contraste de pelo menos 4,5 para 1 com o tom mais claro do degradê
