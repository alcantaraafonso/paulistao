# Proposal

## Why

A tabela mostra a situação de uma rodada, mas não a trajetória dos clubes. A seção 5.3 do PRD pede um gráfico com a evolução da posição de cada clube ao longo da competição.

## What Changes

- Acrescentar à página `/classificacao` a seção "Evolução da classificação", com:
  - gráfico de linhas com a posição dos 16 clubes em cada rodada;
  - destaque para até três clubes, escolhidos pelo visitante;
  - tabela com as mesmas posições.
- Criar um componente reutilizável de gráfico de linhas.
- Incluir o gráfico no escopo da Classificação no `CLAUDE.md`, que hoje não o cita.

**Depende de `criar-classificacao`**, que deve ser implementada e arquivada antes: ela cria a página, a API e a spec `classificacao`.

### Fora desta mudança

- Mudanças no cálculo ou na API da classificação.
- Evolução em pontos ou outras estatísticas, que pertencem às Análises.
- Separação do JavaScript por página.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `classificacao`: novo requisito de evolução das posições.

## Impact

- **Interface:** novos componentes de evolução e de gráfico de linhas; nova seção em `pages/Classificacao.tsx`.
- **API, servidor e banco:** sem mudança. `GET /api/classificacao` já entrega todas as rodadas.
- **Dependências:** nenhuma nova. Usa o Chart.js já instalado.
- **Documentação:** `CLAUDE.md`.
