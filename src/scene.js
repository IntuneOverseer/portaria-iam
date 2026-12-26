'use strict';
let LANG='pt';try{LANG=localStorage.getItem('portaria-lang')==='en'?'en':'pt'}catch(e){}
const tr=(pt,en)=>LANG==='en'?en:pt;
document.documentElement.lang=LANG==='en'?'en':'pt-BR';
const langBar=()=>`<div class="lang" role="group" aria-label="${tr('Idioma','Language')}">${['pt','en'].map(l=>`<button type="button" data-lang="${l}" aria-pressed="${l===LANG}">${l.toUpperCase()}</button>`).join('')}</div>`;
// Entrada: slides com letra grande, rede animada ao fundo e o caminho de um acesso.
const STAGES=[['server','AD'],['shield','Senha'],['phone','MFA'],['users','Papel'],['app','Sistema']];
const FILM=[
 {who:'Médica · Prontuário',stop:-1,end:'Acesso liberado com token de 5 minutos'},
 {who:'Colaborador desligado',stop:0,end:'Barrado: conta desabilitada no AD'},
 {who:'Enfermeiro · código errado',stop:2,end:'Barrado: segundo fator inválido'},
 {who:'Analista de TI na Folha',stop:3,end:'Barrado: o papel não dá acesso'}];
const SLIDES=[
 ['Identidade e acesso','Uma portaria.','Todos os','acessos.'],
 ['Ciclo de vida','Desligou no AD?','O acesso','é cortado.'],
 ['Linha de frente','Chamado resolvido','sem ver','a senha.'],
 ['Licenças','Licença parada','aparece antes','da compra.'],
 ['Ciclo completo','Do primeiro dia','ao último','acesso.'],
 ['Privilégio mínimo','Cada pessoa,','o acesso','certo.'],
 ['Auditoria','Cada clique','deixa','registro.']];
const STAGES_EN=['AD','Password','MFA','Role','System'];
const FILM_EN=[['Doctor · Medical records','Access granted with a 5-minute token'],['Terminated employee','Blocked: account disabled in AD'],['Nurse · wrong code','Blocked: invalid second factor'],['IT analyst on Payroll','Blocked: the role does not grant access']];
const SLIDES_EN=[['Identity and access','One front desk.','Every','access.'],['Lifecycle','Terminated in AD?','Access is','cut off.'],['Front line','Ticket solved','without seeing','the password.'],['Licences','Idle licences','show up before','you buy more.'],['Full cycle','From day one','to the last','access.'],['Least privilege','Each person,','the right','access.'],['Audit','Every click','leaves','a record.']];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let film={c:0,s:calm?5:0,paused:calm,slide:0,tick:0};

function landing(profiles,dotsBar){return `<div class="landing"><canvas id="net" aria-hidden="true"></canvas>
 <header><div class="logo">${ico('shield')}<span>Portaria IAM</span></div><div class="tools"><button type="button" class="vermapa" data-mapa aria-haspopup="dialog">${ico('flow')}${tr('Como funciona','How it works')}</button>${langBar()}${dotsBar}</div></header>
 <div class="lgrid"><section class="hero-col" aria-label="${tr('Apresentação','Overview')}">
  <div class="slides">${(LANG==='en'?SLIDES_EN:SLIDES).map(([k,a,b,c],i)=>`<div class="slide ${i===film.slide?'on':''}" ${i===film.slide?'':'aria-hidden="true"'}><p class="kicker">${k}</p><h1>${a}<br><em>${b}</em><br>${c}</h1></div>`).join('')}</div>
  <p class="slogan">${tr('Tudo em um único lugar: identidade, acesso e licenças, em um simulador no estilo Keycloak.','Everything in one place: identity, access and licences, in a Keycloak-style simulator.')}</p>
  <div class="ctrl">${SLIDES.map((s,i)=>`<button type="button" class="seg ${i===film.slide?'on':''}" data-act="slide" data-v="${i}" aria-label="Slide ${i+1}"></button>`).join('')}<button type="button" class="ghost" data-act="film">${film.paused?tr('Reproduzir','Play'):tr('Pausar','Pause')}</button></div>
 </section>
 <figure class="face"><button type="button" class="say hello" id="say">${tr('Oi, sou a Vanessa. Como posso te ajudar hoje?','Hi, I am Vanessa. How can I help you today?')}</button><img class="hello" src="/*FACE*/" alt="Vanessa, ${tr('assistente virtual','virtual assistant')}"><button type="button" class="more hello">${tr('Clique aqui que eu te explico','Click here and I will explain')}</button></figure>
 <section class="panel" aria-label="${tr('Entrar','Sign in')}"><h2>${tr('Entrar','Sign in')}</h2><p class="hint">${tr('Escolha um perfil. Demonstração sem senha, com dados fictícios.','Pick a profile. No password in this demo, fictitious data only.')}</p><div class="profiles">${profiles}</div><p class="hint">${tr('Simulador: nenhum servidor real é contatado.','Simulator: no real server is contacted.')}</p><p class="assina">${assinatura()}</p></section></div>
 <div class="below"><div class="glass stagebox" data-box><p id="who" class="whois"></p><div class="track"><i id="trail"></i><b id="dot"></b>${STAGES.map(([i,l],n)=>`<div class="stage" data-n="${n}"><span>${ico(i)}</span><small>${LANG==='en'?STAGES_EN[n]:l}</small></div>`).join('')}</div><p id="verdict" class="verdict" aria-live="off">&nbsp;</p></div>
 ${band()}</div>
 <div class="ribbons" aria-hidden="true">${[['Joiner','Mover','Leaver','RBAC','MFA','LDAPS'],['OIDC','SAML','SIEM','Auditoria','Licenças','Sessões']].map(w=>`<div class="ribbon"><p>${[...w,...w,...w,...w].map(x=>`<span>${x}</span>`).join('')}</p></div>`).join('')}</div>
 ${stepCards()}${moreBlock()}</div>`}
// Números do próprio simulador, lidos na hora.
function band(){const ids=Object.values(st.identities);
 const free=Object.keys(IAM.SKUS).reduce((a,k)=>a+st.stock[k]-IAM.count(st,k),0);
 return `<div class="band">${[[ids.length,tr('identidades fictícias','fictitious identities')],[ids.filter(i=>i.status==='ativo').length,tr('ativas','active')],[ids.filter(i=>i.status==='desligado').length,tr('desligadas','terminated')],[free,tr('licenças livres','free licences')]].map(([n,l])=>`<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>`}

function showSlide(n){
 film.slide=n;film.tick=0;
 document.querySelectorAll('.slide').forEach((e,i)=>{e.classList.toggle('on',i===n);e.setAttribute('aria-hidden',i!==n)});
 document.querySelectorAll('.seg').forEach((e,i)=>e.classList.toggle('on',i===n));
}
function paint(){
 if(!document.getElementById('dot'))return;
 const f=FILM[film.c],last=f.stop<0?4:f.stop,pos=Math.min(film.s,last),done=film.s>last,bad=done&&f.stop>=0;
 const en=LANG==='en'&&FILM_EN[film.c];document.getElementById('who').textContent=en?en[0]:f.who;
 document.querySelectorAll('.stage').forEach((e,n)=>{e.className='stage'+(n<pos||(done&&n===last&&!bad)?' ok':n===pos?(bad?' no':' scan'):'')});
 const d=document.getElementById('dot'),x=10+pos*20;d.style.left=x+'%';d.className=bad?'no':done?'ok':'';
 document.getElementById('trail').style.width=(x-10)+'%';
 const v=document.getElementById('verdict');v.textContent=done?(en?en[1]:f.end):tr('Verificando…','Checking…');v.className='verdict'+(done?(bad?' no':' ok'):'');
}
setInterval(()=>{
 if(film.paused||!document.getElementById('dot'))return;
 const f=FILM[film.c],last=f.stop<0?4:f.stop;
 film.s++;
 if(film.s>last+3){film.c=(film.c+1)%FILM.length;film.s=0}
 if(++film.tick>=7)showSlide((film.slide+1)%SLIDES.length);
 paint();
},750);

// Rede de identidades ao fundo: pontos ligados quando estão perto.
let pts=[];
function draw(){
 const c=document.getElementById('net');
 if(c){
  const w=c.clientWidth,h=c.clientHeight;
  if(c.width!==w||c.height!==h){c.width=w;c.height=h;pts=Array.from({length:Math.min(90,Math.round(w*h/14000))},()=>({x:Math.random()*w,y:Math.random()*h,dx:(Math.random()-.5)*.35,dy:(Math.random()-.5)*.35}));c.dataset.drawn=''}
  if(!film.paused||!c.dataset.drawn){
   c.dataset.drawn='1';
   const g=c.getContext('2d'),col=getComputedStyle(c).color;g.clearRect(0,0,w,h);g.fillStyle=g.strokeStyle=col;
   pts.forEach((p,i)=>{if(!film.paused){p.x=(p.x+p.dx+w)%w;p.y=(p.y+p.dy+h)%h}
    g.globalAlpha=.8;g.beginPath();g.arc(p.x,p.y,1.8,0,7);g.fill();
    for(let j=i+1;j<pts.length;j++){const q=pts[j],d=Math.hypot(p.x-q.x,p.y-q.y);if(d<130){g.globalAlpha=(1-d/130)*.35;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}}});
  }
 }
 requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
