import { describe, expect, test } from 'vitest';
import { lerConfiguracao } from './configuracao.ts';

const GOOGLE = { GOOGLE_CLIENT_ID: 'id', GOOGLE_CLIENT_SECRET: 'segredo-google' };
const EMAIL = { SMTP_URL: 'smtps://u:segredo-smtp@smtp.exemplo.com:465', EMAIL_REMETENTE: 'Portal <portal@exemplo.com>' };
const CONTATO = { EMAIL_CONTATO: 'contato@exemplo.com' };
const ler = (env: NodeJS.ProcessEnv, compilado = true) => lerConfiguracao(env, { compilado });

test('sem variáveis, o portal funciona sem login', () => {
  expect(ler({})).toEqual({ porta: 3000, portal: 'http://localhost:3000', google: null, email: null, contato: null });
  expect(ler({}, false).portal).toBe('http://localhost:5173');
});

test('variáveis vazias valem como ausentes, inclusive a porta', () => {
  const vazias = Object.fromEntries(['PORT', 'PORTAL_URL', ...Object.keys({ ...GOOGLE, ...EMAIL, ...CONTATO })].map((n) => [n, '']));
  expect(ler(vazias)).toEqual(ler({}));
});

test('cada forma pode ser configurada sozinha', () => {
  expect(ler({ ...GOOGLE, ...CONTATO })).toMatchObject({ google: { clientId: 'id', clientSecret: 'segredo-google' }, email: null, contato: 'contato@exemplo.com' });
  expect(ler({ ...EMAIL, ...CONTATO })).toMatchObject({ google: null, email: { smtpUrl: EMAIL.SMTP_URL, remetente: EMAIL.EMAIL_REMETENTE } });
});

test('a porta e o endereço público são lidos', () => {
  expect(ler({ PORT: '4000' })).toMatchObject({ porta: 4000, portal: 'http://localhost:4000' });
  expect(ler({ PORTAL_URL: 'https://portal.exemplo.com/' }).portal).toBe('https://portal.exemplo.com');
});

describe('configuração incompleta ou inválida', () => {
  test.each([
    ['GOOGLE_CLIENT_SECRET', { GOOGLE_CLIENT_ID: 'id' }],
    ['GOOGLE_CLIENT_ID', { GOOGLE_CLIENT_SECRET: 'segredo-google' }],
    ['EMAIL_REMETENTE', { SMTP_URL: EMAIL.SMTP_URL }],
    ['SMTP_URL', { EMAIL_REMETENTE: 'a@b.com' }],
    ['EMAIL_CONTATO', GOOGLE],
    ['EMAIL_CONTATO', { ...EMAIL, EMAIL_CONTATO: 'x' }],
    ['PORT', { PORT: 'abc' }],
    ['PORT', { PORT: '70000' }],
    ['PORTAL_URL', { PORTAL_URL: 'portal.exemplo.com' }],
    ['PORTAL_URL', { PORTAL_URL: 'https://exemplo.com/portal' }],
    ['SMTP_URL', { ...EMAIL, SMTP_URL: 'https://u:segredo-smtp@x.com' }],
    ['EMAIL_REMETENTE', { ...EMAIL, EMAIL_REMETENTE: 'Portal' }],
  ])('cita %s, sem mostrar segredos', (nome, env) => {
    expect(() => ler(env)).toThrow(nome);
    expect(() => ler(env)).not.toThrow(/segredo/);
  });

  test('em desenvolvimento, o contato pode faltar', () => {
    expect(ler({ ...GOOGLE }, false).contato).toBeNull();
  });
});
