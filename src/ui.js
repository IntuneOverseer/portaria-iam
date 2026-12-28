'use strict';
const VERSION='0.11.2', KEY='portaria-v8';
const assinatura=()=>`v${VERSION} · ${tr('Desenvolvido por','Developed by')} William Santos (KaLeK)`;
const P={flow:'M3 3h6v6H3z M15 15h6v6h-6z M9 6h9v9 M6 9v9h9',userx:'M10 11a4 4 0 100-8 4 4 0 000 8z M3 21a7 7 0 0114 0 M16 8l5 5 M21 8l-5 5',report:'M6 3h9l4 4v14H6z M15 3v4h4 M9 17v-4 M12.5 17v-7 M16 17v-2',shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4',home:'M3 11l9-8 9 8 M5 10v10h14V10',headset:'M4 14v-2a8 8 0 0116 0v2 M4 14h3v5H5a1 1 0 01-1-1z M20 14h-3v5h2a1 1 0 001-1z M17 19c0 1.5-2 2-4 2',
users:'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7z M2.5 20a6.5 6.5 0 0113 0 M16 4.5a3.5 3.5 0 010 7 M18 14a6 6 0 013.5 6',alert:'M12 3l10 18H2z M12 10v5 M12 18h.01',inbox:'M4 4h16v16H4z M4 14h4l2 3h4l2-3h4',userplus:'M10 11a4 4 0 100-8 4 4 0 000 8z M3 21a7 7 0 0114 0 M19 8v6 M16 11h6',
sync:'M20 7a8 8 0 00-14-1L4 9 M4 4v5h5 M4 17a8 8 0 0014 1l2-3 M20 20v-5h-5',key:'M14 10a5 5 0 10-4.6 3L3 19.5V21h4v-2h2v-2h2l1.5-1.5 M16 7h.01',grid:'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',list:'M9 6h11 M9 12h11 M9 18h11 M4 6h.01 M4 12h.01 M4 18h.01',
help:'M12 21a9 9 0 100-18 9 9 0 000 18z M9.5 9.5a2.5 2.5 0 015 .5c0 2-2.5 2-2.5 4 M12 17h.01',out:'M15 4h4v16h-4 M10 8l-4 4 4 4 M6 12h10',check:'M5 12l5 5 9-10',x:'M6 6l12 12 M18 6L6 18',down:'M12 4v11 M7 11l5 5 5-5 M5 20h14',copy:'M9 9h11v11H9z M5 15H4V4h11v1'};
const ico=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const THEMES=[['areia','Areia','#c0603c'],['brasa','Brasa','#ff6a1f'],['aurora','Aurora','#2447d8']];
const USERS=[
 {email:'admin@hospitalexemplo.example',name:'Alex Admin',role:'admin',title:'Administrador',desc:'Tudo, inclusive estoque e dados',icon:'shield'},
 {email:'n1@hospitalexemplo.example',name:'Ana Atendimento',role:'n1',title:'Analista N1 (linha de frente)',desc:'Diagnostica e resolve chamados',icon:'headset'},
 {email:'iam@hospitalexemplo.example',name:'Igor IAM',role:'iam',title:'Analista de IAM',desc:'Ciclo de vida, sincronização e licenças',icon:'key'},
 {email:'gestor@hospitalexemplo.example',name:'Gisele Gestora',role:'aprovador',area:'Enfermagem',title:'Aprovadora da Enfermagem',desc:'Aprova pedidos da própria área',icon:'check'},
 {email:'auditoria@hospitalexemplo.example',name:'Otávio Auditor',role:'auditor',title:'Auditor',desc:'Somente leitura e exportação',icon:'list'}];
const MENU=[['Geral',[['visao','home','Visão geral'],['estrutura','flow','Como funciona'],['atendimento','headset','Atendimento',a=>a.role!=='aprovador']]],
 ['Identidades',[['pessoas','users','Pessoas'],['atencao','alert','Pontos de atenção'],['admissao','userplus','Nova admissão (RH)',a=>IAM.can(a,'rh')],['desligamento','userx','Desligamento (RH)',a=>IAM.can(a,'rh')],['sync','sync','Sincronizar',a=>IAM.can(a,'sync')]]],
 ['Acessos',[['solicitacoes','inbox','Solicitações'],['licencas','key','Licenças'],['perfis','grid','Perfis (RBAC)']]],
 ['Governança',[['relatorios','report','Relatórios',a=>a.role!=='n1'],['auditoria','list','Auditoria',a=>a.role!=='n1'&&a.role!=='aprovador'],['ajuda','help','Sobre o sistema']]]];
const LABEL={admissao:'Admissão',registrar_desligado:'Já desligado',desligamento:'Desligamento',desabilitar:'Desabilitar',limpeza:'Limpeza (60 dias)',recontratacao:'Recontratação',afastamento:'Afastamento',retorno:'Retorno',mudanca:'Mudança de área',licenciar:'Licenciar',sem_perfil:'Pendente: sem perfil',nao_localizado:'Não localizado',nao_ativada:'Conta não ativada',
 unlock:'Desbloqueio',password:'Senha temporária',mfa:'Reinício de MFA',sessions:'Sessões encerradas',licenca:'Licença',pedido:'Pedido de acesso',aprovacao:'Aprovação',recusa:'Recusa',ad:'Alteração no AD (RH)',login:'Entrada no painel',estoque:'Estoque',exportacao:'Exportação',relatorio:'Relatório'};
const KIND={pendente:'Pendente de sincronização',desligado_ativo:'Desligado com conta ativa',desligado_licenca:'Desligado em retenção',bloqueada:'Conta bloqueada',senha:'Senha expirada',sem_mfa:'Sem MFA',sem_licenca:'Sem licença',nunca_acessou:'Nunca acessou',sem_uso:'Licença parada'};

let st, me=null, page='visao', q='', pg=0, sel=null, symptom='login', ticket='', draft=undefined, flash='', filt='', rq='', last=Date.now(), theme='areia';
const fresh=()=>IAM.seedDemo(IAM.createState(420));
try{theme=localStorage.getItem('portaria-theme3')||'areia';if(!THEMES.some(t=>t[0]===theme))theme='areia';st=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!st||!st.ad||!st.requests)st=fresh();
const save=()=>{KC.prune(st);try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const setTheme=t=>{theme=t;document.documentElement.dataset.theme=t;try{localStorage.setItem('portaria-theme3',t)}catch(e){}};
document.documentElement.dataset.theme=theme;
const audit=(type,name,detail,tk,guid)=>{st.audit.unshift({guid,day:st.day,type,name,detail,by:me.name,ticket:tk||''});st.audit.length=Math.min(st.audit.length,500)};

const dots=()=>`<div class="dots" role="group" aria-label="Tema">${THEMES.map(([id,n,c])=>`<button type="button" data-act="theme" data-v="${id}" aria-pressed="${id===theme}" aria-label="Tema ${n}" title="${n}"><i style="background:${c}"></i></button>`).join('')}</div>`;
const USERS_EN=[['Administrator','Everything, including stock and data'],['L1 analyst (front line)','Diagnoses and solves tickets'],['IAM analyst','Lifecycle, sync and licences'],['Nursing approver','Approves requests from her area'],['Auditor','Read and export only']];
const themes=()=>`<div class="themes" role="group" aria-label="Tema">${THEMES.map(([id,n,c])=>`<button type="button" data-act="theme" data-v="${id}" aria-pressed="${id===theme}"><span class="dot" style="background:${c}"></span>${n}</button>`).join('')}</div>`;
const table=(h,rows,empty)=>`<div class="tw"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')||`<tr><td colspan="${h.length}">${empty||'Nada para mostrar.'}</td></tr>`}</tbody></table></div>`;
const head=(t,s)=>`<div class="banner"><h1>${t}</h1><p class="sub">${s}</p></div>${flash?`<div class="note flash" role="status">${esc(flash)}</div>`:''}${pageHelp()}`;
const tag=(c,t)=>`<span class="tag ${c}">${esc(t||c)}</span>`;
const checks=list=>`<ul class="checks">${list.map(c=>`<li class="${c.ok?'ok':c.warn?'aviso':'erro'}">${ico(c.ok?'check':c.warn?'alert':'x')}<div><span style="color:var(--tx)">${esc(c.label)}</span>${c.next?`<br><small>Próximo passo: ${esc(c.next)}</small>`:''}</div></li>`).join('')}</ul>`;
const exportBtn=k=>gate('export',`<button data-act="csv" data-v="${k}">${ico('down')}Exportar CSV</button>`);
const findPeople=text=>{const n=norm(text);return Object.values(st.ad).filter(u=>norm(u.name+' '+u.login+' '+u.email+' '+u.employeeID+' '+u.department).includes(n))};
const openBtn=(g,n)=>me.role==='aprovador'?esc(n):`<button data-act="open" data-g="${g}">${esc(n)}</button>`;
const when=d=>d===null?'nunca':st.day-d<=0?'hoje':`há ${st.day-d} dia(s)`;

const ticketField=()=>`<input id="ticket" inputmode="numeric" placeholder="Nº do chamado" value="${esc(ticket)}" aria-label="Número do chamado"><button data-act="exticket">Chamado de exemplo</button>`;
// Pesquisa com sugestões prontas, para demonstrar sem precisar saber os dados de cor.
let lf='sem', adm={nome:'',dep:'',vin:''};
const EXADM=['Beatriz Nunes','Caio Prado','Daniela Rocha','Eduardo Matos','Fernanda Sales'];
const hit=(...v)=>norm(v.join(' ')).includes(norm(q));
const chips=list=>[...new Set(list.filter(Boolean))].slice(0,5).map(x=>`<button data-act="busca" data-v="${esc(x)}">${esc(x)}</button>`).join('');
const busca=(ph,sug)=>`<div class="row"><input id="q" placeholder="${ph}" value="${esc(q)}" aria-label="Buscar" style="flex:1;min-width:200px">${q?'<button data-act="busca" data-v="">Limpar</button>':''}</div>${sug.length?`<div class="row sug"><small>Experimente:</small>${chips(sug)}</div>`:''}`;
const LF={sem:['Ativos sem licença',(u,i)=>i.status==='ativo'&&!i.sku],com:['Ativos com licença',(u,i)=>i.status==='ativo'&&i.sku],afa:['Afastados',(u,i)=>i.status==='afastado'],des:['Desligados com licença',(u,i)=>i.status==='desligado'&&i.sku]};
function licPessoas(){
 const all=Object.values(st.ad).filter(u=>st.identities[u.guid]);
 const list=(q.length>=2?all.filter(u=>hit(u.name,u.login,u.email,u.employeeID,u.department)):all.filter(u=>LF[lf][1](u,st.identities[u.guid]))).slice(0,8),lic=IAM.can(me,'license');
 const btn=(g,v,t)=>lic?`<button data-act="licpick" data-g="${g}" data-v="${v}">${t}</button>`:gate('license',`<button data-act="licpick">${t}</button>`);
 return `<div class="card"><h2>Incluir ou remover licença de uma pessoa</h2><p class="mu">Pesquise ou use um filtro. O pedido pede número de chamado e a aprovação de outra pessoa.</p><div class="row">${Object.entries(LF).map(([k,v])=>`<button data-act="lf" data-v="${k}" ${q.length<2&&lf===k?'class="pri" aria-pressed="true"':'aria-pressed="false"'}>${v[0]}</button>`).join('')}</div>${busca('Nome, login, e-mail, matrícula ou área',['Ana','Enfermagem','u00002','M000010'])}<div class="row">${ticketField()}</div>`+
 table(['Pessoa','Situação','Licença','Ação'],list.map(u=>{const i=st.identities[u.guid],p=st.profiles[u.department];return `<tr><td>${esc(u.name)}<br><small>${u.login} · ${esc(u.department)}</small></td><td>${tag(i.status)}${i.status==='afastado'&&i.leaveDay!==undefined?`<br><small>há ${st.day-i.leaveDay} dia(s)</small>`:i.status==='desligado'?`<br><small>há ${st.day-i.terminatedDay} dia(s)</small>`:''}${pendingFor(u.guid).length?' '+tag('aviso','Aguarda aprovação'):''}</td><td>${i.sku?IAM.SKUS[i.sku]:'nenhuma'}</td><td>${i.status==='afastado'?'<small>Não mexer</small>':i.sku?btn(u.guid,i.sku,'Trocar')+' '+btn(u.guid,'','Remover'):btn(u.guid,p?p.sku:'F1','Incluir')}</td></tr>`}),'Ninguém neste filtro.')+'</div>'+(sel?licCard():'')}

// Casos prontos para demonstrar: cada cartão abre uma pessoa fictícia que está naquela situação agora.
const CASOS=[['Conta bloqueada','login',(u,i)=>i&&i.status==='ativo'&&u.locked],
 ['Senha expirada','login',(u,i)=>i&&i.status==='ativo'&&u.pwdExpired&&!u.locked],
 ['Perdeu o celular do segundo fator','mfa',(u,i)=>i&&i.status==='ativo'&&u.mfa&&!u.locked&&!u.pwdExpired],
 ['Acesso negado a uma pasta','acesso',(u,i)=>i&&i.status==='ativo'&&st.requests.some(r=>r.guid===u.guid&&r.status==='pendente')],
 ['Pessoa afastada','login',(u,i)=>i&&i.status==='afastado'],
 ['Pessoa desligada','licenca',(u,i)=>i&&i.status==='desligado'],
 ['Admissão ainda não sincronizada','licenca',(u,i)=>!i&&u.employeeID&&u.ou==='Colaboradores']];
function casos(){const all=Object.values(st.ad);
 const cards=CASOS.map(([t,s,f])=>{const u=all.find(x=>f(x,st.identities[x.guid]));return u?`<button class="caso" data-act="case" data-g="${u.guid}" data-v="${s}"><b>${t}</b><span>${esc(u.name)}</span><small>${u.login}</small></button>`:''}).join('');
 return `<div class="card"><h2>Casos para demonstrar</h2><p class="mu">Todos os dados são fictícios. Clique em um caso para abrir a ficha e o diagnóstico.</p><div class="casos">${cards}</div><h3>Ou pesquise</h3><div class="row">${['Ana','Teixeira','Enfermagem','u00002','M000010'].map(x=>`<button data-act="busca" data-v="${x}">${x}</button>`).join('')}</div><p class="mu">${all.filter(u=>u.employeeID).length} pessoas fictícias na base. Vale nome, login, e-mail, matrícula ou área.</p></div>`}
const needTicket=()=>{if(IAM.ticketOk(ticket))return false;flash='Informe o número do chamado (5 a 10 dígitos).';stamp(false,'Falta o chamado',flash);return true};
const REQ={grupo:'Incluir em grupo',remover:'Remover de grupo',licenca:'Licença',estoque:'Estoque',perfil:'Licença automática',sync:'Sincronização'};
const pendingFor=g=>st.requests.filter(r=>r.status==='pendente'&&(r.guid===g||(r.items||[]).some(k=>k.endsWith(':'+g))));
const origem=(u,i)=>{const p=st.profiles[u.department];return !i.sku?'Sem licença. Inclusão manual abaixo.':p&&p.sku===i.sku?`Origem: automática pelo perfil ${esc(u.department)}.`:'Origem: incluída manualmente, fora do perfil.'};
// Datas do simulador: o dia atual do sistema corresponde a hoje.
const dataDe=d=>new Date(Date.now()-(st.day-d)*864e5).toLocaleDateString(LANG==='en'?'en-GB':'pt-BR');
const desde=d=>d===undefined?'':`há ${Math.max(0,st.day-d)} dia(s), desde ${dataDe(d)}`;
function situacao(u,i){
 if(!i)return '';
 if(i.status==='afastado')return `<div class="note sit"><b>Afastado ${desde(i.leaveDay)}</b><p>Não mexer: grupos, e-mail e licença são mantidos.</p></div>`;
 if(i.status!=='desligado')return '';
 const falta=st.config.retentionDays-(st.day-i.terminatedDay),resta=i.sku||(i.groups||[]).length;
 return `<div class="note sit"><b>Desligado ${desde(i.terminatedDay)}</b><p>${!resta?'Grupos e licença já retirados.':falta>0?`Grupos e licença saem em ${falta} dia(s), com aprovação.`:'Retenção vencida: grupos e licença aguardam a limpeza.'}</p></div>`;
}
function licCard(){
 const i=st.identities[sel],u=st.ad[sel]; if(!i||!u)return '';
 if(i.status==='afastado')return `<div class="card"><h2>Licença · <span>${esc(u.name)}</span></h2>${situacao(u,i)}</div>`;
 const want=draft===undefined?i.sku||'':draft, lc=IAM.can(me,'license')?IAM.licenseChecks(st,me,sel,want||null,ticket):[];
 return gate('license',`<div class="card"><h2>Licença · <span>${esc(u.name)}</span></h2><p class="mu">${origem(u,i)}</p><div class="row"><select id="sku" aria-label="Licença"><option value="">Nenhuma</option>${Object.entries(IAM.SKUS).map(([k,v])=>`<option value="${k}" ${want===k?'selected':''}>${v} (saldo ${st.stock[k]-IAM.count(st,k)})</option>`).join('')}</select>${st.profiles[u.department]?`<button data-act="auto" data-v="${st.profiles[u.department].sku}">Usar a do perfil (${st.profiles[u.department].sku})</button>`:''}</div>${checks(lc)}${lc.some(c=>c.warn&&!c.ok)?'<label><input type="checkbox" id="aware" style="width:auto"> Estou ciente do aviso</label>':''}<button class="pri" data-act="lic">Enviar para aprovação</button></div>`);
}
function ficha(){
 const u=st.ad[sel]; if(!u)return '';
 const i=st.identities[sel],probs=IAM.problems(st,sel),sup=IAM.can(me,'support'),lic=IAM.can(me,'license');
 const d=IAM.diagnose(st,sel,symptom), hist=st.audit.filter(a=>a.guid===sel).slice(0,8);
 const done=st.audit.filter(a=>a.guid===sel&&a.ticket&&a.ticket===ticket).reverse();
 const note=`Olá,\n\nChamado ${ticket||'(informe o número)'} - ${IAM.SYMPTOMS[symptom]}\nUsuário: ${u.name} (${u.login})\n\nVerificações:\n${d.map(c=>(c.ok?'[ok] ':'[pendente] ')+c.label).join('\n')}\n\nAções realizadas:\n${done.length?done.map(a=>'- '+a.detail).join('\n'):'- Nenhuma alteração realizada.'}\n\nAtenciosamente,\n${me.name}`;
 return `<div class="two"><div>
 <div class="card"><h2 class="who">${avatar(u.name)}${esc(u.name)}</h2><p>${i?tag(i.status):tag('pendente')} ${probs.map(p=>tag(p.sev,KIND[p.kind])).join(' ')}</p>
 ${situacao(u,i)}
 <h3>Identificação</h3><dl><dt>Login (sAMAccountName)</dt><dd>${u.login}</dd><dt>E-mail / UPN</dt><dd>${u.email}</dd><dt>Matrícula</dt><dd>${u.employeeID||'não nominal'}</dd><dt>Vínculo</dt><dd>${esc(u.vinculo)}</dd></dl>
 <h3>Organização</h3><dl><dt>Cargo</dt><dd>${esc(u.title)}</dd><dt>Setor</dt><dd>${esc(u.department)}</dd><dt>Unidade</dt><dd>${esc(u.unit)}</dd><dt>Gestor da área</dt><dd>${esc((st.profiles[u.department]||{}).approver||'sem perfil')}</dd><dt>OU no AD</dt><dd class="dn">CN=${esc(u.name)},OU=${u.ou},DC=hospitalexemplo,DC=example</dd></dl>
 <h3>Conta no AD</h3><dl><dt>userAccountControl</dt><dd>${u.enabled?'512 · habilitada':'514 · desabilitada'}</dd><dt>Criada em</dt><dd>${dataDe(u.createdDay)}</dd><dt>Último acesso</dt><dd>${u.lastLogon===null?'nunca':dataDe(u.lastLogon)+' · '+when(u.lastLogon)}</dd><dt>Senha</dt><dd>${u.pwdExpired?'expirada':'dentro da validade'}</dd><dt>Bloqueio</dt><dd>${u.locked?'conta bloqueada':'sem bloqueio'}</dd><dt>Segundo fator</dt><dd>${u.mfa||'não registrado'}</dd><dt>Sessões</dt><dd>${i?i.sessions:0}</dd></dl>
 <h3>Acessos</h3><dl><dt>Grupos</dt><dd>${esc((i&&i.groups||[]).join(', ')||'nenhum')}</dd><dt>Grupos de e-mail</dt><dd>${esc((i&&i.mail||[]).join(', ')||'nenhum')}</dd><dt>Licença</dt><dd>${i&&i.sku?IAM.SKUS[i.sku]:'nenhuma'}</dd></dl>${pendingFor(sel).map(r=>`<p>${tag('aviso','Aguarda aprovação')} ${REQ[r.kind||'grupo']} · <span>chamado ${esc(r.ticket)}</span></p>`).join('')}</div>
 <div class="card"><h2>Histórico</h2>${hist.length?hist.map(a=>`<div><small>Dia ${a.day} · ${esc(a.by)}${a.ticket?' · chamado '+esc(a.ticket):''}</small><br>${LABEL[a.type]||a.type}: ${esc(a.detail)}</div>`).join(''):'<p class="mu">Sem registros.</p>'}</div></div>
 <div><div class="card"><h2>Diagnóstico do chamado</h2><div class="row"><select id="symptom" aria-label="Sintoma">${Object.entries(IAM.SYMPTOMS).map(([k,v])=>`<option value="${k}" ${k===symptom?'selected':''}>${v}</option>`).join('')}</select>${ticketField()}</div>${checks(d)}
 ${gate('support',`<div class="row">${Object.entries(IAM.SUPPORT).map(([k,v])=>`<button data-act="support" data-v="${k}">${v}</button>`).join('')}</div>`)}<small>${sup?'Confirme a identidade do solicitante antes de qualquer ação.':'Passe o mouse ou toque no cadeado para ver quem pode agir.'}</small></div>
 ${licCard()}
 ${i&&i.status!=='afastado'?gate('request',`<div class="card"><h2>Grupos fora do perfil</h2><div class="row"><select id="grp" aria-label="Grupo para incluir">${IAM.EXTRA_GROUPS.concat(IAM.EXTRA_MAIL).map(g=>`<option>${g}</option>`).join('')}</select><button data-act="req">Pedir inclusão</button></div><div class="row"><select id="rem" aria-label="Grupo para remover">${(i.groups||[]).concat(i.mail||[]).map(g=>`<option>${g}</option>`).join('')}</select><button data-act="unreq">Pedir remoção</button></div><small>DL_ é grupo de e-mail. Vai para o aprovador da área.</small></div>`):''}
 <div class="card"><h2>Nota de fechamento</h2><textarea id="note" readonly aria-label="Nota de fechamento">${esc(note)}</textarea><button data-act="copy">${ico('copy')}Copiar texto</button></div></div></div>`;
}

const VIEWS={
desligamento(){return dlView()},
estrutura(){return head('Como funciona','A estrutura do sistema e os três caminhos: admissão, afastamento e desligamento.')+`<div class="card">${mapaBox()}</div>`},
relatorios(){return relView()},
visao(){const ids=Object.values(st.identities),n=s=>ids.filter(i=>i.status===s).length,att=IAM.attention(st),plan=IAM.planSync(st),by={};att.forEach(a=>by[a.kind]=(by[a.kind]||0)+1);
 return head('Visão geral',`Hospital Exemplo (fictício) · dia simulado ${st.day}`)+`<div class="cards big">${[['Ativos',n('ativo')],['Afastados',n('afastado')],['Desligados',n('desligado')],['Sessões abertas',ids.reduce((a,i)=>a+i.sessions,0)],['Ações a sincronizar',plan.actions.length],['Pedidos pendentes',st.requests.filter(r=>r.status==='pendente').length]].map(c=>`<div class="card">${c[0]}<strong class="n">${c[1]}</strong></div>`).join('')}</div>
 <div class="two"><div class="card"><h2>O que precisa de atenção</h2>${Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="row" style="justify-content:space-between;margin-bottom:6px"><button data-act="kind" data-v="${k}">${KIND[k]}</button><b>${v}</b></div>`).join('')||'<p class="mu">Nada pendente.</p>'}</div>
 <div class="card"><h2>Licenças</h2>${Object.entries(IAM.SKUS).map(([k,v])=>{const u=IAM.count(st,k);return `<div style="margin-bottom:12px"><div class="row" style="justify-content:space-between;margin:0"><span>${v}</span><small>${u} de ${st.stock[k]}</small></div><div class="bar"><i style="width:${Math.min(100,u/st.stock[k]*100)}%"></i></div></div>`}).join('')}</div></div>
 ${gate('sync',`<div class="card"><h2>Laboratório</h2><div class="row"><button data-act="day" data-v="1">Avançar 1 dia</button><button data-act="day" data-v="30">Avançar 30 dias</button><button data-act="mass">Simular planilha errada (desligar 40)</button>${gate('config','<button data-act="reset">Reiniciar dados</button>')}</div></div>`)}
 <div class="card"><h3>Tema</h3>${themes()}</div>`},
atendimento(){const res=q.length>=3?findPeople(q).slice(0,8):[];
 return head('Atendimento','Do chamado à nota de fechamento numa tela só.')+`<div class="row"><input id="q" placeholder="Nome, login, e-mail ou matrícula (3 letras)" value="${esc(q)}" aria-label="Buscar pessoa" style="flex:1;min-width:200px"></div>${res.length?`<div class="row">${res.map(u=>`<button data-act="open" data-g="${u.guid}">${esc(u.name)} <small>${u.login}</small></button>`).join('')}</div>`:q.length>=3?'<p class="mu">Ninguém localizado com esse texto. Confira a grafia antes de concluir que a conta não existe.</p>':''}${sel?'<div class="row"><button data-act="back">Voltar aos casos de exemplo</button></div>'+ficha():casos()}`},
pessoas(){const list=findPeople(q).reverse(),pages=Math.max(1,Math.ceil(list.length/20));pg=Math.min(pg,pages-1);const rh=IAM.can(me,'rh');
 return head('Pessoas',rh?'Os botões de RH simulam a mudança no objeto do AD e pedem o número do chamado. Depois, sincronize.':'Cadastro lido do AD simulado.')+`<div class="row">${rh?ticketField():''}<input id="q" placeholder="Nome, login, matrícula ou área" value="${esc(q)}" aria-label="Buscar"><button data-act="pg" data-v="-1" ${pg?'':'disabled'}>Anterior</button><span>${pg+1} de ${pages}</span><button data-act="pg" data-v="1" ${pg<pages-1?'':'disabled'}>Próxima</button>${exportBtn('pessoas')}</div>`+
 table(['Pessoa','Área','Situação','Licença','AD','RH'],list.slice(pg*20,pg*20+20).map(u=>{const i=st.identities[u.guid];return `<tr><td>${avatar(u.name)} ${openBtn(u.guid,u.name)}<br><small>${u.login} · ${esc(u.vinculo)}</small></td><td>${rh&&u.employeeID?`<select data-dep="${u.guid}" aria-label="Área">${Object.keys(st.profiles).concat(st.profiles[u.department]?[]:[u.department]).map(d=>`<option ${d===u.department?'selected':''}>${esc(d)}</option>`).join('')}</select>`:esc(u.department||'—')}</td><td>${i?tag(i.status):u.employeeID?tag('pendente'):'fora da automação'}${pendingFor(u.guid).length?' '+tag('aviso','Aguarda aprovação'):''}</td><td>${i&&i.sku||'—'}</td><td>${u.ou}<br><small>${u.enabled?'habilitada':'desabilitada'}</small></td><td>${!IAM.can(me,'rh')?gate('rh','<button data-act="ou">RH</button>'):u.employeeID?['Colaboradores','Afastados','Desligados'].filter(o=>o!==u.ou&&!(u.ou==='Desligados'&&o==='Afastados')).map(o=>`<button data-act="ou" data-g="${u.guid}" data-v="${o}">${{Colaboradores:'Retornar',Afastados:'Afastar',Desligados:'Desligar'}[o]}</button>`).join(' '):''}</td></tr>`}))},
atencao(){const all=IAM.attention(st),list=all.filter(a=>(!filt||a.kind===filt)&&hit(a.name,a.text,(st.ad[a.guid]||{}).login));
 return head('Pontos de atenção','Risco de segurança e licença parada, antes de virar chamado.')+`<div class="row"><select id="filt" aria-label="Tipo"><option value="">Todos (${all.length})</option>${Object.entries(KIND).map(([k,v])=>`<option value="${k}" ${filt===k?'selected':''}>${v} (${all.filter(a=>a.kind===k).length})</option>`).join('')}</select>${exportBtn('atencao')}</div>`+busca('Pessoa, login ou o que foi visto',all.slice(0,40).filter((a,i)=>i%8===0).map(a=>a.name))+table(['Pessoa','Tipo','O que foi visto'],list.slice(0,200).map(a=>`<tr><td>${openBtn(a.guid,a.name)}</td><td>${tag(a.sev,KIND[a.kind])}</td><td>${esc(a.text)}</td></tr>`))},
solicitacoes(){const n=k=>st.requests.filter(r=>r.status===k).length,list=st.requests.filter(r=>(!rq||r.status===rq)&&hit(r.ticket,r.name,r.area,r.group||r.change,r.by));
 return head('Solicitações e pendências','Tudo que concede ou remove acesso passa por aqui. Quem pede não aprova.')+`<div class="row"><select id="rq" aria-label="Situação"><option value="">Todas (${st.requests.length})</option>${[['pendente','Pendentes'],['aprovado','Aprovadas'],['recusado','Recusadas']].map(([k,v])=>`<option value="${k}" ${rq===k?'selected':''}>${v} (${n(k)})</option>`).join('')}</select></div>`+busca('Chamado, pessoa, grupo ou quem pediu',st.requests.map(r=>r.ticket).concat(st.requests.map(r=>r.name)))+table(['Chamado','Tipo','Alvo','O que muda','Pedido por','Situação','Decisão'],list.map(r=>`<tr><td>${esc(r.ticket)}</td><td>${REQ[r.kind||'grupo']}</td><td>${esc(r.name)}<br><small>${esc(r.area)}</small></td><td>${esc(r.group||r.change)}${r.kind==='sync'?`<details><summary>Ver ações</summary>${r.items.slice(0,60).map(k=>{const[t,g]=k.split(':');return `<div><small>${LABEL[t]}</small> · ${esc((st.ad[g]||{}).name||g)}</div>`}).join('')}</details>`:''}</td><td>${esc(r.by)}</td><td>${tag(r.status)}</td><td>${r.status!=='pendente'?esc(r.decidedBy||'—'):IAM.canDecide(me,r)?`<button class="pri" data-act="dec" data-g="${r.id}" data-v="1">Aprovar</button> <button data-act="dec" data-g="${r.id}" data-v="0">Recusar</button>`:`<small>${r.by===me.name?'Outra pessoa precisa aprovar':'Aguarda o aprovador'}</small>`}</td></tr>`),'Nenhum pedido.')},
admissao(){return head('Nova admissão (RH)','Cria o usuário no AD simulado. O sistema o descobre na próxima sincronização.')+`<form id="f" class="row">${ticketField()}<input id="nome" required placeholder="Nome fictício" aria-label="Nome" value="${esc(adm.nome)}"><select id="dep" aria-label="Área">${Object.keys(st.profiles).concat('Marketing').map(d=>`<option ${adm.dep===d?'selected':''}>${d}</option>`).join('')}</select><select id="vin" aria-label="Vínculo">${['CLT','Corpo clínico','Terceiro'].map(x=>`<option ${adm.vin===x?'selected':''}>${x}</option>`).join('')}</select><button type="button" data-act="exadm">Preencher com exemplo</button><button class="pri">${ico('userplus')}Criar no AD</button></form><p class="sub">“Marketing” não tem perfil de propósito: serve para testar a pendência.</p>`},
sync(){const p=IAM.planSync(st),sp=IAM.splitPlan(st,p),rows=(l,c,t)=>l.slice(0,150).map(a=>`<tr><td>${LABEL[a.type]}</td><td>${esc(a.name)}</td><td>${esc(a.detail)}</td><td>${tag(c,t)}</td></tr>`);
 return head('Sincronizar','Bloqueios valem na hora. Concessões e remoções esperam outra pessoa aprovar.')+(p.blocked?`<div class="note"><b>Trava de segurança:</b> ${p.disables} contas seriam desabilitadas (limite ${p.limit}). Nada é bloqueado sem uma segunda pessoa aprovar.</div>`:'')+`<div class="row">${ticketField()}<button class="pri" data-act="cuts" ${sp.now.length?'':'disabled'}>${ico('x')}Aplicar ${sp.now.length} bloqueio(s) agora</button><button class="pri" data-act="send" ${sp.approval.length?'':'disabled'}>${ico('inbox')}Enviar ${sp.approval.length} para aprovação</button></div>`+table(['Ação','Pessoa','O que muda','Quando vale'],rows(sp.now,'erro','Na hora').concat(rows(sp.approval,'info','Precisa de aprovação'),rows(sp.queued,'aviso','Aguarda aprovação')),'AD e sistema estão iguais.')},
licencas(){return head('Licenças','Afastado continua com a licença. Desligado só libera depois da retenção.')+licPessoas()+`<h2>Estoque</h2>`+table(['Produto','Compradas','Em uso','Livres'].concat(['Ajustar estoque']),Object.entries(IAM.SKUS).map(([k,v])=>{const u=IAM.count(st,k);return `<tr><td>${v}</td><td>${st.stock[k]}</td><td>${u}</td><td><b>${st.stock[k]-u}</b></td><td>${gate('config',`<button data-act="stock" data-g="${k}" data-v="-1" ${st.stock[k]>u?'':'disabled'} aria-label="Remover uma">-1</button> <button data-act="stock" data-g="${k}" data-v="1" aria-label="Comprar uma">+1</button>`)}</td></tr>`}))},
perfis(){return head('Matriz de perfis','Área, grupos no AD, papel no Keycloak, licença e aprovador.')+(IAM.can(me,'license')?`<div class="card"><p class="mu">Defina aqui a licença que cada área recebe automaticamente. A troca pede chamado e aprovação, e vale para admissões, recontratações e mudanças de área dali em diante.</p><div class="row">${ticketField()}</div></div>`:'')+table(['Área','Grupos AD','Grupos de e-mail','Papel Keycloak','Licença automática','Grupo de licença no AD','Aprovador'],Object.entries(st.profiles).map(([d,p])=>`<tr><td>${esc(d)}</td><td>${esc(p.groups.join(', '))}</td><td>${esc((p.mail||[]).join(', '))}</td><td>${esc(p.role)}</td><td>${IAM.can(me,'license')?`<select data-prof="${esc(d)}" aria-label="Licença automática ${esc(d)}">${Object.keys(IAM.SKUS).map(k=>`<option ${k===p.sku?'selected':''}>${k}</option>`).join('')}</select>`:p.sku}${st.requests.some(r=>r.kind==='perfil'&&r.status==='pendente'&&r.area===d)?' '+tag('aviso','Aguarda aprovação'):''}</td><td>GG_LIC_${p.sku}</td><td>${esc(p.approver)}</td></tr>`))},
auditoria(){return head('Auditoria','Quem fez o quê, em que dia e com qual chamado.')+`<div class="row">${exportBtn('auditoria')}${gate('export',`<button data-act="siem">${ico('down')}Exportar para SIEM (JSON)</button>`)}</div>`+busca('Pessoa, analista ou chamado',st.audit.map(a=>a.ticket).concat(st.audit.map(a=>a.name).filter(x=>x!=='—')))+table(['Dia','Quem','Ação','Pessoa','Detalhe','Chamado'],st.audit.filter(a=>hit(a.name,a.by,a.ticket,a.detail,LABEL[a.type])).slice(0,200).map(a=>`<tr><td>${a.day}</td><td>${esc(a.by)}</td><td>${LABEL[a.type]||a.type}</td><td>${esc(a.name)}</td><td>${esc(a.detail)}</td><td>${esc(a.ticket)}</td></tr>`),'Sem registros ainda.')},
ajuda(){return head('Sobre o sistema',`Portaria IAM ${VERSION} · simulação com dados fictícios · Desenvolvido por William Santos (KaLeK)`)+`<div class="sobre">${stepCards()}${moreBlock()}</div><div class="two"><div class="card"><h2>Ciclo de vida</h2><p><b>1.</b> O RH muda o objeto no AD.</p><p><b>2.</b> O motor compara com o que já conhece e monta um plano.</p><p><b>3.</b> O analista confere e aplica. Desativação em massa trava.</p><p><b>Desligado:</b> desabilita e encerra sessões; grupos e licença saem após ${st.config.retentionDays} dias.</p><p><b>Afastado:</b> desabilita e nunca perde a licença.</p><p><b>Nunca ativada:</b> desabilita após ${st.config.activationDays} dias.</p></div><div class="card"><h2>Atendimento de chamado</h2><p><b>1.</b> Busque a pessoa e informe o número do chamado.</p><p><b>2.</b> Escolha o sintoma e leia as verificações de cima para baixo.</p><p><b>3.</b> Confirme a identidade do solicitante e execute só o que o diagnóstico apontar.</p><p><b>4.</b> Copie a nota de fechamento.</p><p><b>Simulado:</b> AD, Keycloak e Microsoft 365 não são contatados. O código MFA e a assinatura do token são calculados de verdade no navegador.</p></div></div>`+matrix()}};

let shown='';
function render(){
 const root=document.getElementById('root'),focus=document.activeElement&&document.activeElement.id,pos=focus&&document.activeElement.selectionStart;
 if(!me){shown='';watch();root.innerHTML=landing(USERS.map((u,i)=>`<button type="button" data-act="profile" data-v="${i}">${ico(u.icon)}<span>${tr(u.title,USERS_EN[i][0])}<br><small>${tr(u.desc,USERS_EN[i][1])}</small></span></button>`).join(''),dots());paint();const c=document.getElementById('net');if(c)c.dataset.drawn='';return}
 const nav=MENU.map(([g,items])=>`<h4>${g}</h4>`+items.map(([id,ic,l,rule])=>!rule||rule(me)?`<button data-page="${id}" aria-label="${l}" title="${l}" ${id===page?'aria-current="page"':''}>${ico(ic)}<span class="l">${l}</span></button>`:`<button class="locked" data-lock="m:${id}" aria-disabled="true" aria-label="${l}: sem acesso">${ico(ic)}<span class="l">${l}</span><span class="pad">${ico('lock')}</span></button>`).join('')).join('');
 root.innerHTML=`<div class="app"><nav aria-label="Menu"><div class="brand">${ico('shield')}<span>Portaria IAM</span></div>${langBar()}${nav}<h4>${esc(me.name)}</h4><button data-act="logout" title="Sair (${esc(me.title)})" aria-label="Sair">${ico('out')}<span class="l">Sair</span></button><p class="assina">${assinatura()}</p></nav><main><div class="wrap">${VIEWS[page]()}</div></main></div>`;
 if(shown!==page){shown=page;const m=root.querySelector('main');if(m){m.classList.add('enter');countUp(m)}}
 watch();
 if(focus){const e=document.getElementById(focus);if(e){e.focus();if(pos!=null)try{e.setSelectionRange(pos,pos)}catch(x){}}}
}
let saver=null;
if(window.claude&&window.claude.use)window.claude.use('downloads').then(d=>saver=d).catch(()=>{});
async function download(name,text,type){
 if(saver){try{await saver.save({filename:name,data:text})}catch(e){flash='Download cancelado ou indisponível.';render()}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
const cell=v=>{let s=String((LANG==='en'?T(v):v)??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
function csv(kind){
 const rows=kind==='pessoas'?[['nome','login','email','area','situacao','licenca','ou']].concat(Object.values(st.ad).map(u=>{const i=st.identities[u.guid]||{};return [u.name,u.login,u.email,u.department,i.status,i.sku,u.ou]}))
  :kind==='atencao'?[['nome','tipo','detalhe']].concat(IAM.attention(st).map(a=>[a.name,KIND[a.kind],a.text]))
  :[['dia','quem','acao','pessoa','detalhe','chamado']].concat(st.audit.map(a=>[a.day,a.by,a.type,a.name,a.detail,a.ticket]));
 audit('exportacao','—','Exportou CSV: '+kind);save();
 download(`portaria-${kind}-dia${st.day}.csv`,'\ufeff'+rows.map(r=>r.map(cell).join(';')).join('\r\n'),'text/csv');
}
const say=r=>{flash=r.msg;stamp(r.ok,r.ok?(/^Pendente/.test(r.msg)?'Pendente':'Feito'):'Não permitido',r.msg)};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const{page:p,act,v,g}=b.dataset;last=Date.now();
 if(p){if(p==='licencas'&&page!==p)sel=null;page=p;flash='';q='';pg=0;return render()}
 if(!act)return;
 if(act.startsWith('kc-')){kcClick(act,v,g);return}
 if(act.startsWith('rel-')||act.startsWith('dl-')){relClick(act,v,g);return}
 if(act==='theme'){setTheme(v);return render()}
 if(act==='profile'){const u=USERS[+v];me=u;page=u.role==='n1'?'atendimento':u.role==='aprovador'?'solicitacoes':'visao';flash='';sel=null;q='';ticket='';rp.t=null;rp.g='';rp.area='';rp.d=15;dl.g=null;audit('login',u.name,'Entrou como '+u.title);save();return render()}
 if(act==='goin')return document.querySelector('.panel').scrollIntoView({behavior:calmFx()?'auto':'smooth'});
 if(act==='slide')return showSlide(+v);
 if(act==='film'){film.paused=!film.paused;b.textContent=film.paused?'Reproduzir':'Pausar';return}
 if(act==='logout'){reset();me=null;sel=null;flash='';return render()}
 if(act==='copy'){const t=document.getElementById('note');t.select();const ok=()=>b.lastChild.textContent='Copiado';if(navigator.clipboard)navigator.clipboard.writeText(t.value).then(ok,()=>{if(document.execCommand('copy'))ok()});else if(document.execCommand('copy'))ok();return}
 flash='';
 if(act==='open'){sel=g;page='atendimento';draft=undefined;q=''}
 if(act==='case'){sel=g;symptom=v;draft=undefined;q=''}
 if(act==='busca'){q=v;pg=0;if(page==='atendimento')sel=null}
 if(act==='exticket')ticket=String(249000+Math.floor(Math.random()*900));
 if(act==='lf'){lf=v;q=''}
 if(act==='auto')draft=v;
 if(act==='licpick'&&IAM.can(me,'license')){sel=g;draft=v}
 if(act==='exadm'){const i=Object.keys(st.ad).length%EXADM.length;adm={nome:EXADM[i],dep:'Enfermagem',vin:'CLT'};if(!ticket)ticket=String(249000+Math.floor(Math.random()*900))}
 if(act==='back'){sel=null;q=''}
 if(act==='kind'){filt=v;page='atencao'}
 if(act==='pg')pg+=+v;
 if(act==='csv')csv(v);
 if(act==='siem'&&IAM.can(me,'export'))download(`portaria-siem-dia${st.day}.jsonl`,st.audit.map(a=>JSON.stringify({source:'portaria-iam',day:a.day,actor:a.by,event:a.type,target:a.name,detail:LANG==='en'?T(a.detail):a.detail,ticket:a.ticket})).join('\n'),'application/x-ndjson');
 if(act==='support')say(IAM.support(st,me,sel,v,ticket));
 if(act==='lic'){const aw=document.getElementById('aware'),r=IAM.requestLicense(st,me,sel,document.getElementById('sku').value||null,ticket,aw&&aw.checked);say(r);if(r.ok)draft=undefined}
 if(act==='req')say(IAM.requestAccess(st,me,sel,document.getElementById('grp').value,ticket));
 if(act==='unreq')say(IAM.requestRemoval(st,me,sel,document.getElementById('rem').value,ticket));
 if(act==='cuts')say(IAM.applyCuts(st,me,ticket));
 if(act==='send')say(IAM.requestSync(st,me,ticket));
 if(act==='dec')say(IAM.decide(st,me,+g,v==='1'));
 if(act==='day'&&IAM.can(me,'sync')){st.day+=+v;flash=`Agora é o dia ${st.day}. Confira em Sincronizar.`}
 if(act==='ou'&&IAM.can(me,'rh')){if(needTicket())return render();st.ad[g].ou=v;audit('ad',st.ad[g].name,'Movido para '+v,ticket,g);flash=`${st.ad[g].name}: movido para ${v} no AD. Falta sincronizar.`}
 if(act==='stock'&&IAM.can(me,'config'))say(IAM.requestStock(st,me,g,+v,ticket));
 if(act==='mass'&&IAM.can(me,'sync')){Object.values(st.ad).filter(u=>u.employeeID&&u.ou==='Colaboradores').slice(0,40).forEach(u=>u.ou='Desligados');page='sync'}
 if(act==='reset'&&IAM.can(me,'config')){st=fresh();prepare();reset();sel=null;flash='Dados reiniciados.'}
 save();render();if(act==='licpick'){const s=document.getElementById('sku');if(s)s.scrollIntoView({block:'center'})}});
document.addEventListener('input',e=>{last=Date.now();if(e.target.id==='q'){q=e.target.value;pg=0;render()}if(e.target.id==='nome')adm.nome=e.target.value;if(e.target.id==='ticket'){ticket=e.target.value.trim();render()}});
document.addEventListener('change',e=>{const t=e.target,g=t.dataset.dep;
 if(t.dataset.prof){if(needTicket())return render();say(IAM.requestProfileSku(st,me,t.dataset.prof,t.value,ticket));save();render()}
 else if(g&&IAM.can(me,'rh')){if(needTicket())return render();st.ad[g].department=t.value;audit('ad',st.ad[g].name,'Área alterada para '+t.value,ticket,g);flash='Área alterada no AD. Falta sincronizar.';save();render()}
 else if(t.id==='dep')adm.dep=t.value;else if(t.id==='vin')adm.vin=t.value;else if(t.id==='symptom'){symptom=t.value;render()}else if(t.id==='sku'){draft=t.value;render()}else if(t.id==='filt'){filt=t.value;render()}else if(t.id==='rq'){rq=t.value;render()}});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='kcf')return;last=Date.now();
 const n=document.getElementById('nome').value.trim();if(!n||!IAM.can(me,'rh'))return;if(needTicket())return render();
 const nu=IAM.addPerson(st,{name:n,department:document.getElementById('dep').value,vinculo:document.getElementById('vin').value});audit('ad',n,'Usuário criado no AD',ticket,nu.guid);flash=`${n} criado no AD. Vá em Sincronizar.`;adm={nome:'',dep:'',vin:''};save();render()});
setInterval(()=>{if(me&&Date.now()-last>30*60000){me=null;flash='Sessão encerrada por inatividade.';render()}},30000);
