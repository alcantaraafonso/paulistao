# Proposal

## Why

No simulador, o bloco de salvar, o passador e os botões de limpar têm larguras diferentes da lista de jogos da rodada, e a página parece desalinhada. "Limpar esta rodada" também apaga o que o visitante digitou com a mesma aparência de um botão comum.

O aviso "Nada foi salvo: informe ao menos um placar completo." fica fixo na página, embora a confirmação de que salvou já seja temporária.

## What Changes

- O campo "Nome da simulação" e o botão de salvar ocupam, juntos, a largura da coluna "Rodada".
- O passador e o botão de limpar ficam na mesma linha e ocupam, juntos, essa mesma largura.
- No celular, cada um desses itens ocupa a largura toda, um abaixo do outro.
- "Limpar esta rodada" passa a se chamar "Limpar resultados" e fica vermelho. Ele continua apagando só os placares da rodada escolhida.
- "Limpar todas as rodadas" também fica vermelho e vai para a linha de baixo, na largura da coluna. Continua aparecendo só quando há placares em outra rodada e pedindo confirmação.
- O vermelho dos botões de excluir e de limpar passa a ser o da marca, mais escuro que o atual, para o texto ter contraste suficiente sobre o fundo da página.
- Os avisos temporários passam a usar a biblioteca `react-toastify`, no lugar do componente próprio:
  - **verde**, ao salvar: "Simulação salva com sucesso"
  - **vermelho**, ao tentar salvar sem placar completo: "Nada foi salvo: informe ao menos um placar completo."
- A confirmação deixa de citar o nome da simulação e os placares incompletos. Os dois continuam à vista no bloco de salvar.

### Fora desta mudança

- O que cada botão faz, inclusive a falta de confirmação ao limpar uma só rodada.
- "Limpar filtros", em Jogos, que não apaga nada do visitante e continua neutro.
- As falhas da gravação, como sessão terminada, limite atingido e falta de conexão. Elas pedem uma ação do visitante, algumas com link ou botão, e continuam fixas na página, assim como o erro no nome.
- Usar os avisos temporários em outras páginas.
- O botão "Entrar para salvar", de quem não entrou na conta.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `simulador`: largura do bloco de salvar, do passador e dos botões de limpar, e nome do botão que limpa a rodada.
- `simulacoes-salvas`: textos e cores dos avisos temporários, e aviso temporário ao tentar salvar sem placar completo.
- `aplicacao-web`: o vermelho, nos botões, passa a indicar também a ação de limpar placares.

## Impact

- **Cliente:** `pages/Simulador.tsx`, `SalvarSimulacao.tsx`, `CampoComErro.tsx`, `PassadorDeRodadas.tsx`, `Moldura.tsx`, `rascunho.ts`, `main.tsx` e `estilo.css`, `pages/MinhaConta.tsx` e `pages/Simulacoes.tsx`, que dispensam o aviso de uma simulação que deixa de estar na conta, um componente novo, `AvisosTemporarios.tsx`, e um módulo novo, `avisos.ts`. Saem `Toast.tsx` e `ConfirmacaoDaSimulacao.tsx`. A cor nova também aparece em "Excluir" e "Excluir a conta".
- **Servidor, API e banco:** sem mudança.
- **Dependências:** `react-toastify` 11, com licença MIT e compatível com o React 19. Ela traz só a `clsx` e acrescenta cerca de 6 kB de JavaScript e 2,5 kB de CSS, comprimidos.
- **Documentos:** `CLAUDE.md`, na tabela de tecnologias, na descrição do simulador e na regra sobre o vermelho dos botões.
