# Proposal

## Why

`/classificacao` ainda informa que está em construção, e o portal não sabe calcular a tabela do campeonato. O cálculo é também a base do simulador, das páginas dos clubes e das análises, por isso vem antes deles. A estreia é em janeiro de 2027: a página precisa funcionar tanto sem nenhum resultado quanto durante as rodadas.

## What Changes

- Criar o cálculo da classificação, em um só lugar, com a pontuação, a ordem dos desempates e as zonas lidas do regulamento armazenado.
- Substituir o aviso de construção em `/classificacao` por uma página com:
  - tabela dos 16 clubes, com posição, escudo, PTS, J, V, E, D, GP, GC e SG;
  - zonas de quartas de final e de rebaixamento, com legenda;
  - rodada considerada, jogos que faltam, origem e datas dos dados;
  - escolha de uma rodada anterior já disputada;
  - pontuação e critérios de desempate do regulamento.
- Mostrar a tabela publicada pela FPF no lugar da calculada quando ambas forem da mesma rodada, com as diferenças.
- Avisar quando um empate não puder ser resolvido, sem supor cartões nem sorteio.
- Criar a rota `GET /api/classificacao`.
- Recusar, na carga, uma classificação publicada incompleta.
- Tratar como não encontrado um endereço abaixo de `/classificacao`, que não tem páginas internas.

### Fora desta mudança

- Gráfico de evolução das posições (PRD, seção 5.3): fica em `criar-evolucao-classificacao`, que depende desta mudança.
- Separação do JavaScript por página.
- Simulador e classificação simulada. O cálculo já poderá ser usado por ele.
- Classificação resumida na página inicial.
- Marcar clubes como classificados ou rebaixados: depende da validação oficial do fim da fase, que as fontes ainda não trazem.
- Mata-mata e melhor campanha acumulada.
- Botão "Atualizar dados".

## Capabilities

### New Capabilities

- `classificacao`: cálculo da classificação da primeira fase, desempates, zonas, tabela publicada pela FPF e consulta por rodada.

### Modified Capabilities

- `dados-campeonato`: a carga passa a recusar uma classificação publicada que não traga cada clube participante uma única vez.
- `aplicacao-web`: a identificação da página passa a cobrir endereços inexistentes em áreas sem páginas internas.

## Impact

- **Código compartilhado:** nova pasta `src/shared/classificacao/`, já prevista no `CLAUDE.md`.
- **API:** nova rota `GET /api/classificacao`. Nenhuma resposta existente muda.
- **Servidor:** novos repositório, serviço e rota da classificação; validação da carga.
- **Interface:** nova página e componente de tabela; ajuste em `areas.ts` e no menu.
- **Banco:** sem migration e sem mudança nos dados.
- **Dependências:** nenhuma nova.
- **Documentação:** `CLAUDE.md` e `README.md`.
- **Protótipo:** não muda.
