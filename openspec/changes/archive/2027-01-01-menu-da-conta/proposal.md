# Proposal

## Why

"Minha conta" ocupa o cabeçalho sem dizer quem entrou, e chegar às simulações salvas exige passar pelo simulador ou pela página da conta. Um menu reúne o que é do visitante em um só lugar.

## What Changes

- Trocar o link "Minha conta" do cabeçalho pelo botão "Olá, <nome>", que abre um menu com "Minha conta", "Minhas simulações" e "Sair".
- "Sair" leva a "Minha conta" e encerra a sessão lá, com as regras e mensagens que já existem.
- Avisar, ao sair, se uma simulação que estava sendo salva não foi salva.
- Usar como nome o começo do e-mail. Nada novo é pedido nem guardado.
- Retirar o link "Minhas simulações" do bloco de salvar do simulador e colocá-lo na mensagem de limite de simulações, que manda excluir uma.
- Informar na página de privacidade que o começo do e-mail aparece no cabeçalho para quem entrou.

### Fora desta mudança

- Guardar um nome escolhido pelo visitante ou pedir o nome ao Google.
- Foto no cabeçalho.
- Mudar o menu das sete áreas.

Vem depois da mudança `simplificar-simulador`, que reorganiza o bloco de onde sai o link.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `conta`: o acesso à conta no cabeçalho passa a ser um menu, com a saída, e a privacidade cita o começo do e-mail.
- `simulacoes-salvas`: muda o caminho até a lista.

## Impact

- **Cliente:** `AcessoConta.tsx`, `conta.tsx`, `SalvarSimulacao.tsx`, `MinhaConta.tsx`, `Privacidade.tsx`, `formatacao.ts`, `estilo.css` e um componente novo, `MenuDaConta.tsx`.
- **Servidor, API e banco:** sem mudança.
- **Dependências:** nenhuma nova.
- **Documentos:** `docs/PRD.md` e `CLAUDE.md`.
