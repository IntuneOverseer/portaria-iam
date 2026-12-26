const test = require('node:test'), assert = require('node:assert');
const IAM = require('../src/engine.js'), KC = require('../src/kc.js');
const base = () => KC.setup(IAM.createState(60));
const pick = (s, dep) => Object.values(s.ad).find(u => u.employeeID && u.department === dep);
const go = (s, u, x) => KC.login(s, Object.assign({ client: 'intranet', username: u.login, password: KC.DEFAULT_PASS }, x));
const fresh = async (s, u, x) => { u.mfa = null; return go(s, u, x); };

test('TOTP confere com o vetor da RFC 6238', async () => {
  const secret = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';
  assert.strictEqual(await KC.totp(secret, 59000), '287082');
  assert.strictEqual(await KC.totp(secret, 1111111109000), '081804');
});
test('login gera token assinado; adulterado é recusado', async () => {
  const s = base(), u = pick(s, 'TI'), r = await fresh(s, u);
  assert.strictEqual(r.step, 'ok'); assert.strictEqual((await KC.verify(r.jwt)).ok, true);
  assert.deepStrictEqual(r.claims.realm_access.roles, ['ti']);
  const [h, , sig] = r.jwt.split('.');
  const fake = Buffer.from(JSON.stringify(Object.assign({}, r.claims, { realm_access: { roles: ['medico'] } }))).toString('base64url');
  assert.strictEqual((await KC.verify([h, fake, sig].join('.'))).ok, false);
});
test('5 senhas erradas bloqueiam; desbloqueio libera', async () => {
  const s = base(), u = pick(s, 'TI'); u.mfa = null;
  for (let i = 0; i < 5; i++) await go(s, u, { password: 'x' });
  assert.strictEqual(u.locked, true); assert.strictEqual((await go(s, u)).step, 'erro');
  IAM.support(s, { name: 'N1', role: 'n1' }, u.guid, 'unlock', '12345');
  assert.strictEqual((await go(s, u)).step, 'ok');
});
test('aplicação com MFA: cadastra, valida o código e respeita o papel', async () => {
  const s = base(), nurse = pick(s, 'Enfermagem'); nurse.mfa = null;
  const a = await go(s, nurse, { client: 'prontuario' });
  assert.strictEqual(a.step, 'cadastrar_mfa');
  assert.strictEqual((await go(s, nurse, { client: 'prontuario', otp: '000000x' })).step, 'cadastrar_mfa');
  assert.strictEqual((await go(s, nurse, { client: 'prontuario', otp: await KC.totp(a.secret) })).step, 'ok');
  const ti = pick(s, 'TI'); ti.mfa = null;
  const b = await go(s, ti, { client: 'prontuario' });
  assert.strictEqual((await go(s, ti, { client: 'prontuario', otp: await KC.totp(b.secret) })).step, 'negado');
});
test('senha temporária obriga troca', async () => {
  const s = base(), u = pick(s, 'TI'); u.mfa = null;
  IAM.support(s, { name: 'N1', role: 'n1' }, u.guid, 'password', '12345');
  const temp = u.password;
  assert.strictEqual((await go(s, u, { password: temp })).step, 'trocar_senha');
  assert.strictEqual((await go(s, u, { password: temp, newPassword: 'NovaSenha9' })).step, 'ok');
});
test('desligamento derruba a sessão, mas o token segue válido até expirar', async () => {
  const s = base(), u = pick(s, 'TI'), r = await fresh(s, u);
  u.ou = 'Desligados'; IAM.applyPlan(s, IAM.planSync(s));
  assert.strictEqual(KC.introspect(s, r.claims), false);
  assert.strictEqual((await KC.verify(r.jwt)).ok, true);
  assert.strictEqual((await KC.verify(r.jwt, r.claims.exp + 1)).ok, false);
  assert.strictEqual((await go(s, u)).step, 'erro');
});
test('área nova pelo construtor vale na próxima sincronização', async () => {
  const s = base(), admin = { name: 'A', role: 'admin' };
  assert.strictEqual(IAM.addProfile(s, admin, '__proto__', {}).ok, false);
  assert.strictEqual(IAM.addProfile(s, admin, 'Farmácia', { groups: ['GG_Farmacia'], role: 'farmacia', sku: 'F1', approver: 'Coord.' }).ok, true);
  s.stock.F1++;
  const u = IAM.addPerson(s, { name: 'Nova Pessoa', department: 'Farmácia' }); IAM.applyPlan(s, IAM.planSync(s));
  assert.deepStrictEqual(s.identities[u.guid].groups, ['GG_Farmacia']);
});
