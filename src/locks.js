'use strict';
// Cadeados (quem tem e quem não tem acesso) e ajuda dentro de cada tela.
P.lock='M6 11h12v10H6z M8.5 11V7.5a3.5 3.5 0 017 0V11';
const PERM_NAME={support:'Ações de atendimento',license:'Alterar licença',rh:'Mudanças de RH no AD',sync:'Sincronizar e configurar acessos',approve:'Aprovar pendências',request:'Pedir acesso extra',export:'Exportar dados',config:'Estoque e reinício dos dados'};
const HELP={visao:['Mostra a situação das identidades, licenças e sessões.','Clique num ponto de atenção para abrir a lista.'],
 atendimento:['Resolve um chamado do começo ao fim.','Busque a pessoa, informe o número do chamado, escolha o sintoma e siga as verificações.'],
 portal:['Testa o login único como um colaborador fictício.','Escolha uma situação ao lado, clique em Entrar e, se pedir, digite o código do celular simulado.'],
 apps:['Lista os sistemas que usam o login único.','É possível exigir MFA ou desativar uma aplicação.'],
 sessoes:['Mostra quem está conectado.','Encerre uma sessão quando houver suspeita ou pedido.'],
 eventos:['Registra logins, falhas e bloqueios.','Exporte o arquivo para o SIEM.'],
 federacao:['Explica como o AD alimenta o token.','O teste de conexão é simulado.'],
 construtor:['Cria o acesso de uma área nova.','Siga os cinco passos e teste com uma pessoa fictícia.'],
 pessoas:['Cadastro lido do AD simulado.','Busque, abra a ficha ou registre mudanças de RH e depois sincronize.'],
 atencao:['Riscos e licenças paradas.','Filtre por tipo e abra a pessoa.'],
 admissao:['Cria um colaborador fictício no AD.','Depois vá em Sincronizar.'],
 sync:['Compara o AD com o sistema.','Informe o chamado. Bloqueios valem na hora; o resto vai para aprovação.'],
 solicitacoes:['Fila do que está pendente, aprovado e recusado.','Grupo é decidido pela área; quem pediu não aprova.'],
 licencas:['Estoque e uso de licenças.','Afastado não perde a licença.'],
 perfis:['Matriz de área, grupos, papel e licença.','Use o Construtor de acesso para criar uma área.'],
 desligamento:['Desligamento informado pelo RH.','A conta é bloqueada na hora; grupos, e-mail e licença saem depois da retenção, com aprovação.'],
 relatorios:['Relatórios executivos para gestão e auditoria.','Seguem o tema e o idioma da tela e podem ser baixados.'],
 auditoria:['Quem fez o quê, quando e com qual chamado.','Exporte em CSV ou para o SIEM.'],
 ajuda:['Guia do sistema.','A tabela de acesso mostra o que cada perfil pode fazer.']};

const menuItem=id=>MENU.flatMap(m=>m[1]).find(i=>i[0]===id);
const ruleOf=key=>{const[t,k]=key.split(':');if(t==='p')return a=>IAM.can(a,k);const i=menuItem(k);return i[3]||(()=>true)};
const nameOf=key=>{const[t,k]=key.split(':');return t==='p'?PERM_NAME[k]:menuItem(k)[2]};
const names=list=>list.map(u=>u.title).join(', ')||'ninguém';
// Devolve o trecho como está, ou travado e com cadeado quando o perfil não pode usar.
function gate(perm,html){
 if(IAM.can(me,perm))return html;
 return html.replace(/<button([^>]*?) data-act="[^"]*"([^>]*)>/g,(m,a,b)=>`<button${a.replace(/ disabled/,'')}${b.replace(/ disabled/,'')} data-lock="p:${perm}" aria-disabled="true">${ico('lock')}`)
  .replace(/<(select|input)(?![^>]*\bdisabled)/g,'<$1 disabled');
}
const pageHelp=()=>{const h=HELP[page];if(!h)return '';const rule=ruleOf('m:'+page);
 return `<details class="help"><summary>${ico('help')}Ajuda desta tela</summary><p>${h[0]} ${h[1]}</p><p><b>Têm acesso:</b> ${names(USERS.filter(rule))}.</p></details>`};
const matrix=()=>{const rows=MENU.flatMap(m=>m[1]).map(i=>['Tela: '+i[2],ruleOf('m:'+i[0])]).concat(Object.entries(PERM_NAME).map(([k,v])=>['Ação: '+v,ruleOf('p:'+k)]));
 return `<div class="card"><h2>Quem pode o quê</h2>${table(['Recurso'].concat(USERS.map(u=>u.title)),rows.map(([l,r])=>`<tr><td>${l}</td>${USERS.map(u=>r(u)?`<td class="yes">${ico('check')}<small>sim</small></td>`:`<td class="mu">${ico('lock')}<small>não</small></td>`).join('')}</tr>`))}</div>`};

let tipFor=null;
function showTip(el){
 const key=el.dataset.lock,rule=ruleOf(key);let t=document.getElementById('tip');
 if(!t){t=document.createElement('div');t.id='tip';t.setAttribute('role','tooltip');document.body.appendChild(t)}
 t.innerHTML=`<b>${ico('lock')}${nameOf(key)}</b><p>Seu perfil (${esc(me.title)}) não tem acesso.</p><p class="yes"><b>Têm acesso:</b> ${names(USERS.filter(rule))}</p><p class="mu"><b>Não têm:</b> ${names(USERS.filter(u=>!rule(u)))}</p>`;
 t.style.display='block';tipFor=el;
 const r=el.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight;
 t.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';
 t.style.top=Math.max(8,r.bottom+h+12>innerHeight?r.top-h-6:r.bottom+6)+'px';
}
const hideTip=()=>{const t=document.getElementById('tip');if(t)t.style.display='none';tipFor=null};
const lockedAt=e=>e.target.closest&&e.target.closest('[data-lock]');
document.addEventListener('mouseover',e=>{const l=lockedAt(e);if(l)showTip(l);else if(tipFor)hideTip()});
document.addEventListener('focusin',e=>{const l=lockedAt(e);if(l)showTip(l);else hideTip()});
document.addEventListener('click',e=>{const l=lockedAt(e);if(l)showTip(l);else hideTip()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip()});
addEventListener('scroll',hideTip,true);
