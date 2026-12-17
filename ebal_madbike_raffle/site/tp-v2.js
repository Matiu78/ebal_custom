(function(){
const root=document.getElementById('terraplayas');
if(!root||window.__tp2||window.frameElement||document.body.classList.contains('editor_enable'))return;
window.__tp2=1;
const $=(s,c=root)=>c.querySelector(s);
const el=(tag,cls,html,id)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(id)e.id=id;if(html)e.innerHTML=html;return e;};
const LOGO='/web/image/website/1/logo';
const mdbk=`<div class="t2-by"><span>Auspiciante oficial</span><img src="${LOGO}" alt="MDBK Racing Suspensions"></div>`;
const tee=`<svg viewBox="0 0 120 110" aria-hidden="true"><path fill="#000" stroke="#d20000" stroke-width="2" d="M40 6 8 22 18 46 31 40V104H89V40L102 46 112 22 80 6Q60 22 40 6Z"/><text x="60" y="76" text-anchor="middle" font-size="42" font-weight="700" fill="#fff" font-family="Teko,sans-serif">?</text></svg>`;
const moto=`<svg viewBox="0 0 220 130" aria-hidden="true"><g fill="#000" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"><circle cx="45" cy="95" r="30"/><circle cx="178" cy="95" r="30"/><path d="M45 95 70 62 40 46 92 48 118 36 142 38 136 20 158 18 162 28 152 30 170 56 196 54 192 62 170 66 182 95 170 97 154 62 128 98 86 98 72 78 52 99Z"/></g><text x="113" y="80" text-anchor="middle" font-size="46" font-weight="700" fill="#d20000" stroke="#fff" stroke-width="1" font-family="Teko,sans-serif">?</text></svg>`;

/* Botones de inicio */
const cta=$('.tp-cta');
if(cta){const a=[...cta.querySelectorAll('a')];if(a[1])a[1].textContent='Soy auspiciante';
 const b=el('a','tp-btn t2-hincha','Tienda');b.href='#tienda';cta.appendChild(b);}
const navS=$('a[href="#sorteo"]');
if(navS){[['#tienda','Tienda'],['#prensa','Prensa']].forEach(([h,t])=>{const a=navS.cloneNode(false);a.className=navS.className.replace(/\b(active|on)\b/g,'');a.href=h;a.textContent=t;navS.parentNode.insertBefore(a,navS.nextSibling);});}

/* MDBK en auspiciantes */
const marcas=$('#marcas');
if(marcas){const h=$('h2',marcas);(h?h.parentNode:marcas).appendChild(el('div','t2-mdbk',`<img src="${LOGO}" alt="MDBK Racing Suspensions"><div><b>MDBK Racing Suspensions</b><p>Auspiciante del Terra Playas 2027. Suspensión, mecánica y preparación de competencia en Cuenca.</p></div>`));}

/* Lo que incluye la inscripción */
const form=$('#pi-cat')&&$('#pi-cat').closest('form');
if(form){const inc=el('div','t2-inc t2-anim',`<p class="t2-k">Te inscribes y recibes</p><div class="t2-two"><div class="t2-gift"><div class="t2-stack">${'<i class="t2-ticket">★</i>'.repeat(5)}</div><b>5 boletos</b><span>para el sorteo de la moto</span></div><div class="t2-gift"><div class="t2-stack">${'<i class="t2-band"></i>'.repeat(5)}</div><b>5 manillas</b><span>para entrar al Ocean Club</span></div></div>`);
 form.parentNode.insertBefore(inc,form);}

/* Categorías, precio y pago */
if(form){const sel=$('#pi-cat');
 const M=[1757,70],U=[1758,110];
 const cats=[['Rally 1 · hasta 300 cc 4T',M],['Rally 2 · más de 300 cc',M],['Más 50',M],['Chinas 2V',M],['Chinas 4V',M],['Damas',M],['Cuadrones',M],['4x2',U],['4x4',U],['Adventure / Novatos',M]];
 const grupos=[['Motos',['Rally 1 · hasta 300 cc 4T','Rally 2 · más de 300 cc','Más 50','Damas','Chinas 2V','Chinas 4V','Adventure / Novatos']],['Cuadrones',['Cuadrones']],['UTV',['4x2','4x4']]];
 sel.innerHTML='<option value="">Elige…</option>'+grupos.map(g=>`<optgroup label="${g[0]}">`+g[1].map(n=>`<option>${n}</option>`).join('')+'</optgroup>').join('');
 const rule=el('p','t2-rule','<b>¿Es tu primera carrera en moto?</b> Corres el 50 % de la prueba.');
 sel.closest('label,div').appendChild(rule);
 const box=$('#tp-precio'),pv=$('#tp-precio-v'),pi=$('#tp-precio-i'),ph=$('#tp-precio-h');
 const pay=el('button','tp-btn red t2-pay');pay.type='button';
 const msg=el('p','t2-msg');msg.setAttribute('role','status');
 box.appendChild(pay);box.appendChild(msg);
 let chosen=null,sent=false,name='';
 const paint=()=>{if(!chosen){pay.style.display='';pay.textContent='Pagar con PayPhone';return;}
  box.style.display='block';box.hidden=false;
  if(chosen[1]){pv.textContent='$'+chosen[1][1];pi.textContent=name+' · IVA incluido';pay.style.display='';pay.textContent=(sent?'2. Pagar $':'Pagar $')+chosen[1][1]+' con PayPhone';}
  else{pv.textContent='Por confirmar';pi.textContent=name;pay.style.display='none';}
  if(ph)ph.value=chosen[1]?'$'+chosen[1][1]:'Por confirmar';};
 sel.addEventListener('change',()=>setTimeout(()=>{const c=cats.find(x=>x[0]===sel.value);chosen=c||null;name=c?c[0]:'';sent=false;msg.textContent='';paint();},0));
 form.addEventListener('submit',()=>{if(form.checkValidity()){sent=true;setTimeout(()=>{paint();msg.textContent='Datos enviados. Ahora ya puedes pagar tu inscripción.';},600);}},true);
 pay.addEventListener('click',async()=>{
  if(!sent){msg.textContent='Primero llena tus datos y toca "Enviar mis datos". Luego paga aquí.';form.reportValidity();return;}
  pay.disabled=true;msg.textContent='Abriendo el pago…';
  try{const id=chosen[1][0];const r=await(await fetch('/shop/cart/add',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',method:'call',params:{product_template_id:id,product_id:id,quantity:1}})})).json();
   if(r.error)throw 0;location.href='/shop/cart';}
  catch(e){pay.disabled=false;msg.textContent='No se pudo abrir el pago. Escríbenos por WhatsApp.';}});
 paint();}

/* Sorteo */
const sorteo=$('#sorteo');
if(sorteo){const inn=sorteo.firstElementChild;const p=inn.querySelector('p');if(p)p.textContent='Muy pronto se desbloquean las motos. Mira cómo vas a ganar boletos.';
 const g=inn.querySelector('.tp-x-grid');if(g)g.style.display='none';
 inn.insertAdjacentHTML('beforeend',`<div class="t2-motos">${[1,2,3].map(n=>`<figure class="t2-card t2-anim">${moto}<figcaption><b>Moto ${n}</b><span>Se desbloquea pronto</span></figcaption></figure>`).join('')}</div>
 <h3 class="t2-h3">Más boletos, más regalo</h3><p class="t2-p">Compra mínima: <b>3 boletos ($3)</b>. Por cada 10 que compras, te regalamos 2.</p>
 <div class="t2-packs">${[1,2,3,5].map(d=>`<button type="button" class="t2-pack" data-d="${d}"><span>Compras ${d*10} · $${d*10}</span><b>Llevas ${d*12}</b></button>`).join('')}</div>
 <div class="t2-calc"><button type="button" data-s="-1" aria-label="Menos">−</button><output aria-live="polite"></output><button type="button" data-s="1" aria-label="Más">+</button></div>
 <button type="button" class="tp-btn red t2-buy-b" data-buy="boletos">Comprar boletos</button><a class="t2-wa" data-wa="boletos" href="#">¿Prefieres transferencia? Escríbenos por WhatsApp</a><p class="t2-p" style="font-size:14px">Pagas con tarjeta mediante PayPhone. Tus números te llegan por WhatsApp o correo después del pago.</p>
 <p class="t2-p">También recibes <b>5 boletos</b> con tu inscripción y <b>5 boletos</b> por cada camiseta.</p>${mdbk}`);
 let q=10;const out=inn.querySelector('output');const buy=inn.querySelector('.t2-buy-b');
 const calc=()=>{const g=Math.floor(q/10)*2;out.innerHTML=`Pagas <b>$${q}</b> y recibes <strong>${q+g}</strong> boletos`;if(buy){buy.dataset.q=q;buy.textContent=`Comprar ${q+g} boletos · $${q}`;}inn.querySelectorAll('.t2-pack').forEach(x=>x.classList.toggle('on',+x.dataset.d*10===q));};
 inn.addEventListener('click',e=>{const t=e.target.closest('[data-d],[data-s]');if(!t)return;q=t.dataset.d?+t.dataset.d*10:Math.min(500,Math.max(3,q+ +t.dataset.s));calc();});calc();}

/* Tienda, prensa y redes */
const tienda=el('section','t2-sec',`<div class="t2-in"><h2>Tienda del hincha</h2><p class="t2-p">3 camisetas oficiales. Se desbloquean el <b>15 de enero</b>.</p>
 <div class="t2-count"></div><div class="t2-motos">${[1,2,3].map(n=>`<figure class="t2-card t2-anim">${tee}<figcaption><b>Modelo ${n}</b><span><s>$30</s> <em>$21</em> en preventa (30 % menos)</span><span>+ 5 boletos para el sorteo</span></figcaption></figure>`).join('')}</div>
 <div class="t2-shop"><label>Talla<select class="t2-talla"><option value="">Elige…</option><option value="1760">XS</option><option value="1761">S</option><option value="1762">M</option><option value="1763">L</option><option value="1764">XL</option><option value="1765">XXL</option></select></label><label>Cantidad<input class="t2-cant" type="number" min="1" max="20" value="1"></label><button type="button" class="tp-btn red" data-buy="camiseta">Comprar en preventa · $21</button></div><p class="t2-p" style="font-size:14px">La preventa ya está abierta. Los diseños se revelan el 15 de enero y ese día escoges tu modelo.</p><a class="t2-wa" data-wa="camiseta" href="#">¿Prefieres transferencia? Escríbenos por WhatsApp</a>${mdbk}</div>`,'tienda');
const prensa=el('section','t2-sec t2-dark2',`<div class="t2-in"><h2>Prensa y creadores de contenido</h2><p class="t2-p">¿Quieres cubrir el evento en vivo? Elegimos <b>5 medios autorizados</b> con la exclusiva. Los elegidos tienen <b>lugar donde dormir</b>.</p>
 <div class="t2-steps"><div><b>1</b>Llenas el formulario</div><div><b>2</b>Revisamos tu medio o tus redes</div><div><b>3</b>Sorteamos 5 cupos entre los que pasan el filtro</div></div>
 <form class="t2-form">
 <label>Nombre<input name="n" required></label><label>Medio o nombre de tu cuenta<input name="m" required></label>
 <label>Eres<select name="t" required><option value="">Elige…</option><option>Medio de prensa</option><option>Creador de contenido</option></select></label>
 <label>Ciudad<input name="c" required></label><label>WhatsApp<input name="w" type="tel" required></label><label>Correo<input name="e" type="email" required></label>
 <label>Link de tu red principal<input name="l" type="url" placeholder="https://" required></label><label>Seguidores o audiencia<input name="s" required></label>
 <label>Personas que van<input name="p" type="number" min="1" max="5" required></label><label>¿Necesitas hospedaje?<select name="h"><option>Sí</option><option>No</option></select></label>
 <label class="full">¿Cómo cubrirías el evento?<textarea name="d" rows="3" required></textarea></label>
 <label class="full t2-check"><input type="checkbox" required> Acepto que usen mis datos para esta selección.</label>
 <button class="tp-btn red full">Postular mi medio</button><p class="full t2-msg" role="status"></p></form></div>`,'prensa');
const conoce=el('section','t2-sec',`<div class="t2-in"><h2>Conoce el Terra Playas</h2><p class="t2-p">Mira fotos y videos de las carreras anteriores.</p><div class="t2-social"><a class="tp-btn red" target="_blank" rel="noopener" href="https://www.facebook.com/TerraPlayas?locale=es_LA">Facebook</a><a class="tp-btn t2-hincha" target="_blank" rel="noopener" href="https://www.instagram.com/terraplayas/">Instagram</a></div>${mdbk}</div>`,'conoce');
let after=sorteo;if(after){[tienda,prensa,conoce].forEach(s=>{after.after(s);after=s;});}

const pf=prensa.querySelector('form'),pm=pf.querySelector('.t2-msg'),btn=pf.querySelector('button');
pf.addEventListener('submit',async ev=>{ev.preventDefault();btn.disabled=true;pm.textContent='Enviando…';
 const v=Object.fromEntries(new FormData(pf));
 try{const doc=new DOMParser().parseFromString(await(await fetch('/terraplayas-envio')).text(),'text/html');
  const base=doc.querySelector('#wrap form[data-model_name="mail.mail"]');const fd=new FormData();
  base.querySelectorAll('input[type=hidden]').forEach(i=>fd.append(i.name,i.value));
  fd.append('name',v.n);fd.append('phone',v.w);fd.append('email_from',v.e);fd.append('company',v.m);fd.append('subject','PRENSA · Terra Playas 2027 · '+v.m);
  fd.append('description',`Tipo: ${v.t}\nCiudad: ${v.c}\nRed: ${v.l}\nAudiencia: ${v.s}\nPersonas: ${v.p}\nHospedaje: ${v.h}\nCobertura: ${v.d}`);
  if(window.odoo&&odoo.csrf_token)fd.append('csrf_token',odoo.csrf_token);
  const r=await(await fetch('/website/form/mail.mail',{method:'POST',body:fd})).json();
  if(!r.id)throw 0;pf.reset();pm.textContent='¡Listo! Recibimos tu postulación. Te escribimos si sales elegido.';}
 catch(e){pm.innerHTML='No se pudo enviar. <a target="_blank" rel="noopener" href="https://wa.me/593998724316?text='+encodeURIComponent('PRENSA Terra Playas: '+v.n+' - '+v.m+' - '+v.l)+'">Envíalo por WhatsApp</a>';}
 btn.disabled=false;});

const cnt=tienda.querySelector('.t2-count'),end=new Date('2027-01-15T00:00:00-05:00');
const tick=()=>{let s=Math.max(0,(end-Date.now())/1000|0);if(!s){cnt.innerHTML='<b class="t2-open">¡Ya se desbloquea! Escríbenos.</b>';return;}
 cnt.innerHTML=[[s/86400|0,'días'],[(s/3600|0)%24,'horas'],[(s/60|0)%60,'min'],[s%60,'seg']].map(x=>`<div><b>${String(x[0]).padStart(2,'0')}</b><span>${x[1]}</span></div>`).join('');};
tick();setInterval(tick,1000);

if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.2});root.querySelectorAll('.t2-anim').forEach(x=>io.observe(x));}
else root.querySelectorAll('.t2-anim').forEach(x=>x.classList.add('in'));

/* Moto que recorre toda la página */
{const r=el('div','t2-ride',`<a href="#sorteo" aria-label="Ver el sorteo de motos">${moto}<span>¿Cuál te ganas?</span></a><button type="button" aria-label="Cerrar">×</button>`);
 root.appendChild(r);let x=-200,off=false;r.style.transform='translate(-200px,'+(innerHeight*0.6)+'px)';
 const hop=()=>{if(off||document.hidden)return;const nx=Math.random()*Math.max(10,innerWidth-180),ny=70+Math.random()*Math.max(10,innerHeight-160);r.classList.toggle('flip',nx<x);x=nx;r.style.transform='translate('+nx+'px,'+ny+'px)';};
 r.querySelector('button').onclick=()=>{off=true;r.remove();};
 setTimeout(()=>{r.classList.add('on');hop();},2500);setInterval(hop,4000);}
})();(function(){const b=document.querySelector('#terraplayas #tp-precio');if(!b||window.frameElement||document.body.classList.contains('editor_enable'))return;b.querySelectorAll('p').forEach(p=>{if(p.textContent.trim().startsWith('Pago'))p.innerHTML='<b>Pago:</b> 1) envía tus datos (se abre WhatsApp para confirmar). 2) paga aquí con PayPhone.';});})();
(function(){const root=document.getElementById('terraplayas');if(!root||window.__tp3||window.frameElement||document.body.classList.contains('editor_enable'))return;window.__tp3=1;
const WA='593998724316';
const go=async(btn,t,p,q)=>{const old=btn.textContent;btn.disabled=true;btn.textContent='Abriendo el pago…';
 try{const r=await(await fetch('/shop/cart/add',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',method:'call',params:{product_template_id:t,product_id:p,quantity:q}})})).json();if(r.error)throw 0;location.href='/shop/cart';}
 catch(e){btn.disabled=false;btn.textContent='No se pudo. Usa WhatsApp';setTimeout(()=>btn.textContent=old,4000);}};
const pay=root.querySelector('.t2-pay');if(pay){const a=document.createElement('a');a.className='t2-wa';a.href='#';a.dataset.wa='inscripcion';a.textContent='¿Prefieres transferencia? Escríbenos por WhatsApp';pay.after(a);}
root.addEventListener('click',e=>{const b=e.target.closest('[data-buy]'),w=e.target.closest('[data-wa]');
 if(b){if(b.dataset.buy==='boletos'){go(b,1759,1759,+b.dataset.q||10);}
  else{const s=root.querySelector('.t2-talla'),c=Math.min(20,Math.max(1,+root.querySelector('.t2-cant').value||1));
   if(!s.value){s.style.outline='3px solid #d20000';s.focus();b.textContent='Primero elige tu talla';setTimeout(()=>b.textContent='Comprar en preventa · $21',2500);return;}
   s.style.outline='';go(b,1760,+s.value,c);}}
 if(w){e.preventDefault();let t;
  if(w.dataset.wa==='boletos'){const q=+(root.querySelector('[data-buy=boletos]')||{}).dataset?.q||10;const g=Math.floor(q/10)*2;t='Hola, quiero comprar '+q+' boletos del sorteo Terra Playas (me llevo '+(q+g)+') por $'+q+' con transferencia.';}
  else if(w.dataset.wa==='camiseta'){const s=root.querySelector('.t2-talla'),c=Math.max(1,+root.querySelector('.t2-cant').value||1);t='Hola, quiero '+c+' camiseta(s) Terra Playas en preventa, talla '+(s.value?s.options[s.selectedIndex].text:'por elegir')+', por $'+(21*c)+' con transferencia.';}
  else{const c=root.querySelector('#pi-cat'),p=root.querySelector('#tp-precio-v');t='Hola, quiero pagar mi inscripción al Terra Playas 2027 por transferencia. Categoría: '+(c&&c.value||'por elegir')+' ('+(p&&p.textContent||'')+').';}
  window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(t),'_blank','noopener');}});
})();
;(function(){
var s=document.getElementById('sorteo');
var pay=document.querySelector('.t2-pay');if(pay){pay.style.display='';if(!pay.textContent)pay.textContent='Pagar con PayPhone';}
if(!s)return;var calc=s.querySelector('.t2-calc'),buy=s.querySelector('[data-buy="boletos"]');if(!calc||!buy)return;
var st=document.createElement('style');st.textContent='.tpn{margin:18px 0;padding:16px;border:1px solid #444;border-radius:10px;color:#fff;background:#151515}.tpn input{width:170px;padding:10px;margin-right:8px;border-radius:6px;border:1px solid #666}.tpn button{padding:10px 14px;margin:4px 6px 4px 0;border:0;border-radius:6px;background:#c40d0d;color:#fff;font-weight:700;cursor:pointer}.tpn .l button{background:#2b2b2b}.tpn .l{max-height:150px;overflow:auto}';document.head.appendChild(st);
var box=document.createElement('div');box.className='tpn';
box.innerHTML='<p><b>Elige tus números (del 1 al 10000)</b></p><input type="number" min="1" max="10000" placeholder="Ej: 2027" aria-label="Número de boleto"><button type="button" class="a">Agregar</button><button type="button" class="r">Completar al azar</button><p class="m" role="status"></p><div class="l"></div><p>Los números que ya tiene otra persona no se pueden elegir. Al ir a pagar, tus números se apartan 15 minutos; cuando se confirma el pago quedan a tu nombre.</p>';
calc.after(box);
var inp=box.querySelector('input'),msg=box.querySelector('.m'),list=box.querySelector('.l'),nums=[],taken=new Set();
function load(){return fetch('/terraplayas/boletos/ocupados',{cache:'no-store'}).then(function(r){return r.json();}).then(function(d){taken=new Set(d.taken);var gone=nums.filter(function(n){return taken.has(n);});if(gone.length){nums=nums.filter(function(n){return !taken.has(n);});paint('Ya no están libres: '+gone.join(', ')+'. Elige otros.');}}).catch(function(){});}
load();
function total(){var q=+buy.dataset.q||10;return q+Math.floor(q/10)*2;}
function paint(t){while(nums.length>total())nums.pop();list.textContent='';nums.forEach(function(n){var b=document.createElement('button');b.type='button';b.textContent=n+' ×';b.onclick=function(){nums.splice(nums.indexOf(n),1);paint();};list.appendChild(b);});msg.textContent=t||('Llevas '+nums.length+' de '+total()+' números.');}
function add(n){if(!(Number.isInteger(n)&&n>=1&&n<=10000))return paint('Escribe un número del 1 al 10000.');if(nums.indexOf(n)>-1)return paint('Ese número ya lo elegiste.');if(taken.has(n))return paint('El '+n+' ya lo tiene otra persona. Elige otro.');if(nums.length>=total())return paint('Ya tienes tus '+total()+' números.');nums.push(n);inp.value='';paint();}
box.querySelector('.a').onclick=function(){add(Number(inp.value));};
inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();add(Number(inp.value));}});
box.querySelector('.r').onclick=function(){while(nums.length<total()){var n=1+Math.floor(Math.random()*10000);if(nums.indexOf(n)<0&&!taken.has(n))nums.push(n);}paint();};
new MutationObserver(function(){paint();}).observe(buy,{attributes:true,attributeFilter:['data-q']});
document.addEventListener('click',function(e){var b=e.target.closest('[data-buy="boletos"]'),w=e.target.closest('[data-wa="boletos"]');if(!b&&!w)return;
if(nums.length!==total()){e.preventDefault();e.stopImmediatePropagation();paint('Elige tus '+total()+' números antes de seguir (llevas '+nums.length+').');box.scrollIntoView({block:'center'});return;}
if(b){e.preventDefault();e.stopImmediatePropagation();if(b.disabled)return;var old=b.textContent;b.disabled=true;b.textContent='Apartando tus números…';
fetch('/terraplayas/boletos/reservar',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',method:'call',params:{numbers:nums,quantity:+buy.dataset.q||10}})}).then(function(r){return r.json();}).then(function(r){var v=r.result||{};
if(v.ok){location.href='/shop/cart';return;}b.disabled=false;b.textContent=old;
if(v.taken){v.taken.forEach(function(n){taken.add(n);});nums=nums.filter(function(n){return !taken.has(n);});paint('Alguien acaba de tomar: '+v.taken.join(', ')+'. Elige otros y vuelve a intentar.');box.scrollIntoView({block:'center'});return;}
paint(v.error||'No se pudo apartar tus números. Intenta de nuevo o escríbenos por WhatsApp.');}).catch(function(){b.disabled=false;b.textContent=old;paint('No se pudo apartar tus números. Intenta de nuevo o escríbenos por WhatsApp.');});return;}
else{e.preventDefault();e.stopImmediatePropagation();window.open('https://wa.me/593998724316?text='+encodeURIComponent('Hola, quiero pagar por transferencia '+total()+' boletos del sorteo Terra Playas ($'+(buy.dataset.q||10)+'). Mis números: '+nums.join(', ')),'_blank');}},true);
paint();})();
;(function(){var p=document.querySelector('.t2-pay'),x=document.getElementById('tp-precio');if(!p||!x||!x.contains(p))return;var w=document.createElement('div');w.id='tp-pagos-fuera';w.style.margin='14px 0';var a=x.querySelector('[data-wa]'),m=x.querySelector('.t2-msg');x.after(w);w.appendChild(p);if(a)w.appendChild(a);if(m)w.appendChild(m);p.style.display='';if(!p.textContent)p.textContent='Pagar con PayPhone';})();