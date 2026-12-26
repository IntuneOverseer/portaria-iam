/* Provedor de identidade simulado, no estilo do Keycloak. MIT (c) 2026 William Da Silva Santos.
   TOTP (RFC 6238) e assinatura RS256 são calculados de verdade com WebCrypto. Não é o Keycloak. */
(function (root) {
  'use strict';
  const subtle = () => globalThis.crypto.subtle;
  const DEFAULT_PASS = 'Senha#123', ISSUER = 'https://sso.hospitalexemplo.example/realms/hospital';
  const B32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  const CLIENTS = [
    { id: 'intranet', name: 'Intranet', protocol: 'OIDC', roles: [], mfa: false, enabled: true },
    { id: 'prontuario', name: 'Prontuário eletrônico', protocol: 'OIDC', roles: ['assistencial', 'medico'], mfa: true, enabled: true },
    { id: 'folha', name: 'Folha de pagamento', protocol: 'SAML', roles: ['rh', 'financeiro'], mfa: true, enabled: true },
    { id: 'chamados', name: 'Portal de chamados', protocol: 'OIDC', roles: [], mfa: false, enabled: true }
  ];

  function setup(st) {
    if (st.clients) return st;
    st.clients = JSON.parse(JSON.stringify(CLIENTS)); st.sessions = []; st.events = []; st.policy = { maxFailures: 5, tokenMinutes: 5 };
    for (const [guid, id] of Object.entries(st.identities)) if (!st.ad[guid]) id.sessions = 0; else if (id.sessions > 0) { id.sessions = 1; st.sessions.push({ id: 's' + (++st.seq), guid, client: 'intranet', at: Date.now() - 600000 }); }
    return st;
  }
  // A identidade manda: se o ciclo de vida zerou as sessões, elas somem daqui.
  function prune(st) {
    st.sessions = st.sessions.filter(s => st.identities[s.guid] && st.identities[s.guid].sessions > 0);
    return st;
  }
  function event(st, type, user, client, detail) {
    st.events.unshift({ at: Date.now(), day: st.day, type, user, client: client || '', detail: detail || '' });
    st.events.length = Math.min(st.events.length, 300);
  }

  function newSecret() { const b = new Uint8Array(20); globalThis.crypto.getRandomValues(b); return Array.from(b, x => B32[x & 31]).join(''); }
  function decode32(s) {
    let bits = 0, val = 0; const out = [];
    for (const ch of s) { val = ((val << 5) | B32.indexOf(ch)) & 0xffffff; bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
    return new Uint8Array(out);
  }
  async function totp(secret, ms) {
    const counter = Math.floor((ms === undefined ? Date.now() : ms) / 30000), msg = new DataView(new ArrayBuffer(8));
    msg.setUint32(4, counter);
    const key = await subtle().importKey('raw', decode32(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
    const h = new Uint8Array(await subtle().sign('HMAC', key, msg.buffer)), o = h[19] & 15;
    return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1000000).padStart(6, '0');
  }

  const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const b64text = o => b64(new TextEncoder().encode(JSON.stringify(o)));
  const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  let keys;
  const keyPair = () => keys || (keys = subtle().generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, false, ['sign', 'verify']));

  async function issue(st, guid, client, sid) {
    const u = st.ad[guid], id = st.identities[guid], now = Math.floor(Date.now() / 1000);
    const claims = { iss: ISSUER, sub: guid, azp: client.id, sid, iat: now, exp: now + st.policy.tokenMinutes * 60, preferred_username: u.login, name: u.name,
      email: u.email, employeeID: u.employeeID, department: id.department, groups: id.groups, realm_access: { roles: id.role ? [id.role] : [] } };
    const head = b64text({ alg: 'RS256', typ: 'JWT', kid: 'demo' }) + '.' + b64text(claims);
    const sig = await subtle().sign('RSASSA-PKCS1-v1_5', (await keyPair()).privateKey, new TextEncoder().encode(head));
    return { jwt: head + '.' + b64(sig), claims };
  }
  // Validação local (o que a maioria das aplicações faz): só assinatura e validade.
  async function verify(jwt, nowSec) {
    const [h, p, s] = String(jwt).split('.');
    if (!s) return { ok: false, reason: 'Token malformado' };
    const good = await subtle().verify('RSASSA-PKCS1-v1_5', (await keyPair()).publicKey, unb64(s), new TextEncoder().encode(h + '.' + p));
    if (!good) return { ok: false, reason: 'Assinatura inválida' };
    const claims = JSON.parse(new TextDecoder().decode(unb64(p)));
    if ((nowSec === undefined ? Date.now() / 1000 : nowSec) >= claims.exp) return { ok: false, reason: 'Token expirado', claims };
    return { ok: true, reason: 'Assinatura e validade conferidas', claims };
  }
  // Introspecção: pergunta ao servidor se a sessão ainda existe.
  const introspect = (st, claims) => prune(st).sessions.some(s => s.id === claims.sid);

  /* Um passo do login. Chame de novo com newPassword ou otp conforme o "step" devolvido. */
  async function login(st, req) {
    const client = st.clients.find(c => c.id === req.client);
    const user = String(req.username || '').trim().toLowerCase();
    const fail = (detail, msg, step) => { event(st, 'LOGIN_ERROR', user, req.client, detail); return { step: step || 'erro', msg }; };
    if (!client || !client.enabled) return fail('client_disabled', 'Aplicação desativada.');
    const u = Object.values(st.ad).find(x => x.login === user || x.email === user);
    if (!u || !st.identities[u.guid]) return fail('user_not_found', 'Usuário ou senha inválidos.');
    const id = st.identities[u.guid];
    if (u.locked) return fail('user_temporarily_disabled', 'Conta bloqueada. Procure o atendimento.');
    if (req.password !== (u.password || DEFAULT_PASS)) {
      u.failures = (u.failures || 0) + 1;
      if (u.failures >= st.policy.maxFailures) { u.locked = true; event(st, 'USER_LOCKED', user, req.client, u.failures + ' tentativas'); }
      return fail('invalid_user_credentials', 'Usuário ou senha inválidos.');
    }
    if (!u.enabled) return fail('user_disabled', 'Conta desabilitada no AD.');
    if (u.tempPassword || u.pwdExpired) {
      const np = req.newPassword || '';
      if (!np) return { step: 'trocar_senha', msg: 'Defina uma nova senha para continuar.' };
      if (np.length < 8 || !/[A-Z]/.test(np) || !/\d/.test(np) || np === req.password) return { step: 'trocar_senha', msg: 'Use 8 ou mais caracteres, com maiúscula e número, diferente da atual.' };
      u.password = np; u.tempPassword = false; u.pwdExpired = false; event(st, 'UPDATE_PASSWORD', user, req.client);
      req.password = np;
    }
    if (client.mfa || u.mfa) {
      const enrolling = !u.mfa;
      if (!u.otpSecret) u.otpSecret = newSecret();
      if (!req.otp) return { step: enrolling ? 'cadastrar_mfa' : 'otp', secret: u.otpSecret, password: req.password };
      const now = Date.now(), valid = [await totp(u.otpSecret, now), await totp(u.otpSecret, now - 30000)];
      if (!valid.includes(req.otp)) { const r = fail('invalid_totp', 'Código inválido ou vencido.', enrolling ? 'cadastrar_mfa' : 'otp'); r.secret = u.otpSecret; r.password = req.password; return r; }
      if (enrolling) { u.mfa = 'OTP'; event(st, 'UPDATE_TOTP', user, req.client); }
    }
    if (client.roles.length && !client.roles.includes(id.role)) return fail('access_denied', 'Seu papel (' + (id.role || 'nenhum') + ') não dá acesso a ' + client.name + '.', 'negado');
    u.failures = 0; u.lastLogon = st.day;
    prune(st);
    const sid = 's' + (++st.seq);
    id.sessions++; st.sessions.push({ id: sid, guid: u.guid, client: client.id, at: Date.now() });
    event(st, 'LOGIN', user, client.id);
    return Object.assign({ step: 'ok', sid, guid: u.guid, client }, await issue(st, u.guid, client, sid));
  }
  function logout(st, sid, by) {
    const s = st.sessions.find(x => x.id === sid);
    if (!s) return false;
    st.sessions = st.sessions.filter(x => x !== s);
    const id = st.identities[s.guid];
    if (id) id.sessions = Math.max(0, id.sessions - 1);
    event(st, 'LOGOUT', st.ad[s.guid] ? st.ad[s.guid].login : s.guid, s.client, by ? 'encerrada por ' + by : '');
    return true;
  }
  function addClient(st, c) {
    const id = String(c.id || '').trim().toLowerCase(), name = String(c.name || '').trim();
    if (!/^[a-z][a-z0-9-]{2,30}$/.test(id)) return { ok: false, msg: 'Identificador: minúsculas, números e hífen (3 a 31).' };
    if (st.clients.some(x => x.id === id)) return { ok: false, msg: 'Já existe uma aplicação com esse identificador.' };
    if (!name) return { ok: false, msg: 'Dê um nome à aplicação.' };
    st.clients.push({ id, name, protocol: c.protocol === 'SAML' ? 'SAML' : 'OIDC', roles: c.roles || [], mfa: !!c.mfa, enabled: true });
    return { ok: true, msg: 'Aplicação ' + name + ' registrada.' };
  }

  const api = { DEFAULT_PASS, ISSUER, setup, prune, totp, login, logout, verify, introspect, addClient };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KC = api;
})(this);
