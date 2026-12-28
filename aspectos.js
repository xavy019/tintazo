/* ASPECTOS: lo que se compra solo por cómo queda. Nada de aquí cambia vida, daño ni maná.
   t: m modelo de una carta · w mapa · c marco de cartas · p lote. eur: compra directa, una vez y para siempre. g: lo mismo en gemas.
   Los identificadores son los que hay que dar de alta en Google Play y App Store como productos no consumibles. */
const euros=n=>n.toFixed(2).replace('.',',')+' €';
const ASPECTOS=[
 {id:'dragon_sombra',t:'m',k:'dragon',n:'Dragón de sombra',num:4.99,g:450,d:'Negro como la tinta seca, con cuernos que brillan.'},
 {id:'dragon_hielo',t:'m',k:'dragon',n:'Dragón de hielo',num:3.99,g:350,d:'Escarcha en las escamas y púas de cristal.'},
 {id:'dragon_oro',t:'m',k:'dragon',n:'Dragón de oro',num:3.99,g:350,d:'Macizo. O eso dice él.'},
 {id:'gigante_rey',t:'m',k:'gigante',n:'Rey de la Cripta',num:3.99,g:350,d:'Corona, hacha y ni gramo de carne.'},
 {id:'maga_cripta',t:'m',k:'maga',n:'Maga de la Cripta',num:2.99,g:250,d:'Lleva siglos ensayando el mismo hechizo.'},
 {id:'arquera_cripta',t:'m',k:'arquera',n:'Ballesteros de la Cripta',num:2.99,g:250,d:'Apuntan bien para no tener ojos.'},
 {id:'tiburon_mecha',t:'m',k:'tiburon',n:'Tiburón de acero',num:2.99,g:250,d:'Dos turbinas y muy mala idea.'},
 {id:'pulpo_pirata',t:'m',k:'pulpo',n:'Capitán Pulpo',num:2.99,g:250,d:'Parche, sombrero y ocho manos para el botín.'},
 {id:'globo_calavera',t:'m',k:'globo',n:'Globo calavera',num:1.99,g:170,d:'Si lo ves llegar, ya es tarde.'},
 {id:'canon_oro',t:'m',k:'canon',n:'Cañón real',num:1.99,g:170,d:'Bronce pulido y ruedas de gala.'},
 {id:'dragon_lava',t:'m',k:'dragon',n:'Dragón de lava',num:4.99,g:450,d:'Roca por fuera, río de lava por dentro.'},
 {id:'maga_estelar',t:'m',k:'maga',n:'Maga estelar',num:2.99,g:250,d:'Guarda una galaxia en la manga.'},
 {id:'rodillo_lava',t:'m',k:'rodillo',n:'Rodillo volcánico',num:2.99,g:250,d:'Recién salido del horno.'},
 {id:'tesla_plasma',t:'m',k:'tesla',n:'Tesla de plasma',num:1.99,g:170,d:'Mejor no tocarla.'},
 {id:'ballesta_neon',t:'m',k:'ballesta',n:'Ballesta neón',num:2.99,g:0,x:'Solo en el pack de bienvenida',d:'Para quien estuvo desde el principio.'},
 {id:'gigante_aurora',t:'m',k:'gigante',n:'Gigante aurora',num:3.99,g:0,x:'Solo en el pase de temporada',d:'Lleva el cielo del norte puesto.'},
 {id:'dragon_aurora',t:'m',k:'dragon',n:'Dragón aurora',num:6.99,g:0,x:'Solo en el pase de temporada',d:'Cambia de color según le da la luz.'},
 {id:'gelatina_gala',t:'m',k:'gelatina',n:'Gelatina de gala',num:3.99,g:0,x:'Solo al completar el álbum de cromos',d:'Chocolate, oro y una guinda que no se come nadie.'},
 {id:'marco_aurora',t:'c',n:'Marco aurora',num:1.99,g:0,x:'Solo en el pase de temporada',d:'Luces verdes y violetas alrededor de tus cartas.'},
 {id:'mapa_cripta',t:'w',w:8,n:'La Cripta',num:3.99,g:350,d:'Niebla, lápidas y calabazas encendidas.'},
 {id:'mapa_neon',t:'w',w:9,n:'Ciudad Neón',num:3.99,g:350,d:'Rascacielos con las luces puestas toda la noche.'},
 {id:'mapa_arrecife',t:'w',w:10,n:'El Arrecife',num:3.99,g:350,d:'Corales, estrellas de mar y burbujas.'},
 {id:'marco_neon',t:'c',n:'Marco neón',num:1.99,g:170,d:'Tus cartas con tubo de luz.'},
 {id:'marco_real',t:'c',n:'Marco real',num:1.99,g:170,d:'Oro trenzado alrededor de cada carta.'},
 {id:'marco_hueso',t:'c',n:'Marco de hueso',num:1.99,g:170,d:'Para mazos con mala uva.'},
 {id:'lote_cripta',t:'p',n:'Lote de la Cripta',de:['gigante_rey','maga_cripta','arquera_cripta','mapa_cripta','marco_hueso'],num:9.99,g:900,d:'Rey, Maga, Ballesteros, mapa y marco. Por separado son 15,95 €.'}];
for(const a of ASPECTOS){a.eur=euros(a.num);a.mon='EUR'}
UNICOS.push(...ASPECTOS);
/* las compras con dinero de versiones con puente viven en Pagos.mias; las de gemas y las de prueba, en la partida */
if(Pagos.puente)Pagos.mias=new Set(Pagos.lista('tintazo_compras').filter(i=>UNICOS.some(p=>p.id===i)));
const aspDe=id=>ASPECTOS.find(a=>a.id===id),esMio=id=>P.asp.includes(id)||Pagos.mias.has(id)||ASPECTOS.some(a=>a.de?.includes(id)&&(P.asp.includes(a.id)||Pagos.mias.has(a.id)))||!!aspDe(id)?.de?.every(esMio);
/* lo que llevo puesto y es mío: {pieza:aspecto} */
const misAsp=()=>Object.fromEntries(Object.entries(P.asu).filter(([k,id])=>aspDe(id)?.k===k&&esMio(id)));
const miMapa=()=>{const a=aspDe(P.map);return a?.t==='w'&&esMio(a.id)?a.w:null};
const marcoPon=()=>{const a=aspDe(P.mar);document.body.dataset.marco=a?.t==='c'&&esMio(a.id)?a.id.slice(6):''};
/* lo que lleva el rival llega de fuera: solo vale si es un aspecto de esa pieza */
const limpiaAsp=o=>{const r={};if(o&&typeof o==='object')for(const a of ASPECTOS)if(a.t==='m'&&o[a.k]===a.id)r[a.k]=a.id;return r};
const enUso=a=>a.t==='m'?P.asu[a.k]===a.id:a.t==='w'?P.map===a.id:a.t==='c'?P.mar===a.id:false;
const ponAsp=a=>{const v=!enUso(a);if(a.t==='m'){if(v)P.asu[a.k]=a.id;else delete P.asu[a.k]}else if(a.t==='w')P.map=v?a.id:'';else if(a.t==='c')P.mar=v?a.id:''};
