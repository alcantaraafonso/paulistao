# Proposal

## Why

O login já existe, mas a conta ainda não serve para nada, e os placares do simulador se perdem ao sair da página. Quem simula várias rodadas precisa poder guardar o trabalho e retomá-lo depois, inclusive em outro aparelho.

## What Changes

- Salvar no simulador os placares completos de todas as rodadas, com um nome, na conta do visitante.
- Criar a página "Minhas simulações", para listar, abrir e excluir.
- Ao abrir uma simulação salva, continuar de onde parou: salvar as alterações nela ou como uma nova.
- Pedir o login só na hora de salvar. Simular continua livre.
- Manter os placares na aba do navegador enquanto ela estiver aberta. Eles passam a resistir ao login, a outra página do portal e à recarga.
- Destacar com borda vermelha o campo que falta quando o visitante informa os gols de só um time e sai do jogo.
- Ao reabrir, usar o resultado oficial no lugar do placar simulado dos jogos já encerrados, e avisar.
- Excluir as simulações junto com a conta e citá-las na página de privacidade.
- Dar a quem opera o portal uma opção explícita para carregar os dados oficiais quando um jogo usado em simulações sair da tabela. Sem ela, a carga continua impedida, como hoje.
- **BREAKING:** trocar o identificador anônimo da simulação pela conta e retirar do banco a classificação simulada, que nenhuma tela usa. As tabelas nunca receberam dados.

### Fora desta mudança

- **Simulação do mata-mata:** terá proposta própria.
- Compartilhar, comparar ou duplicar simulações na lista.
- Salvar automaticamente no servidor.
- Histórico de versões de uma simulação.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `simulacoes-salvas`: a simulação passa a pertencer à conta, e entram salvar, listar, abrir, alterar e excluir. Sai a classificação gravada.
- `simulador`: os placares ficam guardados na aba, o que muda a abertura da página, e o placar incompleto ganha destaque.
- `conta`: salvar exige sessão; a exclusão, a proteção das ações e a informação sobre os dados incluem as simulações.

## Impact

- **API:** rotas novas em `/api/simulacoes`, todas com sessão.
- **Banco:** duas migrations recriam `simulacao` e `simulacao_jogo` e removem `simulacao_classificacao`. É preciso executar `npm run db:migrate` antes de iniciar o portal.
- **Carga:** `carga.ts` deixa de conferir a tabela removida, e `npm run db:seed` ganha a opção `--retirar-simulados`.
- **Interface:** página `/simulacoes`, um bloco para salvar no simulador e ajustes em "Minha conta" e na privacidade. O menu não muda.
- **Documentação:** `docs/PRD.md`, `docs/estrutura-dados.md`, `docs/regulamento.md`, `CLAUDE.md` e `README.md`.
- **Dependências:** nenhuma nova.
