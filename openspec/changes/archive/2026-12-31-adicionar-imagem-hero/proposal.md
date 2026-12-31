# Proposal

## Why

O hero da página inicial tem só texto sobre um fundo escuro, com metade da largura vazia no computador. A imagem com a marca "Paulistão 2027", em `fontes/paulistao_2027.png`, dá identidade ao campeonato logo na abertura.

## What Changes

- Mostrar no hero a marca da imagem, recortada do fundo azul, inteira e sem distorção:
  - **No computador:** ao lado direito do título, da rodada e dos números.
  - **No celular:** acima deles.
- Trocar o preto do cabeçalho e do hero por um degradê em azul, no estilo do fundo da imagem.
- Manter o título, a rodada, o aviso de resultados pendentes e os números em texto. A imagem não substitui nenhum deles.
- Mostrar a imagem também durante o carregamento, em caso de erro e sem jogos carregados.
- Guardar no portal só a marca recortada, com fundo transparente. O original permanece em `fontes/`, sem alteração.

Fica fora desta mudança: trocar o vermelho dos botões e da faixa do cabeçalho, o azul do gráfico ou o fundo da página, usar a imagem no cabeçalho ou como ícone da aba, e alterar o protótipo.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `pagina-inicial`: a apresentação do campeonato passa a incluir a imagem, com regras para telas pequenas, tecnologias assistivas e falha no carregamento.
- `aplicacao-web`: o cabeçalho passa a ter cor definida, no mesmo estilo do hero.

## Impact

- **Interface:** `pages/Inicio.tsx`, `estilo.css` e um arquivo novo em `src/client/public/`.
- **Git:** `fontes/paulistao_2027.png` ainda não está versionada e entra junto com a mudança.
- **Tamanho:** a página passa a baixar mais 22 kB na primeira visita.
- **API, banco, seed e dependências:** sem mudança.
- **Direitos de uso:** a imagem parece ser a marca oficial da competição, e o projeto não registra sua origem nem a autorização de uso. O recorte mantém formas e cores, mas retira o fundo original. Confirmar as duas coisas antes de publicar o portal; não impede o uso local.
