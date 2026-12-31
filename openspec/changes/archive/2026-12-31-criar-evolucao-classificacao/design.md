# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). A página recebe de `GET /api/classificacao` os clubes, `rodadaInicial`, `fontes` e, em `rodadas`, o `tipo`, os `jogosPendentes` e as linhas de cada rodada, com `posicao` e `posicaoFim`. Antes da estreia, `rodadas` traz um único item com `rodada` nula. O `BarChart` define o padrão dos gráficos do portal.

## Goals / Non-Goals

**Goals:**

- Usar somente os dados que a página já tem, sem nova consulta.
- Manter o gráfico de linhas independente de clubes e posições.

**Non-Goals:**

- Guardar a escolha dos clubes entre visitas.

## Decisions

### 1. Arquivos

- `components/LineChart.tsx`: linhas do Chart.js, configuradas por props:
  - `titulo`: descrição do gráfico para leitores de tela (`role="img"` com `aria-label`);
  - `rotulos`: textos do eixo horizontal;
  - `series`: nome, valores que podem ser nulos e, nas séries em destaque, `destaque` com cor e marcador;
  - `eixo`: mínimo, máximo e sentido do eixo vertical;
  - `formatar`: texto de cada valor, no eixo e na dica.

  Séries sem `destaque` ficam em cinza, por baixo e fora da dica. O componente registra só os módulos usados, destrói a instância ao desmontar e desliga a animação, como o `BarChart`.
- `client/evolucao.ts`: funções puras que montam as séries e trocam os destaques, com teste ao lado.
- `components/EvolucaoClassificacao.tsx`: guarda os destaques e mostra os botões, o gráfico, os textos e a tabela de posições em `<details>`. As séries só são remontadas quando os dados ou os destaques mudam, para que a troca da rodada não recrie o gráfico.
- `components/Origem.tsx`: a linha de fonte e datas, hoje dentro de `pages/Classificacao.tsx`, passa a servir também à evolução.

*Alternativa:* ampliar o `BarChart`. São formas com opções diferentes, e o componente ficaria cheio de condições.

### 2. Eixo com todas as rodadas até a última disponível

O eixo vai da rodada 1 à última com dados. Rodadas sem dados ficam nulas e interrompem a linha. Listar só as disponíveis, como no protótipo, poria a rodada 8 ao lado da 3 e sugeriria uma sequência que não existiu. Todo valor tem marcador, para que uma rodada isolada não desapareça.

### 3. Destaques

- Há três lugares, cada um com cor e marcador fixos: círculo, quadrado e triângulo. O clube mantém os do seu lugar enquanto estiver escolhido.
- Cada clube é um botão com `aria-pressed`, que repete a cor e o marcador e serve de legenda.
- Começam em destaque os três primeiros da `rodadaInicial`. O novo clube ocupa o primeiro lugar livre ou, sem lugar livre, o terceiro, como no protótipo.
- As três cores são escolhidas na implementação e conferidas com o validador da skill `dataviz`.
- A dica do gráfico lista só os clubes em destaque; a tabela traz todos.

*Alternativa:* o nome dos clubes no fim das linhas, como no protótipo. Ocupa muito espaço em 360 px e se sobrepõe nos empates.

### 4. Empates pendentes

O gráfico usa `posicao`, a primeira da faixa, e um texto informa isso quando houver empate. A tabela mostra a faixa inteira, como "3º–4º". Os clubes empatados não são deslocados no gráfico, porque isso mostraria posições que eles não têm.

### 5. Origem e rodadas incompletas

- Um texto informa quais rodadas são publicadas e que as demais são calculadas. Havendo alguma publicada, a seção mostra a fonte `classificacaoPublicada`. As fontes dos jogos e do regulamento já aparecem sempre junto da tabela de classificação e não se repetem.
- Uma rodada calculada com `jogosPendentes` maior que zero recebe um asterisco no rótulo, como "R8*", no eixo e na tabela. Um texto informa quantos jogos faltam até cada uma.
- Rodadas publicadas não recebem asterisco: a posição é a oficial, mesmo que os resultados ainda não tenham sido carregados.

### 6. Tabela de posições

Uma linha por clube e uma coluna por rodada, dentro da área `.rolagem`, que já rola pelo teclado. Usa uma classe própria, que fixa só a coluna do clube: `.classificacao` fixa as duas primeiras.

## Risks / Trade-offs

- [16 linhas ficam densas em 360 px] → Só os destacados têm cor, e a tabela traz os mesmos dados.
- [Clubes empatados se sobrepõem no gráfico, sobretudo na rodada 1, enquanto as fontes não trouxerem cartões] → O texto explica o empate, e a tabela mostra a faixa. A verificação inclui uma rodada 1 com muitos empates.
- [Um jogo adiado deixa com asterisco a sua rodada e todas as seguintes até ser realizado] → É o que ocorre com a classificação; o texto informa quantos jogos faltam.
- [O arquivo JavaScript já passa de 500 kB] → Registrar o aumento. A separação por página, se necessária, será uma mudança própria.
- [Não há resultados reais] → Conferir com bancos temporários, fora do repositório e do banco padrão.

## Migration Plan

Sem migration e sem nova carga. Para voltar atrás, reverter o commit.
