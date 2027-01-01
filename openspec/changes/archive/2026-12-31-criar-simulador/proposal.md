# Proposal

## Why

O simulador é uma das sete áreas do portal, e a página inicial já convida o visitante a usá-lo, mas `/simulador` ainda diz que está em construção. O cálculo da classificação e os jogos já existem no portal: falta a tela em que o visitante informa os placares da próxima rodada e vê o efeito na tabela.

## What Changes

- Criar a página `/simulador` com os jogos da próxima rodada da primeira fase e campos para os placares.
- Recalcular a classificação no navegador a cada placar completo, com o mesmo cálculo da classificação oficial.
- Mostrar a classificação simulada, identificada como tal, com a posição atual de cada clube ao lado, e a classificação atual para comparação.
- Mostrar, sem permitir alteração, os resultados oficiais e os jogos adiados da rodada.
- Avisar sobre o que limita a simulação: empates que dependem de cartões ou sorteio, jogos que faltam e diferença em relação à tabela publicada pela FPF.

### Fora desta mudança

- **Salvar, listar, reabrir e excluir simulações:** próxima proposta. Até lá, os placares se perdem ao sair da página, e a tela informa isso.
- **Mata-mata e várias rodadas seguidas:** fora da primeira versão.
- **Cartões, W.O. e punições na simulação:** o simulador recebe só placares.

## Capabilities

### New Capabilities

- `simulador`: simulação dos placares da próxima rodada da primeira fase e seu efeito na classificação.

### Modified Capabilities

- `aplicacao-web`: o exemplo de área em construção deixa de ser o Simulador, que passa a existir.

## Impact

- **API:** nova rota `GET /api/simulador`, só de leitura.
- **Código compartilhado:** o formato de um resultado passa a ser um schema Zod, porque agora trafega pela API. O cálculo não muda.
- **Interface:** nova página; a tabela de classificação ganha uma coluna opcional, e textos hoje privados de dois arquivos passam a ser compartilhados. As outras páginas não mudam para o visitante.
- **Banco e carga:** sem mudança. Nada é gravado.
- **Dependências:** nenhuma nova.
- **Documentação:** `docs/regulamento.md` (jogos que entram na simulação e alcance dos desempates) e estrutura de pastas no `CLAUDE.md`.
