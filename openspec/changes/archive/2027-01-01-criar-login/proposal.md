# Proposal

## Why

Para guardar simulações, o portal precisa saber de quem é cada uma, inclusive em outro aparelho. Hoje não existe identificação. A decisão é oferecer login, sem exigi-lo para consultar o portal nem para simular.

## What Changes

- Permitir entrar com a conta do Google ou com um código de uso único enviado por e-mail. Não há senha.
- Criar a conta no primeiro acesso, sem formulário de cadastro.
- Manter a sessão por 30 dias no navegador, com a opção de sair.
- Criar a página "Minha conta", com o e-mail, a saída e a exclusão da conta.
- Criar a página de privacidade, que informa o que é guardado e por quê.
- Mostrar "Entrar" ou "Minha conta" no cabeçalho. Nenhuma página atual passa a exigir login.
- Oferecer só as formas de entrada configuradas no servidor. Sem configuração, o portal continua como hoje.
- Mudar o PRD e o `CLAUDE.md`, que deixam a autenticação fora da primeira versão.

### Fora desta mudança

- **Salvar simulações:** próxima proposta. Ela associa a simulação à conta, pede o login só nesse momento e preserva os placares digitados durante a entrada.
- **Simulação do mata-mata.**
- **Publicar o portal na internet:** hospedagem, domínio, HTTPS e proxy.
- Perfis, permissões, área administrativa, nome e foto do usuário.

## Capabilities

### New Capabilities

- `conta`: entrada com Google ou código por e-mail, sessão, saída, exclusão da conta e informação sobre os dados guardados.

### Modified Capabilities

Nenhuma. `simulacoes-salvas` cita um identificador anônimo do navegador e será revista na proposta do salvamento. Nenhuma tela a usa hoje.

## Impact

- **API:** rotas novas de conta e entrada, e a primeira gravação feita por visitantes.
- **Banco:** uma migration, com as tabelas de usuários e de sessões. As existentes não mudam.
- **Interface:** três páginas novas (`/entrar`, `/conta` e `/privacidade`), o acesso no cabeçalho e um link no rodapé.
- **Dependências:** `@fastify/cookie`, já prevista na tabela de tecnologias, e `nodemailer`, **nova**, sem dependências próprias, para enviar o e-mail.
- **Serviços externos:** Google e um servidor de e-mail (SMTP), usados só na entrada. Os dados do campeonato continuam sem APIs externas.
- **Configuração:** variáveis de ambiente novas, com segredos em um arquivo `.env` fora do git. O repositório é público.
- **Documentação:** `docs/PRD.md`, `docs/estrutura-dados.md`, `CLAUDE.md` e `README.md`.
