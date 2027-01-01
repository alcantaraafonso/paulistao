# Proposal

## Why

O bloco de salvar do simulador tem botões demais e mal distribuídos, e há dois controles para trocar de rodada. O vermelho dos botões principais também é a cor dos erros e das exclusões, e dá a impressão de que algo falhou.

## What Changes

- Retirar "Salvar como nova". Com uma simulação aberta, resta "Salvar alterações".
- Reorganizar o bloco: o nome e o botão de salvar na mesma linha; abaixo, a situação da simulação e "Nova simulação".
- Mostrar a confirmação de que salvou em um aviso temporário (toast), com o visual do Bootstrap. Os erros continuam fixos na página.
- Retirar "Ir para a rodada X" e colocar o passador no lugar dele, depois dos jogos.
- Retirar a etiqueta "Simulação" ao lado de "Classificação simulada". O título e a borda tracejada continuam identificando a tabela.
- Trocar o vermelho dos botões principais pelo azul do cabeçalho, em todo o portal. O vermelho fica para erros, exclusões e detalhes da marca.
- Dar aos campos e às listas de escolha de todo o portal a borda escura e o fundo branco dos campos de gols.

### Fora desta mudança

- **Menu da conta no cabeçalho:** está na mudança `menu-da-conta`, a fazer depois desta. Até lá, o link "Minhas simulações" continua no simulador.
- Duplicar uma simulação salva.
- Mudar as cores dos gráficos, das zonas da classificação e do cabeçalho.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `simulador`: posição e comportamento do passador e identificação da tabela simulada.
- `simulacoes-salvas`: sai "Salvar como nova", e a confirmação passa a ser um aviso temporário.
- `aplicacao-web`: cor dos botões principais e aparência dos campos.

## Impact

- **Cliente:** `SalvarSimulacao.tsx`, `CampoComErro.tsx`, `PassadorDeRodadas.tsx`, `pages/Simulador.tsx`, `Moldura.tsx`, `rascunho.ts`, `estilo.css` e um componente novo, `Toast.tsx`.
- **Servidor, API e banco:** sem mudança.
- **Dependências:** nenhuma nova.
- **Documentos:** `docs/PRD.md` e `CLAUDE.md`.
