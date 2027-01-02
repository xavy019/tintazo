/* ================= Final sin bajar =================
   Todo cabe en la pantalla: resultado, premios y botones. Inicio va en la esquina, el botón grande a lo ancho y lo secundario en una fila fina.
   Una sola línea más, la más importante; lo demás se abre con «Ver más». Un toque en cualquier sitio se salta la entrada. */
const SVG_CASA='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5 4 19h5v14a2 2 0 0 0 2 2h6V25h6v10h6a2 2 0 0 0 2-2V19h5Z" fill="#ff9a2a" stroke="#1b1233" stroke-width="3.5" stroke-linejoin="round"/></svg>',SVG_OTRA='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M31 13A13 13 0 1 0 33 23" fill="none" stroke="currentColor" stroke-width="5.5" stroke-linecap="round"/><path d="M35 4v14H21Z" fill="currentColor"/></svg>';
function finLimpia(){const S=document.querySelector('#modal .sheet.fiesta');if(!S||S.dataset.un)return;S.dataset.un=1;const q=s=>S.querySelector(s),fila=[...S.children].find(e=>e.matches('.row'));if(!fila)return;const win=S.matches('.gana');
 const sub=q('.lup'),xpr=q('.xpr'),hi=q('.hiti'),dob=q('#dob'),mon=q('.pre3>.pm'),det=q('details.det'),why=q('.why'),cam=q('.camc');
 /* empate de pintura en una partida que no ha decidido la pintura: sin números que confundan */
 if(G&&G.n[0]===G.n[1]&&!S.matches('.emp')&&why){S.classList.add('sinp');q('#res').remove();q('.rep2')?.remove();q('.pre3')?.before(why)}
 if(why&&q('.rep2'))q('.rep2').after(why);
 /* doblar monedas: dentro de la casilla de las monedas */
 if(dob&&mon){dob.className='dobm';dob.setAttribute('aria-label',dob.textContent);dob.innerHTML='<i></i>x2';mon.append(dob);mon.classList.add('condob')}else dob?.remove();
 const uno=document.createElement('button');uno.className='uno';const nc=sub?sub.querySelectorAll('div').length:0;
 if(S.dataset.ar)uno.textContent='¡Nueva arena: '+S.dataset.ar+'!';else if(sub)uno.textContent=sub.querySelector('h3').textContent+(nc?nc===1?' Carta nueva':` ${nc} cartas nuevas`:'');else if(hi)uno.textContent=hi.textContent.split('. ')[0].replace(/\.$/,'');
 uno.classList.toggle('nv',!!(sub||S.dataset.ar));
 const M=document.createElement('div');M.className='finm';M.hidden=true;M.innerHTML='<h3>Detalles</h3><div class="finl"></div><div class="finp"><button class="finx">Volver</button></div>';const L=M.querySelector('.finl');
 const queda='h2,.stars,.fes,#res,.rep2,.pre3,.ser,#esp,.row,.x,.why';
 /* arriba, subir de nivel con su barra y lo que se desbloquea, todo en el mismo bloque */
 if(xpr){const b=document.createElement('section');b.className='subm'+(sub?' si':'');if(sub){b.append(sub.querySelector('h3'));xpr.querySelector('small').textContent+=`: ya eres nivel ${P?plv(P.xp).l:''}`;b.append(xpr);if(nc){const z=document.createElement('small');z.className='desb';z.textContent=nc===1?'Carta desbloqueada':'Cartas desbloqueadas';b.append(z)}b.append(...sub.querySelectorAll(':scope>div'));const r=sub.querySelector(':scope>span');if(r){r.className='subp';r.prepend('Premio ');b.append(r)}sub.remove()}else b.append(xpr);L.append(b)}
 if(det){L.append(...det.querySelector('div').childNodes);det.remove()}
 for(const e of[...S.children])if(!e.matches(queda)&&e!==M)L.append(e);
 if(win&&q('.stars')){const m=metaDe(ctx),p=document.createElement('p');p.className='regl';p.innerHTML=`<b>Estrellas</b><span><i class="st"></i>Ganar</span><span><i class="st"></i>${m?'Cumplir la meta':'65 %'}</span><span><i class="st"></i>80 %</span>`;L.children[0]?.after(p)}
 if(cam)M.querySelector('.finp').prepend(cam);
 if(uno.textContent)fila.before(uno);
 const fina=document.createElement('div');fina.className='fina';const ini=fila.querySelector('#qt'),gr=fila.querySelector('.gold')||fila.querySelector('#ok')||ini;gr?.classList.add('gold');
 const nx=fila.querySelector('#nx'),ok=fila.querySelector('#ok');if(nx){nx.textContent='Siguiente';nx.setAttribute('aria-label','Siguiente '+(ctx?.type==='lv'?'nivel':'asalto'))}
 if(ok&&ok!==gr){ok.innerHTML=SVG_OTRA+'<span>'+ok.textContent+'</span>';fina.append(ok)}
 if(ini&&ini!==gr){ini.className='cas';ini.setAttribute('aria-label','Inicio');ini.innerHTML=SVG_CASA;S.append(ini)}
 if(L.children.length){const b=document.createElement('button');b.className='vmas';b.innerHTML='Ver más'+(L.querySelector('.casi.ya')?'<i></i>':'');fina.append(b);S.append(M);const abre=()=>{snd('ui');M.hidden=false;L.scrollTop=0};b.onclick=abre;uno.onclick=abre;M.querySelector('.finx').onclick=()=>{snd('ui');M.hidden=true}}
 if(fina.children.length)fila.after(fina);
 if(!q('.fes')){const f=Portada.figura(estDe(deck()));if(f){const d=document.createElement('div');d.className='fes solo';const c=document.createElement('canvas');c.width=f.width;c.height=f.height;c.getContext('2d').drawImage(f,0,0);d.append(c);(q('.stars')||q('h2')).after(d)}}
 S.classList.add('unap');if(uno.scrollWidth>uno.clientWidth+1&&uno.textContent.includes('! '))uno.textContent=uno.textContent.split('! ')[0]+'!';finEntra(S)}
/* entrada: cae el título, saltan las estrellas, se llena la barra y los premios llegan de uno en uno contando */
function finEntra(S){const N=[...S.querySelectorAll('.pre3 b[data-n]')],pon=()=>N.forEach(b=>b.textContent='+'+b.dataset.n);if(V.calm||P.set.bat){S.classList.add('ya');return}
 const t0=performance.now();S.addEventListener('pointerdown',()=>S.classList.add('ya'),{once:true});N.forEach(b=>b.textContent='+0');
 [...S.querySelectorAll('.stars .st:not(.n)')].forEach((e,i)=>setTimeout(()=>{if(S.isConnected&&!S.classList.contains('ya'))snd('pop')},420+i*190));
 (function paso(n){if(!S.isConnected)return;if(S.classList.contains('ya')){pon();return}let q=1;N.forEach((b,i)=>{const t=clamp((n-t0-1250-i*170)/600,0,1);q=Math.min(q,t);b.textContent='+'+Math.round(b.dataset.n*(1-(1-t)**2))});if(q<1)requestAnimationFrame(paso);else setTimeout(()=>S.classList.add('ya'),900)})(t0)}
{const de=finish;finish=function(f){de(f);finLimpia()}}
/* ================= Avisos y maná de la partida =================
   Los avisos entran grandes y se van solos; los importantes, en dorado y a dos líneas. Cada punto de maná que se llena da un destello. */
{const GR=/Maná doble|Tiempo extra|Dominas|dominan|Último aliento|cercado|Cercado/,MAL=/dominan|Te han|Falta|Solo en|Ya hay|Sin conexión/;
say=function(t,s=1.4){if(mode!=='play')return;const m=$('msg'),mismo=m.dataset.t===t&&m.textContent;m.classList.remove('tip');msgT=s;if(mismo&&s<.6)return;m.dataset.t=t;const g=GR.test(t);m.classList.toggle('gr',g);m.classList.toggle('mal',MAL.test(t));m.classList.toggle('man',t==='Falta maná');
 const i=g?t.indexOf('! '):-1;if(i>0)m.innerHTML=esc(t.slice(0,i+1))+' <small>'+esc(t.slice(i+2))+'</small>';else m.textContent=t;
 m.classList.remove('va');if(!V.calm&&s>=.6){m.style.setProperty('--d',s+'s');void m.offsetWidth;m.classList.add('va')}
 if(t==='Falta maná'&&!V.calm)for(const e of[$('h0').querySelector('.mana'),$('h0').querySelector('.card.sel')])if(e){e.classList.remove('no');void e.offsetWidth;e.classList.add('no');setTimeout(()=>e.classList.remove('no'),380)}};
const ant=[-1,-1],de=hands;hands=function(){de();if(V.calm||V.low)return;for(const o of ctx.type==='2p'?[0,1]:[0]){const n=Math.floor(G.pl[o].m);if(n>ant[o]&&ant[o]>=0&&n-ant[o]<3&&G.pre<=0){const u=document.createElement('u');u.className='pto';u.style.left=(n-1)*10+'%';$('h'+o).querySelector('.mana')?.append(u);setTimeout(()=>u.remove(),440)}ant[o]=n}}}
