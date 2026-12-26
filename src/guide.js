'use strict';
// Vanessa, assistente virtual da tela de entrada: frases que se revezam e explicação em passos.
const SAY=['Oi, sou a Vanessa. Como posso te ajudar hoje?',
 'Você sabia que muitas empresas têm dificuldade para controlar os acessos dos funcionários?',
 'Quer ver como funciona? Clique aqui que eu te explico.',
 'Alguém saiu da empresa? Eu mostro como o acesso é cortado.',
 'Pode entrar e experimentar, é grátis.',
 'Aqui é um simulador: tudo com dados fictícios.',
 'Ele serve de base para estudar como seria no seu ambiente.'];
const TOUR=[
 ['Oi, sou a Vanessa','Sou a assistente virtual da Portaria IAM, um sistema de gestão de acessos. Em um minuto eu te mostro como ele funciona.'],
 ['O problema','Sem um processo, a conta de quem saiu continua ativa, a licença fica paga e parada, e ninguém sabe dizer quem aprovou cada acesso.'],
 ['Chegou alguém','O usuário novo no AD aparece no plano de sincronização. O perfil da área define grupos, papel e licença.'],
 ['Saiu alguém','Desligamento no AD desabilita a conta e encerra as sessões na sincronização. A licença é retirada depois de 60 dias. Afastamento não tira licença.'],
 ['Atendimento','O analista diagnostica e resolve o chamado sem ver a senha de ninguém. Cada ação fica registrada.'],
 ['No ambiente real','O que você vê aqui é um simulador. Usar em uma empresa pede projeto, servidor, contas com privilégio mínimo e testes. Há um documento descrevendo esse caminho.']];
const SAY_EN=['Hi, I am Vanessa. How can I help you today?',
 'Did you know many companies struggle to control employee access?',
 'Want to see how it works? Click here and I will explain.',
 'Someone left the company? I will show how access is cut off.',
 'Come in and try it, it is free.',
 'This is a simulator: fictitious data only.',
 'It is a starting point to study how it would look in your environment.'];
const TOUR_EN=[
 ['Hi, I am Vanessa','I am the virtual assistant of Portaria IAM, an access management system. In one minute I will show you how it works.'],
 ['The problem','Without a process, the accounts of people who left stay active, licences are paid and idle, and nobody knows who approved each access.'],
 ['Someone joins','A new AD user shows up in the sync plan. The area profile sets groups, role and licence.'],
 ['Someone leaves','Termination in AD disables the account and ends sessions on sync. The licence is removed after 60 days. Leave of absence never removes it.'],
 ['Help desk','The analyst diagnoses and solves tickets without seeing anyone\'s password. Every action is recorded.'],
 ['In a real environment','What you see here is a simulator. Using it in a company takes a project, a server, least-privilege accounts and testing. A document describes that path.']];
let sayAt=0,tourAt=0,idle=0,invited=false;
function bubble(text){const b=document.getElementById('say');if(b)b.textContent=text}
setInterval(()=>{
 if(!document.getElementById('say'))return void(idle=0);
 if(document.getElementById('tour')?.open)return;
 idle++;
 if(idle===30&&!invited){invited=true;bubble(tr('Ainda por aqui? Clique em mim que eu te explico.','Still there? Click me and I will explain.'));document.getElementById('say').classList.add('call');return}
 if(invited&&idle<42)return;
 if(!film.paused&&idle%6===0){document.getElementById('say').classList.remove('call');sayAt=(sayAt+1)%SAY.length;bubble((LANG==='en'?SAY_EN:SAY)[sayAt])}
},1000);
function drawTour(){
 let d=document.getElementById('tour');
 if(!d){d=document.createElement('dialog');d.id='tour';d.setAttribute('aria-labelledby','tour-t');document.body.appendChild(d);d.addEventListener('click',onTour)}
 const [t,x]=(LANG==='en'?TOUR_EN:TOUR)[tourAt],last=tourAt===TOUR.length-1;
 d.innerHTML=`<p class="step">${tourAt+1} ${tr('de','of')} ${TOUR.length}</p><h2 id="tour-t">${t}</h2><p>${x}</p><div class="tdots">${TOUR.map((_,i)=>`<i class="${i<=tourAt?'on':''}"></i>`).join('')}</div>
 <div class="tbtns"><button type="button" data-t="close">${tr('Fechar','Close')}</button>${tourAt?"<button type=\"button\" data-t=\"back\">"+tr('Voltar','Back')+'</button>':''}<button type="button" class="pri" data-t="${last?'enter':'next'}">${last?tr('Entrar como analista N1','Enter as L1 analyst'):tr('Próximo','Next')}</button></div>`;
 if(!d.open)d.showModal();
 d.querySelector('.pri').focus();
}
function onTour(e){
 const t=e.target.closest('[data-t]')?.dataset.t,d=document.getElementById('tour');
 if(!t)return;
 if(t==='next'){tourAt++;return drawTour()}
 if(t==='back'){tourAt--;return drawTour()}
 d.close();
 if(t==='enter')document.querySelector('[data-act=profile][data-v="1"]')?.click();
}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.hello')){tourAt=0;invited=true;drawTour()}});
for(const ev of ['pointerdown','keydown'])document.addEventListener(ev,()=>{if(!invited)idle=0});
document.addEventListener('click',e=>{const l=e.target.closest&&e.target.closest('[data-lang]')?.dataset.lang;if(!l||l===LANG)return;
 LANG=l;try{localStorage.setItem('portaria-lang',l)}catch(x){}document.documentElement.lang=l==='en'?'en':'pt-BR';sayAt=0;render()});
