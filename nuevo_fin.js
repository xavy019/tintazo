/* ================= Final sin bajar =================
   Todo cabe en la pantalla: resultado, premios y botones. Solo una línea más, la más importante; lo demás se abre con «Ver más». */
function finLimpia(){const S=document.querySelector('#modal .sheet.fiesta');if(!S||S.dataset.un)return;S.dataset.un=1;const q=s=>S.querySelector(s),fila=[...S.children].find(e=>e.matches('.row'));if(!fila)return;
 const sub=q('.lup'),hi=q('.hiti'),dob=q('#dob'),mon=q('.pre3>div'),det=q('details.det'),why=[...S.children].find(e=>e.matches('p')&&!e.className&&!e.id&&!e.textContent.startsWith('Tu mejor'));
 /* doblar monedas: un botón pequeño en la casilla de las monedas */
 if(dob&&mon){dob.className='dobm';dob.setAttribute('aria-label',dob.textContent);dob.innerHTML='<i></i>x2';mon.append(dob);mon.classList.add('condob')}
 const uno=document.createElement('button');uno.className='uno';const nc=sub?sub.querySelectorAll('div').length:0;
 if(sub){uno.classList.add('nv');uno.textContent=sub.querySelector('h3').textContent+(nc?nc===1?' Carta nueva':` ${nc} cartas nuevas`:'')}else if(hi)uno.textContent=hi.textContent.split('. ')[0].replace(/\.$/,'');
 const M=document.createElement('div');M.className='finm';M.hidden=true;M.innerHTML='<h3>Detalles</h3><div class="finl"></div><button class="finx">Volver</button>';const L=M.querySelector('.finl');
 const queda='h2,.stars,.fes,#res,.rep2,.pre3,.ser,#esp,.row,.x';
 for(const e of[...S.children])if(e!==why&&!e.matches(queda))L.append(e);if(det){L.append(...det.querySelector('div').childNodes);det.remove()}
 if(uno.textContent)fila.before(uno);if(L.children.length){const b=document.createElement('button');b.className='vmas';b.innerHTML='Ver más'+(L.querySelector('.casi.ya')?'<i></i>':'');fila.after(b);S.append(M);const abre=()=>{snd('ui');M.hidden=false;M.querySelector('.finl').scrollTop=0};b.onclick=abre;uno.onclick=abre;M.querySelector('.finx').onclick=()=>{snd('ui');M.hidden=true}}
 {const n=fila.querySelector('#nx'),o=fila.querySelector('#ok');if(n&&o){n.textContent='Siguiente';n.setAttribute('aria-label','Siguiente nivel');o.classList.add('otra');o.setAttribute('aria-label',o.textContent);o.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M31 13A13 13 0 1 0 33 23" fill="none" stroke="#1b1233" stroke-width="5.5" stroke-linecap="round"/><path d="M35 4v14H21Z" fill="#1b1233"/></svg>'}}
 if(!q('.fes')){const f=Portada.figura(estDe(deck()));if(f){const d=document.createElement('div');d.className='fes solo';const c=document.createElement('canvas');c.width=f.width;c.height=f.height;c.getContext('2d').drawImage(f,0,0);d.append(c);q('h2').after(d)}}
 fila.classList.add('b'+fila.children.length);S.classList.add('unap')}
{const de=finish;finish=function(f){de(f);finLimpia()}}
