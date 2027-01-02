# Regras do campeonato e do portal

Resumo para o desenvolvimento. Não substitui `fontes/regulamento_paulista_2027.md`: se os dois divergirem, vale o arquivo de `fontes/`, e este deve ser corrigido.

Fonte: `fontes/regulamento_paulista_2027.md`, resumo do Regulamento Específico (REC) da FPF. Em caso de divergência, prevalece a publicação oficial mais recente da FPF; entre o REC e o Regulamento Geral (RGC), prevalece o REC.

---

## Regras do campeonato

### Primeira fase

- 16 clubes em **uma tabela única de classificação**, sem grupos.
- Turno único: cada clube faz 8 jogos, contra adversários definidos por sorteio (64 jogos em 8 rodadas).
- Os potes A a D serviram só para o sorteio e não têm classificação própria.
- Vitória vale 3 pontos, empate 1 e derrota 0.
- Do 1º ao 8º lugar: avançam às quartas de final.
- 15º e 16º lugares: rebaixados à Série A2 de 2028.
- Durante a fase, essas posições são apenas zonas. Só tratar um clube como classificado ou rebaixado depois do encerramento e da validação oficial da fase.
- Mandos, datas, horários e estádios vêm da tabela oficial, nunca da lista de adversários do regulamento.

### Critérios de desempate

Com o mesmo número de pontos, aplicar nesta ordem:

1. Maior número de vitórias
2. Maior saldo de gols
3. Maior número de gols marcados
4. Menor número de cartões vermelhos
5. Menor número de cartões amarelos
6. Sorteio público na sede da FPF

Quando um critério não puder ser aplicado:

- Se faltar o dado de algum clube empatado (cartões, por exemplo), parar naquele critério. Não pular para o seguinte nem tratar o dado ausente como zero.
- O sorteio nunca é decidido pela aplicação.
- Os clubes continuam empatados: ocupam a mesma faixa de posições, aparecem em ordem alfabética e a tela avisa que o empate está pendente.
- Se a faixa cruzar o limite de uma zona, não marcar a zona para esses clubes.

### Mata-mata

- **Quartas de final:** 1º x 8º, 2º x 7º, 3º x 6º e 4º x 5º, em jogo único. O regulamento chama esses confrontos de Grupos A, B, C e D, nessa ordem.
- **Semifinal:** melhor campanha x 4ª melhor (Grupo E) e 2ª x 3ª (Grupo F), em jogo único.
- **Mando:** nas quartas, do mais bem colocado na primeira fase; na semifinal, do clube de melhor campanha.
- **Melhor campanha:** soma dos pontos de todas as fases anteriores, com os mesmos critérios de desempate.
- **Empate no jogo único:** decisão por pênaltis.
- **Final:** jogo único ou ida e volta, **a confirmar pela FPF**. Manter o formato configurável até lá.
  - Jogo único: mando do clube de melhor campanha; empate vai para os pênaltis.
  - Ida e volta: o clube de melhor campanha decide em casa. É campeão quem somar mais pontos nos dois jogos; persistindo o empate, pênaltis na volta.
- Nunca usar saldo de gols nem posição na tabela para substituir os pênaltis.

### Regras gerais

- Perda de pontos, mudança de resultado e outras punições só entram na classificação oficial depois de publicadas pela autoridade competente. Nunca inferir punições.
- W.O. é derrota por 3 a 0 para o clube que der causa. Registrar só com confirmação oficial, nunca porque o jogo não começou ou foi interrompido.
- Incorporar retificações posteriores da FPF e manter identificável a versão do regulamento usada pelo simulador.
- Não supor regras a partir de edições anteriores. Se faltar alguma aqui, consultar o regulamento e, se ele não responder, perguntar.

---

## Regras do portal

### Regulamento como dado

Pontuação, ordem dos desempates, zonas e confrontos e regras do mata-mata são **dados do regulamento importado**, não constantes no código. Eles vêm de `fontes/dados/fpf/regulamento.json` e ficam na tabela `regulamento`. Cada confronto do mata-mata traz:

- `participantes`: os textos exibidos enquanto os clubes não estão definidos;
- `posicoes`: o lugar dos dois clubes entre os que chegam à fase, da melhor para a pior campanha. O primeiro é o mandante do jogo único ou da volta. O simulador monta os confrontos por elas, e nunca pelos textos.

`regras` é só texto para exibição, e `jogosPorConfronto` é 1, 2 ou nulo, enquanto a FPF não definir o formato. Quando ela confirmar o da final, atualizar os dois campos nesse arquivo e repetir a geração e a carga.

Sem o regulamento, não calcular a classificação e informar o motivo.

### Classificação oficial e calculada

- O cálculo usa somente jogos encerrados da primeira fase.
- Se a FPF tiver publicado a classificação da mesma rodada, ela prevalece sobre a calculada, e as diferenças são mostradas ao usuário.
- A classificação de uma rodada anterior usa os resultados oficiais conhecidos até aquela rodada, com as decisões oficiais posteriores.
- Mostrar sempre a origem e a data de referência.

O cálculo da classificação deve existir **em um só lugar**, `src/shared/classificacao`, como função pura com testes unitários. O cliente a usa para atualizar a simulação na hora; o servidor, para a classificação oficial. A simulada não é gravada.

### Simulador

- Simula todas as rodadas da primeira fase com jogos sem resultado, inclusive os adiados, e depois o mata-mata. Esse alcance é uma decisão do portal: a seção 20.2 do arquivo de `fontes/` orienta simular só a próxima rodada e, **apenas nesse ponto**, não é seguida, por ser uma orientação para o desenvolvimento, e não uma regra da FPF. O restante da seção continua valendo.
- Abre na próxima rodada, a primeira com jogos a realizar. Jogos adiados não contam para essa escolha, e jogos remarcados não fazem uma rodada antiga voltar a ser a próxima. Se só restarem jogos remarcados ou, sem eles, só adiados, abre na menor rodada entre eles.
- Os resultados oficiais e os placares informados contam até a rodada escolhida ou até a última disputada, a que for maior. Um jogo antecipado isolado não torna a sua rodada disputada, e uma rodada inteira adiada não apaga as seguintes.
- A classificação atual, usada na comparação, não muda com a rodada escolhida: vai até a rodada de abertura ou a última disputada, a que for maior.
- Resultados oficiais já registrados são preservados e não podem ser editados. Isso vale também ao reabrir uma simulação salva: o resultado oficial prevalece sobre o placar simulado.
- Jogos sem os dois placares preenchidos não entram na conta.
- Usa a mesma pontuação e os mesmos desempates da classificação oficial.
- Parte do cálculo pelos resultados. Se ele divergir da tabela publicada pela FPF, avisar.
- Não aplica punições nem W.O. por conta própria.
- Não desconta pontos perdidos por punição, mesmo oficial; apenas mostra o aviso de divergência acima.

Como o simulador recebe só placares, os critérios 4 e 5 (cartões) não são resolvidos entre clubes com algum jogo simulado. Entre os demais, valem os cartões oficiais, se estiverem completos. O sorteio nunca é resolvido.

#### Mata-mata simulado

- Abre quando todos os jogos da primeira fase têm resultado oficial ou placar completo, e usa todos eles, seja qual for a rodada escolhida.
- Deixa de existir quando o primeiro jogo oficial do mata-mata entra na tabela: ela ainda não guarda quem venceu nos pênaltis.
- **Interpretação do portal, e não regra da FPF:** na campanha, um jogo decidido nos pênaltis conta como empate, com 1 ponto para cada clube, e as vitórias, o saldo e os gols do mata-mata entram no desempate. O regulamento manda somar os pontos de todas as fases, mas não trata desse caso. A tela avisa o visitante. Se a FPF esclarecer o ponto, vale o que ela disser.
- Um empate que só cartões ou sorteio resolveriam nunca é decidido pelo portal. Se ele impedir a definição de um participante ou do mando, o visitante escolhe a ordem, e a tela a identifica como escolha dele. A tabela simulada continua com a faixa de posições.
- Enquanto o formato da final não estiver no regulamento importado, o visitante escolhe entre jogo único e ida e volta.
- Um placar só vale para os clubes e o mando para os quais foi informado.
- Uma simulação salva guarda os placares, os vencedores nos pênaltis, a ordem dos empates e o formato da final. Ao reabri-la, os confrontos são refeitos com os resultados oficiais mais recentes, e o que não vale mais fica guardado, fora da conta.

### Ranking FPF

Fonte: `fontes/ranking-da-fpf-e-clubes-paulistas-2027.md`.

- "Ranking FPF" é o nome usado no portal. A FPF não publica um ranking próprio: a pontuação é a do **Ranking Nacional de Clubes (RNC) da CBF** para 2027, atualizado em 07/12/2026. A tela deve informar isso e nunca atribuir a pontuação à FPF.
- O ranking inclui clubes paulistas fora do Paulistão 2027 (Ponte Preta e Ituano, por exemplo). Mantê-los, para não alterar as posições, sem criar para eles página de clube.
- Primavera e outros três clubes têm só a pontuação na fonte: posições e variação ficam nulas.
- Capivariano, Juventus e Noroeste não aparecem na fonte: mostrar como "sem pontuação informada", não como zero.
- O ranking não interfere na classificação, nos desempates nem no simulador.
