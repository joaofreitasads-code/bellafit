// Calorias IA: a foto é analisada no servidor (api/calorias.js).
let foto=null, fotoUrl='', nota='', res=null, erro='', lendo=false, ctl=null;
const num=v=>Math.max(0,Number(v)||0);
const total=k=>res.itens.reduce((s,i)=>s+num(i[k])*i.g/i.gramas,0);
function totais(){return `<b>${Math.round(total('kcal'))} kcal</b><span>Proteína ${Math.round(total('proteina'))} g • Carboidrato ${Math.round(total('carbo'))} g • Gordura ${Math.round(total('gordura'))} g</span>`}
function resultado(){
  if(erro) return `<div class="card"><p>${esc(erro)}</p></div>`;
  if(!res) return '';
  if(!res.itens.length) return `<div class="card"><p>${esc(res.observacao||'Não encontrei comida nessa foto.')}</p></div>`;
  return `<div class="card"><div class="total" id="total">${totais()}</div>
    ${res.itens.map((i,n)=>`<div class="item"><b>${esc(i.nome)}</b><label><input type="number" min="0" data-item="${n}" value="${Math.round(i.g)}"> g</label><span id="k${n}">${Math.round(i.kcal*i.g/i.gramas)} kcal</span></div>`).join('')}
    <p><small>Confiança: ${esc(res.confianca)}. ${esc(res.observacao)}</small></p>
    <p><small>É uma estimativa por imagem. Corrija os gramas se você pesou a comida.</small></p>
    <button class="btn" data-act="diario">Salvar no meu dia</button></div>`;
}
function caloriasView(){
  const hoje=new Date().toLocaleDateString('pt-BR'), dia=(S.diario||[]).filter(d=>d.data==hoje);
  return head('Calorias IA','Envie a foto do prato ou da sua dieta e veja as calorias estimadas.')+
  `
  <div class="card ia">
    <label class="drop">${fotoUrl?`<img src="${fotoUrl}" alt="Foto escolhida">`:'📷<br>Tirar ou escolher foto'}<input type="file" id="foto" accept="image/jpeg,image/png,image/webp" hidden></label>
    <input id="nota" placeholder="Opcional: detalhes (ex.: 150 g de arroz, frango feito no azeite)" value="${esc(nota)}" maxlength="500">
    <button class="btn" data-act="${lendo?'parar':'analisar'}">${lendo?'Analisando... (tocar para parar)':'Calcular calorias'}</button>
  </div>`+resultado()+
  `<div class="card"><h3>Hoje: ${Math.round(dia.reduce((s,d)=>s+d.kcal,0))} kcal</h3>${dia.map(d=>`<div class="line"><b>${d.kcal} kcal</b><span>${esc(d.nome)}</span></div>`).join('')||'<p>Nada salvo hoje.</p>'}</div>`;
}
const redraw=()=>{if(route()=='calorias'&&!$('#q').value)render()};
function reduzir(arquivo){return new Promise((ok,falha)=>{
  const img=new Image(), url=URL.createObjectURL(arquivo);
  img.onload=()=>{const k=Math.min(1,1500/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);ok(c.toDataURL('image/jpeg',.85).split(',')[1])};
  img.onerror=()=>falha(new Error('Não consegui abrir essa imagem')); img.src=url;
})}
async function analisar(){
  if(!foto) return toast('Escolha uma foto primeiro');
  lendo=true; erro=''; res=null; ctl=new AbortController(); const meu=ctl; redraw();
  try{
    const r=await api('calorias','POST',{imagem:await reduzir(foto),nota},{signal:meu.signal});
    if(meu!==ctl) return;
    res={confianca:String(r.confianca||'baixa'),observacao:String(r.observacao||''),
      itens:(Array.isArray(r.itens)?r.itens:[]).map(i=>({nome:String(i.nome||'Item'),gramas:num(i.gramas)||100,g:num(i.gramas)||100,kcal:num(i.kcal),proteina:num(i.proteina),carbo:num(i.carbo),gordura:num(i.gordura)}))};
  }catch(e){
    if(meu!==ctl) return;
    erro=e.message;
  }
  lendo=false; redraw();
}
ACT.analisar=analisar;
ACT.parar=()=>{ctl.abort();ctl=null;lendo=false;redraw()};
ACT.diario=()=>{
  (S.diario=S.diario||[]).push({data:new Date().toLocaleDateString('pt-BR'),kcal:Math.round(total('kcal')),nome:res.itens.map(i=>i.nome).join(', ')});
  save(); res=null; foto=null; fotoUrl=''; nota=''; redraw(); toast('Salvo no seu dia!');
};
document.addEventListener('change',e=>{
  if(e.target.id!='foto'||!e.target.files[0])return;
  ctl?.abort(); ctl=null; lendo=false;
  foto=e.target.files[0]; res=null; erro='';
  const r=new FileReader(); r.onload=()=>{fotoUrl=r.result;redraw()}; r.readAsDataURL(foto);
});
document.addEventListener('input',e=>{
  if(e.target.id=='nota') nota=e.target.value;
  const n=e.target.dataset.item;
  if(n!==undefined&&res){const i=res.itens[n];i.g=num(e.target.value);$('#k'+n).textContent=Math.round(i.kcal*i.g/i.gramas)+' kcal';$('#total').innerHTML=totais()}
});
document.addEventListener('saiu',()=>{ctl?.abort();ctl=null;lendo=false;foto=null;fotoUrl='';nota='';res=null;erro=''});
VIEWS.calorias=caloriasView;
