/* ================= Racha dorada =================
   Encadenar victorias carga la carta estrella antes de empezar: con dos, sale brava a la segunda vez; con tres o más, a la primera.
   Nunca da ventaja frente a otra persona: en línea no cuenta, y en la liga y el torneo contra máquinas el rival sale igual de cargado.
   Perder la corta; una vez al día se puede salvar (vídeo, o gratis donde no hay). P.rh={d día, l premios cobrados hoy, s si ya se ha salvado hoy} */
const DOH={5:{mon:150,sob:1},10:{cofre:2},15:{gem:25},20:{cofre:3},30:{gem:50,cofre:3}};
const doP=()=>{if(P.rh?.d!==day())P.rh={d:day(),l:[],s:0};return P.rh},doN=(n=P.streak)=>Math.min(CADA-1,Math.max(0,n-1)),doVa=c=>!['ev','2p','net','pr','duos','coop'].includes(c.type)&&!(c.type==='lv'&&P.first);
/* al empezar: CADA vueltas de carga, menos una por victoria encadenada a partir de la segunda */
function doPon(c){const n=doVa(c)?doN():0;c.dor=n;if(!n)return;const pon=p=>{if(p?.est)p.cnt={...p.cnt,[p.est]:n}};pon(G.pl[0]);if(c.type==='liga'||c.type==='to')pon(G.pl[1])}
const doTx=n=>n>=CADA-1?'tu estrella sale brava a la primera':n===1?'tu estrella sale brava a la segunda':'otra más y tu estrella sale cargada';
const llama=(on,w=24)=>`<svg class="lla ${on?'on':''}" width="${w}" height="${w*1.2}" viewBox="0 0 40 48" aria-hidden="true"><path d="M20 2C23 12 36 18 36 31A16 15 0 0 1 4 31C4 22 10 20 12 12C16 14 17 17 18 20C21 15 21 8 20 2Z" fill="${on?'#ff9a1f':'#ffffff3d'}" stroke="#1c2036" stroke-width="3.5" stroke-linejoin="round"/>${on?'<path d="M20 22C22 28 28 30 28 36A8 8 0 0 1 12 36C12 31 17 29 20 22Z" fill="#ffe45c"/>':''}</svg>`;
const llamas=(n=P.streak,w)=>[1,2,3].map(i=>llama(n>=i,w)).join('');
/* portada: solo si hay racha */
const doPorta=()=>P.streak>0&&!P.first?`<i class="dor" role="img" aria-label="Racha de ${P.streak}">${llamas(P.streak,20)}${P.streak>3?`<b>${P.streak}</b>`:''}</i>`:'';
/* al acabar. a: racha que había antes de esta partida */
function doFin(c,w,a){c.dA=a;if(w!==0||eqp(c))return'';const z=DOH[P.streak],r=doP();if(!z||r.l.includes(P.streak))return'';r.l.push(P.streak);daP(z);if(z.sob)alP().q+=z.sob;if(z.cofre!=null){const h=P.cof.indexOf(null);if(h>=0)P.cof[h]={t:z.cofre,a:arenaDe(P.tro),s:0};else P.gem+=20}
 return`¡Racha de ${P.streak}! Te llevas ${[z.mon&&z.mon+' monedas',z.gem&&z.gem+' gemas',z.sob&&'un sobre de cromos',z.cofre!=null&&'un '+COFRES[z.cofre].n.toLowerCase()].filter(Boolean).join(' y ')}`}
const doSig=()=>Object.keys(DOH).map(Number).find(n=>n>P.streak&&!doP().l.includes(n));
const doSalva=c=>c.dA>1&&P.streak===0&&!doP().s&&(Pagos.cerrada||vidOk('racha'));
const doH=(c,w)=>{if(eqp(c)||c.type==='2p')return'';if(w===0&&P.streak>0){const s=doSig();return`<div class="dorr"><span class="lls">${llamas()}</span><span><b>Racha de ${P.streak}</b><small>${P.streak<2?'Dos más y tu estrella sale brava a la primera':doTx(doN()).replace(/^t/,'T')}${s?`. Premio a las ${s}`:''}</small></span></div>`}
 return w===1&&doSalva(c)?`<button class="dorr sal" id="dos"><span class="lls">${llamas(c.dA)}</span><span><b>${Pagos.cerrada?'':'▶ '}Salvar tu racha de ${c.dA}</b><small>${Pagos.cerrada?'Gratis, una vez al día':'Con un vídeo, una vez al día'}</small></span></button>`:''};
function doOye(c){const b=$('dos');if(b)b.onclick=async()=>{if(!doSalva(c)||!Pagos.cerrada&&!await vidPide('racha'))return;doP().s=1;P.streak=c.dA;save();snd('level');if($('dos'))$('dos').outerHTML=`<div class="dorr"><span class="lls">${llamas()}</span><span><b>Racha de ${P.streak} a salvo</b><small>La próxima, a por la siguiente</small></span></div>`}}
