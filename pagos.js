/* PAGOS Y ANUNCIOS
   El juego nunca cobra por su cuenta. Todo pasa por aquí:
     await Pagos.comprar('gemas_80',preguntar) -> true si la compra se ha completado
     await Pagos.anuncio('cofre')              -> true si el vídeo se ha visto entero
     await Pagos.restaurar()                   -> recupera compras (botón "Recuperar compras")
     await Pagos.consentir(true)               -> vuelve a preguntar por la privacidad de los anuncios
     Pagos.cerrada                             -> true en la app sin pagos: no enseñar ni euros ni vídeos
     Pagos.enEuros(60)                         -> '0,75 €': lo que cuestan 60 gemas al cambio más caro
   Si algo devuelve false, el porqué está en Pagos.fallo {cod,txt} y ya se ha avisado al jugador.

   Sin puente: modo de prueba. No se cobra nada y el "anuncio" es un cartel con cuenta atrás.
   Dentro de la app sin puente (TINTAZO_APP o Capacitor): tienda cerrada, para no regalar gemas si el puente falla al cargar.

   PUENTE: se define antes de cargar este archivo. Vale true/false o {ok,cod,recibo}; los cod son las claves de FALLOS.
     window.TINTAZO_PUENTE={
       precios:async()=>({gemas_80:{txt:'0,99 €',num:.99,mon:'EUR'}}),   // vale también solo el texto
       comprar:async id=>({ok:true,recibo:'...'}),      // solo ok cuando el servidor ha comprobado el recibo
       consumir:async recibo=>{},                       // se llama con las gemas ya guardadas, nunca antes
       pendientes:async()=>[{id:'gemas_80',recibo}],    // pagadas y sin consumir (se cerró el juego, pago en espera...)
       restaurar:async()=>['sin_anuncios'],             // compras para siempre que tiene esta cuenta
       consentimiento:async({revisar})=>({puede:true,personal:false}),   // obligatorio para enseñar anuncios
       anuncio:async(motivo,{personal})=>({ok:true}),   // vídeo con premio, siempre voluntario
       intermedio:async({personal})=>{} }               // anuncio entre partidas (app.js pone AdMob)
   Pasos en PUBLICAR.md. */
const PACKS=[{id:'gemas_80',g:80,eur:'0,99 €',num:.99,mon:'EUR',n:'Puñado'},{id:'gemas_450',g:450,eur:'4,99 €',num:4.99,mon:'EUR',n:'Bote'},{id:'gemas_1000',g:1000,eur:'9,99 €',num:9.99,mon:'EUR',n:'Cubo'},{id:'gemas_2200',g:2200,eur:'19,99 €',num:19.99,mon:'EUR',n:'Barril'},{id:'gemas_6000',g:6000,eur:'49,99 €',num:49.99,mon:'EUR',n:'Carro'},{id:'gemas_13000',g:13000,eur:'99,99 €',num:99.99,mon:'EUR',n:'Montaña'}];
/* Se compran una vez y son para siempre. "Sin anuncios" quita los que saltan solos; los de premio siguen estando para quien los quiera */
const UNICOS=[{id:'sin_anuncios',eur:'3,99 €',num:3.99,mon:'EUR',n:'Sin anuncios'}];
const FALLOS={cancelada:'',ocupado:'',
 pendiente:'El pago está en espera. Cuando se confirme tendrás lo que has comprado.',
 rechazada:'El pago no ha salido adelante.',
 sin_red:'No hay conexión con la tienda. Si el pago llegó a hacerse, lo tendrás al volver a abrir el juego.',
 no_disponible:'La tienda no está disponible ahora mismo. Prueba más tarde.',
 ya_tuya:'Eso ya es tuyo.',
 prueba:'Versión de prueba: aquí no se compra ni se cobra nada.',
 sin_anuncio:'Ahora mismo no hay vídeos. Prueba dentro de un rato.',
 a_medias:'Hay que ver el vídeo entero para llevarse el premio.',
 consentimiento:'No se han podido preparar los anuncios. Prueba más tarde.',
 desconocido:'Algo ha fallado. Si se te ha cobrado, lo tendrás al volver a abrir el juego.'};
const Pagos={puente:window.TINTAZO_PUENTE||null,app:!!(window.TINTAZO_APP||window.Capacitor?.isNativePlatform?.()),ocupado:false,fallo:null,permiso:null,mias:new Set,
 TOPE:12,                      // vídeos con premio al día
 CADA:10*6e4,TOPEI:4,          // los que saltan solos, si algún día los hay: uno cada 10 minutos y 4 al día
 get prueba(){return!this.puente&&!this.app},
 get cerrada(){return this.app&&!this.puente?.anuncio},   // app sin anuncios: no se enseñan vídeos
 get sinEuros(){return this.app&&!this.puente?.comprar},   // app sin pagos: no se enseñan euros
 get sinAnuncios(){return this.mias.has('sin_anuncios')},
 get vendeSinAnuncios(){return!!this.puente?.comprar&&!!this.puente?.intermedio&&!this.sinAnuncios},   // no se vende si no hay nada que quitar
 enEuros(g){const p=PACKS[0];return p.num?(Math.ceil(g/p.g*p.num*100-1e-6)/100).toLocaleString('es-ES',{style:'currency',currency:p.mon||'EUR'}):''},
 async cargar(){try{const q=await this.puente?.precios?.();if(q)for(const p of[...PACKS,...UNICOS,...LOTES]){const z=q[p.id];if(!z)continue;p.eur=z.txt||String(z);p.num=+z.num||0;p.mon=z.mon||'EUR'}}catch{}},

 async comprar(id,preguntar){const uno=UNICOS.some(p=>p.id===id);if(this.ocupado)return this.falla('ocupado');if(!uno&&![...PACKS,...LOTES].some(p=>p.id===id))return this.falla('no_disponible');if(this.mias.has(id))return this.falla('ya_tuya');
  return this.turno(async()=>{if(this.prueba)return!preguntar?this.falla('prueba'):await preguntar()===true;
   if(!this.puente?.comprar||id==='sin_anuncios'&&!this.vendeSinAnuncios)return this.falla('no_disponible');
   const r=this.lee(await this.puente.comprar(id),'cancelada');if(!r.ok)return this.falla(r.cod);
   if(uno){this.mias.add(id);this.apunta()}
   else if(r.recibo)setTimeout(()=>this.cierra(r.recibo),0);   // después de que la tienda sume las gemas y guarde
   return true},'desconocido')},
 async anuncio(motivo){if(this.ocupado)return this.falla('ocupado');
  return this.turno(async()=>{if(this.prueba)return await this.cartel();if(!this.puente?.anuncio)return this.falla('sin_anuncio');if(!await this.consentir())return false;
   const r=this.lee(await this.puente.anuncio(motivo,{personal:this.permiso.personal}),'a_medias');return r.ok||this.falla(r.cod)},'sin_anuncio')},
 /* Entre partidas: al seguir desde la pantalla final, con tope por tiempo y por día. No sale en prueba, ni a quien ha comprado "sin anuncios" */
 async intermedio(){if(this.ocupado||!this.puente?.intermedio||this.sinAnuncios)return false;const d=new Date().toDateString(),v=this.lista('tintazo_inter')[0]||{},n=v.d===d?v.n:0;if(n>=this.TOPEI||Date.now()-(v.t||0)<this.CADA)return false;
  return this.turno(async()=>{if(!await this.consentir(false,true))return false;await this.puente.intermedio({personal:this.permiso.personal});this.guarda('tintazo_inter',[{d,n:n+1,t:Date.now()}]);return true},'cancelada')},
 /* Decir que no a los anuncios personalizados no quita ningún premio */
 async consentir(revisar=false,callado=false){if(this.prueba)return revisar?this.falla('prueba'):true;if(this.permiso?.puede&&!revisar)return true;
  try{const r=await this.puente.consentimiento({revisar});this.permiso={puede:r?.puede===true,personal:r?.personal===true}}catch{this.permiso=null}
  return this.permiso?.puede||(callado?false:this.falla('consentimiento'))},

 /* Compras para siempre y gemas pagadas que no llegaron a entregarse */
 async restaurar(){if(this.prueba)return this.falla('prueba');if(this.ocupado)return this.falla('ocupado');if(!this.puente?.restaurar)return this.falla('no_disponible');
  return this.turno(async()=>{await this.mira();const g=await this.entrega();this.avisar(this.mias.size||g?'Compras recuperadas':'Nada que recuperar',g?`Has recibido ${g} gemas que tenías pagadas.`:this.mias.size?UNICOS.filter(p=>this.mias.has(p.id)).map(p=>p.n).join(', '):'Las gemas ya gastadas no se recuperan.');return true},'sin_red')},
 async mira(){const L=await this.puente.restaurar();if(!Array.isArray(L))return;this.mias=new Set(L.filter(i=>UNICOS.some(p=>p.id===i)));this.apunta()},   // manda la tienda: si se devolvió, se quita
 async entrega(){let n=0;for(const c of await this.puente.pendientes?.()||[]){const p=PACKS.find(z=>z.id===c?.id),lo=LOTES.find(z=>z.id===c?.id);if(!p&&!lo||!c.recibo)continue;if(!this.lista('tintazo_recibos').includes(c.recibo)){if(lo){daLote(lo);if(lo.da.cofre!=null)recibe(abrirCofre(lo.da.cofre,arenaDe(P.tro),P));n+=lo.da.gem||0}else{P.gem+=p.g;n+=p.g}save()}await this.cierra(c.recibo)}
  if(n&&mode==='menu')head();return n},
 async cierra(r){const L=this.lista('tintazo_recibos');if(!L.includes(r))this.guarda('tintazo_recibos',[...L,r].slice(-60));try{await this.puente.consumir?.(r)}catch{}},   // si falla, sale otra vez en pendientes y no se da dos veces
 async arrancar(){if(!this.puente||this.ocupado)return;await this.turno(async()=>{await this.mira().catch(()=>{});const g=await this.entrega();if(g)this.avisar(`+${g} gemas`,'Tenías una compra pagada sin entregar.');return true},'cancelada')},

 async turno(f,cod){this.ocupado=true;this.fallo=null;try{return await f()}catch(e){return this.falla(FALLOS[e?.cod]!==undefined?e.cod:cod)}finally{this.ocupado=false}},
 lee(r,no){return r===true||r?.ok===true?{ok:true,recibo:r.recibo}:{ok:false,cod:r?.cod||no}},
 falla(cod){const txt=FALLOS[cod]??FALLOS.desconocido;this.fallo={cod,txt};if(txt)this.avisar('No ha podido ser',txt);return false},
 lista(k){try{const l=JSON.parse(localStorage.getItem(k));return Array.isArray(l)?l:[]}catch{return[]}},
 guarda(k,l){try{localStorage.setItem(k,JSON.stringify(l))}catch{}},
 apunta(){this.guarda('tintazo_compras',[...this.mias])},
 avisar(t,p){document.getElementById('cartel')?.remove();const d=document.createElement('div');d.id='cartel';d.className='aviso';d.innerHTML='<div role="alertdialog" aria-modal="true"><b></b><p></p><button>Vale</button></div>';d.querySelector('b').textContent=t;d.querySelector('p').textContent=p||'';document.body.append(d);const b=d.querySelector('button');b.onclick=()=>d.remove();b.focus()},
 cartel(){return new Promise(ok=>{const d=document.createElement('div');d.id='cartel';let n=5;d.innerHTML='<div><b>Aquí irá un anuncio</b><p>Versión de prueba: no hay anuncios de verdad.</p><i class="num">5</i><button hidden>Cobrar premio</button></div>';document.body.append(d);
  const b=d.querySelector('button'),i=setInterval(()=>{n--;d.querySelector('i').textContent=n;if(n<=0){clearInterval(i);d.querySelector('i').remove();b.hidden=false;b.focus()}},1000);b.onclick=()=>{d.remove();ok(true)}})}};
/* Los precios, cuanto antes. Lo pendiente, unos segundos después: antes hay que tener cargada la partida de la nube, que si no la pisa */
if(Pagos.puente){Pagos.mias=new Set(Pagos.lista('tintazo_compras').filter(i=>UNICOS.some(p=>p.id===i)));addEventListener('load',()=>{Pagos.cargar();setTimeout(()=>Pagos.arrancar(),5000)})}
