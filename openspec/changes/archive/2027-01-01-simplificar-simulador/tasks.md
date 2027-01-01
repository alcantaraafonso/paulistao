# Tasks

## 1. Base

- [x] 1.1 Em `rascunho.ts`, retirar `comoNova` e separar `salva` de `falha`, conforme a decisão 3; verificar com testes: cada linha da tabela, criar sem simulação aberta, substituir com uma aberta, confirmação mantida ao mudar um placar, começar outra e abrir outra, falha mantida no 404, `podeTrocar` depois de uma gravação que dá certo com o aviso já fechado, e os testes atuais de gravação, espera e falha
- [x] 1.2 Em `estilo.css`, aplicar as cores e os campos da decisão 5 e retirar as regras repetidas; verificar no navegador os botões principais, os de excluir, o do Google e os campos de cada página, com foco e com erro, e o contraste de 4,5 para 1 nos textos e de 3 para 1 na borda dos campos

## 2. Simulador

- [x] 2.1 Criar `Toast.tsx` e exibi-lo em `Moldura.tsx`; verificar no navegador: aparece ao salvar sem mover o foco, some em 6 segundos, a contagem para com o ponteiro e com o foco, "Fechar" alcançado pelo teclado a partir do botão de salvar dentro do tempo, "Ir para o conteúdo" ainda como primeiro item, duas gravações seguidas, saída para outra página antes da resposta, e nenhum aviso em caso de falha
- [x] 2.2 Reorganizar `SalvarSimulacao.tsx` e `CampoComErro.tsx` conforme as decisões 1 e 2; verificar no navegador: simulação nova e aberta, nome inválido, nenhum placar completo, incompletos, textos dos botões durante a gravação, link "Minhas simulações" na simulação nova e na aberta, 400, 401, 404, 409 e falha de rede, e a entrada por e-mail e por código, que usam o mesmo campo
- [x] 2.3 Mover o passador e retirar "Ir para a rodada X" e a etiqueta "Simulação", conforme a decisão 4; verificar no navegador: setas e lista, com ponteiro e teclado, primeira e última rodada, uma única rodada, placares mantidos, título à vista e foco no destino previsto

## 3. Documentos e verificação

- [x] 3.1 Atualizar `docs/PRD.md` (seção 5.4) e `CLAUDE.md` (simulador e estrutura de pastas, se mudar); verificar que nenhum documento fora de `openspec/` cita "salvar como nova" ou "Ir para a rodada"
- [x] 3.2 Executar `npm run typecheck`, `npm test` e `npm run build` e conferir o build em 360 px e 1240 px: sem rolagem horizontal nem erros no console, e as demais páginas iguais às da `main`, salvo a cor dos botões e a aparência dos campos
