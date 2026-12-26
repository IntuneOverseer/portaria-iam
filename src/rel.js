// Desligamento pelo RH e relatórios executivos.
Object.assign(EN,{'Executivos, no tema e no idioma que você está usando.':'Executive style, in the theme and language you are using.',
'Desligamento informado pelo RH. A conta é bloqueada na hora; grupos, e-mail e licença saem depois da retenção, com aprovação.':'Termination reported by HR. The account is blocked immediately; groups, mail and licence are removed after retention, with approval.',
'Relatórios executivos para gestão e auditoria. Seguem o tema e o idioma da tela e podem ser baixados.':'Executive reports for management and audit. They follow the on-screen theme and language and can be downloaded.','Desligamento (RH)':'Termination (HR)','Relatórios':'Reports','Relatório':'Report','Gerou':'Generated','Baixou':'Downloaded',
'A conta é bloqueada na hora. Grupos, e-mail e licença saem depois da retenção, com aprovação.':'The account is blocked immediately. Groups, mail and licence are removed after retention, with approval.',
'1. Escolha a pessoa':'1. Choose the person','2. O que vai acontecer':'2. What will happen','3. Confirmar':'3. Confirm','Agora':'Now','Depois de 60 dias, com aprovação':'After 60 days, with approval',
'Conta desabilitada no AD':'Account disabled in AD','Sessões encerradas':'Sessions ended','Saem os grupos':'Groups removed','Saem os grupos de e-mail':'Mail groups removed','Sai a licença':'Licence removed',
'Digite o login da pessoa para confirmar':'Type the person’s login to confirm','Desligar e bloquear agora':'Terminate and block now','Cancelar':'Cancel',
'Pessoa afastada: confirme com o RH antes de desligar.':'Person on leave: confirm with HR before terminating.','Desligados no período':'Terminated in the period','Relatório deste período':'Report for this period',
'Escolha o relatório':'Choose the report','Panorama de hoje':'Today’s overview','Dossiê do usuário':'User dossier','Atividades do período':'Activity in the period','Desligamentos do período':'Terminations in the period',
'Situação atual, licenças e riscos, em uma página.':'Current status, licences and risks on one page.','Ficha e linha do tempo de tudo que foi feito.':'Record and timeline of everything done.','Admissões, afastamentos, licenças e atendimento.':'Hires, leave, licences and support.','Quem saiu, quando e o que ainda falta retirar.':'Who left, when and what is still to be removed.',
'Período':'Period','Personalizado':'Custom','De':'From','Até':'To','Área':'Area','Todas as áreas':'All areas','Baixar relatório':'Download report','Baixar CSV':'Download CSV','Versão clara ao imprimir':'Light version when printing',
'Ativos':'Active','Afastados':'On leave','Desligados':'Terminated','Aprovações pendentes':'Pending approvals','Com segundo fator':'With second factor','Desligados com grupos ou licença':'Terminated with groups or licence',
'Licenças':'Licences','Pontos de atenção':'Attention points','Pessoas por área':'People by area','Movimentação no período':'Movement in the period','Admissões':'Hires','Desligamentos':'Terminations','Afastamentos e retornos':'Leave and returns','Licenças e grupos':'Licences and groups','Atendimento':'Help desk','Outros':'Other','Alterações no AD (RH)':'AD changes (HR)',
'Linha do tempo':'Timeline','Ficha atual':'Current record','Data':'Date','Quem':'Who','Ação':'Action','Pessoa':'Person','Detalhe':'Detail','Chamado':'Ticket','Desligado em':'Terminated on','Dias':'Days','O que falta retirar':'Still to be removed','Nada a retirar':'Nothing to remove','Sem registros no período.':'No records in the period.',
'Escolha a pessoa':'Choose the person','Nome, login ou matrícula':'Name, login or employee ID','Dados fictícios. Simulação.':'Fictitious data. Simulation.','Cargo':'Job title','Vínculo':'Employment','Situação':'Status','Grupos':'Groups','Grupos de e-mail':'Mail groups','Licença':'Licence','nenhum':'none','nenhuma':'none','Matrícula':'Employee ID','Login':'Login',
'Desligamento informado pelo RH.':'Termination reported by HR.','A conta é bloqueada na hora; grupos, e-mail e licença saem depois da retenção, com aprovação.':'The account is blocked immediately; groups, mail and licence are removed after retention, with approval.','Relatórios executivos para gestão e auditoria.':'Executive reports for management and audit.','Seguem o tema e o idioma da tela e podem ser baixados.':'They follow the on-screen theme and language and can be downloaded.'});

var dl={g:null,login:'',d:15}, rp={t:null,d:15,de:'',ate:'',g:'',area:'',claro:false};
var REL_TIPOS={panorama:['Panorama de hoje','Situação atual, licenças e riscos, em uma página.','home'],dossie:['Dossiê do usuário','Ficha e linha do tempo de tudo que foi feito.','users'],atividades:['Atividades do período','Admissões, afastamentos, licenças e atendimento.','list'],desligamentos:['Desligamentos do período','Quem saiu, quando e o que ainda falta retirar.','userx']};
var REL_CSS=`.rel{background:var(--bg);color:var(--tx);border:1px solid var(--ln);border-radius:18px;overflow:hidden}
.rel .rh{background:linear-gradient(120deg,var(--ac),color-mix(in srgb,var(--ac) 55%,#000));color:#fff;padding:26px 24px}
.rel .rh small{color:#fff;opacity:.95;display:block;font-size:13px}.rel .rh h2{margin:6px 0;font-size:clamp(24px,4vw,36px);color:#fff;line-height:1.15}
.rel .rb{padding:20px 24px}.rel h3{margin:22px 0 10px;font-size:18px;border-bottom:2px solid var(--ac);padding-bottom:4px}
.rel .res{font-size:17px;line-height:1.6;margin:0}
.rel .kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-top:16px}
.rel .kp div{background:var(--card);border:1px solid var(--ln);border-top:4px solid var(--ac);border-radius:12px;padding:12px;font-size:13px;color:var(--mu)}
.rel .kp b{display:block;font-size:32px;color:var(--tx);line-height:1.2}
.rel .gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:0 28px}
.rel .br{display:grid;grid-template-columns:minmax(108px,1.2fr) 2fr minmax(52px,max-content);gap:10px;align-items:center;margin:7px 0;font-size:13.5px}
.rel .br i{display:block;height:10px;border-radius:9px;background:var(--ln);overflow:hidden}.rel .br u{display:block;height:100%;background:var(--ac)}.rel .br b{text-align:right}
.rel .tw{overflow-x:auto}.rel table{width:100%;border-collapse:collapse;font-size:13.5px;background:var(--card)}
.rel th,.rel td{text-align:left;padding:7px 9px;border-bottom:1px solid var(--ln);vertical-align:top}.rel th{color:var(--mu);font-weight:600}
.rel dl{display:grid;grid-template-columns:minmax(120px,max-content) 1fr;gap:5px 14px;margin:0}.rel dt{color:var(--mu)}.rel dd{margin:0;overflow-wrap:anywhere}
.rel .rf{padding:12px 24px;border-top:1px solid var(--ln);color:var(--mu);font-size:12px}
@media(max-width:520px){.rel .rh,.rel .rb,.rel .rf{padding-left:14px;padding-right:14px}.rel dl{grid-template-columns:1fr}.rel dd{margin-bottom:6px}}`;
{const s=document.createElement('style');s.textContent=REL_CSS+'.tipos{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;margin-bottom:14px}.tipos button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:4px;padding:14px;height:auto;white-space:normal}.tipos button[aria-pressed=true]{outline:2px solid var(--ac)}';document.head.appendChild(s)}

const relIso=d=>new Date(Date.now()-(st.day-d)*864e5).toLocaleDateString('sv');
const relDay=s=>{const h=new Date();h.setHours(0,0,0,0);return st.day-Math.round((h-new Date(s+'T00:00:00'))/864e5)};
function relRange(){if(rp.d!=='c')return[st.day-rp.d,st.day];let a=rp.de?relDay(rp.de):st.day-15,b=rp.ate?relDay(rp.ate):st.day;return a>b?[b,a]:[a,b]}
const relArea=()=>me.role==='aprovador'?me.area:rp.area;
const relPeople=()=>Object.values(st.ad).filter(u=>u.employeeID&&(!relArea()||u.department===relArea()));
const relCats=[['Admissões',['admissao']],['Desligamentos',['desligamento','registrar_desligado']],['Afastamentos e retornos',['afastamento','retorno']],['Licenças e grupos',['licenciar','licenca','mudanca','limpeza','pedido','aprovacao','recusa','recontratacao']],['Atendimento',['unlock','password','mfa','sessions']],['Alterações no AD (RH)',['ad']],['Outros',null]];
const relEvents=(a,b)=>st.audit.filter(e=>!['login','exportacao','relatorio'].includes(e.type)&&e.day>=a&&e.day<=b&&(!relArea()||(st.ad[e.guid]||{}).department===relArea()));
const relBars=(list)=>{const max=Math.max(1,...list.map(x=>x[2]??x[1]));return list.map(([n,v,m])=>`<div class="br"><span>${esc(n)}</span><i><u style="width:${Math.min(100,v/(m??max)*100)}%"></u></i><b>${v}${m!==undefined?'/'+m:''}</b></div>`).join('')};
const relKpi=l=>`<div class="kp">${l.map(([t,n])=>`<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>`;
const relTable=(h,rows)=>`<div class="tw"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')||`<tr><td colspan="${h.length}">Sem registros no período.</td></tr>`}</tbody></table></div>`;
const relTimeline=list=>relTable(['Data','Quem','Ação','Pessoa','Detalhe','Chamado'],list.map(e=>`<tr><td>${dataDe(e.day)}</td><td>${esc(e.by)}</td><td>${LABEL[e.type]||e.type}</td><td>${esc(e.name)}</td><td>${esc(e.detail)}</td><td>${esc(e.ticket||'—')}</td></tr>`));
const relTerm=(a,b)=>relPeople().map(u=>[u,st.identities[u.guid]]).filter(([u,i])=>i&&i.status==='desligado'&&i.terminatedDay>=a&&i.terminatedDay<=b).sort((x,y)=>y[1].terminatedDay-x[1].terminatedDay);
const relResta=i=>(i.groups||[]).concat(i.mail||[],i.sku?[IAM.SKUS[i.sku]]:[]);
const relTicketOf=g=>(st.audit.find(e=>e.guid===g&&e.ticket&&['desligamento','registrar_desligado'].includes(e.type))||{}).ticket||'—';
const relTermTable=list=>relTable(['Pessoa','Área','Desligado em','Dias','O que falta retirar','Chamado'],list.map(([u,i])=>`<tr><td>${esc(u.name)}<br><small>${u.login}</small></td><td>${esc(u.department)}</td><td>${dataDe(i.terminatedDay)}</td><td>${st.day-i.terminatedDay}</td><td>${relResta(i).length?esc(relResta(i).join(', ')):'Nada a retirar'}</td><td>${relTicketOf(u.guid)}</td></tr>`));

// Cada relatório devolve título, subtítulo, corpo e as linhas do CSV.
function relBuild(){
 const [a,b]=relRange(),periodo=tr(`Período de ${dataDe(a)} a ${dataDe(b)}`,`Period from ${dataDe(a)} to ${dataDe(b)}`),area=relArea();
 const people=relPeople(),ids=people.map(u=>st.identities[u.guid]).filter(Boolean),n=s=>ids.filter(i=>i.status===s).length;
 const ev=relEvents(a,b),catOf=e=>relCats.find(c=>!c[1]||c[1].includes(e.type))[0],cats=relCats.map(c=>[c[0],ev.filter(e=>catOf(e)===c[0]).length]);
 const evRows=list=>[['data','quem','acao','pessoa','detalhe','chamado']].concat(list.map(e=>[dataDe(e.day),e.by,LABEL[e.type]||e.type,e.name,e.detail,e.ticket]));
 const termRows=list=>[['nome','login','area','desligado em','dias','falta retirar','chamado']].concat(list.map(([u,i])=>[u.name,u.login,u.department,dataDe(i.terminatedDay),st.day-i.terminatedDay,relResta(i).join(', '),relTicketOf(u.guid)]));
 const escopo=area?tr('Área: ','Area: ')+esc(T0(area)):tr('Todas as áreas','All areas');
 if(rp.t==='panorama'){
  const att=IAM.attention(st).filter(x=>!area||(st.ad[x.guid]||{}).department===area),by={};att.forEach(x=>by[x.kind]=(by[x.kind]||0)+1);
  const resta=ids.filter(i=>i.status==='desligado'&&relResta(i).length).length,pend=st.requests.filter(r=>r.status==='pendente'&&(!area||r.area===area)).length;
  const ativos=people.filter(u=>(st.identities[u.guid]||{}).status==='ativo'),mfa=ativos.length?Math.round(ativos.filter(u=>u.mfa).length/ativos.length*100):0;
  const lic=Object.entries(IAM.SKUS).map(([k,v])=>[v,area?ids.filter(i=>i.sku===k).length:IAM.count(st,k),area?undefined:st.stock[k]]);
  const areas=[...new Set(people.map(u=>u.department))].map(d=>[d,people.filter(u=>u.department===d&&(st.identities[u.guid]||{}).status==='ativo').length]).filter(x=>x[1]).sort((x,y)=>y[1]-x[1]);
  return{sub:escopo+' · '+periodo,body:`<p class="res">${tr(`Há <b>${n('ativo')}</b> pessoas ativas, <b>${n('afastado')}</b> afastadas e <b>${n('desligado')}</b> desligadas. <b>${resta}</b> desligadas, já bloqueadas, ainda têm grupos ou licença a retirar e <b>${pend}</b> pedido(s) aguardam aprovação. No período houve <b>${cats[0][1]}</b> admissão(ões) e <b>${cats[1][1]}</b> desligamento(s).`,`There are <b>${n('ativo')}</b> active people, <b>${n('afastado')}</b> on leave and <b>${n('desligado')}</b> terminated. <b>${resta}</b> terminated people, already blocked, still have groups or a licence to remove and <b>${pend}</b> request(s) await approval. In the period there were <b>${cats[0][1]}</b> hire(s) and <b>${cats[1][1]}</b> termination(s).`)}</p>`+
   relKpi([['Ativos',n('ativo')],['Afastados',n('afastado')],['Desligados',n('desligado')],['Aprovações pendentes',pend],['Desligados com grupos ou licença',resta],['Com segundo fator',mfa+'%']])+
   `<div class="gr"><div><h3>Licenças</h3>${relBars(lic)}</div><div><h3>Pontos de atenção</h3>${relBars(Object.entries(by).map(([k,v])=>[KIND[k],v]).sort((x,y)=>y[1]-x[1]))}</div><div><h3>Pessoas por área</h3>${relBars(areas)}</div><div><h3>Movimentação no período</h3>${relBars(cats)}</div></div>`,
   csv:[['indicador','valor'],['Ativos',n('ativo')],['Afastados',n('afastado')],['Desligados',n('desligado')],['Aprovações pendentes',pend],['Desligados com grupos ou licença',resta],['Com segundo fator',mfa+'%']].concat(lic.map(l=>[l[0],l[1]]),cats)};
 }
 if(rp.t==='atividades')return{sub:escopo+' · '+periodo,body:`<p class="res">${tr(`<b>${ev.length}</b> registro(s) no período.`,`<b>${ev.length}</b> record(s) in the period.`)}</p>`+relKpi(cats)+`<h3>Linha do tempo</h3>`+relTimeline(ev.slice(0,400)),csv:evRows(ev)};
 if(rp.t==='desligamentos'){
  const list=relTerm(a,b),resta=list.filter(x=>relResta(x[1]).length).length,areas={};list.forEach(([u])=>areas[u.department]=(areas[u.department]||0)+1);
  return{sub:escopo+' · '+periodo,body:`<p class="res">${tr(`<b>${list.length}</b> desligamento(s) no período. <b>${resta}</b> ainda com grupos ou licença a retirar após a retenção de ${st.config.retentionDays} dias.`,`<b>${list.length}</b> termination(s) in the period. <b>${resta}</b> still with groups or licence to remove after the ${st.config.retentionDays}-day retention.`)}</p>`+relKpi([['Desligamentos',list.length],['Desligados com grupos ou licença',resta]])+`<h3>Pessoas por área</h3>`+relBars(Object.entries(areas))+`<h3>Desligados no período</h3>`+relTermTable(list),csv:termRows(list)};
 }
 const u=st.ad[rp.g];
 if(!u||!people.includes(u))return null;
 const i=st.identities[rp.g],hist=st.audit.filter(e=>e.guid===rp.g&&e.type!=='relatorio');
 const campos=[['Login',u.login],['Matrícula',u.employeeID],['Vínculo',u.vinculo],['Cargo',u.title],['Área',u.department],['Situação',i?i.status+(i.status==='desligado'?' · '+desde(i.terminatedDay):i.status==='afastado'&&i.leaveDay!==undefined?' · '+desde(i.leaveDay):''):'pendente'],['Licença',i&&i.sku?IAM.SKUS[i.sku]:'nenhuma'],['Grupos',(i&&i.groups||[]).join(', ')||'nenhum'],['Grupos de e-mail',(i&&i.mail||[]).join(', ')||'nenhum']];
 return{sub:esc(u.name)+' · '+u.login,body:`<p class="res">${tr(`Histórico completo: <b>${hist.length}</b> registro(s). Conta ${u.enabled?'habilitada':'desabilitada'} no AD.`,`Full history: <b>${hist.length}</b> record(s). Account ${u.enabled?'enabled':'disabled'} in AD.`)}</p><h3>Ficha atual</h3><dl>${campos.map(([k,v])=>`<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl><h3>Linha do tempo</h3>`+relTimeline(hist),csv:campos.concat([[]],evRows(hist))};
}
const T0=s=>LANG==='en'?T(s):s;

function relView(){
 if(me.role==='aprovador'&&rp.g&&(st.ad[rp.g]||{}).department!==me.area)rp.g='';
 const d=rp.t?relBuild():null,[a,b]=relRange();
 const tipos=`<h2>Escolha o relatório</h2><div class="tipos">${Object.entries(REL_TIPOS).map(([k,[t,s,ic]])=>`<button data-act="rel-tipo" data-v="${k}" aria-pressed="${rp.t===k}">${ico(ic)}<b>${t}</b><small>${s}</small></button>`).join('')}</div>`;
 const semPeriodo=rp.t==='dossie';
 const filtros=semPeriodo?(me.role==='aprovador'?'':`<div class="row"><select id="rarea" aria-label="Área"><option value="">Todas as áreas</option>${Object.keys(st.profiles).map(x=>`<option value="${esc(x)}" ${rp.area===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div>`):`<div class="card"><h2>Período</h2><div class="row">${[15,30,60,90].map(x=>`<button data-act="rel-dias" data-v="${x}" ${rp.d===x?'class="pri" aria-pressed="true"':'aria-pressed="false"'}>${tr(x+' dias',x+' days')}</button>`).join('')}<button data-act="rel-dias" data-v="c" ${rp.d==='c'?'class="pri" aria-pressed="true"':'aria-pressed="false"'}>Personalizado</button></div>
 ${rp.d==='c'?`<div class="row"><label><span>De</span> <input type="date" id="rde" value="${relIso(a)}" max="${relIso(st.day)}"></label><label><span>Até</span> <input type="date" id="rate" value="${relIso(b)}" max="${relIso(st.day)}"></label></div>`:''}
 ${me.role==='aprovador'?'':`<div class="row"><select id="rarea" aria-label="Área"><option value="">Todas as áreas</option>${Object.keys(st.profiles).map(x=>`<option value="${esc(x)}" ${rp.area===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div>`}</div>`;
 let pick='';
 if(rp.t==='dossie'){const list=(q.length>=2?relPeople().filter(u=>hit(u.name,u.login,u.employeeID)):relPeople().map(u=>[u,st.audit.filter(e=>e.guid===u.guid&&e.type!=='relatorio').length]).filter(x=>x[1]).sort((x,y)=>y[1]-x[1]).map(x=>x[0])).slice(0,6);
  pick=`<div class="card"><h2>Escolha a pessoa</h2>${busca('Nome, login ou matrícula',[])}<div class="row">${list.map(u=>`<button data-act="rel-pessoa" data-g="${u.guid}" ${rp.g===u.guid?'class="pri"':''}>${esc(u.name)} <small>${u.login}</small></button>`).join('')}</div></div>`}
 return head('Relatórios','Executivos, no tema e no idioma que você está usando.')+tipos+(rp.t?filtros+pick:'')+(d?`<div class="row"><button class="pri" data-act="rel-html">${ico('down')}Baixar relatório</button><button data-act="rel-csv">${ico('down')}Baixar CSV</button><label><input type="checkbox" id="rclaro" ${rp.claro?'checked':''}> <span>Versão clara ao imprimir</span></label></div>
 <article class="rel"><header class="rh"><small>Portaria IAM · Hospital Exemplo</small><h2>${REL_TIPOS[rp.t][0]}</h2><small>${d.sub}</small><small>${tr(`Gerado em ${dataDe(st.day)} por ${esc(me.name)}`,`Generated on ${dataDe(st.day)} by ${esc(me.name)}`)}</small></header><div class="rb">${d.body}</div><footer class="rf"><span>Dados fictícios. Simulação.</span> · ${assinatura()}</footer></article>`:'');
}

function relFile(){
 const cs=getComputedStyle(document.documentElement),vars=['bg','card','tx','mu','ln','ac'].map(v=>`--${v}:${cs.getPropertyValue('--'+v).trim()}`).join(';');
 const fonts=[...document.querySelectorAll('style')].map(s=>s.textContent).join('').match(/@font-face\{[^}]*\}/g)||[];
 const art=document.querySelector('.rel'),titulo=art.querySelector('h2').textContent;
 const claro=rp.claro?':root{--bg:#fff;--card:#fff;--tx:#111;--mu:#444;--ln:#ccc;--ac:#333}':'';
 return `<!doctype html><html lang="${LANG==='en'?'en':'pt-BR'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titulo)} - Portaria IAM</title><style>${fonts.join('')}
:root{${vars}}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0;padding:14px;background:var(--bg);color:var(--tx);font:15px/1.5 ${getComputedStyle(document.body).fontFamily}}
h2,h3{font-family:${getComputedStyle(art.querySelector('h2')).fontFamily}}main{max-width:1000px;margin:0 auto}.pdf{margin:0 0 12px;padding:10px 16px;border:0;border-radius:10px;background:var(--ac);color:#fff;font:inherit;cursor:pointer}
${REL_CSS}@media print{${claro}body{padding:0}.pdf{display:none}.rel{border:0;border-radius:0}.rel tr,.rel .br,.rel .kp div{break-inside:avoid}.rel .tw{overflow:visible}}</style></head><body><main><button class="pdf" onclick="print()">${tr('Imprimir ou salvar em PDF','Print or save as PDF')}</button>${art.outerHTML}</main></body></html>`;
}

function dlView(){
 const u=st.ad[dl.g],i=u&&st.identities[dl.g];
 const podem=Object.values(st.ad).filter(x=>x.employeeID&&x.ou!=='Desligados'&&(st.identities[x.guid]||{}).status!=='desligado');
 const list=(q.length>=2?podem.filter(x=>hit(x.name,x.login,x.email,x.employeeID,x.department)):podem).slice(0,6);
 const li=l=>l.map(([k,v])=>`<li class="ok">${ico('check')}<div><span style="color:var(--tx)">${k}</span>${v?`<br><small>${esc(v)}</small>`:''}</div></li>`).join('');
 const alvo=u&&u.ou!=='Desligados';
 const terms=Object.values(st.ad).map(x=>[x,st.identities[x.guid]]).filter(([x,y])=>y&&y.status==='desligado'&&st.day-y.terminatedDay<=dl.d).sort((a,b)=>b[1].terminatedDay-a[1].terminatedDay);
 return head('Desligamento (RH)','A conta é bloqueada na hora. Grupos, e-mail e licença saem depois da retenção, com aprovação.')+
 `<div class="card"><h2>1. Escolha a pessoa</h2>${busca('Nome, login, e-mail, matrícula ou área',['Ana','Enfermagem','u00002','M000010'])}<div class="row">${list.map(x=>`<button data-act="dl-pick" data-g="${x.guid}" ${dl.g===x.guid?'class="pri"':''}>${esc(x.name)} <small>${x.login}</small></button>`).join('')}</div></div>`+
 (alvo?`<div class="two"><div class="card"><h2>2. O que vai acontecer</h2><p><b>${esc(u.name)}</b><br><small>${u.login} · ${esc(u.title)} · ${esc(u.department)}</small></p>${i&&i.status==='afastado'?'<div class="note">Pessoa afastada: confirme com o RH antes de desligar.</div>':''}<h3>Agora</h3><ul class="checks">${li([['Conta desabilitada no AD'],['Sessões encerradas']])}</ul><h3>Depois de 60 dias, com aprovação</h3><ul class="checks">${li([['Saem os grupos',(i&&i.groups||[]).join(', ')||'nenhum'],['Saem os grupos de e-mail',(i&&i.mail||[]).join(', ')||'nenhum'],['Sai a licença',i&&i.sku?IAM.SKUS[i.sku]:'nenhuma']])}</ul></div>
 <div class="card"><h2>3. Confirmar</h2><div class="row">${ticketField()}</div><p class="mu"><span>Digite o login da pessoa para confirmar</span>: <b>${u.login}</b></p><div class="row"><input id="dlogin" value="${esc(dl.login)}" placeholder="Login" aria-label="Login" autocomplete="off"></div><div class="row"><button class="pri" data-act="dl-go">${ico('x')}Desligar e bloquear agora</button><button data-act="dl-cancel">Cancelar</button></div></div></div>`:'')+
 `<h2>Desligados no período</h2><div class="row">${[15,30,60].map(x=>`<button data-act="dl-dias" data-v="${x}" ${dl.d===x?'class="pri" aria-pressed="true"':'aria-pressed="false"'}>${tr(x+' dias',x+' days')}</button>`).join('')}<button data-act="dl-rel">${ico('report')}Relatório deste período</button></div>`+
 table(['Pessoa','Área','Desligado em','Dias','O que falta retirar','Chamado'],terms.map(([x,y])=>`<tr><td>${openBtn(x.guid,x.name)}<br><small>${x.login}</small></td><td>${esc(x.department)}</td><td>${dataDe(y.terminatedDay)}</td><td>${st.day-y.terminatedDay}</td><td>${relResta(y).length?esc(relResta(y).join(', ')):'Nada a retirar'}</td><td>${relTicketOf(x.guid)}</td></tr>`),'Sem registros no período.');
}

const relLog=(acao,t)=>{audit('relatorio',t==='dossie'&&st.ad[rp.g]?st.ad[rp.g].name:'—',acao+': '+REL_TIPOS[t][0],'',t==='dossie'?rp.g:undefined);save()};
function relClick(act,v,g){
 if(act.startsWith('dl-')){
  if(!IAM.can(me,'rh'))return;
  flash='';
  if(act==='dl-pick'){dl.g=g;dl.login=''}
  if(act==='dl-cancel'){dl.g=null;dl.login=''}
  if(act==='dl-dias')dl.d=+v;
  if(act==='dl-rel'){rp.t='desligamentos';rp.d=dl.d;rp.area='';page='relatorios';relLog('Gerou',rp.t)}
  if(act==='dl-go'){const r=IAM.terminate(st,me,dl.g,ticket,dl.login);say(r);if(r.ok){dl.g=null;dl.login='';q=''}}
  save();return render();
 }
 if(me.role==='n1')return;
 flash='';
 if(act==='rel-tipo'){rp.t=v;q='';if(v!=='dossie')relLog('Gerou',v)}
 if(act==='rel-dias')rp.d=v==='c'?'c':+v;
 if(act==='rel-pessoa'){rp.g=g;relLog('Gerou','dossie')}
 if(act==='rel-html'){const h=relFile();relLog('Baixou',rp.t);download(`portaria-relatorio-${rp.t}-v${VERSION}.html`,h,'text/html');return}
 if(act==='rel-csv'){const d=relBuild();if(!d)return;relLog('Baixou',rp.t);download(`portaria-relatorio-${rp.t}-v${VERSION}.csv`,'\ufeff'+d.csv.map(r=>r.map(cell).join(';')).join('\r\n'),'text/csv');return}
 render();
}
document.addEventListener('input',e=>{if(e.target.id==='dlogin')dl.login=e.target.value});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='rde'){rp.de=t.value;rp.ate=rp.ate||relIso(st.day);render()}else if(t.id==='rate'){rp.ate=t.value;rp.de=rp.de||relIso(st.day-15);render()}else if(t.id==='rarea'){rp.area=t.value;render()}else if(t.id==='rclaro')rp.claro=t.checked});
