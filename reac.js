/* ================= Reacciones entre cartas: lo que se ve =================
   Las reglas están en motor.js (REA). Aquí, el aviso, la línea de la ficha y el premio por descubrir cada una. P.rd = las descubiertas */
let reT=0;const REGEM=10,reNom=L=>{const n=L.map(k=>CARDS[k].n);return n.length>1?n.slice(0,-1).join(', ')+' o '+n[n.length-1]:n[0]};
function reacEv(v){const i=v>>1,o=v&1,r=REA[i];if(!r)return;snd(['ice','zap','ice','boom'][i]);if(o&&ctx.type!=='2p')return;
 if(!o&&ctx.type!=='2p'&&!(P.rd||[]).includes(i)&&!G.rep){P.rd=[...(P.rd||[]),i];P.gem+=REGEM;save();say(`¡Combo nuevo: ${r.n}!`,2.2);G.rn=[...(G.rn||[]),i];snd('level');reT=T+2;return}
 if(T-reT<0)return;reT=T+3;say(`¡${r.n}!`,1)}
/* al acabar, si se ha descubierto alguna */
const reacFin=()=>G.rn?.length?`Combo descubierto: ${G.rn.map(i=>REA[i].n).join(' y ')}. +${G.rn.length*REGEM} gemas`:'';
/* línea de la ficha: con qué cartas se junta */
const reacH=k=>{const L=REA.map((r,i)=>r.a.includes(k)?[r,r.b]:r.b.includes(k)?[r,r.a]:0).filter(Boolean);return L.map(([r,c],j)=>`${j?'':'<dt class="cb">Combina</dt>'}${j?'<dt></dt>':''}<dd><b>${r.n}</b> con ${reNom(c)}. ${r.t}.</dd>`).join('')};
