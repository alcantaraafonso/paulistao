import { createServer, type AddressInfo, type Server, type Socket } from 'node:net';
import { afterEach, expect, test } from 'vitest';
import { criarEnvioPorSmtp } from './email.ts';
import { FalhaExterna } from './falha-externa.ts';

let servidor: Server | undefined;
afterEach(() => { servidor?.close(); });

/** Servidor SMTP mínimo, sem cifra. `responder` pode trocar a resposta a um comando, ou não responder. */
async function subir(responder: (linha: string) => string | null | undefined = () => undefined) {
  const recebido = { linhas: [] as string[], conexoes: [] as Socket[], mensagem: '' };
  servidor = createServer((socket) => {
    recebido.conexoes.push(socket);
    let lendoCorpo = false;
    let resto = '';
    socket.on('error', () => {});
    socket.write('220 teste ESMTP\r\n');
    socket.on('data', (dados) => {
      const linhas = (resto + dados).split('\r\n');
      resto = linhas.pop() ?? '';
      for (const linha of linhas) {
        if (lendoCorpo) {
          if (linha !== '.') { recebido.mensagem += `${linha}\n`; continue; }
          lendoCorpo = false;
          socket.write('250 ok\r\n');
          continue;
        }
        recebido.linhas.push(linha);
        const propria = responder(linha);
        if (propria === null) continue;
        if (propria === undefined && linha === 'DATA') lendoCorpo = true;
        socket.write(`${propria ?? (linha === 'DATA' ? '354 envie' : linha === 'QUIT' ? '221 tchau' : '250 ok')}\r\n`);
      }
    });
  });
  await new Promise<void>((pronto) => { servidor?.listen(0, '0.0.0.0', pronto); });
  return { recebido, porta: (servidor.address() as AddressInfo).port };
}
const falha = (promessa: Promise<void>) => promessa.then(() => null, (erro: unknown) => erro);

test('entrega a mensagem com o código e a validade', async () => {
  const { porta, recebido } = await subir();
  await criarEnvioPorSmtp({ smtpUrl: `smtp://127.0.0.1:${porta}`, remetente: 'Portal <portal@exemplo.com>' })('ana@exemplo.com', '012345');
  expect(recebido.linhas).toEqual(expect.arrayContaining([expect.stringContaining('MAIL FROM:<portal@exemplo.com>'), expect.stringContaining('RCPT TO:<ana@exemplo.com>')]));
  expect(recebido.mensagem).toMatch(/^Subject: .*012345/m);
  expect(recebido.mensagem).toContain('10 minutos');
});

test('a recusa vira uma falha sem o endereço', async () => {
  const { porta } = await subir((linha) => (linha.startsWith('RCPT') ? '550 ana@exemplo.com nao existe' : undefined));
  const erro = await falha(criarEnvioPorSmtp({ smtpUrl: `smtp://127.0.0.1:${porta}`, remetente: 'portal@exemplo.com' })('ana@exemplo.com', '012345'));
  expect(erro).toBeInstanceOf(FalhaExterna);
  expect(erro).toMatchObject({ servico: 'email', codigo: 'EENVELOPE 550' });
  expect(`${erro} ${JSON.stringify(erro)}`).not.toMatch(/ana@|012345/);
});

test('sem servidor, falha', async () => {
  const { porta } = await subir();
  await new Promise((fim) => servidor?.close(fim));
  expect(await falha(criarEnvioPorSmtp({ smtpUrl: `smtp://127.0.0.1:${porta}`, remetente: 'portal@exemplo.com' })('ana@exemplo.com', '1'))).toBeInstanceOf(FalhaExterna);
});

test('a demora encerra o envio e a conexão', async () => {
  const { porta, recebido } = await subir((linha) => (linha.startsWith('MAIL') ? null : undefined));
  const inicio = Date.now();
  const erro = await falha(criarEnvioPorSmtp({ smtpUrl: `smtp://127.0.0.1:${porta}`, remetente: 'portal@exemplo.com', limiteMs: 500 })('ana@exemplo.com', '1'));
  expect(erro).toMatchObject({ codigo: 'demora' });
  expect(Date.now() - inicio).toBeLessThan(2000);
  const [conexao] = recebido.conexoes;
  if (conexao && !conexao.destroyed) await new Promise((fim) => conexao.once('close', fim));
  expect(conexao?.destroyed).toBe(true);
});

test('fora desta máquina, não envia sem cifra', async () => {
  const { porta, recebido } = await subir((linha) => (linha === 'STARTTLS' ? '502 sem suporte' : undefined));
  const erro = await falha(criarEnvioPorSmtp({ smtpUrl: `smtp://0.0.0.0:${porta}`, remetente: 'portal@exemplo.com' })('ana@exemplo.com', '1'));
  expect(erro).toBeInstanceOf(FalhaExterna);
  expect(recebido.linhas.some((l) => l === 'STARTTLS')).toBe(true);
  expect(recebido.linhas.some((l) => l.startsWith('MAIL'))).toBe(false);
});
