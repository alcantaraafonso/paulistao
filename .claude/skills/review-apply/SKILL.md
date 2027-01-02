---
name: review-apply
description: Revisa o código de uma change OpenSpec depois do apply e antes do commit, com o subagente review-code, e corrige só o que o usuário escolher. Recebe o nome da change; sem parâmetro, usa a change em andamento ou as alterações pendentes. Use quando o usuário pedir ou confirmar a revisão depois do apply; sem isso, pergunte antes de executar.
argument-hint: "[change]"
---

# Revisar depois do apply

Change pedida: "$ARGUMENTS"

Conduza a revisão na conversa principal, na ordem abaixo. Nada é alterado antes da escolha do usuário, na etapa 4.

## 1. Definir o alvo

**Change:**

- **Com nome:** use `openspec/changes/<nome>/`. Se ela não existir, mostre as changes em andamento e pergunte.
- **Sem nome** (texto vazio entre as aspas): use a única change em andamento. Se houver mais de uma, pergunte. Se não houver nenhuma, revise as alterações pendentes, sem change.

Leia o `proposal.md` e o `tasks.md` da change. Se houver tarefa de implementação em aberto, mostre quais são e pergunte se deve continuar: a revisão é para depois do apply.

**Arquivos:** execute `git status --short` e `git diff --name-only HEAD`.

- Se houver código do portal sem commit, o alvo é esse, incluindo os arquivos novos ainda fora do git.
- Se não houver, o alvo é o que a branch tem a mais que a `main`: `git diff --name-only main...HEAD`.
- Conte como código do portal o `src/` e os arquivos de configuração da raiz. Deixe de fora `openspec/`, `docs/`, `.claude/` e `package-lock.json`.
- Se algum arquivo alterado não parecer fazer parte da change, mantenha-o no alvo e avise.
- Se não houver nada a revisar, diga isso e encerre.

Informe em poucas linhas a change e os arquivos do alvo. Siga sem esperar resposta.

## 2. Executar o review-code

Inicie o subagente `review-code` e informe no pedido:

- a lista de arquivos do alvo, indicando os que ainda estão fora do git;
- se as alterações estão sem commit ou já na branch;
- o caminho do `proposal.md` da change, para ele saber o que foi intencional.

Não sugira problemas nem antecipe conclusões. Se ele falhar, execute-o mais uma vez. Se falhar de novo, informe o erro e encerre. Nunca escreva o relatório no lugar dele.

## 3. Apresentar o resultado

Confira no código cada problema e cada simplificação. Se algum não se confirmar, mantenha-o na lista e avise.

Mostre ao usuário, com os números do relatório (P1, S1...), a localização e a prioridade:

- **Corrigir nesta change:** problemas e simplificações no código que ela criou ou alterou.
- **Fora desta change:** o que já existia antes ou exige mexer em partes que ela não alterou.

Pergunte o que corrigir e quais itens de fora devem virar proposta. Pare aqui e espere a resposta. Se não houver nenhum achado, diga isso e encerre.

## 4. Corrigir o que foi escolhido

- Faça as correções na conversa principal, uma de cada vez, e só as escolhidas. Trate os problemas antes das simplificações.
- Uma simplificação não pode mudar o comportamento. Ao corrigir um erro de regra ou de cálculo, acrescente um teste que o reproduza.
- Se uma correção mudar o que a change descreve, avise e atualize os artefatos com a skill `openspec-update-change`.
- No fim, execute `npm run typecheck` e `npm test`. Se algo falhar, mostre a falha.
- Para cada item de fora escolhido, execute a skill `openspec-propose`, sem implementar. Se já existir uma change sobre o assunto, pergunte antes.
- Não faça commit e não arquive a change.

Ao terminar, liste o que foi corrigido, o que ficou sem corrigir e o resultado das verificações.
