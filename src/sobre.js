// "Sobre o sistema": os quatro passos, a ideia e as siglas. Usado na entrada e no menu.
let moreOpen=false;
const PASSOS=[
 ['01','Descobre','Usuário novo no AD aparece no plano de sincronização.',['O sistema compara o AD com o que já conhece e monta um plano. Nada muda antes de alguém aplicar.','Pessoa nova com área conhecida entra como admissão: grupos, papel e licença. Se faltar licença no estoque, o plano avisa.','Área sem perfil fica pendente, esperando definir quem aprova. Contas de serviço, sem matrícula, ficam fora da automação.']],
 ['02','Libera','Grupos, e-mail, papel e licença conforme o perfil da área.',['Isso é o RBAC: o acesso vem da função, não da pessoa. A área define os grupos no AD, o papel no Keycloak, a licença e o aprovador.','Acesso fora do perfil vira pedido, com número de chamado. Quem decide é o aprovador da área, e quem pediu não pode aprovar. Admissão, licença, estoque e remoção também esperam uma segunda pessoa.','Exemplo: a enfermagem recebe o prontuário pelo grupo da área, sem liberar sistema por sistema.']],
 ['03','Protege','MFA, bloqueio por tentativas e trava contra desligamento em massa.',['Cada aplicação pode exigir um segundo fator (MFA), além da senha.','Várias senhas erradas seguidas bloqueiam a conta, e o evento fica registrado.','Se o plano for desativar contas demais de uma vez (mais de 20 ou 5% do total, o que for maior), ele trava para conferência. Isso protege contra uma planilha errada do RH.']],
 ['04','Corta','Desligou: conta desabilitada e sessão encerrada.',['Desligado: na sincronização a conta é desabilitada e as sessões caem. Grupos de segurança, grupos de e-mail e licença saem depois de 60 dias, com aprovação.','Afastado: a conta é desabilitada, mas nunca perde os grupos nem a licença. Conta nunca usada é desabilitada após 30 dias.','Atenção: um sistema que só confere a assinatura do token ainda aceita um token já emitido até ele expirar.']]];
const PASSOS_EN=[
 ['01','Discover','New AD users show up in the sync plan.',['The system compares AD with what it already knows and builds a plan. Nothing changes until someone applies it.','A new person in a known area comes in as a joiner: groups, role and licence. If there is no licence in stock, the plan says so.','An area without a profile stays pending until an approver is defined. Service accounts, with no employee ID, are left out of the automation.']],
 ['02','Grant','Groups, mail, role and licence follow the area profile.',['This is RBAC: access comes from the job, not the person. The area sets the AD groups, the Keycloak role, the licence and the approver.','Access outside the profile becomes a request with a ticket number. The area approver decides, and whoever asked cannot approve it. Joiners, licences, stock and removals also wait for a second person.','Example: nursing gets the patient record through the area group, with no system-by-system grants.']],
 ['03','Protect','MFA, lockout and a brake against mass termination.',['Each application can require a second factor (MFA) on top of the password.','Several wrong passwords in a row lock the account, and the event is recorded.','If a plan would disable too many accounts at once (more than 20 or 5% of the total, whichever is higher), it stops for review. This protects against a wrong HR spreadsheet.']],
 ['04','Cut off','Termination disables the account and ends sessions.',['Terminated: on sync the account is disabled and sessions drop. Security groups, mail groups and licence are removed after 60 days, with approval.','On leave: the account is disabled but never loses groups or licence. An account that was never used is disabled after 30 days.','Note: a system that only checks the token signature still accepts an already issued token until it expires.']]];
const TERMS=[['AD','Active Directory, o cadastro de usuários e grupos da empresa.','Active Directory, the company directory of users and groups.'],
 ['IAM','Gestão de identidade e acesso: quem é a pessoa e o que ela pode usar.','Identity and access management: who the person is and what they can use.'],
 ['Keycloak','Sistema aberto de login único, que este simulador imita.','Open source single sign-on server that this simulator imitates.'],
 ['RBAC','Acesso por função.','Role-based access control.'],
 ['SSO','Login único: um acesso vale para vários sistemas.','Single sign-on: one login for many systems.'],
 ['MFA','Segundo fator, como um código no celular.','Second factor, such as a code on the phone.'],
 ['SAML / OIDC','Duas formas de um sistema confiar no login feito em outro.','Two ways for a system to trust a login made elsewhere.'],
 ['LDAPS','Consulta ao AD por conexão criptografada.','Directory queries over an encrypted connection.'],
 ['SIEM','Central que recebe os registros para a equipe de segurança.','Central log platform used by the security team.'],
 ['Joiner / Mover / Leaver','Quem entra, quem muda de área e quem sai.','People who join, change area and leave.']];
const stepCards=()=>`<div class="steps3">${(LANG==='en'?PASSOS_EN:PASSOS).map(([n,t,d],i)=>`<button type="button" data-more="${i}" aria-controls="mais" aria-expanded="${moreOpen}"><small>${n}</small><h3>${t}</h3><p>${d}</p><span class="vermais">${tr('Ver como funciona','See how it works')}</span></button>`).join('')}</div>`;
const moreBlock=()=>`<section id="mais" class="mais" ${moreOpen?'':'hidden'} aria-label="${tr('Explicação','Explanation')}">
 <h2 tabindex="-1">${tr('Como o sistema funciona','How the system works')}</h2>
 <p class="ideia">${tr('A ideia é uma portaria única para identidade, acesso e licenças. O RH altera a pessoa no AD, o sistema monta um plano, o analista confere e aplica, e tudo fica na auditoria.','The idea is one front desk for identity, access and licences. HR changes the person in AD, the system builds a plan, the analyst reviews and applies it, and everything is audited.')}</p>
 <div class="passos">${(LANG==='en'?PASSOS_EN:PASSOS).map(([n,t,,x],i)=>`<article id="passo-${i}" tabindex="-1"><small>${n}</small><h3>${t}</h3>${x.map(p=>`<p>${p}</p>`).join('')}</article>`).join('')}</div>
 <h3>${tr('Siglas','Terms')}</h3><dl>${TERMS.map(([k,a,b])=>`<div><dt>${k}</dt><dd>${tr(a,b)}</dd></div>`).join('')}</dl>
 <p class="ideia">${tr('Este é um simulador com dados fictícios. Nenhum servidor real é contatado.','This is a simulator with fictitious data. No real server is contacted.')}</p>
 <button type="button" class="fechar" data-more="x">${tr('Fechar e voltar ao topo','Close and go back to top')}</button></section>`;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-more]');if(!b)return;
 const sec=document.getElementById('mais');if(!sec)return;
 const smooth=matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
 moreOpen=b.dataset.more!=='x';sec.hidden=!moreOpen;
 document.querySelectorAll('.steps3 button').forEach(c=>c.setAttribute('aria-expanded',moreOpen));
 document.querySelectorAll('.passos article').forEach((a,i)=>a.classList.toggle('on',String(i)===b.dataset.more));
 if(!moreOpen){const first=document.querySelector('.steps3 button');first.focus({preventScroll:true});return scrollTo({top:0,behavior:smooth})}
 const alvo=document.getElementById('passo-'+b.dataset.more);alvo.focus({preventScroll:true});alvo.scrollIntoView({behavior:smooth,block:'start'});});
