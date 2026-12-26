'use strict';
Object.assign(P,{login:'M14 4h5v16h-5 M11 8l4 4-4 4 M3 12h12',app:'M3 5h18v14H3z M3 9h18 M7 7h.01',pulse:'M3 12h4l2-6 4 12 2-6h6',wand:'M4 20L15 9 M14 4v3 M19 6l-2 2 M20 11h-3 M13 8l3 3',server:'M4 4h16v6H4z M4 14h16v6H4z M8 7h.01 M8 17h.01',phone:'M7 3h10v18H7z M11 18h2'});
Object.assign(LABEL,{perfil:'Perfil de área',aplicacao:'Aplicação'});
MENU.splice(1,0,['Login único (estilo Keycloak)',[['portal','login','Testar login'],['apps','app','Aplicações',a=>IAM.can(a,'sync')||a.role==='auditor'],['sessoes','phone','Sessões',a=>a.role!=='aprovador'],['eventos','pulse','Eventos',a=>a.role!=='aprovador'],['federacao','server','Federação com o AD',a=>IAM.can(a,'sync')],['construtor','wand','Construtor de acesso',a=>IAM.can(a,'sync')]]]);

let lg={client:'prontuario',user:'',step:null,msg:'',res:null,secret:null,otp:'',np:'',check:''};
let wz={n:1,area:'',approver:'',groups:'',mail:'',role:'',sku:'F1',appName:'',appProto:'OIDC',mfa:true,apps:[],done:null,err:''};
const person=g=>st.ad[g];
const initials=n=>esc(n.split(' ').map(x=>x[0]).slice(0,2).join(''));
const avatar=n=>`<span class="av" aria-hidden="true">${initials(n)}</span>`;
const uptime=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'agora':`há ${m} min`};
const EV={LOGIN:'Login',LOGIN_ERROR:'Falha de login',LOGOUT:'Logout',USER_LOCKED:'Conta bloqueada',UPDATE_PASSWORD:'Troca de senha',UPDATE_TOTP:'MFA cadastrado'};

// A lista é fixada uma vez, para os atalhos não mudarem de lugar depois do uso.
function cases(){
 if(st.cases)return st.cases.map(([l,g,c])=>[l,st.ad[g],c]);
 const all=Object.values(st.ad).filter(u=>u.employeeID&&st.identities[u.guid]);
 const ok=u=>u.enabled&&!u.locked&&!u.pwdExpired&&!u.tempPassword&&st.identities[u.guid].status==='ativo';
 const list=[['Médico com MFA',all.find(u=>ok(u)&&u.mfa&&st.identities[u.guid].role==='medico'),'prontuario'],
  ['Enfermagem no primeiro MFA',all.find(u=>ok(u)&&!u.mfa&&st.identities[u.guid].role==='assistencial'),'prontuario'],
  ['Senha temporária',all.find(u=>u.tempPassword&&u.enabled),'intranet'],
  ['Papel sem permissão',all.find(u=>ok(u)&&st.identities[u.guid].role==='ti'),'folha'],
  ['Conta bloqueada',all.find(u=>u.locked&&st.identities[u.guid].status==='ativo'),'intranet'],
  ['Pessoa desligada',all.find(u=>u.ou==='Desligados'),'intranet']].filter(c=>c[1]);
 st.cases=list.map(([l,u,c])=>[l,u.guid,c]);save();
 return list;
}
function prepare(){KC.setup(st);if(!st.tempSeeded){const u=Object.values(st.ad).filter(x=>x.employeeID&&x.enabled&&!x.locked&&!x.pwdExpired&&st.identities[x.guid])[5];if(u){u.password='Temp#2026';u.tempPassword=true}st.tempSeeded=true}}

function phone(){
 if(!lg.secret)return '';
 return `<div class="phone"><small>Celular simulado do usuário · aplicativo autenticador</small><div id="code" class="code">······</div><div class="bar"><i id="ring" style="width:100%"></i></div><small>Chave: ${lg.secret.replace(/(.{4})/g,'$1 ')}</small></div>`;
}
async function tick(){
 const c=document.getElementById('code');
 if(c&&lg.secret){c.textContent=await KC.totp(lg.secret);document.getElementById('ring').style.width=(100-(Date.now()%30000)/300)+'%'}
 const x=document.getElementById('ttl');
 if(x&&lg.res){const s=Math.max(0,Math.round(lg.res.claims.exp-Date.now()/1000));x.textContent=s?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:'expirado'}
}
setInterval(tick,1000);

function loginBox(){
 const cl=st.clients.find(c=>c.id===lg.client)||st.clients[0];
 if(lg.res){const r=lg.res,c=r.claims,u=person(r.guid);
  const saml=r.client.protocol==='SAML';
  const xml=`<saml:Assertion>\n  <saml:Issuer>${KC.ISSUER}</saml:Issuer>\n  <saml:Subject><saml:NameID>${c.email}</saml:NameID></saml:Subject>\n  <saml:AttributeStatement>\n    employeeID=${c.employeeID}  department=${c.department}\n    Role=${c.realm_access.roles.join(', ')}\n  </saml:AttributeStatement>\n</saml:Assertion>`;
  return `<div class="card appwin"><div class="appbar">${ico('app')}<b>${esc(r.client.name)}</b><span class="tag">${r.client.protocol}</span></div>
  <h2>Bem-vindo, ${esc(c.name)}</h2><p class="mu">Você entrou. O token expira em <b id="ttl">…</b>.</p>
  <dl><dt>Usuário</dt><dd>${c.preferred_username}</dd><dt>Papel</dt><dd>${esc(c.realm_access.roles.join(', '))}</dd><dt>Grupos</dt><dd>${esc(c.groups.join(', '))}</dd></dl>
  <div class="row" style="margin-top:12px"><button data-act="kc-verify">${ico('check')}Validar como a aplicação</button><button data-act="kc-intro">${ico('server')}Perguntar ao servidor</button>${u.ou!=='Desligados'?gate('rh',`<button data-act="kc-terminate">${ico('x')}Desligar esta pessoa agora</button>`):''}<button data-act="kc-logout">${ico('out')}Sair</button></div>
  ${lg.check?`<div class="note flash" role="status">${esc(lg.check)}</div>`:''}
  <details><summary>${saml?'Asserção SAML (ilustrativa, sem assinatura)':'Token JWT assinado com RS256'}</summary>${saml?`<pre>${esc(xml)}</pre>`:`<pre class="jwt">${esc(r.jwt)}</pre><pre>${esc(JSON.stringify(c,null,2))}</pre>`}</details></div>`}
 const s=lg.step, mfa=s==='otp'||s==='cadastrar_mfa', np=s==='trocar_senha';
 return `<div class="card appwin"><div class="appbar">${ico('shield')}<b>Login único · Hospital Exemplo</b></div>
 <label>Aplicação<select id="lc">${st.clients.map(c=>`<option value="${c.id}" ${c.id===cl.id?'selected':''}>${esc(c.name)} (${c.protocol}${c.mfa?', exige MFA':''})</option>`).join('')}</select></label>
 <form id="kcf"><label>Usuário ou e-mail<input id="lu" value="${esc(lg.user)}" autocomplete="off" required></label>
 ${mfa?`<label>${s==='cadastrar_mfa'?'Primeiro acesso: cadastre o autenticador e digite o código':'Código de 6 dígitos'}<input id="lo" inputmode="numeric" maxlength="6" autocomplete="off" required></label>`:''}
 ${mfa||np?'':`<label><input type="checkbox" id="lw" ${lg.wrong?'checked':''}> Simular senha errada (5 vezes bloqueiam)</label>`}
 <p class="mu">A senha fica no aparelho do colaborador (simulado) e não aparece em tela.</p>
 <button class="pri" style="width:100%">${mfa?'Confirmar código':np?'Criar nova senha no celular e entrar':'Entrar'}</button></form>
 ${lg.msg?`<p class="erro" role="alert">${esc(lg.msg)}</p>`:''}${mfa?phone():''}</div>`;
}

VIEWS.portal=()=>head('Testar login','Entre como um colaborador fictício e veja a regra agir: senha, MFA, papel, bloqueio e desligamento.')+
 `<div class="two"><div>${loginBox()}</div><div class="card"><h2>Situações para testar</h2><p class="mu">Clique num caso e depois em Entrar.</p>${cases().map(([l,u,c])=>`<button class="case" data-act="kc-case" data-g="${u.guid}" data-v="${c}">${avatar(u.name)}<span>${l}<br><small>${esc(u.name)} · ${u.login}</small></span></button>`).join('')}</div></div>`;

VIEWS.apps=()=>head('Aplicações','Sistemas que usam o login único. Papel vazio significa qualquer colaborador.')+`<div class="cards apps">${st.clients.map(c=>`<div class="card"><div class="appbar">${ico('app')}<b>${esc(c.name)}</b></div><p><span class="tag">${c.protocol}</span> <span class="tag ${c.mfa?'ok':'aviso'}">${c.mfa?'com MFA':'sem MFA'}</span> <span class="tag ${c.enabled?'ok':'erro'}">${c.enabled?'ativa':'desativada'}</span></p><small>Identificador: ${esc(c.id)}<br>Papéis: ${esc(c.roles.join(', ')||'todos')}</small>${gate('sync',`<div class="row" style="margin:10px 0 0"><button data-act="kc-mfa" data-g="${c.id}">${c.mfa?'Dispensar MFA':'Exigir MFA'}</button><button data-act="kc-toggle" data-g="${c.id}">${c.enabled?'Desativar':'Ativar'}</button></div>`)}</div>`).join('')}</div><p class="mu">Para registrar uma aplicação nova, use o Construtor de acesso.</p>`;

VIEWS.sessoes=()=>{KC.prune(st);const ss=st.sessions.filter(s=>{const u=person(s.guid);return hit(u.name,u.login,s.client)});return head('Sessões ativas',`${st.sessions.length} sessão(ões). Desligamento e afastamento derrubam sozinhos.`)+busca('Pessoa, login ou aplicação',st.sessions.slice(-5).map(s=>person(s.guid).name))+table(['Pessoa','Aplicação','Início',''],ss.reverse().slice(0,100).map(s=>{const u=person(s.guid),c=st.clients.find(x=>x.id===s.client);return `<tr><td>${avatar(u.name)} ${esc(u.name)}<br><small>${u.login}</small></td><td>${esc(c?c.name:s.client)}</td><td>${uptime(s.at)}</td><td>${gate('support',`<button data-act="kc-end" data-g="${s.id}">Encerrar</button>`)}</td></tr>`}))};

VIEWS.eventos=()=>{const n=t=>st.events.filter(e=>e.type===t).length,max=Math.max(1,n('LOGIN'),n('LOGIN_ERROR'),n('USER_LOCKED'));
 return head('Eventos de autenticação','O que um SOC recebe no SIEM.')+`<div class="card">${[['LOGIN','Logins'],['LOGIN_ERROR','Falhas'],['USER_LOCKED','Bloqueios']].map(([t,l])=>`<div class="row" style="margin-bottom:6px"><span style="width:90px">${l}</span><div class="bar" style="flex:1"><i style="width:${n(t)/max*100}%"></i></div><b>${n(t)}</b></div>`).join('')}</div><div class="row">${gate('export',`<button data-act="kc-siem">${ico('down')}Exportar eventos (JSON)</button>`)}</div>`+
 busca('Usuário, aplicação ou evento',st.events.map(e=>e.user))+table(['Horário','Evento','Usuário','Aplicação','Detalhe'],st.events.filter(e=>hit(e.user,e.client,e.detail,EV[e.type])).slice(0,150).map(e=>`<tr><td>${new Date(e.at).toLocaleTimeString('pt-BR')}</td><td><span class="tag ${e.type==='LOGIN'?'ok':e.type==='LOGIN_ERROR'||e.type==='USER_LOCKED'?'erro':'info'}">${EV[e.type]||e.type}</span></td><td>${esc(e.user)}</td><td>${esc(e.client)}</td><td>${esc(e.detail)}</td></tr>`),'Nenhum evento ainda. Vá em Testar login.')};

VIEWS.federacao=()=>head('Federação com o Active Directory','Como os atributos do AD viram informações no token (AD simulado).')+`<div class="two"><div class="card"><h2>Conexão</h2><dl><dt>Endereço</dt><dd>ldaps://dc01.hospitalexemplo.example:636</dd><dt>Base de usuários</dt><dd>OU=Colaboradores,DC=hospitalexemplo,DC=example</dd><dt>Modo</dt><dd>somente leitura</dd><dt>Objetos lidos</dt><dd>${Object.keys(st.ad).length}</dd></dl><div class="row" style="margin-top:12px"><button data-act="kc-ldap">${ico('server')}Testar conexão (simulada)</button><button data-page="sync">${ico('sync')}Sincronizar agora</button></div></div>
 <div class="card"><h2>Mapeamento de atributos</h2>${table(['No AD','No token'],[['sAMAccountName','preferred_username'],['displayName','name'],['mail','email'],['employeeID','employeeID'],['department','department'],['memberOf','groups'],['grupos DL_ (e-mail)','não vão no token'],['perfil da área','realm_access.roles']].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`))}</div></div>`;

const STEPS=['Área','Grupos e papel','Licença','Aplicações','Conferir'];
VIEWS.construtor=()=>{const f=(id,l,v,ph)=>`<label>${l}<input id="${id}" data-w="${id.slice(3)}" value="${esc(v)}" placeholder="${ph}" style="width:100%"></label>`;
 let body='';
 if(wz.done)body=`<h2 class="ok">${ico('check')} Área ${esc(wz.done)} pronta</h2><p>Grupos, papel, licença, aprovador e aplicações já valem. Falta provar: crie uma pessoa de teste e faça o login.</p><div class="row"><button class="pri" data-act="kc-wztest">Criar pessoa de teste e entrar</button><button data-act="kc-wznew">Montar outra área</button></div>`;
 else if(wz.n===1)body=f('wz-area','Nome da área ou setor',wz.area,'Ex.: Farmácia')+f('wz-approver','Quem aprova os acessos desta área',wz.approver,'Ex.: Coord. de Farmácia')+'<div class="row"><button data-act="kc-wzex">Preencher com exemplo</button></div>';
 else if(wz.n===2)body=f('wz-groups','Grupos no AD (separados por vírgula)',wz.groups,'GG_Farmacia, GG_Estoque')+f('wz-mail','Grupos de e-mail (separados por vírgula)',wz.mail,'DL_Todos, DL_Farmacia')+f('wz-role','Papel no login único',wz.role,'farmacia')+'<p class="mu">Grupo dá acesso a pasta e sistema no AD. Papel é o que a aplicação lê no token.</p>';
 else if(wz.n===3)body=`<label>Licença que quem entra nesta área recebe<select id="wz-sku" data-w="sku">${Object.entries(IAM.SKUS).map(([k,v])=>`<option value="${k}" ${wz.sku===k?'selected':''}>${v} (saldo ${st.stock[k]-IAM.count(st,k)})</option>`).join('')}</select></label>`;
 else if(wz.n===4)body=`<h3>Aplicações que a área usa</h3>${st.clients.filter(c=>c.roles.length).map(c=>`<label><input type="checkbox" data-wapp="${c.id}" ${wz.apps.includes(c.id)?'checked':''}> ${esc(c.name)} (${c.protocol})</label>`).join('')}<h3 style="margin-top:14px">Registrar uma aplicação nova (opcional)</h3>${f('wz-appName','Nome',wz.appName,'Ex.: Controle de medicamentos')}<label>Protocolo<select id="wz-appProto" data-w="appProto">${['OIDC','SAML'].map(x=>`<option ${wz.appProto===x?'selected':''}>${x}</option>`).join('')}</select></label><label><input type="checkbox" id="wz-mfa" ${wz.mfa?'checked':''}> Exigir MFA na aplicação nova</label>`;
 else body=`<dl><dt>Área</dt><dd>${esc(wz.area)}</dd><dt>Aprovador</dt><dd>${esc(wz.approver)}</dd><dt>Grupos</dt><dd>${esc(wz.groups)}</dd><dt>Grupos de e-mail</dt><dd>${esc(wz.mail||'DL_Todos')}</dd><dt>Papel</dt><dd>${esc(wz.role)}</dd><dt>Licença</dt><dd>${IAM.SKUS[wz.sku]}</dd><dt>Aplicações</dt><dd>${esc(wz.apps.concat(wz.appName?[wz.appName+' (nova)']:[]).join(', ')||'somente as abertas a todos')}</dd></dl>`;
 return head('Construtor de acesso','Monte o acesso de uma área em cinco passos, sem mexer em código.')+`<ol class="steps">${STEPS.map((s,i)=>`<li class="${wz.done||i+1<wz.n?'done':i+1===wz.n?'now':''}"><span>${i+1}</span>${s}</li>`).join('')}</ol><div class="card" style="max-width:640px">${body}${wz.err?`<p class="erro" role="alert">${esc(wz.err)}</p>`:''}${wz.done?'':`<div class="row" style="margin:12px 0 0"><button data-act="kc-wz" data-v="-1" ${wz.n>1?'':'disabled'}>Voltar</button><button class="pri" data-act="${wz.n<5?'kc-wz':'kc-wzsave'}" data-v="1">${wz.n<5?'Continuar':'Criar'}</button></div>`}</div>`};

// Painel inicial: o caminho de uma identidade, com números atuais.
const baseVisao=VIEWS.visao;
VIEWS.visao=()=>{const ids=Object.values(st.identities),n=s=>ids.filter(i=>i.status===s).length,t=ids.length||1,a=n('ativo')/t*100,b=a+n('afastado')/t*100;
 const flow=[['server','Active Directory',Object.keys(st.ad).length+' objetos'],['sync','Portaria',IAM.planSync(st).actions.length+' a aplicar'],['shield','Login único',st.clients.length+' aplicações'],['phone','Sessões',st.sessions.length+' ativas']];
 const html=baseVisao(),cut=html.indexOf('<div class="cards big">');
 return html.slice(0,cut)+`<div class="card hero"><div class="flow">${flow.map((x,i)=>`${i?'<span class="wire"></span>':''}<div class="node">${ico(x[0])}<b>${x[1]}</b><small>${x[2]}</small></div>`).join('')}</div><div class="donut" style="background:conic-gradient(var(--ok) 0 ${a}%,var(--wa) 0 ${b}%,var(--er) 0 100%)" role="img" aria-label="Situação das identidades"><div><b>${ids.length}</b><small>identidades</small></div></div></div>`+html.slice(cut)};

async function attempt(extra){
 const name=lg.user.trim().toLowerCase(),who=Object.values(st.ad).find(u=>u.login===name||u.email===name);
 const req=Object.assign({client:lg.client,username:lg.user,password:lg.wrong?'senha-errada':(who&&who.password)||KC.DEFAULT_PASS},extra);
 if(lg.step==='trocar_senha')req.newPassword='Nv1-'+Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>(x%36).toString(36)).join('');
 const r=await KC.login(st,req);
 lg.step=r.step;lg.msg=r.msg||'';
 if(r.secret){lg.secret=r.secret}
 if(r.step==='ok')stamp(true,'Acesso liberado',r.client.name);else if(r.step==='negado'||r.step==='erro')stamp(false,'Acesso negado',r.msg);
 if(r.step==='ok'){lg.res=r;lg.secret=null;lg.step=null;lg.check=''}
 save();render();tick();
}
const reset=keep=>{lg={client:lg.client,user:keep?lg.user:'',step:null,msg:'',res:null,secret:null,check:''}};
function testPerson(){
 const u=IAM.addPerson(st,{name:'Teste '+wz.done,department:wz.done});
 const plan=IAM.planSync(st);plan.actions=plan.actions.filter(a=>a.guid===u.guid);IAM.applyPlan(st,plan,{approved:true,by:me.name});
 const app=st.clients.find(c=>c.roles.includes(st.profiles[wz.done].role));
 lg={client:app?app.id:'intranet',user:u.login,step:null,msg:'',res:null,secret:null,check:''};page='portal';
}
async function kcClick(act,v,g){
 flash='';
 if(act==='kc-case'){const u=person(g);lg={client:v,user:u.login,step:null,msg:'',res:null,secret:null,check:''}}
 if(act==='kc-logout'){KC.logout(st,lg.res.sid);reset()}
 if(act==='kc-verify'){const r=await KC.verify(lg.res.jwt);lg.check=(r.ok?'Aceito. ':'Recusado. ')+r.reason+'. Esta checagem não fala com o servidor.'}
 if(act==='kc-intro'){lg.check=KC.introspect(st,lg.res.claims)?'Sessão ativa no servidor.':'Sessão encerrada no servidor. Se a aplicação só olha a assinatura, ela ainda aceita o token até expirar.'}
 if(act==='kc-terminate'&&IAM.can(me,'rh')&&IAM.can(me,'sync')){const id=lg.res.guid;st.ad[id].ou='Desligados';const plan=IAM.planSync(st);plan.actions=plan.actions.filter(a=>a.guid===id);IAM.applyPlan(st,plan,{approved:true,by:me.name});lg.check='Desligado e sincronizado. Agora teste os dois botões e compare as respostas.';stamp(false,'Acesso cortado','Conta desabilitada e sessão derrubada')}
 if(act==='kc-end'&&IAM.can(me,'support'))KC.logout(st,g,me.name);
 const c=st.clients.find(x=>x.id===g);
 if(act==='kc-mfa'&&IAM.can(me,'sync')){c.mfa=!c.mfa;audit('aplicacao',c.name,c.mfa?'Passou a exigir MFA':'Deixou de exigir MFA')}
 if(act==='kc-toggle'&&IAM.can(me,'sync')){c.enabled=!c.enabled;audit('aplicacao',c.name,c.enabled?'Ativada':'Desativada')}
 if(act==='kc-ldap')flash=`Simulação: conexão aberta, certificado aceito, ${Object.keys(st.ad).length} objetos visíveis. Nenhum servidor real foi contatado.`;
 if(act==='kc-wzex'){Object.assign(wz,{area:'Nutrição',approver:'Coord. de Nutrição',groups:'GG_Nutricao, GG_Prontuario',mail:'DL_Todos, DL_Nutricao',role:'nutricao',err:''});return render()}
 if(act==='kc-siem'&&IAM.can(me,'export'))await download(`portaria-eventos-dia${st.day}.json`,JSON.stringify(st.events,null,1),'application/json');
 if(act==='kc-wz'){wz.err='';
  if(+v>0){const need={1:['area','approver'],2:['groups','role']}[wz.n]||[];if(need.some(k=>!wz[k].trim()))wz.err='Preencha os dois campos.';else wz.n++}else wz.n--}
 if(act==='kc-wzsave'){
  const app=wz.appName.trim(),appId=norm(app).replace(/[^a-z0-9]+/g,'-').replace(/^[^a-z]+|-+$/g,'').slice(0,30);
  if(app&&(appId.length<3||st.clients.some(x=>x.id===appId)))wz.err='Nome da aplicação curto demais ou já usado.';
  else{const r=IAM.addProfile(st,me,wz.area,{groups:wz.groups.split(','),mail:wz.mail.split(','),role:wz.role.trim(),sku:wz.sku,approver:wz.approver});
   if(!r.ok)wz.err=r.msg;else{const role=wz.role.trim();
    st.clients.filter(x=>wz.apps.includes(x.id)).forEach(x=>{if(!x.roles.includes(role))x.roles.push(role)});
    if(app){KC.addClient(st,{id:appId,name:app,protocol:wz.appProto,roles:[role],mfa:wz.mfa});audit('aplicacao',app,'Registrada com o papel '+role)}
    wz.done=wz.area.trim();wz.err=''}}}
 if(act==='kc-wztest')testPerson();
 if(act==='kc-wznew')wz={n:1,area:'',approver:'',groups:'',mail:'',role:'',sku:'F1',appName:'',appProto:'OIDC',mfa:true,apps:[],done:null,err:''};
 save();render();tick();
}
document.addEventListener('input',e=>{const t=e.target;if(t.id==='lu')lg.user=t.value;if(t.dataset.w)wz[t.dataset.w]=t.value});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='lc'){lg.client=t.value;reset(true);render()}
 if(t.id==='lw')lg.wrong=t.checked;
 if(t.dataset.w)wz[t.dataset.w]=t.value;
 if(t.id==='wz-mfa')wz.mfa=t.checked;
 if(t.dataset.wapp){wz.apps=wz.apps.filter(a=>a!==t.dataset.wapp);if(t.checked)wz.apps.push(t.dataset.wapp)}});
document.addEventListener('submit',e=>{if(e.target.id!=='kcf')return;e.preventDefault();last=Date.now();
 const v=id=>{const x=document.getElementById(id);return x?x.value:''};attempt({otp:v('lo').trim()})});
const baseHelp=VIEWS.ajuda;
VIEWS.ajuda=()=>baseHelp()+`<div class="card"><h2>Em ambiente real (projeto, não testado)</h2><p class="mu">Contas separadas, privilégio mínimo, sem Domain Admins nem Global Administrator.</p>${table(['Conta','Uso','Permissão no AD'],[['svc-kc-leitura','Keycloak lê o AD por LDAPS','Somente leitura nas OUs de usuários e grupos'],['svc-iam-ciclo (gMSA)','Admissão, mudança e desligamento','Delegação nas OUs: userAccountControl, mover objeto e member dos grupos gerenciados'],['Conta nominal do atendimento','Desbloqueio e senha','Escrever lockoutTime e redefinir senha']].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`))}</div>`;
prepare();render();
