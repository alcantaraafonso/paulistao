# Proposal

## Why

A tabela mostra a situação de uma rodada, mas não a trajetória dos clubes. A seção 5.3 do PRD pede um gráfico com a evolução da posição de cada clube ao longo da competição.

## What Changes

- Acrescentar à página `/classificacao` a seção "Evolução da classificação", com:
  - gráfico de linhas com a posição dos 16 clubes em cada rodada;
  - destaque para até três clubes, escolhidos pelo visitante, com cor e marcador próprios;
  - tabela com as mesmas posições;
  - indicação das rodadas publicadas pela FPF, com a fonte, e das rodadas incompletas.
- Criar um componente reutilizável de gráfico de linhas.
- Atualizar o `CLAUDE.md`: escopo da Classificação, que hoje não cita o gráfico, seção de gráficos e estrutura de pastas.

**Depende de `criar-classificacao`**, já implementada e arquivada: ela criou a página, a API e a spec `classificacao`.

### Fora desta mudança

- Mudanças no cálculo ou na API da classificação.
- Evolução em pontos ou outras estatísticas, que pertencem às Análises.
- Separação do JavaScript por página.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `classificacao`: novos requisitos de evolução das posições, clubes em destaque, e origem e rodadas incompletas na evolução.

## Impact

- **Interface:** novos componentes de evolução e de gráfico de linhas; nova seção em `pages/Classificacao.tsx`, de onde a linha de fonte e datas passa para um componente próprio.
- **API, servidor e banco:** sem mudança. `GET /api/classificacao` já entrega todas as rodadas.
- **Dependências:** nenhuma nova. Usa o Chart.js já instalado.
- **Documentação:** `CLAUDE.md`.
