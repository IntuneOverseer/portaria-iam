// Diagrama da estrutura: blocos clicáveis e três caminhos passo a passo. Usado no menu e na entrada.
let mFlow='admissao', mStep=0, mNode='', mTimer=null;
const MNODES={
 rh:['userplus','RH','HR',
  'Registra quem entra, quem se afasta e quem sai.','Records who joins, who goes on leave and who leaves.',
  'O RH usa o sistema próprio e altera a pessoa no AD, por integração ou por chamado.','HR uses its own system and changes the person in AD, by integration or by ticket.'],
 ad:['server','Active Directory','Active Directory',
  'Cadastro de usuários e grupos. É a origem de tudo: o objeto da pessoa conduz o ciclo de vida.','Directory of users and groups. Everything starts here: the person object drives the lifecycle.',
  'Uma conta de serviço lê o AD. Outra, com delegação restrita, grava só os grupos e o bloqueio da conta.','One service account reads AD. Another, with narrow delegation, writes only groups and account disabling.'],
 portaria:['sync','Portaria','Portaria',
  'Compara o AD com o que já conhece, monta um plano e nada muda antes de alguém aplicar.','Compares AD with what it already knows, builds a plan, and nothing changes until someone applies it.',
  'É a parte que ainda precisa ser construída no servidor. Aqui ela roda só no navegador.','This is the part still to be built on a server. Here it runs only in the browser.'],
 aprov:['check','Aprovação','Approval',
  'Concessões e remoções esperam uma segunda pessoa. Quem pede não aprova.','Grants and removals wait for a second person. Whoever asks cannot approve.',
  'O aprovador é o gestor da área, com o número do chamado registrado.','The approver is the area manager, with the ticket number on record.'],
 kc:['shield','Keycloak','Keycloak',
  'Login único: confere senha e segundo fator e informa o papel da pessoa aos sistemas.','Single sign-on: checks password and second factor and tells systems the person\'s role.',
  'O Keycloak consulta o AD por LDAPS, em modo somente leitura. Conta desabilitada não entra.','Keycloak queries AD over LDAPS, read only. A disabled account cannot sign in.'],
 apps:['app','Aplicações','Applications',
  'Prontuário, folha e demais sistemas confiam no login do Keycloak.','Medical records, payroll and other systems trust the Keycloak login.',
  'Cada sistema é ligado por OIDC ou SAML.','Each system is connected through OIDC or SAML.'],
 lic:['key','Licenças','Licences',
  'Entram conforme o perfil da área e voltam ao estoque depois do desligamento.','Assigned by area profile and returned to stock after termination.',
  'No Microsoft 365, a licença pode vir de um grupo do AD sincronizado (licenciamento por grupo).','In Microsoft 365, the licence can come from a synced AD group (group-based licensing).'],
 audit:['list','Auditoria','Audit',
  'Guarda quem fez o quê, quando e com qual chamado.','Keeps who did what, when and under which ticket.',
  'Os registros seguem para o SIEM da equipe de segurança.','Records are forwarded to the security team\'s SIEM.']};
const MFLOWS={
 admissao:['Admissão','New joiner',[
  [['rh','ad'],'O RH registra a pessoa e a conta nasce no AD.','HR registers the person and the account is created in AD.'],
  [['ad','portaria'],'A Portaria encontra o usuário novo e monta o plano: grupos, papel e licença da área.','Portaria finds the new user and builds the plan: groups, role and licence for the area.'],
  [['portaria','aprov'],'O analista envia o plano e outra pessoa aprova.','The analyst sends the plan and another person approves it.'],
  [['aprov','kc','lic'],'Com a aprovação, o papel e a licença passam a valer.','Once approved, the role and licence take effect.'],
  [['kc','apps','audit'],'A pessoa entra nos sistemas com um login só, e tudo fica registrado.','The person signs in to the systems with a single login, and everything is recorded.']]],
 afastamento:['Afastamento','Leave',[
  [['rh','ad'],'O RH move a pessoa para Afastados no AD.','HR moves the person to the Leave OU in AD.'],
  [['ad','portaria'],'A Portaria identifica o afastamento na sincronização.','Portaria detects the leave on sync.'],
  [['portaria','kc'],'O analista aplica o bloqueio na hora: a conta é desabilitada.','The analyst applies the block immediately: the account is disabled.'],
  [['lic','audit'],'Grupos e licença são mantidos. Afastamento nunca tira licença.','Groups and licence are kept. Leave never removes a licence.']]],
 desligamento:['Desligamento','Termination',[
  [['rh','ad'],'O RH move a pessoa para Desligados no AD.','HR moves the person to the Terminated OU in AD.'],
  [['ad','portaria'],'A Portaria identifica o desligamento na sincronização.','Portaria detects the termination on sync.'],
  [['portaria','kc','apps'],'Bloqueio na hora: conta desabilitada e sessões encerradas.','Immediate block: account disabled and sessions ended.'],
  [['portaria','aprov'],'Depois de {d} dias, a limpeza de grupos e licença vai para aprovação.','After {d} days, the clean-up of groups and licence goes to approval.'],
  [['aprov','lic','audit'],'Aprovada a limpeza, a licença volta ao estoque e fica o registro.','Once the clean-up is approved, the licence returns to stock and the record remains.']]]};
const mDias=t=>t.replace('{d}',()=>st.config.retentionDays);
function mapaHTML(){
 const passos=MFLOWS[mFlow][2], p=passos[mStep], n=mNode&&MNODES[mNode];
 const node=id=>{const[ic,pt,en]=MNODES[id];return `<button type="button" class="mn mn-${id}${p[0].includes(id)?' on':''}" data-mn="${id}" aria-pressed="${mNode===id}">${ico(ic)}<span>${tr(pt,en)}</span></button>`};
 const seta=(a,b)=>`<i class="ms${p[0].includes(a)&&p[0].includes(b)?' on':''}" aria-hidden="true"></i>`;
 return `<div class="mflows" role="group" aria-label="${tr('Caminho','Path')}">${Object.entries(MFLOWS).map(([k,v])=>`<button type="button" data-mf="${k}" aria-pressed="${k===mFlow}">${tr(v[0],v[1])}</button>`).join('')}</div>
 <div class="mpasso" aria-live="polite"><b>${tr('Passo','Step')} ${mStep+1} ${tr('de','of')} ${passos.length}</b><p>${mDias(tr(p[1],p[2]))}</p></div>
 <div class="mctl"><button type="button" data-ms="-1" ${mStep?'':'disabled'}>${tr('Anterior','Back')}</button><button type="button" data-ms="play">${mTimer?tr('Pausar','Pause'):tr('Reproduzir','Play')}</button><button type="button" data-ms="1" ${mStep<passos.length-1?'':'disabled'}>${tr('Próximo','Next')}</button></div>
 <div class="mgrid">${node('rh')}${seta('rh','ad')}${node('ad')}${seta('ad','portaria')}${node('portaria')}${seta('portaria','kc')}${node('kc')}${seta('kc','apps')}${node('apps')}</div>
 <div class="mside">${node('aprov')}${node('lic')}${node('audit')}</div>
 <div class="mdet">${n?`<h3>${tr(n[1],n[2])}</h3><p>${tr(n[3],n[4])}</p><p><b>${tr('Em um ambiente real:','In a real environment:')}</b> ${tr(n[5],n[6])}</p>`:`<p>${tr('Clique em um bloco para saber o que ele faz.','Click a block to see what it does.')}</p>`}</div>
 <p class="mnota">${tr('Este é um simulador com dados fictícios. A ligação com um AD real é uma próxima fase.','This is a simulator with fictitious data. Connecting to a real AD is a future phase.')}</p>`;
}
const mapaBox=()=>`<div class="mapa">${mapaHTML()}</div>`;
const mParar=()=>{clearInterval(mTimer);mTimer=null};
function mDesenha(){
 const a=document.activeElement, sel=a&&a.closest&&a.closest('.mapa')&&['mf','ms','mn'].map(k=>a.dataset[k]!==undefined?`[data-${k}="${a.dataset[k]}"]`:'').join('');
 document.querySelectorAll('.mapa').forEach(el=>{el.innerHTML=mapaHTML();if(sel){const b=el.querySelector(sel);if(b&&!b.disabled)b.focus({preventScroll:true})}});
}
function mAbrir(){
 let d=document.getElementById('mapad');
 if(!d){d=document.createElement('dialog');d.id='mapad';document.body.appendChild(d);d.addEventListener('close',()=>{mParar();d.innerHTML=''})}
 mFlow='admissao';mStep=0;mNode='';
 d.setAttribute('aria-label',tr('Como funciona','How it works'));
 d.innerHTML=`<div class="mtopo"><h2>${tr('Como funciona','How it works')}</h2><button type="button" data-mx>${tr('Fechar','Close')}</button></div>${mapaBox()}`;
 d.showModal();
}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-mf],[data-ms],[data-mn],[data-mx],[data-mapa]');if(!b)return;
 if(b.dataset.mapa!==undefined)return mAbrir();
 if(b.dataset.mx!==undefined)return document.getElementById('mapad').close();
 if(b.dataset.mn!==undefined){mNode=mNode===b.dataset.mn?'':b.dataset.mn;return mDesenha()}
 if(b.dataset.mf!==undefined){mParar();mFlow=b.dataset.mf;mStep=0;return mDesenha()}
 const total=MFLOWS[mFlow][2].length;
 if(b.dataset.ms==='play'){
  if(mTimer)mParar();
  else{if(mStep===total-1)mStep=0;mTimer=setInterval(()=>{if(!document.querySelector('.mapa'))return mParar();mStep++;if(mStep>=MFLOWS[mFlow][2].length-1){mStep=MFLOWS[mFlow][2].length-1;mParar()}mDesenha()},3000)}
 }else{mParar();mStep=Math.max(0,Math.min(total-1,mStep+Number(b.dataset.ms)))}
 mDesenha()});
