# Design

## Context

Motivação e escopo em [proposal.md](proposal.md). Situação atual:

- `regulamento` guarda, em JSON, fases, pontos, critérios de desempate e zonas. As quatro fases já estão lá, mas os confrontos do mata-mata só existem no texto de `fontes/regulamento_paulista_2027.md` (seções 5.2 a 5.4) e em `docs/regulamento.md`.
- `/api/jogos` devolve as fases que têm jogos; o banco exige os dois clubes em cada jogo, então um confronto sem clubes não pode ser um jogo.
- A página de Jogos já tem um botão que leva a um título e move o foco (`irPara`).

## Goals / Non-Goals

**Goals:**

- Explicar por que o mata-mata não está na lista e como ele será formado.
- Fazer a seção encolher sozinha quando os jogos forem carregados.

**Non-Goals:**

- Interpretar as regras do mata-mata em código. Elas são só texto para exibição; a simulação, se vier, decidirá a sua própria estrutura.

## Decisions

### 1. Confrontos como dados do regulamento

`fontes/dados/fpf/regulamento.json` ganha `mataMata`, uma lista na ordem das fases:

| `fase` | `jogosPorConfronto` | `confrontos` (`nome`, `participantes`) | `regras` |
| --- | --- | --- | --- |
| Quartas de Final | 1 | Grupo A: 1º colocado, 8º colocado; Grupo B: 2º, 7º; Grupo C: 3º, 6º; Grupo D: 4º, 5º | Jogo único. Mando do clube mais bem colocado na Primeira Fase. Empate decidido nos pênaltis. |
| Semifinal | 1 | Grupo E: Melhor campanha, 4ª melhor campanha; Grupo F: 2ª melhor campanha, 3ª melhor campanha | Jogo único. Mando do clube de melhor campanha. A campanha soma os pontos de todas as fases anteriores, com os critérios de desempate da Primeira Fase, se necessário. Empate decidido nos pênaltis. |
| Fase Final | nulo | sem nome: Vencedor da semifinal entre a melhor e a 4ª melhor campanha, Vencedor da semifinal entre a 2ª e a 3ª melhor campanha | Formato a confirmar pela FPF: jogo único ou ida e volta. O clube de melhor campanha é o mandante do jogo único ou da volta. Em jogo único, empate decidido nos pênaltis. Em ida e volta, é campeão quem somar mais pontos nos dois jogos; com pontos iguais, pênaltis ao fim da volta. |

`nome` é nulo na final. `regras` é uma lista de frases. `jogosPorConfronto` é nulo enquanto a FPF não definir o formato. Os finalistas são descritos por extenso, sem "Grupo E" e "Grupo F", porque a semifinal já pode ter saído da seção quando só faltar a final.

Quando a FPF confirmar o formato da final: alterar o arquivo (`jogosPorConfronto` e `regras`), executar `npm run db:seed:gerar` e `npm run db:seed` e, por uma nova mudança, atualizar as specs, que hoje descrevem o formato como a confirmar. O código não muda.

*Alternativa:* escrever o quadro no componente. Seria menor, sem migration, mas poria regras do regulamento no código, sem versão nem origem, e a mudança do formato da final exigiria alterar a página.

### 2. Banco e carga

Nova coluna `mata_mata` em `regulamento`, em JSON, obrigatória e com padrão `[]`, para que a migration funcione com o banco já carregado. No arquivo, o campo é obrigatório. O esquema do seed exige ao menos um confronto por fase, dois participantes por confronto e `jogosPorConfronto` nulo ou a partir de 1. A validação exige que as fases sejam as de `fases`, sem a da classificação, na mesma ordem. Assim, uma falha de transcrição interrompe a carga, em vez de fazer uma fase sumir da página. O `regulamento.json` do seed é gerado de novo, e os demais arquivos não mudam.

### 3. API

`GET /api/jogos` ganha `mataMata`: `fases` (só as que ainda não têm todos os jogos) e `fonte`, a procedência do regulamento, sem caminhos.

`jogos-service.ts` decide o que falta: uma fase está completa quando a quantidade dos seus jogos na tabela alcança a de confrontos vezes `jogosPorConfronto`. Se este for nulo, ela nunca está completa: a final fica na seção até o formato ser confirmado e todos os jogos estarem na tabela. O repositório ganha `listarMataMata()`; `inicio-service.ts` passa a declarar só os métodos que usa, como já faz com o ranking.

*Alternativa:* retirar a fase assim que o primeiro jogo dela fosse carregado. Os confrontos restantes sumiriam da página.

### 4. Interface

- `components/MataMata.tsx`: título `h2`, aviso, um cartão por fase, na grade do Bootstrap, com os confrontos e as regras, e `Origem`.
- Fica depois da lista de jogos e antes das notas sobre estádio e origem.
- O botão "Ver mata-mata" fica ao lado de "Ir para os próximos jogos", com aparência secundária. `irPara` passa a receber o identificador do título, para servir aos dois.
- O aviso diz: "Clubes, datas e horários serão definidos ao longo do campeonato. Os confrontos já definidos aparecem na lista de jogos."

## Risks / Trade-offs

- [O texto das regras é transcrito à mão do regulamento] → Os testes conferem as fases e os confrontos, e a tarefa 1.1 compara as frases com as seções 5.2 a 5.4 e 6.3 da fonte.
- [Com a migration nova, o portal não inicia até `db:migrate`] → O README e a mensagem de erro já orientam.
- [Entre `db:migrate` e `db:seed`, a lista fica vazia] → A seção não aparece, sem erro.
- [Um jogo do mata-mata com placar decidido nos pênaltis apareceria empatado] → Já é assim hoje e fica registrado como próxima proposta.

## Migration Plan

1. Acrescentar o campo à fonte, gerar a migration e executar `npm run db:seed:gerar`.
2. No banco padrão, com o portal parado: `npm run db:migrate` e `npm run db:seed`.

Para voltar atrás: copiar o arquivo do banco, reverter o commit e verificar se a tabela `simulacao` está vazia. Se estiver, apagar o banco e recriá-lo pela migration e pela carga. Se não estiver, não apagar: remover só a coluna nova e o registro da migration, para preservar as simulações.
