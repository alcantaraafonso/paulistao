# Proposal

## Why

A página inicial mostra a pontuação de quatro clubes e oferece o link "Ver ranking completo", que hoje leva a uma área em construção. Os 19 clubes paulistas da fonte já estão no banco, e a seção 5.7 do PRD pede a página do ranking.

## What Changes

- Criar a página `/ranking`, com uma tabela dos clubes paulistas: posição em São Paulo, clube, pontos, posição no Brasil e variação no ranking nacional em relação a 2026.
- Destacar os clubes que disputam o Paulistão 2027, com legenda.
- Identificar o que a fonte não informa: posições e variação de quatro clubes e a pontuação de três participantes.
- Informar que a pontuação é da CBF, com as datas, e que a FPF não publica um ranking próprio.
- Criar a rota `GET /api/ranking`.

### Fora desta mudança

- Link para a página de cada clube: a área Clubes ainda não existe.
- Ranking das federações e ranking de títulos, que estão na fonte, mas não no PRD.
- Gráfico do ranking completo: o PRD o pede só na página inicial, onde já existe.
- Ordenação e filtros: são 19 linhas, e o PRD não os pede.

## Capabilities

### New Capabilities

- `ranking`: consulta do ranking dos clubes paulistas, com destaque para os participantes, dados ausentes e origem da pontuação.

### Modified Capabilities

Nenhuma.

## Impact

- **API:** nova rota `GET /api/ranking`.
- **Servidor:** novo serviço; o repositório de ranking, já usado pela página inicial, ganha duas consultas.
- **Interface:** nova página; o cabeçalho com abreviação, hoje dentro da tabela de classificação, vira um componente comum. A Classificação não muda de aparência.
- **Banco e carga:** sem mudança.
- **Dependências:** nenhuma nova.
- **Documentação:** `README.md`. O escopo do ranking já está no `CLAUDE.md`.
