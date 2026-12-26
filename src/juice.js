'use strict';
// Resposta visual a cada clique: onda, carimbo do resultado, aviso de registro e contagem dos números.
const calmFx=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||b.dataset.lock||b.disabled||calmFx())return;
 const r=document.createElement('i');r.className='ripple';r.style.left=e.clientX+'px';r.style.top=e.clientY+'px';document.body.appendChild(r);setTimeout(()=>r.remove(),600)});
let stampTimer;
function stamp(ok,title,detail){
 let s=document.getElementById('stamp');
 if(!s){s=document.createElement('div');s.id='stamp';s.setAttribute('role','status');document.body.appendChild(s)}
 s.className='';void s.offsetWidth;s.className='go '+(ok?'ok':'no');
 s.innerHTML=`<div>${ico(ok?'shield':'x')}<b>${esc(title)}</b>${detail?`<span>${esc(detail)}</span>`:''}</div>`;
 clearTimeout(stampTimer);stampTimer=setTimeout(()=>{s.className=''},1700);
}
// Aviso no canto quando algo novo entra na auditoria ou nos eventos.
let seenAudit,seenEvent,toastTimer;
function toast(title,text){
 let t=document.getElementById('toast');
 if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('aria-live','polite');document.body.appendChild(t)}
 t.innerHTML=`<small>${esc(title)}</small><br>${esc(text)}`;t.className='go';
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.className=''},3200);
}
function watch(){
 const a=st.audit[0],e=st.events&&st.events[0];
 if(me&&seenAudit!==undefined){
  if(a&&a!==seenAudit&&a.type!=='login')toast('Registrado na auditoria',(LABEL[a.type]||a.type)+' · '+a.name);
  else if(e&&e!==seenEvent)toast('Evento de autenticação',(EV[e.type]||e.type)+' · '+e.user);
 }
 seenAudit=a||null;seenEvent=e||null;
}
function countUp(root){
 if(calmFx())return;
 root.querySelectorAll('strong.n').forEach(el=>{const to=+el.textContent;if(!to)return;const t0=performance.now();
  const step=t=>{const k=Math.min(1,(t-t0)/700);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1&&el.isConnected)requestAnimationFrame(step)};requestAnimationFrame(step)});
}
