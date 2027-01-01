# Proposal

## Why

A página de Jogos mostra só os 64 jogos da primeira fase, porque os confrontos do mata-mata dependem da classificação final e ainda não existem na tabela. Ela não explica isso: quem a consulta pode achar que o campeonato termina em 14/02/2027 ou que faltam dados. O regulamento já define como os confrontos serão formados.

## What Changes

- Acrescentar à página de Jogos a seção "Mata-mata", com os confrontos previstos no regulamento para cada fase ainda sem todos os jogos na tabela, as regras de cada fase e o aviso de que clubes, datas e horários serão definidos depois.
- Oferecer, no alto da página, um acesso direto à seção.
- Guardar os confrontos e as regras do mata-mata como dados do regulamento, e não no código.

### Fora desta mudança

- **Prever os clubes** pela classificação atual: pareceria um confronto confirmado.
- **Datas do mata-mata:** a fonte só traz uma previsão de encerramento, que ela mesma manda confirmar.
- **Placar dos pênaltis:** o banco não o armazena. É necessário antes de carregar resultados do mata-mata e pede uma proposta própria.
- **Chave em desenho e simulação do mata-mata.**

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `jogos`: a página passa a mostrar os confrontos do mata-mata ainda não definidos.
- `dados-campeonato`: o regulamento armazenado passa a incluir os confrontos e as regras do mata-mata.

## Impact

- **Fontes:** `fontes/dados/fpf/regulamento.json` ganha o campo `mataMata`, transcrito das seções 5.2 a 5.4 de `fontes/regulamento_paulista_2027.md`. O protótipo lê o mesmo arquivo e não muda.
- **Banco:** nova coluna em `regulamento`, por migration. Depois de atualizar o portal, é preciso executar `npm run db:migrate` e `npm run db:seed`.
- **API:** `GET /api/jogos` ganha o campo `mataMata`.
- **Interface:** só a página de Jogos.
- **Dependências:** nenhuma nova.
- **Documentação:** `README.md` do protótipo, que descreve o formato do arquivo, `docs/regulamento.md`, que lista o que é dado do regulamento, e escopo da página de Jogos no `CLAUDE.md`.
