# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). Situação atual:

- O portal guarda só o e-mail e o identificador do Google. Quem entra com o código nunca informa um nome.
- `AcessoConta.tsx` mostra "Entrar" ou "Minha conta". Sair só é possível na página da conta, que espera a gravação em andamento e desfaz a ligação com a simulação aberta.
- O projeto importa só o CSS do Bootstrap.

## Goals / Non-Goals

**Goals:**

- Chegar às simulações e sair da conta a partir de qualquer página.
- Manter uma só regra de saída.

**Non-Goals:**

- Guardar mais dados do visitante.

## Decisions

### 1. Nome

`nomeDoEmail`, em `formatacao.ts`, devolve o texto antes do `@` e, se houver, antes do primeiro `+`: `maria.silva+portal@exemplo.com` vira "maria.silva". Se o `+` for o primeiro caractere, vale tudo antes do `@`. O texto não ganha maiúsculas nem troca de pontos por espaços: seria supor um nome.

Nomes longos são cortados com reticências só na tela. O nome inteiro continua disponível para leitores de tela.

*Alternativas:* um nome escolhido exigiria mudar o banco e a página de privacidade. O nome do Google só serviria a quem entra por lá.

### 2. Menu

`components/MenuDaConta.tsx` usa as classes `dropdown-menu` do Bootstrap, com o comportamento em React. O JavaScript do Bootstrap traria outra biblioteca para posicionar um menu que tem lugar fixo, alinhado à direita do cabeçalho.

- O botão tem `aria-expanded` e `aria-controls`. Os itens são links e um botão comuns, percorridos com Tab, sem `role="menu"`, que exigiria navegação própria por setas.
- Fecha ao escolher um link, ao acionar o botão de novo, com Esc, ao clicar fora, ao levar o foco a um elemento fora dele e ao mudar de página. Com Esc, o foco volta ao botão.
- Perder o foco sem destino conhecido não fecha o menu: no Safari, clicar em um botão não lhe dá o foco, e o menu fecharia antes do clique em "Sair".
- Ao escolher o link da página atual, o menu fecha, e o foco volta ao botão.
- O item da página atual tem `aria-current`.
- Com o menu fechado, os itens não são alcançáveis pelo teclado.
- As regras de `estilo.css` para `.acesso a` e `.topo a:focus-visible`, com texto e contorno brancos, passam a valer só para o que fica sobre o azul: "Entrar" e o botão "Olá". Os itens, sobre fundo branco, usam texto escuro e o contorno azul das demais páginas.

"Entrar", o carregamento e a falha na consulta continuam como hoje em `AcessoConta.tsx`.

### 3. Sair

"Sair", no menu, registra o pedido em `ProvedorDaConta` e abre `/conta`. A página consome o pedido uma única vez e executa a mesma ação do seu botão "Sair".

Assim, tudo o que a página já faz continua valendo, sem repetir regras no menu:

- Ao ir para `/conta`, o simulador e a lista saem da tela: uma abertura em andamento é cancelada, e nenhuma gravação nova começa durante a saída.
- A saída espera a gravação em andamento e mostra "Aguardando a gravação…".
- Sair e excluir a conta não acontecem ao mesmo tempo, pois usam a mesma trava da página.
- A falha e a confirmação ficam fixas na página, com o foco no lugar que já têm hoje.

O pedido não vai no endereço nem no histórico: recarregar a página ou voltar a ela encerraria a sessão outra vez. Se a pessoa já estiver em `/conta`, a saída começa ali mesmo. Sem sessão ou com falha na consulta, o pedido é descartado.

**Gravação que falha durante a saída.** Hoje, desfazer a ligação apaga a falha, e a pessoa não fica sabendo. Com a saída a um clique do simulador, isso fica mais provável. A mensagem passa a dizer: "Você saiu da conta neste navegador. A simulação não foi salva, e os placares continuam no simulador." O mesmo vale para o botão da página.

"Sair" e "Minhas simulações" continuam também em "Minha conta".

*Alternativa:* sair sem mudar de página. Exigiria impedir "Abrir" e "Salvar" durante a saída, dividir a trava da exclusão entre o menu e a página e decidir o que fazer se o menu fosse fechado na espera. É muito para evitar uma troca de página.

### 4. Simulador

O link "Minhas simulações" sai do bloco de salvar. A mensagem do limite de 50, que orienta a excluir uma, ganha esse link. Com o login desativado e uma sessão ainda válida, o menu aparece do mesmo jeito, e a lista continua acessível.

## Risks / Trade-offs

- [O começo do e-mail aparece em todas as páginas, à vista de quem estiver perto] → Antes, só em "Minha conta". É só o começo, só para quem entrou, e a página de privacidade informa.
- [O começo do e-mail pode não parecer um nome, como "contato" ou "m.s1985"] → É o preço de não guardar mais um dado. Um nome escolhido pode vir em outra mudança.
