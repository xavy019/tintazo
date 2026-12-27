/* Asaltos: misiones para dos jugadores contra la máquina. Solo datos y cuentas, sin pantalla.
   rv: los dos rivales (claves de RV); [clave,null] es uno solo con poder, y para plantar cara a dos lleva maná x2 y piensa en un 70 % del tiempo
   boss: poder de jefe (clave de POW) o null · mod: regla rara (clave de EV) o null · w: mundo · t: pista de equipo, siempre cierta en el motor
   d: lo bien que juegan. Ninguno llega a .4 a propósito: desde ahí el rival elige probando jugadas, se olvida de sus cartas favoritas y la
   pareja deja de complementarse (y pensar por varios a la vez da tirones en el móvil). La dureza sube con clv, el reparto de mazos y el campo,
   por eso d no crece siempre de un asalto al siguiente. */
const ASALTOS=[
 {n:'Reparto de paredes',t:'Repartíos el campo: uno por la izquierda y otro por la derecha.',rv:['pepa','tuerca'],map:'llano',w:0,d:.02,clv:1,time:95,boss:null,mod:null},
 {n:'Goteras',t:'Acordad quién lleva algo contra lo que vuela.',rv:['pepa','nube'],map:'llano',w:0,d:.05,clv:1,time:100,boss:null,mod:null},
 {n:'Fuentes de arena',t:'El maná de las fuentes es para los dos. Id cada uno a por una.',rv:['tuerca','apisona'],map:'fuentes',w:1,d:.03,clv:1,time:100,boss:null,mod:null},
 {n:'Marejada',t:'No juntéis las defensas: una sola bomba pillaría las dos.',rv:['bum','pepa'],map:'patio',w:1,d:.04,clv:2,time:105,boss:null,mod:null},
 {n:'Nido de soldados',t:'Id los dos a por el cuartel. Si sigue en pie, no para de sacar gente.',rv:['titi','tuerca'],map:'pasillos',w:2,d:.12,clv:2,time:105,boss:null,mod:null},
 {n:'Sin frenos',t:'La Apisonadora suelta rodillos gratis. No dejéis ningún lado vacío.',rv:['apisona',null],map:'llano',w:2,d:.12,clv:3,time:110,boss:'apisona',mod:null},
 {n:'Fuego por arriba',t:'Hielo de uno y bomba del otro: así cae hasta un dragón.',rv:['nube','bum'],map:'zigzag',w:3,d:.03,clv:3,time:110,boss:null,mod:null},
 {n:'Al rebote',t:'El portal de uno también dobla las bolas del cañón del otro.',rv:['titi','pepa'],map:'cruce',w:3,d:.24,clv:4,time:110,boss:null,mod:null},
 {n:'Abrigo gordo',t:'Todo aguanta un 70 % más. Pegad los dos al mismo sitio.',rv:['tuerca','apisona'],map:'cuevas',w:4,d:.2,clv:4,time:115,boss:null,mod:'duros'},
 {n:'Hilos sueltos',t:'Doña Hilos os quita la tropa más adelantada. Mandad antes algo barato.',rv:['titi',null],map:'llano',w:4,d:.3,clv:5,time:120,boss:'titi',mod:null},
 {n:'Lluvia de colores',t:'Llueve pintura de los dos bandos. Que uno tape lo que caiga en casa.',rv:['bum','gran'],map:'pasillos',w:5,d:.08,clv:5,time:115,boss:null,mod:'tormenta'},
 {n:'Tiro al plato',t:'Uno vigila el aire y el otro, las columnas. Decididlo antes de empezar.',rv:['nube','apisona'],map:'muralla',w:6,d:.2,clv:6,time:120,boss:null,mod:null},
 {n:'Última vuelta',t:'Guardad lo mejor para los últimos 30 segundos: hay maná doble.',rv:['gran','titi'],map:'caracola',w:6,d:.24,clv:7,time:125,boss:null,mod:null},
 {n:'Todos los trucos',t:'Gran Tintero copia los poderes de los demás jefes. Llevad de todo un poco.',rv:['gran',null],map:'plazas',w:7,d:.38,clv:7,time:130,boss:'gran',mod:null}
].map((a,i)=>({i,...a}));
/* primera: 1 (o true) = la primera vez que superas ese asalto · 2 = primera victoria del día en uno ya superado · 0 = repetición.
   La primera vez vale como un nivel del mapa del mismo mundo. La del día, algo menos que el evento. Repetir paga menos por minuto que una
   batalla, sin gemas ni cofre: se repite por gusto o para practicar. Perder, 20 monedas como en todo lo demás. */
const premioAsalto=(i,primera)=>{const j=!!ASALTOS[i].boss,fin=i===ASALTOS.length-1,rep=40+i*3;
 return primera===2?{mon:rep+80,gem:2,cofre:0}:primera?{mon:130+i*15+(j?60:0),gem:fin?30:j?15:5,cofre:fin?3:j?2:i<4?0:1}:{mon:rep,gem:0,cofre:null}};
/* Retos de equipo de la semana. Solo suman en asaltos, con persona o con máquina, y se pueden hacer todos con el primer asalto abierto.
   eqwin: victorias · eqplay: asaltos terminados · eqtiles: lo pintado por el equipo (misma cuenta que 'tiles') · eqcards y eqdef: cartas y
   defensas del propio jugador · eq80: victorias con el 80 % o más. Cada uno son 5 a 10 asaltos. */
const RETOS_EQ=[{k:'eqwin',n:5,t:'Gana 5 asaltos'},{k:'eqplay',n:8,t:'Termina 8 asaltos'},{k:'eqtiles',n:3000,t:'Pintad entre los dos 3.000 casillas'},{k:'eqcards',n:120,t:'Juega 120 cartas en asaltos'},{k:'eqdef',n:40,t:'Coloca 40 defensas en asaltos'},{k:'eq80',n:2,t:'Gana 2 asaltos con el 80 % del campo'}];
if(typeof module!=='undefined')module.exports={ASALTOS,premioAsalto,RETOS_EQ};
