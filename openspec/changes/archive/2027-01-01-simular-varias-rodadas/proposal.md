# Proposal

## Why

O simulador só aceita a próxima rodada. Com ela sozinha, o visitante não consegue responder à pergunta mais comum do torcedor: "meu time se classifica?". Na rodada 1, quase todo resultado termina em empate. O cálculo já aceita qualquer lista de resultados, e a decisão precisa vir antes do salvamento, que guardaria simulações de uma rodada só.

## What Changes

- Permitir simular todas as rodadas da primeira fase com jogos sem resultado, com um passador para avançar e voltar.
- Fazer a classificação simulada acompanhar a rodada escolhida: resultados oficiais e placares informados até ela.
- Permitir simular jogos adiados, identificados como tal. Hoje eles ficam fora.
- Oferecer duas formas de limpar: só a rodada escolhida ou todas.
- Mudar o escopo da primeira versão no PRD, no `CLAUDE.md` e nas regras do portal, que hoje limitam a simulação à próxima rodada.

### Fora desta mudança

- **Simulação do mata-mata**, já pedida para a primeira versão: próxima proposta, que parte da classificação simulada ao fim da rodada 8.
- **Salvar simulações:** depois do mata-mata, para guardar a simulação completa.
- **Gerar placares automaticamente** ou calcular probabilidades.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `simulador`: passa de uma rodada para todas as rodadas com jogos sem resultado, e os jogos adiados podem ser simulados.

## Impact

- **API:** `GET /api/simulador` muda de formato. Só a página do Simulador a usa.
- **Interface:** página do Simulador e a frase da chamada na página inicial. As outras páginas não mudam.
- **Banco e carga:** sem mudança. Nada é gravado.
- **Dependências:** nenhuma nova.
- **Documentação:** `docs/PRD.md`, `docs/regulamento.md` e `CLAUDE.md`. `fontes/` não muda; `docs/regulamento.md` registra que o alcance do simulador é decisão do portal.
