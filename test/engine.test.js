const test = require('node:test'), assert = require('node:assert');
const IAM = require('../src/engine.js');
const sync = (s, o) => IAM.applyPlan(s, IAM.planSync(s), o);
const person = s => Object.values(s.ad).find(u => u.employeeID && u.department === 'TI');

test('base inicial é estável e ignora conta de serviço', () => {
  const s = IAM.createState(200); const p = IAM.planSync(s);
  assert.strictEqual(p.actions.length, 0); assert.strictEqual(p.ignored, 2);
});
test('simulação não altera nada', () => {
  const s = IAM.createState(50); person(s).ou = 'Desligados';
  const before = JSON.stringify(s); IAM.planSync(s); assert.strictEqual(JSON.stringify(s), before);
});
test('desligado: desabilita já; licença sai só no dia 60', () => {
  const s = IAM.createState(50), u = person(s); u.ou = 'Desligados'; sync(s);
  const id = s.identities[u.guid];
  assert.strictEqual(u.enabled, false); assert.strictEqual(id.sessions, 0); assert.strictEqual(id.sku, 'E3');
  s.day = 59; sync(s); assert.strictEqual(id.sku, 'E3');
  s.day = 60; sync(s); assert.strictEqual(id.sku, null); assert.deepStrictEqual(id.groups, []);
});
test('afastado nunca perde licença; retorno reativa', () => {
  const s = IAM.createState(50), u = person(s); u.ou = 'Afastados'; sync(s); s.day = 400; sync(s);
  assert.strictEqual(s.identities[u.guid].sku, 'E3'); assert.strictEqual(u.enabled, false);
  u.ou = 'Colaboradores'; sync(s); assert.strictEqual(u.enabled, true);
});
test('admissão detectada; sem estoque fica pendente e depois licencia', () => {
  const s = IAM.createState(50); s.stock.E3 = IAM.count(s, 'E3');
  const u = IAM.addPerson(s, { name: 'Novo Teste', department: 'TI' }); sync(s);
  assert.strictEqual(s.identities[u.guid].sku, null);
  assert.strictEqual(IAM.planSync(s).actions.length, 0);
  s.stock.E3++; sync(s); assert.strictEqual(s.identities[u.guid].sku, 'E3');
});
test('recontratação antes do prazo cancela a retenção', () => {
  const s = IAM.createState(50), u = person(s); u.ou = 'Desligados'; sync(s);
  s.day = 30; u.ou = 'Colaboradores'; sync(s); s.day = 100; sync(s);
  assert.strictEqual(s.identities[u.guid].sku, 'E3'); assert.strictEqual(u.enabled, true);
});
test('trava: desligamento em massa exige aprovação', () => {
  const s = IAM.createState(100);
  Object.values(s.ad).filter(u => u.employeeID).slice(0, 30).forEach(u => u.ou = 'Desligados');
  assert.strictEqual(sync(s).blocked, true);
  assert.strictEqual(Object.values(s.identities).filter(i => i.status === 'desligado').length, 0);
  assert.strictEqual(sync(s, { approved: true }).applied, 30);
});
test('objeto sumido do AD não é apagado', () => {
  const s = IAM.createState(20), u = person(s); delete s.ad[u.guid]; sync(s);
  assert.strictEqual(s.identities[u.guid].missing, true); assert.strictEqual(IAM.planSync(s).actions.length, 0);
});
test('10 mil usuários: segunda sincronização em menos de 2 s', () => {
  const s = IAM.createState(10000); const t = Date.now(); IAM.planSync(s);
  assert.ok(Date.now() - t < 2000);
});

const N1 = { name: 'Ana Atendimento', role: 'n1' }, IA = { name: 'Igor IAM', role: 'iam' }, AU = { name: 'Aud', role: 'auditor' };
const boss = area => ({ name: 'Gestor', role: 'aprovador', area });
test('conta nunca ativada é desabilitada após 30 dias e não perde licença', () => {
  const s = IAM.createState(20), u = IAM.addPerson(s, { name: 'Sem Acesso', department: 'TI' }); sync(s);
  s.day = 29; assert.strictEqual(IAM.planSync(s).actions.length, 0);
  s.day = 30; sync(s); assert.strictEqual(u.enabled, false); assert.strictEqual(s.identities[u.guid].sku, 'E3');
  assert.strictEqual(IAM.planSync(s).actions.length, 0);
});
test('atendimento exige perfil e chamado; não age em desligado', () => {
  const s = IAM.createState(30), u = person(s); u.locked = true;
  assert.strictEqual(IAM.support(s, AU, u.guid, 'unlock', '12345').ok, false);
  assert.strictEqual(IAM.support(s, N1, u.guid, 'unlock', '12').ok, false);
  assert.strictEqual(u.locked, true);
  assert.strictEqual(IAM.support(s, N1, u.guid, 'unlock', '12345').ok, true);
  assert.strictEqual(s.audit[0].ticket, '12345');
  u.ou = 'Desligados'; sync(s);
  assert.strictEqual(IAM.support(s, N1, u.guid, 'password', '12345').ok, false);
});
test('licença manual: afastado não perde, desligado não recebe, remoção não volta sozinha', () => {
  const s = IAM.createState(30), u = person(s), id = s.identities[u.guid];
  assert.strictEqual(IAM.setLicense(s, N1, u.guid, null, '12345').ok, false);
  u.ou = 'Afastados'; sync(s); assert.strictEqual(IAM.setLicense(s, IA, u.guid, null, '12345').ok, false);
  u.ou = 'Colaboradores'; sync(s); assert.strictEqual(IAM.setLicense(s, IA, u.guid, null, '12345').ok, true);
  sync(s); assert.strictEqual(id.sku, null);
  u.ou = 'Desligados'; sync(s); assert.strictEqual(IAM.setLicense(s, IA, u.guid, 'E3', '12345').ok, false);
});
test('acesso extra: só o aprovador da área decide', () => {
  const s = IAM.createState(30), u = person(s);
  assert.strictEqual(IAM.requestAccess(s, N1, u.guid, 'GG_Relatorios', '55555').ok, true);
  const id = s.requests[0].id;
  assert.strictEqual(IAM.decide(s, N1, id, true).ok, false);
  assert.strictEqual(IAM.decide(s, boss('RH'), id, true).ok, false);
  assert.strictEqual(IAM.decide(s, boss('TI'), id, true).ok, true);
  assert.ok(s.identities[u.guid].groups.includes('GG_Relatorios'));
});
test('cenário de demonstração tem casos para tratar', () => {
  const s = IAM.seedDemo(IAM.createState(420));
  const kinds = new Set(IAM.attention(s).map(p => p.kind));
  for (const k of ['bloqueada', 'senha', 'sem_mfa', 'sem_uso', 'desligado_licenca', 'pendente']) assert.ok(kinds.has(k), k);
  assert.ok(IAM.planSync(s).actions.some(a => a.type === 'nao_ativada'));
  assert.strictEqual(IAM.planSync(s).blocked, false);
});

const ADM = { name: 'Alex Admin', role: 'admin' };
test('grupos de e-mail: entram na admissão, trocam na mudança, ficam no afastamento e saem só com a limpeza', () => {
  const s = IAM.createState(30), u = person(s), id = s.identities[u.guid];
  assert.deepStrictEqual(id.mail, ['DL_Todos', 'DL_TI']);
  u.department = 'RH'; sync(s); assert.deepStrictEqual(id.mail, ['DL_Todos', 'DL_RH']);
  u.ou = 'Afastados'; sync(s); assert.strictEqual(id.mail.length, 2);
  u.ou = 'Desligados'; sync(s); assert.strictEqual(id.mail.length, 2);
  s.day = 60; sync(s); assert.deepStrictEqual(id.mail, []); assert.deepStrictEqual(id.removed.mail, ['DL_Todos', 'DL_RH']);
});
test('sincronização: bloqueia na hora e deixa concessão e remoção pendentes', () => {
  const s = IAM.createState(50), u = person(s); u.ou = 'Desligados';
  const n = IAM.addPerson(s, { name: 'Novo Teste', department: 'TI' }); s.stock.E3++;
  assert.strictEqual(IAM.applyCuts(s, IA, '').ok, false);
  assert.strictEqual(IAM.applyCuts(s, IA, '12345').ok, true);
  assert.strictEqual(u.enabled, false); assert.ok(!s.identities[n.guid]);
  assert.strictEqual(IAM.requestSync(s, IA, '12345').ok, true);
  assert.ok(!s.identities[n.guid]); assert.strictEqual(IAM.requestSync(s, IA, '12345').ok, false);
  const id = s.requests[0].id;
  assert.strictEqual(IAM.decide(s, IA, id, true).ok, false);
  assert.strictEqual(IAM.decide(s, boss('TI'), id, true).ok, false);
  assert.strictEqual(IAM.decide(s, ADM, id, true).ok, true);
  assert.deepStrictEqual(s.identities[n.guid].mail, ['DL_Todos', 'DL_TI']);
});
test('trava de massa: nem os bloqueios passam sem segunda pessoa', () => {
  const s = IAM.createState(100);
  Object.values(s.ad).filter(u => u.employeeID).slice(0, 30).forEach(u => u.ou = 'Desligados');
  assert.strictEqual(IAM.applyCuts(s, IA, '12345').applied, 0);
  IAM.requestSync(s, IA, '12345'); IAM.decide(s, ADM, s.requests[0].id, true);
  assert.strictEqual(Object.values(s.identities).filter(i => i.status === 'desligado').length, 30);
});
test('licença, estoque e grupo de e-mail só mudam depois de aprovados por outra pessoa', () => {
  const s = IAM.createState(30), u = person(s), id = s.identities[u.guid];
  assert.strictEqual(IAM.requestLicense(s, IA, u.guid, null, '').ok, false);
  assert.strictEqual(IAM.requestLicense(s, IA, u.guid, null, '12345').ok, true);
  assert.strictEqual(id.sku, 'E3'); IAM.decide(s, ADM, s.requests[0].id, true); assert.strictEqual(id.sku, null);
  const before = s.stock.E3; IAM.requestStock(s, ADM, 'E3', 1, '12345'); assert.strictEqual(s.stock.E3, before);
  assert.strictEqual(IAM.decide(s, ADM, s.requests[0].id, true).ok, false);
  IAM.decide(s, IA, s.requests[0].id, true); assert.strictEqual(s.stock.E3, before + 1);
  IAM.requestAccess(s, N1, u.guid, 'DL_Projetos', '12345');
  assert.strictEqual(IAM.decide(s, IA, s.requests[0].id, true).ok, false);
  IAM.decide(s, boss('TI'), s.requests[0].id, true); assert.ok(id.mail.includes('DL_Projetos'));
  IAM.requestRemoval(s, N1, u.guid, 'DL_Projetos', '12345');
  IAM.decide(s, boss('TI'), s.requests[0].id, true); assert.ok(!id.mail.includes('DL_Projetos'));
});

test('licença automática do perfil só muda com aprovação de outra pessoa', () => {
  const E = require('../src/engine.js'), st = E.seedDemo(E.createState(120));
  const iam = { name: 'Igor IAM', role: 'iam' }, admin = { name: 'Alex Admin', role: 'admin' };
  const before = st.profiles['Enfermagem'].sku, next = before === 'E3' ? 'E1' : 'E3';
  assert.equal(E.requestProfileSku(st, iam, 'Enfermagem', next, '').ok, false);
  assert.equal(E.requestProfileSku(st, iam, 'Enfermagem', next, '123456').ok, true);
  const r = st.requests.find(x => x.kind === 'perfil');
  assert.equal(st.profiles['Enfermagem'].sku, before);
  assert.equal(E.decide(st, iam, r.id, true).ok, false);
  assert.equal(E.decide(st, admin, r.id, true).ok, true);
  assert.equal(st.profiles['Enfermagem'].sku, next);
});

test('afastado não sofre mudança de licença nem de grupo', () => {
  const E = require('../src/engine.js'), st = E.seedDemo(E.createState(120));
  const guid = Object.keys(st.identities).find(g => st.identities[g].status === 'afastado');
  const iam = { name: 'Igor IAM', role: 'iam' }, id = st.identities[guid];
  assert.equal(typeof id.leaveDay, 'number');
  assert.equal(E.requestLicense(st, iam, guid, 'E3', '123456', true).ok, false);
  assert.equal(E.requestRemoval(st, iam, guid, id.groups[0], '123456').ok, false);
  st.ad[guid].department = 'TI';
  assert.equal(E.planSync(st).actions.filter(a => a.guid === guid).length, 0);
});
