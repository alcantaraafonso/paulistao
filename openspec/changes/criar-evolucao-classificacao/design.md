# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). Depois de `criar-classificacao`, a página recebe de `GET /api/classificacao` os clubes, `rodadaInicial` e, em `rodadas`, as linhas de cada rodada com `posicao` e `posicaoFim`. O `BarChart` define o padrão dos gráficos do portal.

## Goals / Non-Goals

**Goals:**

- Usar somente os dados que a página já tem, sem nova consulta.
- Manter o gráfico de linhas independente de clubes e posições.

**Non-Goals:**

- Guardar a escolha dos clubes entre visitas.

## Decisions

### 1. Dois componentes

- `components/LineChart.tsx`: linhas do Chart.js por props: rótulos, séries (nome, valores que podem ser nulos e cor opcional), limites e sentido do eixo vertical. Registra só os módulos usados, destrói a instância ao desmontar e desliga a animação, como o `BarChart`.
- `components/EvolucaoClassificacao.tsx`: monta as séries, controla os destaques e mostra a tabela de posições em `<details>`.

*Alternativa:* ampliar o `BarChart`. São formas com opções diferentes, e o componente ficaria cheio de condições.

### 2. Eixo com todas as rodadas até a última disponível

O eixo vai da rodada 1 à última com dados. Rodadas sem dados ficam nulas e interrompem a linha. Listar só as disponíveis, como no protótipo, poria a rodada 8 ao lado da 3 e sugeriria uma sequência que não existiu.

### 3. Destaques

- Cada clube é um botão com `aria-pressed`, que também serve de legenda.
- Começam em destaque os três primeiros da `rodadaInicial`. O quarto escolhido substitui o terceiro, e um destaque pode ser retirado.
- A cor acompanha o clube enquanto ele estiver escolhido. Os demais ficam em cinza, sob os destacados.
- As três cores são escolhidas na implementação e conferidas com o validador da skill `dataviz`.
- A dica do gráfico lista só os clubes em destaque; a tabela traz todos.

### 4. Empates pendentes

O gráfico usa `posicao`, a primeira da faixa, e um texto informa isso quando houver empate. A tabela mostra a faixa inteira, como "3º–4º".

## Risks / Trade-offs

- [16 linhas ficam densas em 360 px] → Só os destacados têm cor, e a tabela traz os mesmos dados.
- [Clubes empatados se sobrepõem no gráfico] → O texto explica o empate, e a tabela mostra a faixa.
- [O arquivo JavaScript já passa de 500 kB] → Registrar o aumento. A separação por página, se necessária, será uma mudança própria.
- [Não há resultados reais] → Conferir com bancos temporários, fora do repositório e do banco padrão.

## Migration Plan

Sem migration e sem nova carga. Para voltar atrás, reverter o commit.
