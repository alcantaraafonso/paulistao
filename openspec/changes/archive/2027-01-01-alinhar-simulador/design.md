# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). Situação atual:

- A rodada fica em uma coluna `col-xl-5`. A partir de 1200 px de tela, ela divide a linha com a classificação simulada e tem cerca de 450 px. Abaixo disso, ocupa a largura toda.
- O bloco de salvar fica acima dessa linha, com largura máxima de 44 rem. O passador tem máxima de 30 rem.
- `.campo-com-acao` já põe um campo e um botão lado a lado e, abaixo de 576 px, um sobre o outro.
- `Toast.tsx` mostra a confirmação a partir de `salva`, em `rascunho.ts`. "Nada foi salvo: informe ao menos…" é um `alert` fixo no formulário.

## Goals / Non-Goals

**Goals:**

- Uma só largura para tudo o que pertence à rodada e à simulação, definida pelo grid do Bootstrap.
- Um só lugar no código que conhece a biblioteca de avisos.

**Non-Goals:**

- Mudar a ordem dos blocos ou a largura da classificação simulada.

## Decisions

### 1. Disposição

```
Nome da simulação
[ Simulação de 01/01/2027   ] [ Salvar alterações ]
Há alterações não salvas.       [ Nova simulação ]

Rodada 1
[ jogos da rodada ................................ ]
[ ‹ ] [ Rodada 1 (3 de 8) v ] [ › ] [ Limpar resultados ]
[           Limpar todas as rodadas              ]
```

- O bloco de salvar entra em uma linha do grid, em uma coluna `col-xl-5`, e perde a largura máxima. Assim, as duas larguras vêm da mesma classe, sem medida repetida no CSS. Os avisos de falha ao salvar, que fazem parte do bloco, seguem a mesma largura.
- O passador perde a largura máxima e a margem própria, que passa para a linha que o contém.
- `.campo-com-acao` passa a se chamar `.linha-com-acao` e serve às duas linhas. No celular, os botões dela passam a ocupar a largura toda.
- "Limpar todas as rodadas" ocupa a linha de baixo inteira.
- Com uma única rodada a simular, o passador não aparece, e "Limpar resultados" ocupa a linha sozinho.

*Alternativa:* mover o bloco de salvar para dentro da coluna da rodada. A classificação simulada subiria e ficaria ao lado do nome da simulação, e os avisos gerais, entre os dois, teriam de mudar de lugar.

### 2. Espaço do passador

Medido no navegador em 1200 px e 1240 px, o passador fica com 287 px ao lado de "Limpar resultados". Com os espaços atuais, sobra 1 px para o texto "Rodada 8 (8 de 8)", e uma fonte um pouco mais larga o cortaria. O passador passa a ter intervalo de 0,25 rem entre os itens, e a lista, margem interna menor. A folga sobe para cerca de 20 px. As setas continuam com 44 px.

### 3. Vermelho dos botões

- Os dois botões de limpar usam `btn-outline-danger`, com contorno vermelho, como "Excluir". Um botão todo vermelho chamaria mais atenção do que "Salvar".
- O vermelho do Bootstrap (`#dc3545`) tem contraste de cerca de 4 para 1 sobre o fundo da página, abaixo dos 4,5 que a spec exige. `btn-outline-danger` passa a usar `--vermelho`, com cerca de 5 para 1. A regra fica em um só lugar do `estilo.css`, como a de `btn-primary`, e vale também para "Excluir" e "Excluir a conta".
- "Limpar resultados" continua indisponível, com a cor atenuada, enquanto a rodada não tem placares.

### 4. Avisos temporários com react-toastify

Escolha do dono do projeto. Ela substitui a decisão de `simplificar-simulador`, que usava um componente próprio.

- `avisos.ts` expõe `avisar.sucesso(texto)`, `avisar.erro(texto)` e `avisar.limpar()`. `AvisosTemporarios.tsx` monta o contêiner em `Moldura.tsx`, no lugar de `ConfirmacaoDaSimulacao`, entre o cabeçalho e o conteúdo. Nenhum outro arquivo importa a biblioteca, salvo `main.tsx`, com o CSS dela antes de `estilo.css`.
- Usa a entrada `react-toastify/unstyled`, que não insere CSS na página durante a execução.
- Fica no canto inferior direito e some em 6 segundos, como hoje.

O comportamento padrão não atende às specs em alguns pontos. Os ajustes foram testados no navegador, em uma página separada:

| Padrão da biblioteca | Ajuste |
| --- | --- |
| Verde e vermelho claros, com contraste de 2,6 e 3,8 para 1 no texto branco | Verde `#0a7d2c`, já usado na zona de classificação (5,3), e `--vermelho` (5,9) |
| A contagem para só com o ponteiro e é retomada ao fim da animação de entrada e ao voltar à janela, mesmo com ele no aviso | `pauseOnHover` e `pauseOnFocusLoss` desligados. Uma só função decide: para com o mouse ou com o foco do teclado no aviso, desde a entrada, e em outra janela |
| Um toque no aviso o prende na tela, porque o navegador mantém o `:hover` depois dele | O `:hover` só conta quando o último ponteiro no aviso não foi um toque. Um clique também não prende |
| Ao fechar, o foco se perde, e Esc não fecha: só retoma a contagem | "Fechar", com botão próprio, e Esc dispensam o aviso e levam o foco ao conteúdo |
| Textos em inglês para leitores de tela | Região "Avisos", sem barra de progresso |
| Avisos se acumulam | Acionar "Salvar" ou mostrar outro aviso dispensa o anterior, para um verde antigo não ficar ao lado de uma falha |
| Todo aviso é lido com urgência (`alert`) | `status` no verde e `alert` no vermelho |

### 5. Quem dispara os avisos

- O formulário chama `avisar.erro` ao tentar salvar sem placar completo. O estado `faltouPlacar` e o `alert` fixo saem. Com o nome também inválido, aparecem os dois: o erro no campo, que recebe o foco, e o aviso.
- `rascunho.salvar` passa a informar se a gravação deu certo, e quem a pediu chama `avisar.sucesso`. Como o contêiner fica na moldura, o aviso aparece mesmo que a pessoa já esteja em outra página. `salva` e `fecharConfirmacao` saem de `rascunho.ts`, que continua sem conhecer a interface.
- Sair da conta, excluir a conta e excluir a simulação aberta chamam `avisar.limpar`, nas páginas, junto de `rascunho.desligar`. Sem isso, o aviso verde ficaria ao lado de "As simulações salvas foram excluídas". Excluir outra simulação não tira o aviso.
- A falha continua em `rascunho.ts`, pois precisa resistir à troca de página.

## Risks / Trade-offs

- ["Limpar resultados" não diz que vale só para a rodada, e a página também tem "Resultados oficiais"] → O botão fica ao lado da rodada escolhida, os resultados oficiais não têm campos nem podem ser apagados, e "Limpar todas as rodadas" aparece quando há placares em outra.
- [O botão vermelho fica ao lado da seta de avançar, e um clique errado apaga a rodada sem confirmação] → A confirmação não existe hoje e fica fora desta mudança. Se a simulação estiver salva, a versão da conta não muda.
- [O nome da simulação tem menos espaço] → Cabem cerca de 30 caracteres à vista a partir de 1200 px. Nomes maiores rolam dentro do campo, até o limite de 60.
- [O aviso vermelho some, e quem não o viu pode achar que salvou] → Ele é anunciado com urgência, dura 6 segundos, e o bloco não passa a mostrar "Salvar alterações" nem a situação da simulação. Os placares continuam nos campos.
- [A confirmação não cita os placares incompletos] → A situação da simulação, no bloco de salvar, diz quantos ficaram de fora, e os campos têm borda vermelha.
- [A biblioteca usa o fim das animações para fechar o aviso] → Nenhum estilo do portal pode desligar essas animações. Com a opção de movimento reduzido do sistema, o aviso fechou normalmente no teste.
