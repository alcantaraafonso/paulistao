# Design

## Context

Motivação e escopo: `proposal.md`.

- A imagem original tem 1166 x 586 px (proporção de quase 2 para 1), 243 kB, com a marca centralizada em cerca de 75% da largura, sobre fundo azul.
- O hero (`Hero`, em `src/client/pages/Inicio.tsx`) é uma única coluna de texto branco sobre `#141414`. Ele é exibido em todos os estados da página, e sua altura varia: cresce com o aviso de resultados pendentes e diminui sem jogos carregados.
- Arquivos estáticos ficam em `src/client/public/` e são servidos na raiz.

## Goals / Non-Goals

**Goals:** encaixar a imagem sem perder a legibilidade dos dados.

**Non-Goals:** criar um componente de imagem reutilizável ou gerar versões do arquivo por tamanho de tela.

## Decisions

### 1. Marca recortada sobre um degradê em CSS

A imagem tem um degradê próprio, e sobre qualquer cor única sua borda ficaria visível. Por isso só a marca é usada, com fundo transparente, e o degradê é recriado em CSS no hero inteiro. A marca fica ao lado do texto e mantém formas e cores.

*Alternativas:* a imagem inteira como cartão, descartada pelo usuário na prévia por não combinar com o fundo; ou a imagem como fundo do hero, descartada porque o texto grande do centro ficaria atrás do título.

### 2. Grid do Bootstrap

O hero passa a ter duas colunas a partir de `lg` (992 px): `col-lg-7` para o texto e `col-lg-5` para a imagem, alinhadas ao centro. São as mesmas proporções do conteúdo abaixo. Em telas menores, a imagem vem primeiro, com `order-first`; no HTML, o título continua antes dela.

Entre 576 e 991 px, a imagem tem largura máxima de 480 px, para não empurrar os jogos para baixo.

### 3. Proporção e falha

`width` e `height` no elemento, com `img-fluid`, reservam o espaço e mantêm a proporção. Se a imagem falhar, a coluna deixa de ser exibida e o texto ocupa a largura toda, com o mesmo tratamento por `onError` já usado em `Escudo.tsx`.

### 4. Imagem decorativa

`alt=""`: o título ao lado já diz "Campeonato Paulista 2027", e repetir a marca só aumentaria a leitura.

### 5. Arquivo

`marca-paulistao-2027.png` (872 x 103 px, 22 kB) já está pronto na pasta desta mudança e vai para `src/client/public/`. Foi gerado de `fontes/paulistao_2027.png`: o canal vermelho é zero em todo o fundo azul e máximo na marca, branca e coral, então serviu de opacidade. O original não muda, e a marca não faz parte do seed.

### 6. Degradê do cabeçalho e do hero

Tons medidos na imagem: `#0000f2` (claro), `#000085` (escuro) e `#001e45` (azul-petróleo).

```css
.topo {
  background: linear-gradient(100deg, #000085, #0000d0 38%, #000080 72%, #001e45);
}
.hero {
  background:
    radial-gradient(55% 95% at 30% 0%, #0000f2, #0000f200),
    radial-gradient(38% 75% at 100% 100%, #0001f8, #0001f800),
    radial-gradient(55% 110% at 92% 12%, #001e45, #001e4500),
    linear-gradient(100deg, #000085, #0000a8);
}
```

No tom mais claro (`#0001f8`), o contraste é de 8,9 com o branco e de 5,5 com o cinza do menu e dos números. O indicador de foco atual (`#257de0`) não chega a 3 nos tons claros: no cabeçalho, ele passa a ser branco.

O vermelho continua na faixa do cabeçalho e nos botões, e o cinza-claro, no fundo da página. O portal se afasta do preto do protótipo por decisão do usuário; o protótipo não muda.

## Risks / Trade-offs

- [O degradê muda de forma com a proporção do hero, sobretudo no celular] → As medidas são relativas ao tamanho do hero, e a prévia foi conferida em 1240 e 360 px.
- [A marca aparece também em texto no cabeçalho, "Paulistão 2027"] → Repetição aceita; mudar o cabeçalho está fora do escopo.
- [Direitos de uso não registrados] → Confirmar antes de publicar o portal.
