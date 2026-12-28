const $=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const icon=n=>`<svg class="ic"><use href="#i-${n}"/></svg>`;
const novo=()=>({done:[],aula:0,dias:[],medidas:[],plano:0,diario:[],fotos:[]});
let U=null, S=novo(), posts=null, modo='entrar', fila=Promise.resolve(), espera;
async function api(rota,metodo='GET',corpo,opcoes={}){
  let r;
  try{r=await fetch('/api/'+rota,{method:metodo,headers:corpo?{'Content-Type':'application/json'}:{},body:corpo&&JSON.stringify(corpo),...opcoes})}
  catch(e){if(e.name=='AbortError')throw e;throw new Error('Sem conexão com o servidor')}
  const d=await r.json().catch(()=>({}));
  if(!r.ok){if(r.status==401&&U&&rota!='conta')deslogar();throw new Error(d.erro||'Erro no servidor')}
  return d;
}
function enviar(){clearTimeout(espera);espera=null;if(U){const copia=JSON.parse(JSON.stringify(S));fila=fila.then(()=>api('estado','PUT',copia)).catch(e=>toast('Não salvou: '+e.message))}return fila}
const save=()=>{clearTimeout(espera);espera=setTimeout(enviar,500);return true};
addEventListener('pagehide',()=>{if(espera)enviar()});
let t=0, playing=false, timer;
const secs=d=>d.split(':').reduce((a,b)=>a*60+ +b,0);
const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
function toast(m){const e=$('#toast');e.textContent=m;e.className='on';clearTimeout(e.t);e.t=setTimeout(()=>e.className='',2500)}

const MENU=[['inicio','home','Início'],['treinos','treinos','Treinos'],['planos','planos','Planos de Treino'],['alimentacao','alim','Alimentação'],['calorias','camera','Calorias IA'],['receitas','receitas','Receitas Fit'],['acompanhamento','acomp','Acompanhamento'],['desafios','desafios','Desafios'],['comunidade','com','Comunidade'],['bonus','bonus','Materiais Bônus']];
$('#nav').innerHTML=MENU.map(([h,i,n])=>`<a href="#${h}" data-h="${h}">${icon(i)}${n}</a>`).join('');

function agora(){const a=AULAS[S.aula],n=Math.min(a.ex.length-1,Math.floor(t/secs(a.d)*a.ex.length));return `Agora (${n+1}/${a.ex.length}): <b>${a.ex[n]}</b>`}
function player(){
  const a=AULAS[S.aula];
  return `<div class="video" id="video">
    ${a.video?`<video id="vid" src="${esc(a.video)}" playsinline></video>`:`<img src="assets/video.jpg" alt="Aluna fazendo agachamento">
    <div class="vtitle"><span class="tag">TREINO EM CASA</span><h2>${a.nome[0]}<br><em>${a.nome[1]}</em></h2><span class="pill">Passo a Passo</span></div>`}
    <div class="agora" id="agora">${agora()}</div>
    <button class="big" data-act="play" aria-label="Reproduzir">${playing?'❚❚':'▶'}</button>
    <div class="bar"><button data-act="play" id="pp">${playing?'❚❚':'▶'}</button><span id="time">${fmt(t)} / ${a.d}</span>
      <input id="seek" type="range" min="0" max="${secs(a.d)}" value="${t}" style="--p:${t/secs(a.d)*100}%">
      <button data-act="mute" id="mute">🔊</button><b class="hd">HD</b><button data-act="full" aria-label="Tela cheia">⛶</button></div>
  </div>`;
}
function lista(){
  const a=AULAS[S.aula];
  return `<div class="card aulas"><h2>Aula ${S.aula+1}: Treino de ${a.t.replace(/ \(.*/,'')}</h2><p>Plano: ${PLANOS[S.plano][0]} &nbsp;•&nbsp; Nível: Iniciante</p>
  ${AULAS.map((x,i)=>`<div class="aula ${i==S.aula?'on':''}"><button data-act="aula" data-i="${i}"><i>▶</i><span>Aula ${i+1} – ${x.t}</span><small>${x.d}</small></button><button class="chk ${S.done.includes(i)?'ok':''}" data-act="done" data-i="${i}" aria-label="Marcar como concluída">✓</button></div>`).join('')}</div>`;
}
function rings(){
  const m=S.medidas, diff=k=>m.length>1?+(m[m.length-1][k]-m[0][k]).toFixed(1):0;
  return `<div class="rings">${[[diff('peso'),'kg','Peso'],[diff('gluteos'),'cm','Glúteos'],[diff('cintura'),'cm','Cintura']].map(r=>[...r,m.length>1?100:0]).map(([v,u,n,p])=>`<div class="ring" style="--p:${p}"><div><b>${v>0?'+':''}${String(v).replace('.',',')} ${u}</b><span>${n}</span></div></div>`).join('')}</div>`;
}
const receitas=list=>list.map(r=>`<button class="rec" data-act="receita" data-i="${RECEITAS.indexOf(r)}"><img src="assets/${r[0]}.jpg" alt=""><span>${r[1]}<small>${r[2]}</small></span></button>`).join('');
const promo=(cls,i,titulo,txt,btn,href,img)=>`<div class="promo ${cls}"><img src="assets/${img}.jpg" alt=""><h3>${icon(i)}<span>${titulo}</span></h3><p>${txt}</p><a class="btn" href="#${href}">${btn} <b>→</b></a></div>`;
const head=(t,s)=>`<div class="title"><h1>${t}</h1><p>${s}</p></div>`;

const VIEWS={
  inicio:()=>`
    <div class="hero"><h1>Bem-vinda ao Bellafit! <em>♥</em></h1><p>Treinos, alimentação e acompanhamento para você conquistar <br>o corpo saudável, forte e definido que sempre quis.</p>
      <img src="assets/hero.jpg" alt=""><ul><li>Treinos passo a passo</li><li>Planos completos</li><li>Guias de alimentação</li><li>Resultados reais</li></ul></div>
    <div class="panel">
      <div class="row1">${player()}${lista()}</div>
      <div class="row2">
        ${promo('p1','dumb','Planos de Treino','Programas completos para<br>emagrecer, definir e fortalecer.','Ver Planos','planos','plans')}
        ${promo('p2','alim','Guia Alimentar','Cardápios e orientações<br>para resultados mais rápidos.','Ver Dietas','alimentacao','diet')}
        ${promo('p3','bars','Acompanhe<br>evolução','Peso, medidas, fotos e<br>seus resultados na prática.','Acessar','acompanhamento','progress')}
      </div>
      <div class="row3">
        <div class="card"><h3><em>★</em> Plano em Destaque</h3><div class="feat"><img src="assets/featured.jpg" alt=""><div><b>${PLANOS[0][0]}<br>${PLANOS[0][1]}</b><a class="btn" href="#planos">Ver Plano <b>→</b></a></div></div></div>
        <div class="card"><h3>${icon('receitas')} Receitas Fit da Semana</h3><div class="recs">${receitas(RECEITAS)}</div></div>
        <div class="card"><h3>${icon('trend')} Meu Progresso</h3>${rings()}</div>
      </div>
    </div>`,
  treinos:()=>head('Treinos','Escolha a aula, assista e marque como concluída.')+`<div class="row1">${player()}${lista()}</div>
    <div class="card"><h3>Exercícios desta aula</h3><ol>${AULAS[S.aula].ex.map(e=>`<li>${e}</li>`).join('')}</ol></div>`,
  planos:()=>head('Planos de Treino','Escolha o plano que combina com seu objetivo.')+`<div class="grid">${PLANOS.map((p,i)=>`<div class="card"><h3>${p[0]}</h3><p><b>${p[1]}</b> • ${p[2]}</p><p>${p[3]}</p><button class="btn" data-act="plano" data-i="${i}">${S.plano==i?'✓ Plano atual':'Começar plano'}</button></div>`).join('')}</div>`,
  alimentacao:()=>head('Guia Alimentar','Exemplo de um dia. Ajuste as quantidades com nutricionista.')+`<a class="btn" href="#calorias">📷 Calcular calorias por foto</a><div class="card">${CARDAPIO.map(c=>`<div class="line"><b>${c[0]}</b><span>${c[1]}</span></div>`).join('')}</div>`,
  receitas:()=>head('Receitas Fit','Toque na receita para ver o preparo.')+`<div class="grid recs">${receitas(RECEITAS)}</div><div id="detail"></div>`,
  acompanhamento:()=>head('Acompanhamento','Registre suas medidas. Os círculos mostram a diferença desde o primeiro registro.')+`
    <div class="card">${rings()}${S.medidas.length<2?'<p><small>Faça 2 registros para ver sua evolução.</small></p>':''}</div>
    <form class="card" id="fm"><input name="peso" type="number" step="0.1" min="1" placeholder="Peso (kg)" required><input name="gluteos" type="number" step="0.1" min="1" placeholder="Glúteos (cm)" required><input name="cintura" type="number" step="0.1" min="1" placeholder="Cintura (cm)" required><button class="btn">Salvar</button></form>
    <div class="card"><h3>Fotos de evolução</h3><p><small>Ficam na sua conta (até 6).</small></p><div class="fotos">${S.fotos.map((f,i)=>`<figure><img src="${f.src}" alt="Foto de ${f.data}"><figcaption>${f.data} <button data-act="apagar" data-i="${i}">Excluir</button></figcaption></figure>`).join('')}</div><label class="btn">📷 Adicionar foto<input type="file" id="evo" accept="image/*" hidden></label></div>
    <div class="card"><h3>Minha conta</h3><p>${esc(U?.nome||'')} • ${esc(U?.email||'')}</p><button class="btn" data-act="sair">Sair</button>
      <details><summary>Excluir minha conta e dados</summary><input id="senhaexcluir" type="password" placeholder="Sua senha" autocomplete="current-password"> <button data-act="excluir">Excluir definitivamente</button></details></div>
    <div class="card">${S.medidas.map(m=>`<div class="line"><b>${m.data}</b><span>${m.peso} kg • Glúteos ${m.gluteos} cm • Cintura ${m.cintura} cm</span></div>`).reverse().join('')||'<p>Nenhum registro ainda.</p>'}</div>`,
  desafios:()=>head('Desafio 21 Dias',`${S.dias.length} de 21 dias concluídos. Toque no dia depois de treinar.`)+`<div class="card days">${Array.from({length:21},(_,i)=>`<button class="${S.dias.includes(i)?'ok':''}" data-act="dia" data-i="${i}">${i+1}</button>`).join('')}</div>`,
  comunidade:()=>head('Comunidade','Compartilhe suas conquistas com as outras alunas.')+`<form class="card" id="fp"><input name="txt" placeholder="Compartilhe sua conquista..." maxlength="280" required><button class="btn">Publicar</button></form>
    ${(posts||[]).map(p=>`<div class="card"><b>${esc(p.nome)}</b><p>${esc(p.texto)}</p>${p.apagavel?`<button data-act="apagarpost" data-i="${p.id}"><small>Excluir</small></button>`:''}</div>`).join('')||`<div class="card"><p>${posts?'Seja a primeira a publicar!':'Carregando...'}</p></div>`}`,
  bonus:()=>head('Materiais Bônus','Guias rápidos para o dia a dia.')+`<div class="grid">${BONUS.map(b=>`<div class="card"><h3>${b[0]}</h3><ul>${b[1].map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>`
};
const route=()=>VIEWS[location.hash.slice(1)]?location.hash.slice(1):'inicio';
function render(){
  const r=route();
  $('#view').className=r; $('#view').innerHTML=VIEWS[r]();
  document.querySelectorAll('#nav a').forEach(a=>a.classList.toggle('on',a.dataset.h==r));
  document.body.classList.remove('menu');
}
function refreshPlayer(){
  const v=$('#video'); if(!v)return;
  const a=AULAS[S.aula], el=$('#vid');
  if(el) t=el.currentTime;
  $('#time').textContent=fmt(t)+' / '+a.d; $('#agora').innerHTML=agora();
  $('#seek').value=t; $('#seek').style.setProperty('--p',t/secs(a.d)*100+'%');
  v.querySelectorAll('[data-act=play]').forEach(b=>b.textContent=playing?'❚❚':'▶');
  v.classList.toggle('playing',playing);
}
function play(on){
  playing=on; clearInterval(timer);
  const el=$('#vid'); if(el){on?el.play().catch(()=>{}):el.pause()}
  if(on) timer=setInterval(()=>{
    if(!el)t++;
    if(t>=secs(AULAS[S.aula].d)){t=secs(AULAS[S.aula].d);if(!S.done.includes(S.aula))S.done.push(S.aula);save();play(false);render();toast('Aula concluída! 🎉')}
    refreshPlayer();
  },1000);
  refreshPlayer();
}
const ACT={
  apagar:(b,i)=>{S.fotos.splice(i,1);save();render()},
  sair:async()=>{play(false);await enviar();try{await api('conta','POST',{acao:'sair'})}catch(e){return toast(e.message)}deslogar()},
  modo:()=>trocarModo(),
  apagarpost:(b,i)=>mural('DELETE',{id:i}),
  excluir:async()=>{
    const senha=$('#senhaexcluir').value; if(!senha)return toast('Digite sua senha para excluir');
    try{await api('conta','POST',{acao:'excluir',senha});deslogar();toast('Conta excluída')}catch(e){toast(e.message)}
  },
  play:()=>play(!playing),
  mute:(b)=>{const el=$('#vid');const m=b.textContent=='🔊';if(el)el.muted=m;b.textContent=m?'🔇':'🔊'},
  full:()=>{const v=$('#video');document.fullscreenElement?document.exitFullscreen():v.requestFullscreen?.().catch(()=>toast('Tela cheia indisponível aqui'))},
  aula:(b,i)=>{play(false);S.aula=i;t=0;save();render();play(true)},
  done:(b,i)=>{S.done=S.done.includes(i)?S.done.filter(x=>x!=i):[...S.done,i];save();render()},
  plano:(b,i)=>{S.plano=i;save();render();toast('Plano selecionado!')},
  dia:(b,i)=>{S.dias=S.dias.includes(i)?S.dias.filter(x=>x!=i):[...S.dias,i];save();render()},
  receita:(b,i)=>{
    if(route()!='receitas'){location.hash='receitas';render()}
    const r=RECEITAS[i];$('#detail').innerHTML=`<div class="card"><h3>${r[1]}</h3><ul>${r[3].map(x=>`<li>${x}</li>`).join('')}</ul><p>${r[4]}</p></div>`;
    $('#detail').scrollIntoView({block:'nearest'});
  }
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]'); if(b)ACT[b.dataset.act](b,+b.dataset.i);
  if(e.target.closest('#bell')){$('#notes').hidden=!$('#notes').hidden;$('#bell i').hidden=true}else if(!e.target.closest('#notes'))$('#notes').hidden=true;
  if(e.target.closest('#burger'))document.body.classList.toggle('menu');
  if(e.target.id=='shade'||e.target.closest('#side a'))document.body.classList.remove('menu');
});
document.addEventListener('input',e=>{
  if(e.target.id=='seek'){t=+e.target.value;const el=$('#vid');if(el)el.currentTime=t;refreshPlayer()}
  if(e.target.id=='q'){
    const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase(), q=norm(e.target.value.trim());
    if(!q)return render();
    const hits=[...AULAS.map((a,i)=>['Aula '+(i+1)+' – '+a.t+' '+a.ex.join(' '),'Aula '+(i+1)+' – '+a.t,'treinos',i]),...PLANOS.map(p=>[p.join(' '),'Plano: '+p[0],'planos']),...RECEITAS.map(r=>[r[1]+' '+r[3].join(' '),'Receita: '+r[1],'receitas'])].filter(h=>norm(h[0]).includes(q));
    $('#view').className='busca';
    $('#view').innerHTML=head('Busca',hits.length+' resultado(s)')+hits.map(h=>`<a class="card" href="#${h[2]}" ${h[3]!=null?`data-go="${h[3]}"`:''}>${h[1]}</a>`).join('');
  }
});
document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(a){S.aula=+a.dataset.go;t=0;save()}if(e.target.closest('#view.busca a')){$('#q').value='';setTimeout(render)}});
document.addEventListener('submit',e=>{
  e.preventDefault(); const d=Object.fromEntries(new FormData(e.target));
  if(e.target.id=='flogin'){entrar(d);return}
  if(e.target.id=='fp'){if(d.txt.trim())mural('POST',{texto:d.txt.trim()});e.target.reset();return}
  if(e.target.id=='fm'){S.medidas.push({data:new Date().toLocaleDateString('pt-BR'),peso:+d.peso,gluteos:+d.gluteos,cintura:+d.cintura});toast('Medidas salvas!')}
  save();render();
});
addEventListener('hashchange',()=>{if(U&&route()=='comunidade')mural('GET');play(false);$('#q').value='';render();scrollTo(0,0)});
function conta(){
  $('#login').hidden=!!U; $('#app').inert=!U;
  const nome=U?U.nome.split(' ')[0]:'';
  $('.user b').textContent='Olá, '+nome+'! 👋'; $('#avatar').textContent=nome.charAt(0).toUpperCase();
}
function trocarModo(){
  modo=modo=='entrar'?'criar':'entrar';
  document.querySelectorAll('[data-criar]').forEach(e=>{e.hidden=modo!='criar';e.disabled=modo!='criar'});
  $('#flogin .btn').textContent=modo=='criar'?'Criar conta':'Entrar';
  $('#modo').textContent=modo=='criar'?'Já tenho conta':'Criar minha conta';
}
async function carregar(usuario){
  const dados=await api('estado');
  U=usuario; S=Object.assign(novo(),dados); t=0; posts=null; $('#flogin').reset(); render(); conta();
}
async function entrar(d){
  const b=$('#flogin .btn'); b.disabled=true;
  try{const r=await api('conta','POST',{acao:modo,...d}); await carregar(r.usuario)}
  catch(e){toast(e.message)}
  b.disabled=false;
}
function deslogar(){
  if(modo=='criar')trocarModo();
  play(false);clearTimeout(espera);espera=null;U=null;S=novo();posts=null;t=0;
  document.dispatchEvent(new Event('saiu'));history.replaceState(null,'','#inicio');render();conta();
}
async function mural(metodo,corpo){
  try{posts=(await api('mural',metodo,corpo)).posts}catch(e){toast(e.message);posts=posts||[]}
  if(route()=='comunidade')render();
}
document.addEventListener('change',e=>{
  if(e.target.id!='evo'||!e.target.files[0])return;
  if(S.fotos.length>=6)return toast('Exclua uma foto antes de adicionar outra');
  const img=new Image(), url=URL.createObjectURL(e.target.files[0]);
  img.onload=()=>{const k=Math.min(1,600/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
    S.fotos.push({data:new Date().toLocaleDateString('pt-BR'),src:c.toDataURL('image/jpeg',.8)});if(!save())S.fotos.pop();render()};
  img.onerror=()=>toast('Não consegui abrir essa imagem'); img.src=url;
});
// no computador, a tela é a da foto (1672px) escalada para a largura da janela
function fit(){const w=document.documentElement.clientWidth;$('#app').style.zoom=w>900?w/1672:1;document.documentElement.style.setProperty('--z',w>900?w/1672:1)}
addEventListener('resize',fit);fit();addEventListener('DOMContentLoaded',async()=>{
  render();
  try{const {usuario}=await api('conta');if(usuario){await carregar(usuario);if(route()=='comunidade')mural('GET');return}}catch(e){toast(e.message)}
  conta();
});
