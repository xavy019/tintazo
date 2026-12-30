/* ================= Enlace a la partida =================
   Con servidor propio, crear una partida da también un enlace (?sala=ABCD). Quien lo abre entra directo, aunque no haya jugado nunca. */
const ENL=!!window.TINTAZO_SERVIDOR;if(ENL)ABRE.ami=0;
let enlSala='';if(ENL)try{const u=new URL(location.href),c=(u.searchParams.get('sala')||'').toUpperCase();if(/^[A-Z]{4}$/.test(c))enlSala=c;if(u.searchParams.has('sala')){u.searchParams.delete('sala');history.replaceState(null,'',u)}}catch{}
const WEB=window.TINTAZO_APP?'https://xavy019.github.io/tintazo/':location.origin+location.pathname,enlDe=c=>WEB+'?sala='+c,enlBoton=()=>ENL?'<button class="gold go" id="inv">Mandar enlace</button>':'';
async function enlManda(c){const t=`${P.name} te reta en Tintazo. Entra y jugamos: ${enlDe(c)}`,b=$('inv');snd('ui');try{if(navigator.share){await navigator.share({text:t});return}}catch(e){if(e?.name==='AbortError')return}
 try{await navigator.clipboard.writeText(t);if(b)b.textContent='Copiado. Pégalo en el chat'}catch{if(b){const a=document.createElement('textarea');a.className='rdt';a.readOnly=true;a.rows=3;a.value=t;a.setAttribute('aria-label','Texto con el enlace');b.replaceWith(a);a.focus();a.select()}}}
function enlPon(c){if($('inv'))$('inv').onclick=()=>enlManda(c)}
/* el servidor gratis puede estar dormido: se espera hasta dos minutos diciendo qué pasa */
function enlEntra(){if(!enlSala)return false;const c=enlSala;enlSala='';rvNombre(()=>enlVa(c),'Tu amigo te está esperando.');return true}
function enlVa(c){let n=0,fin=false;modal(`<h2>Entrando en la partida</h2><div class="num code">${c}</div><p id="enl" role="status">Conectando</p>`,{close:()=>{fin=true}});
 const iv=setInterval(()=>{if(fin||ctx)return clearInterval(iv);n++;if(net.room){clearInterval(iv);fin=true;net.enter(c);return}const e=$('enl');if(e)e.textContent=n>240?'No hay conexión. Prueba a abrir el enlace otra vez.':n>8?'Encendiendo el juego en línea. Puede tardar un par de minutos.':'Conectando';if(n>240)clearInterval(iv)},500)}
