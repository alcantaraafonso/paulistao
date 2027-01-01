# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). Situação atual:

- `btn-primary` é o vermelho da marca e aparece em todas as áreas. "Excluir" e "Excluir a conta" usam `btn-outline-danger`, também vermelho.
- O projeto importa só o CSS do Bootstrap, sem o JavaScript dele.
- O resultado da última gravação fica em `rascunho.ts`, e só o simulador o mostra. A confirmação some na primeira mudança de placar.
- O passador fica acima dos jogos e não move o foco. "Ir para a rodada X" fica depois deles e leva ao título da rodada.

## Goals / Non-Goals

**Goals:**

- Uma ação principal por bloco, e um só controle para trocar de rodada.
- Reservar o vermelho para erros e exclusões.

**Non-Goals:**

- Uma central de avisos para todo o portal.

## Decisions

### 1. Bloco de salvar

```
Nome da simulação
[ Simulação de 01/01/2027          ] [ Salvar alterações ]
Há alterações não salvas.                  Nova simulação
```

- Em telas com menos de 576 px, o botão de salvar fica abaixo do campo, e "Nova simulação", abaixo da situação.
- O botão é "Salvar" em uma simulação nova e "Salvar alterações" com uma aberta. A linha da situação e "Nova simulação" só existem com uma aberta.
- A linha da situação deixa de repetir o nome, que já está no campo. Os textos atuais continuam, inclusive o que cita os placares incompletos.
- O link "Minhas simulações" fica na segunda linha, também em uma simulação nova, até a mudança `menu-da-conta`.
- "Salvando…" e "Aguardando a gravação…" continuam nos botões.
- O erro do nome e o aviso de que falta um placar completo aparecem abaixo da linha do campo. `CampoComErro` ganha a propriedade opcional `acao`, para o botão ao lado do campo, e `ajuda` passa a ser opcional: o limite de 60 caracteres aparece na mensagem de erro.

### 2. Sem "Salvar como nova"

`rascunho.salvar` perde a opção `comoNova`: cria quando não há simulação aberta e substitui quando há. Quem quiser uma variação começa uma simulação nova e informa os placares de novo. Se a simulação aberta tiver sido excluída em outro lugar, a ligação é desfeita, como hoje, e "Salvar" cria outra.

### 3. Aviso temporário

`components/Toast.tsx` usa as classes `toast` do Bootstrap e recebe o texto e a função de fechar. Ele não conhece simulações. O JavaScript do Bootstrap não é necessário.

- Fica em `Moldura.tsx`, para aparecer mesmo se a pessoa for a outra página antes da resposta. No canto inferior direito; em telas pequenas, na largura da tela.
- A região `role="status"` é um contêiner presente e visível desde a abertura da página, só com o texto do aviso: só assim o texto novo é anunciado. O `toast` do Bootstrap, que fica oculto sem a classe `show`, não pode ser essa região. "Fechar" fica fora dela. O aviso não recebe o foco ao aparecer.
- No HTML, vem entre o cabeçalho e o `<main>`, com posição fixa na tela. Assim, "Fechar" fica a poucos Shift+Tab do botão de salvar, e "Ir para o conteúdo" continua sendo o primeiro item.
- Some depois de 6 segundos ou pelo botão "Fechar". A contagem para enquanto o ponteiro ou o foco estiver nele e recomeça depois. Ao fechar com o foco dentro dele, o foco vai para o conteúdo da página.
- Nada se perde quando ele some: a linha da situação diz se há alterações e cita os incompletos, que têm também a borda vermelha.
- As falhas continuam na página, em `role="alert"`, até a próxima ação. Um aviso que some sozinho poderia deixar a pessoa achar que salvou.

Em `rascunho.ts`, a confirmação se separa da falha:

| Campo | Muda quando |
| --- | --- |
| `salva`: nome e incompletos | uma gravação dá certo; fica vazio ao fechar o aviso, ao vencer o tempo, ao começar outra gravação e ao desfazer a ligação |
| `falha` | uma gravação falha; fica vazio ao gravar, abrir, começar outra, desfazer a ligação ou atualizar os jogos. No 404, em que a própria falha desfaz a ligação, ela continua |

`podeTrocar` passa a usar `falha` para saber se a gravação que ele esperou falhou. `salva` não serve: ela também fica vazia quando o aviso fecha.

Assim, a confirmação continua à vista quando a pessoa muda um placar logo depois de salvar, começa outra simulação ou abre outra. O texto cita o nome da simulação salva, para não ser confundido com a que está na tela.

*Alternativa:* a biblioteca Toastify. Traria uma dependência e um segundo padrão visual para uma só mensagem.

### 4. Passador depois dos jogos

O passador ocupa o lugar de "Ir para a rodada X", logo depois dos campos e antes de "Limpar esta rodada". O título da rodada e a contagem de placares continuam acima dos jogos.

| Ação | O que acontece |
| --- | --- |
| Setas | a página vai ao título da nova rodada, que recebe o foco, como fazia "Ir para a rodada X" |
| Lista de rodadas | a rodada muda, e a página e o foco ficam onde estão. A lista mostra a rodada escolhida, e a contagem é anunciada |
| Seta indisponível, na primeira ou na última | nada muda |

Sem ir ao título, quem avança depois de 8 jogos cairia no fim da rodada seguinte. Na lista, alguns navegadores trocam a opção a cada tecla de seta: mover o foco impediria de passar da primeira, e mover só a página deixaria o foco fora da vista.

Com uma única rodada a simular, o passador continua oculto.

*Alternativa:* passador acima e abaixo dos jogos. Repetiria o controle, que é o que se quer evitar.

### 5. Cores e campos

- `btn-primary` passa a usar `#0000a8`, com `#000085` ao passar o ponteiro e ao acionar, tons dos degradês do portal. Com o texto branco, o contraste passa de 10 para 1.
- A regra vale em um só lugar do `estilo.css`. Nenhuma página escolhe a cor do seu botão. Saem a variável `--vermelho-escuro`, que fica sem uso, e a menção à etiqueta no comentário sobre a tabela simulada.
- Continuam vermelhos: erros, a borda do placar incompleto, os botões de excluir, a faixa do cabeçalho e da chamada do simulador, os links sob o ponteiro e a zona de rebaixamento.
- `.form-control` e `.form-select` recebem a borda e o fundo que hoje só `.gols` e o passador têm, e as regras repetidas saem. A regra inclui `:focus`, pois o Bootstrap volta ao fundo da página quando o campo recebe o foco. A borda de erro continua prevalecendo. Isso muda também os filtros de Jogos e a escolha de rodada da Classificação.

## Risks / Trade-offs

- [Trocar várias rodadas com as setas exige descer a página a cada vez] → A lista vai direto a qualquer rodada.
- [Quem usa a lista no celular continua no fim dos jogos] → É o preço de não perder o foco do teclado. As setas vão ao título.
- [O aviso cobre parte da página por alguns segundos] → Tem botão de fechar, e o bloco de salvar fica no alto.
- [Quem usava "Salvar como nova" perde a função] → Ela foi publicada no mesmo dia. As simulações já salvas não mudam.
