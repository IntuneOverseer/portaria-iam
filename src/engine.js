/* Portaria IAM - motor de ciclo de vida de identidade. MIT (c) 2026 William Da Silva Santos.
   Sem dependências: o mesmo arquivo roda no navegador (simulador) e no Node (testes e, depois, conectores reais). */
(function (root) {
  'use strict';
  const DEFAULTS = { activationDays: 30, idleDays: 90, retentionDays: 60, disableOnLeave: true, maxDisablePct: 5, maxDisableMin: 20 };
  const SKUS = { E3: 'Microsoft 365 E3', E1: 'Office 365 E1', F1: 'Microsoft 365 F1' };
  // Matriz de perfis (RBAC): departamento -> grupos no AD, papel no Keycloak, licença e aprovador.
  const PROFILES = {
    'TI':            { mail: ['DL_Todos', 'DL_TI'], groups: ['GG_TI', 'GG_VPN'],             role: 'ti',        sku: 'E3', approver: 'Gestor de TI' },
    'RH':            { mail: ['DL_Todos', 'DL_RH'], groups: ['GG_RH', 'GG_Folha_Leitura'],   role: 'rh',        sku: 'E3', approver: 'Gestor de RH' },
    'Financeiro':    { mail: ['DL_Todos', 'DL_Financeiro'], groups: ['GG_Financeiro'],               role: 'financeiro',sku: 'E3', approver: 'Gestor Financeiro' },
    'Enfermagem':    { mail: ['DL_Todos', 'DL_Enfermagem'], groups: ['GG_Enfermagem', 'GG_Prontuario'], role: 'assistencial', sku: 'F1', approver: 'Coord. de Enfermagem' },
    'Corpo Clínico': { mail: ['DL_Todos', 'DL_Medicos'], groups: ['GG_Medicos', 'GG_Prontuario'], role: 'medico',    sku: 'E1', approver: 'Diretor Clínico' },
    'Recepção':      { mail: ['DL_Todos', 'DL_Recepcao'], groups: ['GG_Recepcao'],                 role: 'atendimento', sku: 'F1', approver: 'Coord. de Atendimento' }
  };
  const TITLES = { 'TI': ['Analista de suporte', 'Analista de infraestrutura'], 'RH': ['Assistente de RH', 'Analista de RH'], 'Financeiro': ['Assistente financeiro', 'Analista financeiro'],
    'Enfermagem': ['Enfermeiro(a)', 'Técnico(a) de enfermagem'], 'Corpo Clínico': ['Médico(a) plantonista', 'Médico(a) especialista'], 'Recepção': ['Recepcionista', 'Atendente'] };
  const FIRST = ['Ana','Bruno','Carla','Diego','Elaine','Fábio','Gisele','Hugo','Iara','João','Karina','Lucas','Marina','Nelson','Olívia','Paulo','Renata','Sérgio','Tânia','Vinícius'];
  const LAST = ['Almeida','Barros','Cardoso','Dias','Esteves','Freitas','Gomes','Lima','Moraes','Nogueira','Pires','Queiroz','Ramos','Souza','Teixeira','Vieira'];

  function rng(seed) { let s = seed >>> 0 || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
  const count = (st, sku) => Object.values(st.identities).filter(i => i.sku === sku).length;

  function addPerson(st, p) {
    const n = ++st.seq;
    const login = 'u' + String(n).padStart(5, '0');
    const u = { guid: 'g-' + n, login, name: p.name, employeeID: p.service ? '' : 'M' + String(n).padStart(6, '0'),
      department: p.department || '', title: p.title || (p.service ? 'Conta de serviço' : (TITLES[p.department] || ['Assistente', 'Analista'])[n % 2]), ou: 'Colaboradores', enabled: true,
      email: login + '@hospitalexemplo.example', unit: p.unit || 'Unidade Central',
      vinculo: p.service ? 'Serviço' : p.vinculo || (p.department === 'Corpo Clínico' ? 'Corpo clínico' : 'CLT'),
      createdDay: st.day, lastLogon: null, mfa: null, locked: false, pwdExpired: false };
    st.ad[u.guid] = u;
    return u;
  }

  function createState(n, seed, config) {
    const r = rng(seed || 7), pick = a => a[Math.floor(r() * a.length)];
    const st = { day: 0, seq: 0, config: Object.assign({}, DEFAULTS, config), ad: {}, identities: {}, stock: {}, audit: [], profiles: JSON.parse(JSON.stringify(PROFILES)) };
    const depts = Object.keys(PROFILES);
    for (let i = 0; i < n; i++) addPerson(st, { name: pick(FIRST) + ' ' + pick(LAST), department: pick(depts) });
    addPerson(st, { name: 'svc-backup (conta de serviço)', service: true });
    addPerson(st, { name: 'svc-integracao (conta de serviço)', service: true });
    // Estoque com pouca folga, para aparecer a falta de licença.
    const need = {};
    for (const u of Object.values(st.ad)) if (u.employeeID) { const s = PROFILES[u.department].sku; need[s] = (need[s] || 0) + 1; }
    for (const s of Object.keys(SKUS)) st.stock[s] = (need[s] || 0) + 3;
    applyPlan(st, planSync(st), { approved: true, baseline: true });
    for (const u of Object.values(st.ad)) if (u.employeeID) { u.lastLogon = 0; u.mfa = 'OTP'; }
    st.requests = [];
    return st;
  }

  // Calcula o que precisa mudar. NÃO altera nada (é o "dry-run").
  function planSync(st) {
    const cfg = st.config, actions = [], ignored = [];
    const free = {};
    for (const s of Object.keys(st.stock)) free[s] = st.stock[s] - count(st, s);
    const reserve = sku => (free[sku] > 0 ? (free[sku]--, true) : false);
    const add = (type, u, detail, extra) => actions.push(Object.assign({ type, guid: u.guid, name: u.name, detail }, extra));

    for (const u of Object.values(st.ad)) {
      if (!u.employeeID) { ignored.push(u.guid); continue; }           // conta não nominal: fora da automação
      const id = st.identities[u.guid];
      const target = u.ou === 'Desligados' ? 'desligado' : u.ou === 'Afastados' ? 'afastado' : 'ativo';
      const prof = st.profiles[u.department];
      if (!id) {
        if (target === 'desligado') { add('registrar_desligado', u, 'Já chegou desligado: inicia a contagem de retenção'); continue; }
        if (!prof) { add('sem_perfil', u, 'Departamento "' + u.department + '" sem perfil: precisa de aprovador', { pending: true }); continue; }
        const got = reserve(prof.sku);
        add('admissao', u, 'Grupos ' + prof.groups.join(', ') + '; e-mail ' + (prof.mail || []).join(', ') + '; ' + (got ? 'licença ' + prof.sku : 'SEM ESTOQUE de ' + prof.sku), { sku: got ? prof.sku : null, status: target });
        continue;
      }
      if (target === 'desligado') {
        if (id.status !== 'desligado') add('desligamento', u, 'Desabilita a conta e encerra as sessões; licença sai em ' + cfg.retentionDays + ' dias');
        else {
          if (u.enabled) add('desabilitar', u, 'Conta de desligado foi reabilitada no AD: desabilita de novo');
          if (!id.cleaned && st.day - id.terminatedDay >= cfg.retentionDays)
            add('limpeza', u, 'Retenção vencida: remove grupos de segurança e de e-mail' + (id.sku ? ' e licença ' + id.sku : ''));
        }
        continue;
      }
      if (id.status === 'desligado') {
        if (!prof) { add('sem_perfil', u, 'Recontratação sem perfil', { pending: true }); continue; }
        const keep = id.sku === prof.sku, got = keep || reserve(prof.sku);
        add('recontratacao', u, 'Cancela a retenção e reativa', { sku: got ? prof.sku : null, status: target });
        continue;
      }
      if (target === 'afastado' && id.status !== 'afastado') { add('afastamento', u, (cfg.disableOnLeave ? 'Desabilita a conta' : 'Mantém a conta ativa') + '; licença e grupos mantidos'); continue; }
      if (target === 'ativo' && id.status === 'afastado') { add('retorno', u, 'Reativa a conta'); continue; }
      if (target === 'afastado' && id.status === 'afastado') continue; // afastado não se mexe
      if (target === 'ativo' && u.enabled && u.lastLogon === null && st.day - u.createdDay >= cfg.activationDays) {
        add('nao_ativada', u, 'Nunca fez o primeiro acesso em ' + cfg.activationDays + ' dias: desabilita a conta'); continue;
      }
      if (!prof) { if (id.department !== u.department) add('sem_perfil', u, 'Mudou para departamento sem perfil', { pending: true }); continue; }
      if (id.department !== u.department) {
        const keep = id.sku === prof.sku, got = keep || reserve(prof.sku);
        add('mudanca', u, id.department + ' → ' + u.department + ': grupos ' + prof.groups.join(', '), { sku: got ? prof.sku : id.sku });
      } else if (target === 'ativo' && !id.sku && !id.manualSku && reserve(prof.sku)) add('licenciar', u, 'Estoque disponível: aplica ' + prof.sku, { sku: prof.sku });
    }
    // "Não localizado" não é "inexistente": nunca apaga, só sinaliza.
    for (const [guid, id] of Object.entries(st.identities))
      if (!st.ad[guid] && !id.missing) actions.push({ type: 'nao_localizado', guid, name: id.name, detail: 'Objeto não veio do AD: revisar manualmente' });

    const disables = actions.filter(a => a.type === 'desligamento' || a.type === 'nao_ativada' || (a.type === 'afastamento' && cfg.disableOnLeave)).length;
    const limit = Math.max(cfg.maxDisableMin, Math.ceil(Object.keys(st.identities).length * cfg.maxDisablePct / 100));
    return { actions, ignored: ignored.length, disables, limit, blocked: disables > limit };
  }

  function applyPlan(st, plan, opts) {
    opts = opts || {};
    if (plan.blocked && !opts.approved) return { applied: 0, blocked: true };
    let applied = 0;
    for (const a of plan.actions) {
      if (a.pending) continue;
      const u = st.ad[a.guid];
      let id = st.identities[a.guid];
      const prof = u && st.profiles[u.department];
      const access = () => { id.mail = (prof.mail || []).slice(); id.groups = prof.groups.slice(); id.role = prof.role; id.department = u.department; id.manualSku = false; };
      switch (a.type) {
        case 'admissao':
          id = st.identities[a.guid] = { name: u.name, status: a.status, sku: a.sku, sessions: 0 };
          access(); u.enabled = !(a.status === 'afastado' && st.config.disableOnLeave);
          if (u.enabled) id.sessions = 1; break;
        case 'registrar_desligado':
          st.identities[a.guid] = { name: u.name, status: 'desligado', department: u.department, groups: [], mail: [], sku: null, sessions: 0, terminatedDay: st.day, cleaned: false };
          u.enabled = false; break;
        case 'desligamento': id.status = 'desligado'; id.terminatedDay = st.day; id.cleaned = false; id.sessions = 0; u.enabled = false; break;
        case 'desabilitar': u.enabled = false; id.sessions = 0; break;
        case 'limpeza': id.removed = { groups: id.groups.slice(), mail: (id.mail || []).slice() }; id.mail = []; id.groups = []; id.role = null; id.sku = null; id.cleaned = true; break;
        case 'recontratacao': access(); id.status = a.status; id.sku = a.sku; delete id.terminatedDay; id.cleaned = false;
          u.enabled = !(a.status === 'afastado' && st.config.disableOnLeave); break;
        case 'afastamento': id.status = 'afastado'; id.leaveDay = st.day; if (st.config.disableOnLeave) { u.enabled = false; id.sessions = 0; } break;
        case 'retorno': delete id.leaveDay; id.status = 'ativo'; u.enabled = true; break;
        case 'mudanca': access(); id.sku = a.sku; break;
        case 'licenciar': id.sku = a.sku; break;
        case 'nao_ativada': u.enabled = false; id.sessions = 0; break;
        case 'nao_localizado': id.missing = true; break;
      }
      applied++;
      if (!opts.baseline) st.audit.unshift({ guid: a.guid, day: st.day, type: a.type, name: a.name, detail: a.detail, by: opts.by || 'sincronização', ticket: opts.ticket || '' });
    }
    st.audit.length = Math.min(st.audit.length, 500);
    return { applied, blocked: false };
  }

  // ---------- Perfis de quem usa o painel ----------
  const PERMS = {
    admin:     ['support', 'license', 'rh', 'sync', 'approve', 'request', 'export', 'config'],
    iam:       ['support', 'license', 'rh', 'sync', 'approve', 'request', 'export'],
    n1:        ['support', 'request'],
    aprovador: ['approve'],
    auditor:   ['export']
  };
  const can = (actor, perm) => !!actor && (PERMS[actor.role] || []).includes(perm);
  const ticketOk = t => /^\d{5,10}$/.test(String(t || ''));
  function log(st, actor, type, name, detail, ticket, guid) {
    st.audit.unshift({ guid, day: st.day, type, name, detail, by: actor.name, ticket: ticket || '' });
    st.audit.length = Math.min(st.audit.length, 500);
  }

  // ---------- Pontos de atenção ----------
  function problems(st, guid) {
    const u = st.ad[guid], id = st.identities[guid], out = [], cfg = st.config;
    if (!u || !u.employeeID) return out;
    const add = (kind, sev, text) => out.push({ guid, name: u.name, kind, sev, text });
    if (!id) { add('pendente', 'aviso', st.profiles[u.department] ? 'No AD, ainda não sincronizado' : 'Área sem perfil de acesso'); return out; }
    if (u.ou === 'Desligados' && u.enabled) add('desligado_ativo', 'erro', 'Desligado no AD com a conta habilitada');
    if (id.status === 'desligado' && id.sku) add('desligado_licenca', 'info', 'Desligado com licença, em retenção (' + Math.max(0, cfg.retentionDays - (st.day - id.terminatedDay)) + ' dias para sair)');
    if (id.status !== 'ativo') return out;
    if (u.locked) add('bloqueada', 'erro', 'Conta bloqueada');
    if (u.pwdExpired) add('senha', 'aviso', 'Senha expirada');
    if (!u.mfa) add('sem_mfa', 'aviso', 'Sem segundo fator registrado');
    if (!id.sku) add('sem_licenca', 'aviso', 'Ativo sem licença');
    if (u.lastLogon === null) add('nunca_acessou', 'aviso', 'Nunca fez o primeiro acesso');
    else if (id.sku && st.day - u.lastLogon >= cfg.idleDays) add('sem_uso', 'aviso', 'Sem acesso há ' + (st.day - u.lastLogon) + ' dias, com licença');
    return out;
  }
  const attention = st => Object.keys(st.ad).flatMap(g => problems(st, g));

  // ---------- Diagnóstico de chamado: cada linha é uma evidência lida do objeto ----------
  const SYMPTOMS = { login: 'Não consigo entrar', licenca: 'Sem e-mail ou sem Office', mfa: 'Perdi o celular do segundo fator', acesso: 'Acesso negado a sistema ou pasta' };
  function diagnose(st, guid, symptom) {
    const u = st.ad[guid], id = st.identities[guid], prof = st.profiles[u.department], c = [];
    const add = (ok, label, next) => c.push({ ok, label, next: ok ? '' : next });
    add(u.ou === 'Colaboradores', 'OU no AD: ' + u.ou, 'Confirmar a situação com o RH antes de liberar qualquer acesso. Não reativar pelo atendimento.');
    add(u.enabled, u.enabled ? 'Conta habilitada' : 'Conta desabilitada', 'Verificar o motivo na auditoria. Escalar para o time de IAM.');
    add(!!id, id ? 'Identidade já sincronizada' : 'Identidade ainda não sincronizada', 'Time de IAM deve sincronizar (ou definir o perfil da área).');
    if (symptom === 'login' || symptom === 'mfa') {
      add(!u.locked, u.locked ? 'Conta bloqueada' : 'Conta sem bloqueio', 'Confirmar a identidade do solicitante e desbloquear.');
      add(!u.pwdExpired, u.pwdExpired ? 'Senha expirada' : 'Senha dentro da validade', 'Confirmar a identidade e gerar senha temporária.');
      add(!!u.mfa && symptom !== 'mfa', u.mfa ? 'Segundo fator registrado: ' + u.mfa : 'Sem segundo fator', u.mfa ? 'Confirmar a identidade e reiniciar o segundo fator.' : 'Orientar o cadastro no próximo acesso.');
    }
    if (symptom === 'licenca') {
      add(!!(id && id.sku), id && id.sku ? 'Licença: ' + SKUS[id.sku] : 'Sem licença atribuída', 'Ver o estoque e atribuir a licença do perfil.');
      if (prof) add(st.stock[prof.sku] - count(st, prof.sku) > 0 || !!(id && id.sku), 'Saldo de ' + prof.sku + ': ' + (st.stock[prof.sku] - count(st, prof.sku)), 'Sem saldo: pedir compra ou liberar licença parada.');
    }
    if (symptom === 'acesso') {
      add(!!prof, prof ? 'Área com perfil: ' + u.department : 'Área sem perfil: ' + u.department, 'Definir perfil e aprovador da área.');
      const missing = prof && id ? prof.groups.filter(g => !(id.groups || []).includes(g)) : [];
      add(!!id && !missing.length, missing.length ? 'Faltam grupos do perfil: ' + missing.join(', ') : 'Grupos atuais: ' + ((id && id.groups || []).join(', ') || 'nenhum'), 'Sincronizar. Acesso fora do perfil exige solicitação aprovada.');
    }
    return c;
  }

  // ---------- Ações do atendimento ----------
  const SUPPORT = { unlock: 'Desbloqueio de conta', password: 'Senha temporária', mfa: 'Reinício do segundo fator', sessions: 'Encerramento de sessões' };
  function support(st, actor, guid, type, ticket) {
    const u = st.ad[guid], id = st.identities[guid];
    if (!can(actor, 'support')) return { ok: false, msg: 'Seu perfil não pode executar esta ação.' };
    if (!ticketOk(ticket)) return { ok: false, msg: 'Informe o número do chamado (5 a 10 dígitos).' };
    if (!u || !id) return { ok: false, msg: 'Identidade não sincronizada.' };
    if (type !== 'sessions' && (id.status !== 'ativo' || u.ou !== 'Colaboradores')) return { ok: false, msg: 'Só contas de colaboradores ativos. Confirme a situação com o RH.' };
    let extra = '';
    if (type === 'unlock') { if (!u.locked) return { ok: false, msg: 'A conta não está bloqueada.' }; u.locked = false; u.failures = 0; }
    else if (type === 'password') {
      u.password = 'Tmp#' + String(100000 + ((++st.seq * 7919) % 900000)); u.tempPassword = true; u.pwdExpired = false; u.failures = 0;
      extra = ' A senha temporária foi enviada ao celular do colaborador (simulado); o atendimento não a vê.';
    }
    else if (type === 'mfa') { u.mfa = null; u.otpSecret = null; id.sessions = 0; }
    else if (type === 'sessions') id.sessions = 0;
    else return { ok: false, msg: 'Ação desconhecida.' };
    log(st, actor, type, u.name, SUPPORT[type], ticket, guid);
    return { ok: true, msg: SUPPORT[type] + ' registrado no chamado ' + ticket + '.' + extra };
  }

  // ---------- Licença manual, com travas ----------
  function licenseChecks(st, actor, guid, sku, ticket) {
    const u = st.ad[guid], id = st.identities[guid], c = [];
    const add = (ok, label, warn) => c.push({ ok, label, warn: !!warn });
    add(can(actor, 'license'), 'Perfil autorizado a alterar licenças');
    add(ticketOk(ticket), 'Número do chamado (5 a 10 dígitos)');
    add(!!id, 'Identidade sincronizada');
    if (!id) return c;
    if (id.status === 'afastado' || u.ou === 'Afastados') add(false, 'Pessoa afastada: não mexer em licença');
    add((id.sku || null) !== (sku || null), 'A alteração muda alguma coisa');
    if (sku) {
      add(id.status !== 'desligado' && u.ou !== 'Desligados', 'Desligado não recebe licença');
      add(!!SKUS[sku] && st.stock[sku] - count(st, sku) > 0, 'Há saldo no estoque');
    } else {
      add(id.status !== 'afastado' && u.ou !== 'Afastados', 'Afastado nunca perde a licença');
    }
    return c;
  }
  function setLicense(st, actor, guid, sku, ticket, aware) {
    const bad = licenseChecks(st, actor, guid, sku, ticket).filter(x => !x.ok && !(x.warn && aware));
    if (bad.length) return { ok: false, msg: 'Bloqueado: ' + bad.map(x => x.label).join('; ') + '.' };
    const id = st.identities[guid], before = id.sku;
    id.sku = sku || null; id.manualSku = true;
    log(st, actor, 'licenca', st.ad[guid].name, (before || 'nenhuma') + ' → ' + (sku || 'nenhuma'), ticket, guid);
    return { ok: true, before, msg: 'Licença alterada.' };
  }

  // ---------- Pendências: tudo que concede ou remove acesso espera outra pessoa aprovar ----------
  const EXTRA_GROUPS = ['GG_VPN', 'GG_Relatorios', 'GG_Pasta_Projetos', 'GG_Faturamento_Leitura'];
  const EXTRA_MAIL = ['DL_Projetos', 'DL_Plantao', 'DL_Lideranca'];
  // Bloqueios valem na hora; o resto do plano entra na fila de aprovação.
  const CUT_TYPES = ['desligamento', 'registrar_desligado', 'desabilitar', 'afastamento', 'nao_ativada', 'nao_localizado'];
  const groupsOf = id => (id.groups || []).concat(id.mail || []);
  const actionKey = a => a.type + ':' + a.guid;
  const noTicket = { ok: false, msg: 'Informe o número do chamado (5 a 10 dígitos).' };
  function push(st, actor, r, logType, logName, logDetail) {
    st.requests.unshift(Object.assign({ id: ++st.seq, by: actor.name, day: st.day, status: 'pendente' }, r));
    log(st, actor, logType, logName, logDetail, r.ticket, r.guid);
    return { ok: true, msg: 'Pendente de aprovação no chamado ' + r.ticket + '.' };
  }
  const open = (st, f) => st.requests.some(r => r.status === 'pendente' && f(r));

  function requestGroup(st, actor, guid, group, ticket, remove) {
    const u = st.ad[guid], id = st.identities[guid];
    if (!can(actor, 'request')) return { ok: false, msg: 'Seu perfil não abre solicitações.' };
    if (!ticketOk(ticket)) return noTicket;
    if (id && id.status === 'afastado') return { ok: false, msg: 'Pessoa afastada: grupos e licença são mantidos.' };
    if (!u || !id || (!remove && id.status !== 'ativo')) return { ok: false, msg: 'Só para colaboradores ativos.' };
    if (!remove && !EXTRA_GROUPS.concat(EXTRA_MAIL).includes(group)) return { ok: false, msg: 'Grupo fora da lista permitida.' };
    if (remove && !groupsOf(id).includes(group)) return { ok: false, msg: 'A pessoa não está nesse grupo.' };
    if ((!remove && groupsOf(id).includes(group)) || open(st, r => r.guid === guid && r.group === group)) return { ok: false, msg: 'Já possui o grupo ou há pedido em aberto.' };
    return push(st, actor, { kind: remove ? 'remover' : 'grupo', guid, name: u.name, area: id.department, group, ticket }, 'pedido', u.name, (remove ? 'Pediu a remoção do grupo ' : 'Pediu o grupo ') + group);
  }
  const requestAccess = (st, actor, guid, group, ticket) => requestGroup(st, actor, guid, group, ticket, false);
  const requestRemoval = (st, actor, guid, group, ticket) => requestGroup(st, actor, guid, group, ticket, true);

  function requestLicense(st, actor, guid, sku, ticket, aware) {
    const bad = licenseChecks(st, actor, guid, sku, ticket).filter(x => !x.ok && !(x.warn && aware));
    if (bad.length) return { ok: false, msg: 'Bloqueado: ' + bad.map(x => x.label).join('; ') + '.' };
    const id = st.identities[guid], name = st.ad[guid].name;
    if (open(st, r => r.kind === 'licenca' && r.guid === guid)) return { ok: false, msg: 'Já há um pedido de licença em aberto para essa pessoa.' };
    const change = (id.sku || 'nenhuma') + ' → ' + (sku || 'nenhuma');
    return push(st, actor, { kind: 'licenca', guid, name, area: id.department, sku: sku || null, aware: !!aware, change, ticket }, 'pedido', name, 'Pediu a licença ' + change);
  }
  function requestStock(st, actor, sku, delta, ticket) {
    if (!can(actor, 'config')) return { ok: false, msg: 'Seu perfil não pode executar esta ação.' };
    if (!ticketOk(ticket)) return noTicket;
    if (!SKUS[sku] || (delta !== 1 && delta !== -1)) return { ok: false, msg: 'Ação desconhecida.' };
    if (open(st, r => r.kind === 'estoque' && r.sku === sku)) return { ok: false, msg: 'Já há um ajuste de estoque em aberto para essa licença.' };
    const change = (delta > 0 ? '+1' : '-1') + ' licença';
    return push(st, actor, { kind: 'estoque', name: sku, area: '', sku, delta, change, ticket }, 'pedido', sku, 'Pediu ajuste de estoque: ' + change);
  }

  // Licença automática do perfil: vale para admissão, recontratação e mudança de área dali em diante.
  function requestProfileSku(st, actor, area, sku, ticket) {
    if (!can(actor, 'license')) return { ok: false, msg: 'Seu perfil não pode executar esta ação.' };
    if (!ticketOk(ticket)) return noTicket;
    const p = st.profiles[area];
    if (!p || !SKUS[sku] || p.sku === sku) return { ok: false, msg: 'Escolha uma licença diferente da atual.' };
    if (open(st, r => r.kind === 'perfil' && r.area === area)) return { ok: false, msg: 'Já há uma troca em aberto para esse perfil.' };
    const change = p.sku + ' → ' + sku;
    return push(st, actor, { kind: 'perfil', name: area, area, sku, change, ticket }, 'pedido', area, 'Pediu licença automática ' + change);
  }

  // Separa o plano: o que bloqueia agora, o que precisa de aprovação e o que já está na fila.
  function splitPlan(st, plan) {
    const queued = new Set(st.requests.filter(r => r.kind === 'sync' && r.status === 'pendente').flatMap(r => r.items));
    const all = plan.actions.filter(a => !a.pending);
    const free = all.filter(a => !queued.has(actionKey(a)));
    // Trava de massa: acima do limite, até os bloqueios precisam de segunda pessoa.
    return { now: plan.blocked ? [] : free.filter(a => CUT_TYPES.includes(a.type)),
      approval: free.filter(a => plan.blocked || !CUT_TYPES.includes(a.type)),
      queued: all.filter(a => queued.has(actionKey(a))) };
  }
  function applyCuts(st, actor, ticket) {
    if (!can(actor, 'sync')) return { ok: false, msg: 'Seu perfil não pode executar esta ação.' };
    if (!ticketOk(ticket)) return noTicket;
    const plan = planSync(st), now = splitPlan(st, plan).now;
    const r = applyPlan(st, { actions: now }, { by: actor.name, ticket });
    return { ok: true, applied: r.applied, msg: r.applied + ' bloqueio(s) aplicado(s).' };
  }
  function requestSync(st, actor, ticket) {
    if (!can(actor, 'sync')) return { ok: false, msg: 'Seu perfil não pode executar esta ação.' };
    if (!ticketOk(ticket)) return noTicket;
    const list = splitPlan(st, planSync(st)).approval;
    if (!list.length) return { ok: false, msg: 'Nada novo para enviar.' };
    const change = list.length + ' ação(ões) de sincronização';
    return push(st, actor, { kind: 'sync', name: 'Sincronização', area: '', items: list.map(actionKey), change, ticket }, 'pedido', 'Sincronização', 'Pediu aprovação: ' + change);
  }

  // Quem pode decidir: nunca quem pediu; o aprovador de área só a própria área; grupo não é decidido pelo IAM.
  function canDecide(actor, r) {
    if (!can(actor, 'approve') || actor.name === r.by) return false;
    if (actor.area) return actor.area === r.area;
    return !(actor.role === 'iam' && (r.kind === 'grupo' || r.kind === 'remover'));
  }
  function decide(st, actor, reqId, approve) {
    const r = st.requests.find(x => x.id === reqId);
    if (!r || r.status !== 'pendente') return { ok: false, msg: 'Pedido não está pendente.' };
    if (actor && actor.name === r.by) return { ok: false, msg: 'Quem pede não aprova o próprio pedido.' };
    if (!canDecide(actor, r)) return { ok: false, msg: 'Seu perfil não decide este pedido.' };
    const kind = r.kind || 'grupo', id = st.identities[r.guid], subject = r.group || r.change;
    if (approve) {
      if (kind === 'grupo' || kind === 'remover') {
        const mail = r.group.startsWith('DL_'), key = mail ? 'mail' : 'groups';
        if (kind === 'grupo') {
          if (!id || id.status !== 'ativo' || id.department !== r.area) return { ok: false, msg: 'A pessoa mudou de situação ou de área. Recuse o pedido.' };
          if (!(id[key] = id[key] || []).includes(r.group)) id[key].push(r.group);
        } else if (id) id[key] = (id[key] || []).filter(g => g !== r.group);
      } else if (kind === 'licenca') {
        const bad = licenseChecks(st, { role: 'admin' }, r.guid, r.sku, r.ticket).filter(x => !x.ok && !(x.warn && r.aware));
        if (bad.length) return { ok: false, msg: 'Bloqueado: ' + bad.map(x => x.label).join('; ') + '.' };
        id.sku = r.sku; id.manualSku = r.sku !== ((st.profiles[st.ad[r.guid].department] || {}).sku);
      } else if (kind === 'perfil') {
        st.profiles[r.area].sku = r.sku;
      } else if (kind === 'estoque') {
        if (st.stock[r.sku] + r.delta < count(st, r.sku)) return { ok: false, msg: 'O estoque ficaria menor que o uso.' };
        st.stock[r.sku] += r.delta;
      } else if (kind === 'sync') {
        const plan = planSync(st);
        applyPlan(st, { actions: plan.actions.filter(a => r.items.includes(actionKey(a))) }, { by: actor.name, ticket: r.ticket });
      }
    }
    r.status = approve ? 'aprovado' : 'recusado'; r.decidedBy = actor.name;
    log(st, actor, approve ? 'aprovacao' : 'recusa', r.name, subject, r.ticket, r.guid);
    return { ok: true, msg: 'Pedido ' + r.status + '.' };
  }

  // ---------- Desligamento pelo RH: move o objeto no AD e bloqueia na mesma hora ----------
  function terminate(st, actor, guid, ticket, login) {
    const u = st.ad[guid], id = st.identities[guid];
    if (!can(actor, 'rh')) return { ok: false, msg: 'Seu perfil não pode executar esta ação.' };
    if (!ticketOk(ticket)) return noTicket;
    if (!u || !u.employeeID) return { ok: false, msg: 'Só para colaboradores.' };
    if (u.ou === 'Desligados' && (!id || id.status === 'desligado')) return { ok: false, msg: 'Essa pessoa já está desligada.' };
    if (String(login || '').trim().toLowerCase() !== u.login) return { ok: false, msg: 'O login digitado não confere com a pessoa escolhida.' };
    u.ou = 'Desligados';
    log(st, actor, 'ad', u.name, 'Movido para Desligados', ticket, guid);
    const type = id ? 'desligamento' : 'registrar_desligado';
    const detail = id ? 'Desabilita a conta e encerra as sessões; licença sai em ' + st.config.retentionDays + ' dias' : 'Já chegou desligado: inicia a contagem de retenção';
    applyPlan(st, { actions: [{ type, guid, name: u.name, detail }] }, { by: actor.name, ticket });
    return { ok: true, msg: u.name + ': desligamento aplicado. Conta desabilitada e sessões encerradas.' };
  }

  // Histórico fictício dos últimos meses, coerente com a situação atual de cada pessoa, para os relatórios.
  function seedHistory(st) {
    let n = 0;
    const tk = () => String(247100 + (++n) * 7);
    const put = (day, type, u, detail, by, ticket) => st.audit.push({ guid: u.guid, day, type, name: u.name, detail, by, ticket });
    const who = i => ['Igor IAM', 'Alex Admin'][i % 2];
    const all = Object.values(st.ad).filter(u => u.employeeID && st.identities[u.guid]);
    all.forEach((u, i) => {
      const id = st.identities[u.guid];
      if (id.status === 'desligado') {
        const t = tk(), d = id.terminatedDay;
        put(d, 'ad', u, 'Movido para Desligados', who(i), t);
        put(d, 'desligamento', u, 'Desabilita a conta e encerra as sessões; licença sai em ' + st.config.retentionDays + ' dias', who(i), t);
      } else if (id.status === 'afastado') {
        const t = tk();
        put(id.leaveDay, 'ad', u, 'Movido para Afastados', who(i), t);
        put(id.leaveDay, 'afastamento', u, 'Desabilita a conta; licença e grupos mantidos', who(i), t);
      }
    });
    const active = all.filter(u => st.identities[u.guid].status === 'ativo');
    active.filter(u => u.createdDay > st.day - 90 && st.identities[u.guid].sku).forEach(u => {
      const t = tk(), id = st.identities[u.guid];
      put(u.createdDay, 'ad', u, 'Usuário criado no AD', 'Alex Admin', t);
      put(u.createdDay, 'admissao', u, 'Grupos ' + id.groups.join(', ') + '; e-mail ' + id.mail.join(', ') + '; licença ' + id.sku, 'Igor IAM', t);
    });
    const types = [['unlock', SUPPORT.unlock], ['password', SUPPORT.password], ['mfa', SUPPORT.mfa], ['sessions', SUPPORT.sessions]];
    active.filter((u, i) => i % 19 === 2).forEach((u, i) => { const [k, v] = types[i % 4]; put(-((i * 3) % 44), k, u, v, 'Ana Atendimento', tk()); });
    active.filter(u => !st.identities[u.guid].sku && st.identities[u.guid].manualSku).forEach((u, i) => {
      const t = tk(), d = -(4 + i * 17), change = st.profiles[u.department].sku + ' → nenhuma';
      put(d, 'pedido', u, 'Pediu a licença ' + change, 'Igor IAM', t);
      put(d, 'aprovacao', u, change, 'Alex Admin', t);
    });
    st.audit.sort((a, b) => b.day - a.day);
  }

  // ---------- Construtor: nova área com perfil de acesso ----------
  function addProfile(st, actor, name, p) {
    name = String(name || '').trim();
    const groups = (p.groups || []).map(g => String(g).trim()).filter(Boolean);
    if (!can(actor, 'sync')) return { ok: false, msg: 'Seu perfil não cria áreas.' };
    if (!/^[\p{L}\d ]{3,30}$/u.test(name) || ['__proto__', 'constructor', 'prototype'].includes(name)) return { ok: false, msg: 'Nome da área: 3 a 30 letras ou números.' };
    if (Object.prototype.hasOwnProperty.call(st.profiles, name)) return { ok: false, msg: 'Essa área já existe.' };
    if (!groups.length || !groups.every(g => /^GG_[A-Za-z0-9_]{2,40}$/.test(g))) return { ok: false, msg: 'Grupos no formato GG_Nome, separados por vírgula.' };
    if (!/^[a-z][a-z0-9_-]{1,30}$/.test(p.role || '')) return { ok: false, msg: 'Papel em minúsculas, sem espaço (ex.: farmacia).' };
    if (!SKUS[p.sku]) return { ok: false, msg: 'Escolha a licença.' };
    if (!String(p.approver || '').trim()) return { ok: false, msg: 'Toda área precisa de um aprovador.' };
    const mail = (p.mail || []).map(g => String(g).trim()).filter(Boolean);
    if (!mail.every(g => /^DL_[A-Za-z0-9_]{2,40}$/.test(g))) return { ok: false, msg: 'Grupos de e-mail no formato DL_Nome, separados por vírgula.' };
    st.profiles[name] = { mail: mail.length ? mail : ['DL_Todos'], groups, role: p.role, sku: p.sku, approver: String(p.approver).trim() };
    log(st, actor, 'perfil', name, 'Perfil criado: ' + groups.join(', ') + ' / ' + p.role + ' / ' + p.sku, '');
    return { ok: true, msg: 'Área ' + name + ' criada.' };
  }

  // ---------- Cenário de demonstração (situações prontas para treinar) ----------
  function seedDemo(st, seed) {
    const r = rng(seed || 11), pick = a => a[Math.floor(r() * a.length)];
    const people = Object.values(st.ad).filter(u => u.employeeID);
    people.forEach((u, i) => {
      const id = st.identities[u.guid];
      u.unit = pick(['Hospital Central', 'Clínica Norte', 'Clínica Sul', 'Laboratório']);
      if (i % 17 === 3 && u.department !== 'Corpo Clínico') u.vinculo = 'Terceiro';
      u.mfa = i % 9 === 4 ? null : (i % 4 ? 'OTP' : 'WebAuthn');
      u.lastLogon = i % 23 === 5 ? -(95 + Math.floor(r() * 80)) : -Math.floor(r() * 6);
      u.locked = i % 31 === 7; u.pwdExpired = i % 29 === 11;
      id.sessions = u.lastLogon > -2 ? 1 : 0;
      u.createdDay = -(200 + (i * 37) % 1500);
      if (i % 27 === 13) { u.ou = 'Desligados'; u.enabled = false; u.locked = u.pwdExpired = false; Object.assign(id, { status: 'desligado', terminatedDay: -Math.floor(r() * 55), sessions: 0, cleaned: false }); u.lastLogon = id.terminatedDay - 1; }
      else if (i % 33 === 17) { u.ou = 'Afastados'; u.enabled = false; u.locked = false; id.status = 'afastado'; id.leaveDay = -(5 + Math.floor(r() * 90)); id.sessions = 0; u.lastLogon = id.leaveDay - 1; }
    });
    for (const [name, dep, age] of [['Marina Lima', 'Enfermagem', 2], ['Hugo Ramos', 'Financeiro', 1], ['Tânia Freitas', 'Marketing', 3]])
      addPerson(st, { name, department: dep }).createdDay = st.day - age;
    for (const [i, age] of [[0, 41], [1, 33], [2, 12], [3, 6]]) {
      const u = addPerson(st, { name: ['Paulo Vieira', 'Elaine Dias', 'Renata Queiroz', 'Diego Nogueira'][i], department: 'Recepção' });
      u.createdDay = st.day - age;
      st.identities[u.guid] = { name: u.name, status: 'ativo', sku: 'F1', sessions: 0, department: 'Recepção', groups: st.profiles['Recepção'].groups.slice(), mail: st.profiles['Recepção'].mail.slice(), role: 'atendimento' };
      st.stock.F1++;
    }
    people.filter(u => st.identities[u.guid] && st.identities[u.guid].status === 'ativo' && st.identities[u.guid].sku && !u.locked && !u.pwdExpired).slice(20, 22)
      .forEach(u => { st.identities[u.guid].sku = null; st.identities[u.guid].manualSku = true; });
    const nurse = Object.values(st.ad).find(u => u.department === 'Enfermagem' && st.identities[u.guid] && st.identities[u.guid].status === 'ativo');
    if (nurse) st.requests.push({ id: ++st.seq, guid: nurse.guid, name: nurse.name, area: 'Enfermagem', group: 'GG_Relatorios', ticket: '248150', by: 'Ana Atendimento', day: st.day, status: 'pendente', kind: 'grupo' });
    seedHistory(st);
    return st;
  }

  const api = { DEFAULTS, SKUS, PROFILES, PERMS, SYMPTOMS, SUPPORT, EXTRA_GROUPS, EXTRA_MAIL, CUT_TYPES, requestRemoval, requestLicense, requestProfileSku, requestStock, requestSync, terminate, applyCuts, splitPlan, canDecide, createState, seedDemo, addPerson, planSync, applyPlan, count,
    can, ticketOk, problems, attention, diagnose, support, addProfile, licenseChecks, setLicense, requestAccess, decide };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.IAM = api;
})(this);
