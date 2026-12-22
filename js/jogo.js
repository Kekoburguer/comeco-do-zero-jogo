{
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ===== RITMO DO JOGO: é só mudar os números aqui ===== */
const RITMO={
  minutosPorSegundo:2.4,  // minutos do relógio do jogo a cada segundo real, na velocidade 1x. 2.4 = metade da velocidade de antes (1 hora do jogo ≈ 25 s reais; era 4.8 ≈ 12 s)
  diaRapido:1.923,      // o relógio anda 1.923x mais rápido (1 hora ≈ 13 s reais, de dia e de noite; conta: 25 ÷ segundos desejados). Só o relógio: fome, sede, energia, sono, banho, faxina e entregas duram o mesmo tempo real de antes
  cozinhaRapido:5,      // com alguém no turno da cozinha da Keko: 1 hora do jogo = 20 s reais (conta: 100 ÷ segundos desejados). Só o relógio: fome, sede e pedidos seguem no mesmo tempo real
  noiteLenta:.6,        // das 20h às 6h, fome, sono e atividades seguem nesse ritmo (0.6 = 40% mais devagar). O relógio não: ele anda igual ao do dia
  sonoRapido:3,         // quando TODOS estão dormindo, o relógio anda 3x mais rápido (a noite de sono passa logo)
  fomePorHora:1.2,      // quanto a fome cai por hora do jogo (100 → 0 em ~83 h do jogo ≈ 17 min reais; antes 1.8 ≈ 9 min)
  sedePorHora:1.8,      // quanto a sede cai por hora do jogo (100 → 0 em ~55 h do jogo ≈ 11 min reais; antes 2.7 ≈ 6 min)
  energiaPorHora:4,     // acordado, a energia cai isso por hora (100 → 0 em ~25 h do jogo; antes 5.5 = 18 h)
  sonoPorHora:35,       // dormindo na cama, a energia sobe isso por hora (0 → 100 em ~3 h; antes 12.5 = 8 h)
  ambulanteSeg:300,     // no mínimo esse tanto de segundos reais entre uma pessoa da rua parar vocês e a próxima (era 180)
  surpresaDias:1.6,     // surpresas (chuveiro queimou, bico, demissão): uma a cada ~1,6 a 3,5 dias do jogo (antes ~1 a 2)
  visitaDias:3,         // visitas: marcadas pra daqui a 3 dias (antes 2)
  higienePorHora:2.2,    // higiene cai isso por hora do jogo (100 → 0 em ~45 h); chuveiro volta a 100
  onibusEsperaSeg:10    // quem entra no ônibus tem esse tanto de segundos pra escolher o destino; senão o ônibus vai embora sem a pessoa
};
const XMIN=-90,W=2100,H=600,MPS=RITMO.minutosPorSegundo,CYCLE=5*1440,CW=960,CH=420;
const SK={at:'Atendimento',ti:'Informática',fo:'Força',co:'Cozinha'};
const FORM={
  atd:{n:'Atendente de loja',s:{at:2,ti:0,fo:0,co:1}},
  ti:{n:'Técnico(a) de informática',s:{at:1,ti:2,fo:0,co:0}},
  est:{n:'Estoquista',s:{at:0,ti:0,fo:2,co:1}},
  coz:{n:'Ajudante de cozinha',s:{at:1,ti:0,fo:1,co:2}}
};
const JOBS={
  rep:{nome:'Repositor(a)',local:'mercado',req:{},pay:90,ini:8,fim:16},
  entr:{nome:'Entregador(a) do mercado',local:'mercado',req:{},cur:'ent',pay:150,ini:9,fim:17},
  vend:{nome:'Vendedor(a) do shopping',local:'shop',req:{},cur:'atd',pay:150,ini:10,fim:18},
  cozs:{nome:'Cozinheiro(a) da praça de alimentação',local:'shop',req:{},cur:'coz',pay:170,ini:11,fim:19},
  aux:{nome:'Auxiliar administrativo',local:'escr',req:{},cur:'adm',pay:190,ini:9,fim:17},
  ate:{nome:'Atendente',local:'lanch',req:{at:1,co:1},pay:100,ini:11,fim:19},
  coz:{nome:'Cozinheiro(a)',local:'lanch',req:{co:3},pay:150,ini:11,fim:19},
  sup:{nome:'Suporte técnico',local:'escr',req:{ti:2},pay:140,ini:9,fim:17},
  adm:{nome:'Assistente administrativo',local:'escr',req:{ti:3,at:2},pay:210,ini:9,fim:17},
  obra:{nome:'Ajudante de obra',local:'obra',req:{fo:3},pay:160,ini:7,fim:15},
  germ:{nome:'Gerente do mercado',local:'mercado',req:{at:2},pay:220,ini:8,fim:16,rep:70},
  chef:{nome:'Chef da lanchonete',local:'lanch',req:{co:3},pay:230,ini:11,fim:19,rep:70},
  anal:{nome:'Analista de sistemas',local:'escr',req:{ti:4},pay:300,ini:9,fim:17,rep:75},
  mest:{nome:'Mestre de obras',local:'obra',req:{fo:4},pay:250,ini:7,fim:15,rep:70},
  sonho:{nome:'Assistente de projetos',local:'escr',req:{},pay:260,ini:9,fim:17,hidden:1},
  // Keko: o primeiro emprego, o mais fácil e sem curso. Começa de atendente e sobe de cargo com experiência (3 turnos perfeitos por promoção)
  hmont:{nome:'Atendente da Keko Burguer',local:'hamb',req:{},pay:30,ini:10,fim:18,kit:'b',cargo:0},
  hchap:{nome:'Chapeiro(a) da Keko Burguer',local:'hamb',req:{},pay:45,ini:10,fim:18,kit:'b',cargo:1,hidden:1},
  hger:{nome:'Gerente da Keko Burguer',local:'hamb',req:{},pay:80,ini:10,fim:18,kit:'b',cargo:2,hidden:1},
  pajud:{nome:'Atendente da Keko Pizzas',local:'pizz',req:{},pay:30,ini:15,fim:23,kit:'p',cargo:0},
  pizz:{nome:'Pizzaiolo(a) da Keko Pizzas',local:'pizz',req:{},pay:45,ini:15,fim:23,kit:'p',cargo:1,hidden:1},
  pger:{nome:'Gerente da Keko Pizzas',local:'pizz',req:{},pay:80,ini:15,fim:23,kit:'p',cargo:2,hidden:1},
  padeiro:{nome:'Padeiro(a)',local:'pad',req:{co:1},pay:95,ini:5,fim:13},
  recep:{nome:'Recepcionista da academia',local:'acad',req:{at:1},pay:120,ini:14,fim:22},
  instr:{nome:'Instrutor(a) da academia',local:'acad',req:{fo:3},pay:190,ini:6,fim:14,rep:60,fase:3}
};
const PLACES={
  mercado:{n:'Mercado',x:645,y:262,open:[7,22]},
  lanch:{n:'Lanchonete',x:865,y:262,open:[10,23]},
  escr:{n:'Escritório',x:185,y:350,open:[8,18]},
  obra:{n:'Obra',x:730,y:350,open:[6,17]},
  hamb:{n:'Keko Burguer - Hamburgueria',x:1165,y:262,open:[10,22]},
  pizz:{n:'Keko Pizzas',x:1165,y:350,open:[15,23]},
  shop:{n:'Shopping',x:435,y:378,open:[10,22]}
};
/* mapa maior: afasta os grupos de lugares (casa | mercado/obra | Keko) */
const SX=x=>x<=500?x:x<970?x+350:x+700,SR=([x,y,w,h])=>[SX(x+w/2)-w/2,y,w,h];
for(const k in PLACES)PLACES[k].x=SX(PLACES[k].x);PLACES.shop.x=655;PLACES.hamb.y=158;
Object.assign(PLACES,{pad:{n:'Padaria',x:1595,y:262,open:[5,20],need:()=>cidF()>=1},acad:{n:'Academia',x:780,y:262,open:[6,22],need:()=>cidF()>=2},escola:{n:'Escola de cursos',x:1415,y:350,open:[6,23]}});
/* escola de cursos: pagos, com aula em horário marcado; terminando, +1 na habilidade e um certificado que libera uma vaga melhor */
const CURSOS={
  atd:{n:'Atendimento ao cliente',sk:'at',preco:90,dias:3,ini:19,fim:21,lib:'vend'},
  coz:{n:'Cozinha profissional',sk:'co',preco:140,dias:3,ini:19,fim:22,lib:'cozs'},
  ent:{n:'Entregas e moto',sk:'fo',preco:110,dias:2,ini:6,fim:8,lib:'entr'},
  adm:{n:'Administração',sk:'ti',preco:160,dias:4,ini:19,fim:22,lib:'aux'}
};
/* cozinhas de verdade: estações, receitas e pedidos */
const KIT={
  b:{nome:'Keko Burguer - Hamburgueria',loc:'hamb',rect:SR([980,40,410,92]),cook:7,burn:16,dl:65,ped:22,fin:'burger',it:'hambúrguer montado'},
  p:{nome:'Keko Pizzas',loc:'pizz',rect:SR([1000,462,330,98]),cook:9,burn:19,dl:75,ped:28,fin:'caixa',it:'pizza na caixa'}
};
// Keko Burguer: mesas do salão (coordenadas antigas, como o resto da Keko) e a portinha da cozinha (só pra quem está no turno)
const KEKO_MESAS=[[1020,192],[1092,192],[1250,192],[1322,192]];
const KEKO_GATE=SR([1332,130,50,12]),KEKO_B=SR([980,40,410,200]);
const PIZZ_GATE=SR([1140,455,50,12]),PIZZ_B=SR([1000,370,330,190]),PIZZ_MESAS=[[1045,410],[1100,410],[1235,405]],PIZZ_NPC_SEATS=[0,3,4];
const pizzSeats=()=>PIZZ_MESAS.flatMap(([x,y])=>[[SX(x)-26,y],[SX(x)+26,y]]);
const kekoSeats=()=>KEKO_MESAS.flatMap(([x,y])=>[[SX(x)-26,y],[SX(x)+26,y]]);
const KCARGO={b:['hmont','hchap','hger'],p:['pajud','pizz','pger']};
const ITEM={raw:'Carne crua',cooked:'Carne no ponto',burnt:'Carne queimada',burger:'Hambúrguer montado',massa:'Massa aberta',crua:'Pizza crua',assada:'Pizza assada',burntp:'Pizza queimada',caixa:'Pizza na caixa'};
const ST={
  carne:{take:'raw'},chapa:{cook:'raw',done:'cooked',burnt:'burnt'},mont:{from:'cooked',to:'burger'},
  massa:{take:'massa'},rech:{from:'massa',to:'crua'},forno:{cook:'crua',done:'assada',burnt:'burntp'},caixa:{from:'assada',to:'caixa'},
  moto:{},lixo:{}
};
const KSPOTS=[
  {kit:'b',st:'carne',n:'Carnes',x:1040,y:100},{kit:'b',st:'chapa',n:'Chapa',x:1110,y:100},{kit:'b',st:'mont',n:'Pão e montagem',x:1180,y:100},
  {kit:'b',st:'lixo',n:'Lixo',x:1296,y:104},{kit:'b',st:'moto',n:'Motoboy',x:1352,y:100},
  {kit:'p',st:'massa',n:'Massa',x:1040,y:500},{kit:'p',st:'rech',n:'Molho e queijo',x:1110,y:500},{kit:'p',st:'forno',n:'Forno',x:1190,y:500},
  {kit:'p',st:'caixa',n:'Caixas',x:1260,y:500},{kit:'p',st:'lixo',n:'Lixo',x:1024,y:484},{kit:'p',st:'moto',n:'Motoboy',x:1292,y:482}
].map(s=>({...s,x:SX(s.x),id:'k'+s.kit+s.st}));
/* prédios e praças no meio do caminho (já nas coordenadas do mapa novo) */
const DECOR=[
  {r:[560,395,190,150],shop:1},
  {r:[530,70,150,160],c:'#c9b6e4',h:3.4,t:'Residencial'},
  {r:[1330,60,160,170],c:'#9fc4d8',h:4.2,t:'Edifício Aurora',evo:1},
  {r:[1530,90,130,140],c:'#f0b98a',h:2.4,t:'Padaria',evo:1},
  {r:[1330,400,170,150],c:'#b8d39a',h:3,t:'Escola de cursos'}
];
const PARKS=[],PRACA=[1520,400,170,150],ACAD=[705,70,150,155];
/* ---------- lojas vivas: porta que abre, interior com funcionários e o dono lá dentro ----------
   r = retângulo do prédio (mapa novo) · side = lado da porta (S: porta embaixo, pra avenida; N: porta em cima) */
const LOJAS=[
  {k:'mercado',r:[880,40,230,200],side:'S',tipo:'mercado'},
  {k:'lanch',r:[1140,40,150,200],side:'S',tipo:'lanch'},
  {k:'pad',r:[1530,90,130,140],side:'S',tipo:'pad'},
  {k:'acad',r:[705,70,150,155],side:'S',tipo:'acad'},
  {k:'shop',r:[560,395,190,150],side:'N',tipo:'shop'},
  {k:'escola',r:[1330,400,170,150],side:'N',tipo:'escola'},
  {k:'escr',r:[60,370,250,190],side:'N',tipo:'escr'}
],LOJA={};
LOJAS.forEach(l=>{LOJA[l.k]=l;const [x0,y0,w,d]=l.r,S_=l.side==='S',X0=PLACES[l.k].x,D=d-16,xl=x0+8,xr=x0+w-8;
  const yv=v=>S_?y0+d-8-v:y0+8+v,rv=(x,a,bw,b)=>[x,Math.min(yv(a),yv(b)),bw,Math.abs(b-a)];
  const lado=l.tipo==='mercado'||l.tipo==='shop';   // caixa do lado da porta e prateleiras no fundo
  let cw,cx,cv;if(lado){cw=Math.min(76,xr-X0-36);cx=X0+30+cw/2;cv=40}else{cw=Math.min(110,w-70);cx=X0;cv=Math.round(D*.5)}
  cx=Math.max(xl+cw/2+4,Math.min(xr-cw/2-4,cx));
  Object.assign(l,{S_,X0,D,xl,xr,yv,rv,cw,cx,cv,ry:S_?0:Math.PI,wy:S_?y0+d-8:y0,counter:rv(cx-cw/2,cv,cw,cv+12),
    spot:{x:cx,y:yv(cv-16)},att:{x:cx,y:yv(cv+30)},own:{x:Math.max(xl+14,X0-58),y:yv(30)},on:()=>!PLACES[l.k].need||PLACES[l.k].need()});
  const ws=[[x0,y0,w,8],[x0,y0+d-8,w,8]];
  l.walls=[ws[S_?0:1],[x0,y0,8,d],[x0+w-8,y0,8,d],[x0,l.wy,X0-25-x0,8],[X0+25,l.wy,x0+w-X0-25,8],l.counter];
  l.door=[X0-25,l.wy,50,8];l.wallsD=[...l.walls,l.door];lojaWalls(l);
  PLACES[l.k].x=l.spot.x;PLACES[l.k].y=l.spot.y});
/* prateleiras do mercado e do shopping: cada parte tem os seus produtos; pega aqui, paga no caixa.
   x = centro · w = largura · v = distância da porta · d = fundura · sv = onde a pessoa fica */
const GOND={};{const pr=(l,k,n,cor,x,w,v,d,sv,it)=>(GOND[l]||(GOND[l]=[])).push({k,n,cor,x,w,v,d,sv,it}),M=LOJA.mercado,Z=LOJA.shop;
  pr('mercado','farm','Farmácia','#2f9a6a',M.X0-50,48,122,12,106,['ale','gri']);pr('mercado','pao','Padaria','#c9803a',M.X0,48,122,12,106,['pao']);pr('mercado','util','Utilidades','#4f6d8f',M.X0+50,48,122,12,106,['gs']);
  pr('mercado','cong','Congelados','#3f8fc4',M.X0-71,68,173,11,156,['mar']);pr('mercado','beb','Bebidas','#22988a',M.X0,68,173,11,156,['agua']);pr('mercado','horti','Hortifruti','#5b9a46',M.X0+71,68,173,11,156,['ing','feira']);
  pr('shop','roupa','Roupas','#8e63b0',Z.X0-20,70,78,10,61,['soc','esp','cas']);
  pr('shop','bike','Bicicletas','#e8573f',Z.X0-58,54,122,11,105,['bike']);pr('shop','pres','Presentes','#b04ad0',Z.X0,54,122,11,105,['pre','gr']);pr('shop','lan','Lanches','#c9803a',Z.X0+58,54,122,11,105,['cafe','sorv'])}
const lojaAberta=l=>{const o=PLACES[l.k].open,h=hourOf(S.t);return h>=o[0]&&h<o[1]&&vivaAb(l.k)};
const STOPS=[{n:'Casa',x:320,y:268},{n:'Shopping',x:600,y:345},{n:'Mercado',x:940,y:268},{n:'Obra · Lanchonete',x:1165,y:345},{n:'Praça',x:1600,y:345},{n:'Keko',x:1790,y:268},{n:'Rodoviária',x:2000,y:345}];
const SPOTS=[
  {id:'gel',n:'Geladeira',x:68,y:100},{id:'fog',n:'Fogão',x:113,y:100},{id:'fil',n:'Filtro',x:162,y:95},
  {id:'pc',n:'Computador',x:350,y:95},{id:'cama',n:'Cama',x:342,y:196},{id:'contas',n:'Contas',x:72,y:195},{id:'limp',n:'Vassoura',x:60,y:140,need:()=>S.casa.moveis.includes('vassoura')},{id:'banho',n:'Chuveiro',x:232,y:92,need:()=>S.casa.moveis.includes('chuveiro')},{id:'sofa',n:'Sofá',x:128,y:200,need:()=>S.casa.moveis.includes('sofa')},
  {id:'porta',get n(){return S.porta?.aberta?'Fechar a porta':'Abrir a porta'},x:225,y:246},
  {id:'chave',get n(){return S.chave==='casa'?'Pegar a chave':'Chaveiro'},x:278,y:228},
  {id:'berco',n:'Berço',x:270,y:95,need:()=>!!S.bebe},{id:'pet',get n(){return S.pet?'Pote do '+S.pet.nome:'Pet'},x:280,y:140,need:()=>!!S.pet},{id:'rodov',get n(){return S.city>=2?'Imobiliária':'Rodoviária'},x:2072,y:350},
  ...['mercado','lanch','escr','obra','hamb','pizz','pad','acad','shop','escola'].map(k=>({id:'chefe:'+k,need:PLACES[k].need,get n(){return 'Falar com '+BOSS[k].n},get x(){return bossPos(k).x},get y(){return bossPos(k).y}})),
  ...STOPS.map((s,k)=>({id:'bus'+k,get n(){return busHere(k)>=0?'Entrar no ônibus · R$ 5':'Ponto de ônibus · '+s.n},x:s.x,y:s.y})),
  ...Object.entries(PLACES).map(([id,p])=>({id,get n(){return GOND[id]?(S.players||[]).some(q=>q.cesta?.l===id)?'Caixa · pagar a cesta':'Caixa · '+p.n:p.n},x:p.x,y:p.y,need:p.need})),...KSPOTS,
  ...Object.entries(GOND).flatMap(([l,a])=>a.map(s=>({id:'pr:'+l+':'+s.k,n:'Prateleira · '+s.n,x:s.x,y:LOJA[l].yv(s.sv)})))
];
const SOLID=[...[[30,30,370,8],[30,30,8,220],[392,30,8,220],[30,242,170,8],[250,242,150,8],[560,370,340,200],
  [980,40,410,8],[980,40,8,200],[1382,40,8,200],[980,232,160,8],[1190,232,200,8],[1008,48,314,30],[988,130,342,12],...KEKO_MESAS.map(([x,y])=>[x-13,y-13,26,26]),
  [1000,370,140,8],[1190,370,140,8],[1000,370,8,190],[1322,370,8,190],[1000,552,330,8],[1008,520,314,32],[1008,455,132,12],[1190,455,132,12],[1279,428,22,18],...PIZZ_MESAS.map(([x,y])=>[x-13,y-13,26,26])].map(SR),...DECOR.filter(d=>!LOJAS.some(l=>l.r[0]===d.r[0]&&l.r[1]===d.r[1])).map(d=>d.r)];
const TREES=[[505,250],[775,255],[30,330],[330,550],[520,560],[935,350],[20,580],[420,250],[950,590],[1380,252],[1385,590],[975,585]];
const inRect=(p,[x,y,w,h])=>p.x>x&&p.x<x+w&&p.y>y&&p.y<y+h;
const onFloor=(x,y)=>(x>30&&x<400&&y>30&&y<250)||(x>1700&&x<2030&&((y>40&&y<240)||(y>370&&y<560)));
const payTxt=j=>j.kit?`${money(j.pay)} fixo + ${money(KIT[j.kit].ped)} por pedido entregue`:`${money(j.pay)} por turno`;
const mkKit=()=>({ord:[],slots:[],next:2,n:0,done:0,lost:0,away:0});
const VIEW={split:true};
const KEYS=[
  {u:['KeyW'],d:['KeyS'],l:['KeyA'],r:['KeyD'],a:['KeyE'],b:['KeyQ'],c:['KeyC'],ka:'E',kc:'C'},
  {u:['ArrowUp'],d:['ArrowDown'],l:['ArrowLeft'],r:['ArrowRight'],a:['Enter','NumpadEnter'],b:['ShiftRight','Backspace'],c:['Period','NumpadDecimal'],ka:'Enter',kc:'.'}
];
const DEF={
  casal:[{name:'Lucas',sex:'m',form:'est'},{name:'Ana',sex:'f',form:'atd'}],
  amigos:[{name:'Davi',sex:'m',form:'ti'},{name:'Caio',sex:'m',form:'coz'}]
};
const LOOK=[{shirt:'#e8573f',skin:'#c98d62',hair:'#3b2416'},{shirt:'#22988a',skin:'#f1c7a0',hair:'#1c1410'}];
const PAI={shirt:'#6f7d8c',skin:'#d9a982',hair:'#9b9b9b',sex:'m'},MAE={shirt:'#b27aa0',skin:'#e0b38f',hair:'#7a6a6a',sex:'f'},TIA={shirt:'#c9824a',skin:'#b98058',hair:'#4a3a3a',sex:'f'};

let S={screen:'menu',mode:'casal',setup:JSON.parse(JSON.stringify(DEF.casal)),slide:0,fast:false};
const UI={pan:[null,null],toasts:[],keys:new Set(),hudT:0,npc:[null,null]};
const CUT={t:0,line:0,lt:0,leave:0,shown:'',skip:[0,0]};

const hourOf=t=>(t%1440)/60, dayOf=t=>Math.floor(t/1440)+1;
// ritmo do relógio agora: no turno da cozinha, 1 hora = 20 s; todos dormindo, mais rápido; no resto, igual de dia e de noite
const clockK=()=>clockB()*diaK();
// quanto o relógio anda a mais que o resto do jogo (que segue o ritmo de clockB)
function diaK(){const ps=S.players||[];if(ps.some(p=>p.turno?.in))return RITMO.cozinhaRapido;if(ps.length&&ps.every(p=>p.busy?.k==='sono'))return 1;
  const h=hourOf(S.t);return h>=6&&h<20?RITMO.diaRapido:RITMO.diaRapido/RITMO.noiteLenta}
function clockB(){const ps=S.players||[];if(ps.some(p=>p.turno?.in))return .25;
  if(ps.length&&ps.every(p=>p.busy?.k==='sono'))return RITMO.sonoRapido;
  const h=hourOf(S.t);return h>=20||h<6?RITMO.noiteLenta:1}
const clock=t=>{const m=Math.floor(t%1440);return `Dia ${dayOf(t)}, ${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`};
const left=m=>{m=Math.max(0,m);const d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?`${d}d ${h}h`:`${h}h ${Math.floor(m%60)}min`};
const money=v=>(v<0?'-':'')+'R$ '+Math.abs(Math.round(v)).toLocaleString('pt-BR');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,k)=>a+(b-a)*clamp(k,0,1);
const ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};
const gx=(sex,m,f)=>sex==='f'?f:m;

/* ---------- trilha (Web Audio, gerada na hora) ---------- */
const AU={ctx:null,out:null,bus:null,timer:0,on:true,next:0,bar:0,prog:null};
const PROG={casal:[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],amigos:[[52,55,59],[48,52,55],[55,59,62],[50,54,57]]};
const hz=m=>440*2**((m-69)/12);
function audioInit(){
  if(AU.ctx)return true;
  try{
    const x=new (window.AudioContext||window.webkitAudioContext)();AU.ctx=x;
    AU.out=x.createGain();AU.out.gain.value=0;AU.out.connect(x.destination);
    AU.bus=x.createGain();AU.bus.connect(AU.out);
    const d=x.createDelay(1),fb=x.createGain(),wet=x.createGain();d.delayTime.value=.33;fb.gain.value=.35;wet.gain.value=.3;
    AU.bus.connect(d);d.connect(fb);fb.connect(d);d.connect(wet);wet.connect(AU.out);
    return true;
  }catch(e){AU.ctx=null;return false}
}
function note(m,t,dur,vol,type){
  const x=AU.ctx,o=x.createOscillator(),g=x.createGain();o.type=type||'triangle';o.frequency.value=hz(m);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
  o.connect(g);g.connect(AU.bus);o.start(t);o.stop(t+dur+.05);
}
function pad(ch,t,dur){
  const x=AU.ctx,f=x.createBiquadFilter(),g=x.createGain();f.type='lowpass';f.frequency.value=900;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+1);g.gain.setValueAtTime(.045,t+dur-.5);g.gain.linearRampToValueAtTime(0,t+dur+.4);
  f.connect(g);g.connect(AU.bus);
  ch.forEach(m=>[-7,7].forEach(dt=>{const o=x.createOscillator();o.type='sawtooth';o.frequency.value=hz(m);o.detune.value=dt;o.connect(f);o.start(t);o.stop(t+dur+.5)}));
}
function sched(){
  const x=AU.ctx;if(!x||!AU.prog)return;const BAR=3.2;
  while(AU.next<x.currentTime+.8){
    const t=AU.next,ch=AU.prog[AU.bar%4];
    pad(ch,t,BAR);note(ch[0]-12,t,BAR,.12,'sine');
    [0,1,2,3,2,1,2,3].forEach((k,i)=>note((k===3?ch[0]+12:ch[k])+12,t+i*BAR/8,1.6,i===0?.085:.055));
    if(AU.bar%2===1)note(ch[2]+24,t+BAR*.5,2.4,.045,'sine');
    AU.next+=BAR;AU.bar++;
  }
}
function musicStart(mode){
  if(!audioInit())return;
  try{AU.ctx.resume()}catch(e){}
  const now=AU.ctx.currentTime;AU.prog=PROG[mode];AU.bar=0;AU.next=now+.15;
  AU.out.gain.cancelScheduledValues(now);AU.out.gain.setValueAtTime(0,now);AU.out.gain.linearRampToValueAtTime(AU.on?VOL.mus:0,now+2);fxReady();
  clearInterval(AU.timer);AU.timer=setInterval(sched,150);
}
function musicStop(){
  if(!AU.ctx||!AU.timer)return;const now=AU.ctx.currentTime,id=AU.timer;
  AU.out.gain.cancelScheduledValues(now);AU.out.gain.setValueAtTime(AU.out.gain.value,now);AU.out.gain.linearRampToValueAtTime(0,now+2.5);
  setTimeout(()=>{if(AU.timer===id){clearInterval(id);AU.timer=0}},2700);
}
function chime(sad){
  if(!AU.ctx||!AU.on)return;
  try{const x=AU.ctx,t=x.currentTime;(sad?[57,60,64]:[60,64,67]).forEach((m,i)=>{const o=x.createOscillator(),g=x.createGain();o.type='sine';o.frequency.value=hz(m+12);
    g.gain.setValueAtTime(0,t+i*.12);g.gain.linearRampToValueAtTime(.12,t+i*.12+.02);g.gain.exponentialRampToValueAtTime(.001,t+i*.12+1.4);o.connect(g);g.connect(x.destination);o.start(t+i*.12);o.stop(t+i*.12+1.5)})}catch(e){}
}
$('cmute').addEventListener('click',()=>{
  AU.on=!AU.on;applyVol();
});

/* ---------- menu ---------- */
const fopts=Object.entries(FORM).map(([k,f])=>`<option value="${k}">${f.n}</option>`).join('');
$('f0').innerHTML=fopts;$('f1').innerHTML=fopts;
function syncMenu(){syncSaveUI();
  document.querySelectorAll('.mode').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===S.mode));
  document.querySelectorAll('.sx').forEach(l=>l.hidden=S.mode==='casal');
  $('fast').checked=!!S.fast;$('cfast').checked=!!S.cfast;
  [0,1].forEach(i=>{const s=S.setup[i];$('n'+i).value=s.name;$('f'+i).value=s.form;$('x'+i).value=s.sex;renderCust(i);
    $('d'+i).textContent=Object.entries(FORM[s.form].s).filter(([,v])=>v).map(([k,v])=>`${SK[k]} ${v}`).join(' · ');});
}
document.querySelectorAll('.mode').forEach(b=>b.addEventListener('click',()=>{S.mode=b.dataset.m;S.setup=JSON.parse(JSON.stringify(DEF[S.mode]));syncMenu()}));
[0,1].forEach(i=>{
  $('n'+i).addEventListener('input',e=>S.setup[i].name=e.target.value);
  $('f'+i).addEventListener('change',e=>{S.setup[i].form=e.target.value;syncMenu()});
  $('x'+i).addEventListener('change',e=>S.setup[i].sex=e.target.value);
});
$('fast').addEventListener('change',e=>S.fast=e.target.checked);$('cfast').addEventListener('change',e=>S.cfast=e.target.checked);
$('go').addEventListener('click',()=>{
  S.setup.forEach((s,i)=>s.name=(s.name||'').trim()||DEF[S.mode][i].name);
  if(S.mode==='casal'&&!S.sexLivre){S.setup[0].sex=DEF.casal[0].sex;S.setup[1].sex=DEF.casal[1].sex}
  S.screen='cut';CUT.skip=[0,0];goScene(0);musicStart(S.mode);show();
});

/* ---------- personalização ---------- */
const SWATCH={shirt:['#e8573f','#22988a','#3d6fd1','#8e63b0','#f2b134','#2f7a3e','#e86fa1','#3a3a48'],
  hair:['#1c1410','#3b2416','#7a4a22','#c98a3a','#e8d08a','#b0412a','#7d7d86'],
  skin:['#f6d2b5','#f1c7a0','#d9a07a','#c98d62','#9a6440','#6e4429']};
const SWN={shirt:'Roupa',hair:'Cabelo',skin:'Pele'};
const lookOf=i=>{const s=S.setup[i],L=LOOK[i];return {shirt:s.shirt||L.shirt,hair:s.hair||L.hair,skin:s.skin||L.skin,sex:S.mode==='casal'&&!S.sexLivre?DEF.casal[i].sex:s.sex}};
function renderCust(i){
  const L=lookOf(i);
  $('cu'+i).innerHTML=Object.keys(SWATCH).map(k=>`<div class="row2"><span>${SWN[k]}</span>${SWATCH[k].map(c=>`<button class="sw" data-i="${i}" data-k="${k}" data-v="${c}" style="background:${c}" aria-label="${SWN[k]} ${c}" aria-pressed="${L[k]===c}"></button>`).join('')}</div>`).join('')+
    `<div class="row2"><button class="pill dice" data-dice="${i}">Sortear visual</button></div>`;
  document.documentElement.style.setProperty('--p'+i,L.shirt);
}
$('select').addEventListener('click',e=>{
  const b=e.target.closest('.sw');if(b){const s=S.setup[+b.dataset.i];s[b.dataset.k]=b.dataset.v;renderCust(+b.dataset.i);return}
  const d=e.target.closest('[data-dice]');if(d){const i=+d.dataset.dice,s=S.setup[i];for(const k in SWATCH)s[k]=SWATCH[k][Math.floor(Math.random()*SWATCH[k].length)];
    if(M.ch[i])M.ch[i].jump=1;renderCust(i)}
});

/* ---------- tela de início 3D ---------- */
const M={ok:false,fail:false,view:'title',t:0,ch:[null,null],key:['',''],cam:null,cp:null};
PROG.menu=[[60,64,67],[57,60,64],[53,57,60],[55,59,62]];
function blip(f=660){if(!AU.ctx||!AU.on)return;try{const x=AU.ctx,t=x.currentTime,o=x.createOscillator(),g=x.createGain();o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.5,t+.08);
  g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g);g.connect(x.destination);o.start(t);o.stop(t+.16)}catch(e){}}
function menuMusic(){if(S.screen==='menu'&&!AU.timer)musicStart('menu')}
$('menu').addEventListener('pointerdown',menuMusic);
$('menu').addEventListener('click',e=>{if(e.target.closest('button'))blip(e.target.closest('.sw')?880:600)});
setTimeout(()=>{volBox($('vol0'));volBox($('vol1'));applyVol()});
addEventListener('keydown',e=>{if(e.code==='KeyM'&&S.screen!=='menu'&&!/INPUT|SELECT/.test(document.activeElement?.tagName)){AU.on=!AU.on;applyVol()}});
function menuView(v){
  if(M.view===v)return;const from=$(M.view),to=$(v);
  from.classList.add('out');M.view=v;$('mstage').classList.toggle('sel',v==='select');
  setTimeout(()=>{from.hidden=true;from.classList.remove('out');to.hidden=false;if(v==='select'&&NET.role!=='host')$('n0').focus({preventScroll:true})},330);
}
$('play').addEventListener('click',()=>{menuMusic();menuView('select')});
$('back').addEventListener('click',()=>menuView('title'));
function menuInit(){
  if(M.ok||M.fail)return M.ok;
  try{
    const T=THREE,R=new T.WebGLRenderer({canvas:$('m3d'),antialias:true,alpha:true});
    R.setPixelRatio(Math.min(1.75,devicePixelRatio||1));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
    const sc=new T.Scene();sc.fog=new T.Fog('#e79a86',22,48);M.R=R;M.sc=sc;
    const m=(c,o)=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:.8},o||{}));
    const put=(geo,mm,x,y,z,sh=true)=>{const me=new T.Mesh(geo,mm);me.position.set(x,y,z);me.castShadow=sh;me.receiveShadow=true;sc.add(me);return me};
    sc.add(new T.HemisphereLight('#ffe6cc','#6b5a8f',.75));
    const sun=new T.DirectionalLight('#ffd2a0',1.15);sun.position.set(-7,11,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:40});sun.shadow.bias=-.0008;sc.add(sun);
    // ilha flutuante
    put(new T.CylinderGeometry(9,9,.3,56),m('#8fcf6a'),0,-.15,0);
    put(new T.CylinderGeometry(9,6.2,1.8,56),m('#a8714a'),0,-1.2,0,false);
    put(new T.CylinderGeometry(6.2,2.5,1.6,40),m('#8a5a3c'),0,-2.9,0,false);
    put(new T.BoxGeometry(1.2,.02,4.2),m('#ead6ae'),0,.01,-.1,false);
    // casa
    put(new T.BoxGeometry(4.6,2.4,3),m('#f6ead8'),0,1.2,-3.6);
    const roof=put(new T.ConeGeometry(3.6,1.7,4,1),m('#e8573f'),0,3.25,-3.6);roof.rotation.y=Math.PI/4;roof.scale.set(1,1,.72);
    put(new T.BoxGeometry(.5,1,.5),m('#b4523b'),1.3,3.6,-3.9);
    put(new T.BoxGeometry(.9,1.4,.08),m('#9a5f3a'),0,.7,-2.08);
    const win=m('#ffe0a0',{emissive:'#ffc46b',emissiveIntensity:.9});
    put(new T.BoxGeometry(.8,.7,.08),win,-1.4,1.4,-2.08,false);put(new T.BoxGeometry(.8,.7,.08),win,1.4,1.4,-2.08,false);
    put(new T.BoxGeometry(5,.1,.4),m('#8a5a44'),0,2.42,-2.1);
    // árvores, caixas da mudança e poste
    const tree=(x,z,s)=>{put(new T.CylinderGeometry(.14*s,.2*s,1.2*s,8),m('#7a5236'),x,.6*s,z);
      put(new T.IcosahedronGeometry(.95*s,0),m('#5b9a46',{flatShading:true}),x,1.75*s,z);put(new T.IcosahedronGeometry(.6*s,0),m('#7cbc5a',{flatShading:true}),x-.25*s,2.3*s,z+.2*s)};
    tree(-4.8,-2,1.2);tree(5.2,-2.6,1.35);tree(4.6,2.8,.8);tree(-5.6,2.4,.9);
    const cx=m('#c9a06b');put(new T.BoxGeometry(.9,.7,.7),cx,2.6,.35,-1.1);put(new T.BoxGeometry(.8,.6,.6),cx,2.75,1,-1.05).rotation.y=.3;put(new T.BoxGeometry(.7,.6,.6),cx,3.4,.3,-.5).rotation.y=-.4;
    put(new T.CylinderGeometry(.06,.08,3,8),m('#2b2b33'),-3.2,1.5,.8);M.bulb=put(new T.SphereGeometry(.2,14,10),m('#fff1c4',{emissive:'#ffcf7a',emissiveIntensity:1.2}),-3.2,3.1,.8,false);
    const pl=new T.PointLight('#ffc27a',.8,9,1.6);pl.position.set(-3.2,2.8,.8);sc.add(pl);
    // pedestais
    M.ped=[-1.15,1.15].map((x,i)=>{put(new T.CylinderGeometry(.85,.95,.22,36),m('#fff6ea'),x,.11,.9);
      const r=put(new T.TorusGeometry(.9,.05,8,48),m(LOOK[i].shirt,{emissive:LOOK[i].shirt,emissiveIntensity:.6}),x,.22,.9,false);r.rotation.x=Math.PI/2;return r});
    // nuvens e vaga-lumes
    M.clouds=[[-7,7,-8],[6,8,-10],[0,9.5,-14],[10,6.5,-4]].map(([x,y,z],k)=>{const g=new T.Group(),cm=m('#fff',{roughness:1});
      [[0,0,0,1.3],[1.2,.1,0,1],[-1.2,-.1,.2,.95],[.4,.6,0,.9]].forEach(([a,b,c,r])=>{const s=new T.Mesh(new T.SphereGeometry(r,14,10),cm);s.position.set(a,b,c);g.add(s)});
      g.position.set(x,y,z);g.scale.set(1,.7,.8);sc.add(g);return {g,x,k}});
    const N=70,pos=new Float32Array(N*3);for(let k=0;k<N;k++){pos[k*3]=(Math.random()-.5)*16;pos[k*3+1]=.4+Math.random()*4;pos[k*3+2]=(Math.random()-.5)*10}
    const fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(pos,3));
    M.ff=new T.Points(fg,new T.PointsMaterial({color:'#fff2b0',size:.09,transparent:true,opacity:.9,depthWrite:false}));sc.add(M.ff);
    M.cam=new T.PerspectiveCamera(34,1.6,.1,120);M.cp=new T.Vector3(0,4,12);M.tg=new T.Vector3(0,1.4,-1);
    M.ok=true;
  }catch(e){M.fail=true;console.error(e)}
  return M.ok;
}
function menuChars(){
  [0,1].forEach(i=>{const L=lookOf(i),k=L.shirt+L.hair+L.skin+L.sex;if(M.key[i]===k&&M.ch[i])return;
    const old=M.ch[i];if(old)M.sc.remove(old.g);const c=makeChar(L,M.sc);c.g.position.set(i?1.15:-1.15,.22,.9);c.rot=old?.rot||0;c.jump=old?1:0;M.ch[i]=c;M.key[i]=k;
    M.ped[i].material.color.set(L.shirt);M.ped[i].material.emissive.set(L.shirt)});
}
const _mv={};
function menuFrame(dt){
  if(!menuInit())return;
  const cv2=$('m3d'),st=$('mstage');
  if(M.view==='select'&&innerWidth<=820){const r=st.querySelector('.spacer').getBoundingClientRect(),s=st.getBoundingClientRect();cv2.style.top=(r.top-s.top-20)+'px';cv2.style.height=(r.height+40)+'px';cv2.style.bottom='auto'}
  else{cv2.style.top='';cv2.style.height='';cv2.style.bottom=''}
  const w=cv2.clientWidth,h=cv2.clientHeight;if(!w||!h)return;
  if(M.w!==w||M.h!==h){M.R.setSize(w,h,false);M.w=w;M.h=h}
  M.t+=dt;const t=M.t,sel=M.view==='select';
  menuChars();
  // câmera
  const a=Math.sin(t*.13)*.45;
  const want=sel?_mv.a||(_mv.a=new THREE.Vector3()):_mv.b||(_mv.b=new THREE.Vector3());
  if(sel)want.set(Math.sin(t*.2)*.3,2.6,w<820?7.2:9.6);else want.set(Math.sin(a)*12.5,4.3,Math.cos(a)*12.5);
  const tw=sel?(_mv.c||(_mv.c=new THREE.Vector3())).set(0,1.2,.9):(_mv.d||(_mv.d=new THREE.Vector3())).set(0,1.5,-1);
  const k=1-Math.exp(-dt*2.2);M.cp.lerp(want,k);M.tg.lerp(tw,k);
  M.cam.aspect=w/h;
  const off=!sel&&w>820?-w*.22:0;M.off=(M.off??off)+(off-(M.off??off))*k;
  if(Math.abs(M.off)>.5)M.cam.setViewOffset(w,h,M.off,0,w,h);else M.cam.clearViewOffset();
  M.cam.updateProjectionMatrix();M.cam.position.copy(M.cp);M.cam.lookAt(M.tg);
  // personagens
  M.ch.forEach((c,i)=>{if(!c)return;
    c.jump=Math.max(0,(c.jump||0)-dt*2);const j=Math.sin((1-c.jump)*Math.PI)*(c.jump>0?.5:0);
    c.g.position.y=.22+j+Math.sin(t*2.2+i)*.015;
    if(sel){c.rot+=dt*.7;c.g.rotation.y=Math.sin(c.rot)*.9}else{c.g.rotation.y+=(0-c.g.rotation.y)*k;c.rot=0}
    const wave=!sel&&((t+i*2.5)%6)<1.6;
    c.armR.rotation.z=wave?2.5+Math.sin(t*12)*.35:(c.armR.rotation.z*.85);c.armR.rotation.x=0;
    c.armL.rotation.x=Math.sin(t*2.2+i)*.08;c.legL.rotation.x=c.legR.rotation.x=0});
  M.clouds.forEach(c=>{c.g.position.x=c.x+Math.sin(t*.05+c.k)*2});
  const fp=M.ff.geometry.attributes.position;for(let q=0;q<fp.count;q++)fp.array[q*3+1]+=Math.sin(t*1.3+q)*.003;fp.needsUpdate=true;M.ff.material.opacity=.5+.4*Math.sin(t*2);
  M.R.render(M.sc,M.cam);
  // nomes sobre os personagens
  [0,1].forEach(i=>{const el=$('mtag'+i),c=M.ch[i];if(!sel||!c){el.style.display='none';return}
    const v=(_mv['v'+i]||(_mv['v'+i]=new THREE.Vector3())).set(c.g.position.x,c.g.position.y+2.25,c.g.position.z).project(M.cam);
    const x=(v.x+1)/2*w+cv2.offsetLeft,y=(1-v.y)/2*h+cv2.offsetTop-34;
    el.style.display='block';el.style.left=x+'px';el.style.top=y+'px';el.style.background=lookOf(i).shirt;el.textContent=(S.setup[i].name||'').trim()||DEF[S.mode][i].name});
}

/* ---------- desenho 2D (abertura e eventos) ---------- */
function drawChar(c,x,y,L,dir,ph,s=1){
  c.save();c.translate(x,y);c.scale(s,s);
  c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(0,10,10,4,0,0,7);c.fill();
  const sw=Math.sin(ph)*3;c.fillStyle='#3a3340';c.fillRect(-6,1,4,9+sw);c.fillRect(2,1,4,9-sw);
  if(L.sex==='f'){c.fillStyle=L.hair;c.beginPath();c.ellipse(0,-13,10,12,0,0,7);c.fill()}
  c.fillStyle=L.shirt;c.beginPath();c.roundRect(-8,-8,16,13,4);c.fill();
  c.fillStyle=L.skin;c.beginPath();c.arc(0,-17,8,0,7);c.fill();
  c.fillStyle=L.hair;
  if(dir==='up'){c.beginPath();c.arc(0,-17,8.6,0,7);c.fill()}
  else{c.beginPath();c.arc(0,-18,8.6,Math.PI*1.02,Math.PI*1.98);c.fill();
    const ex=dir==='l'?-3:dir==='r'?3:0;c.fillStyle='#2a1d17';c.fillRect(ex-4,-18,2,2.6);c.fillRect(ex+2,-18,2,2.6)}
  c.restore();
}
function lbl(c,t,x,y,size=13,col='#2a1d17'){c.font=`800 ${size}px Nunito,sans-serif`;c.textAlign='center';c.fillStyle=col;c.fillText(t,x,y)}
function fill(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
function grad(c,stops,y0=0,y1=CH){const g=c.createLinearGradient(0,y0,0,y1);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
function sky(c,stops,w=CW,h=CH){c.fillStyle=grad(c,stops,0,h);c.fillRect(0,0,w,h)}
function glow(c,x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function stars(c,t,n=70,h=230,w=CW){for(let i=0;i<n;i++){const x=(i*137.5)%w,y=(i*71.3)%h,a=.35+.35*Math.sin(t*2+i);c.fillStyle=`rgba(255,255,255,${a})`;c.fillRect(x,y,2,2)}}
function moon(c,x,y,r){glow(c,x,y,r*4,'rgba(255,240,200,.22)');c.fillStyle='#f6eccb';c.beginPath();c.arc(x,y,r,0,7);c.fill()}
function rain(c,t,n=160,a=.35,w=CW,h=CH){c.strokeStyle=`rgba(190,210,255,${a})`;c.lineWidth=1.5;c.beginPath();
  for(let i=0;i<n;i++){const x=((i*97.3)+t*60)%(w+40)-20,y=((i*376.1)+t*700)%(h+40)-20;c.moveTo(x,y);c.lineTo(x-5,y+16)}c.stroke()}
function city(c,col,base=320,lit=.7){for(let i=0;i<15;i++){const x=i*68-10,h=60+((i*53)%95);fill(c,col,x,base-h,62,h);
  for(let wy=base-h+10;wy<base-12;wy+=16)for(let wx=x+8;wx<x+56;wx+=14)if((i*7+wx*3+wy)%5===0)fill(c,`rgba(255,214,120,${lit})`,wx,wy,6,8)}}
function box(c,x,y,w,h){fill(c,'#c9a06b',x,y,w,h);fill(c,'#a77f4c',x,y+h*.3,w,4);fill(c,'#e8d3a8',x+w/2-5,y,10,h*.3)}
function heart(c,x,y,s,a){if(a<=0)return;c.save();c.globalAlpha=clamp(a,0,1);c.fillStyle='#ff6b81';c.font=`${s}px sans-serif`;c.textAlign='center';c.fillText('♥',x,y);c.restore()}
function phoneGlow(c,x,y){glow(c,x,y,46,'rgba(130,200,255,.5)');fill(c,'#cfeeff',x-4,y-7,8,13)}
function tears(c,x,y,t){for(let k=0;k<2;k++){const p=(t*.9+k*.5)%1;fill(c,`rgba(150,200,255,${1-p})`,x+k*12,y+p*26,2.5,5)}}
function say(c,x,y,txt,a){if(a<=0)return;c.save();c.globalAlpha=clamp(a,0,1);c.font='800 18px Nunito,sans-serif';const w=c.measureText(txt).width+26;
  const bx=clamp(x-w/2,8,CW-w-8);c.fillStyle='#fffaf3';c.beginPath();c.roundRect(bx,y-24,w,38,14);c.fill();
  c.beginPath();c.moveTo(x-8,y+13);c.lineTo(x+4,y+28);c.lineTo(x+10,y+13);c.fill();c.fillStyle='#2a1d17';c.textAlign='left';c.fillText(txt,bx+13,y+2);c.restore()}
function room(c,wall,floor,fy=310,x=0,w=CW){fill(c,wall,x,0,w,fy);fill(c,floor,x,fy,w,CH-fy);fill(c,'rgba(0,0,0,.18)',x,fy,w,4)}
function windowNight(c,x,y,w,h,t,rainy){
  fill(c,'#1a1410',x-6,y-6,w+12,h+12);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  c.fillStyle=grad(c,['#0d1430','#27305a'],y,y+h);c.fillRect(x,y,w,h);
  for(let i=0;i<14;i++)fill(c,'rgba(255,255,255,.6)',x+(i*37)%w,y+(i*23)%(h*.5),2,2);
  moon(c,x+w*.75,y+h*.25,10);
  for(let i=0;i<6;i++){const bx=x+i*w/6,bh=h*.25+((i*31)%(h*.35));fill(c,'#141a30',bx,y+h-bh,w/6-4,bh);
    for(let wy=y+h-bh+6;wy<y+h-6;wy+=12)if((i+wy)%3===0)fill(c,'rgba(255,214,120,.7)',bx+6,wy,5,6)}
  if(rainy)rain(c,t,90,.55);
  c.restore();fill(c,'#1a1410',x+w/2-2,y,4,h);fill(c,'#1a1410',x,y+h/2-2,w,4);
}
function lamp(c,x,y,t,amt=.36){const f=.85+.15*Math.sin(t*9)*Math.sin(t*3.3);glow(c,x,y-30,300,`rgba(255,190,110,${amt*f})`);
  fill(c,'#3a2c24',x-10,y-4,20,6);fill(c,'#3a2c24',x-2,y-34,4,30);c.fillStyle='#f0d9a8';c.beginPath();c.moveTo(x-16,y-34);c.lineTo(x+16,y-34);c.lineTo(x+10,y-54);c.lineTo(x-10,y-54);c.fill()}
const looks=()=>S.setup.map((s,i)=>lookOf(i));
const names=()=>S.setup.map(s=>s.name);

/* ---------- abertura: cenas ---------- */
function scBanco(c,t){
  sky(c,['#10163a','#2b2a5c','#5b3d6e']);stars(c,t,80);moon(c,800,80,24);city(c,'#151a30');
  fill(c,'#18231f',0,320,CW,100);
  fill(c,'#2b2b33',246,140,7,185);fill(c,'#2b2b33',236,134,34,10);glow(c,253,150,260,'rgba(255,205,130,.3)');
  c.fillStyle='rgba(255,215,150,.09)';c.beginPath();c.moveTo(240,146);c.lineTo(110,330);c.lineTo(400,330);c.lineTo(266,146);c.fill();
  fill(c,'#5a4032',400,262,200,10);
  const L=looks(),k=ease((t-2)/3);
  drawChar(c,lerp(462,484,k),282,L[0],'d',0,3);drawChar(c,lerp(548,522,k),282,L[1],'d',0,3);
  fill(c,'#6b4b3a',400,294,200,12);fill(c,'#3e2c22',412,306,8,24);fill(c,'#3e2c22',580,306,8,24);
  for(let i=0;i<3;i++){const p=(t*.35+i/3)%1;if(t>3)heart(c,503+Math.sin(p*6+i)*12,215-p*90,20,(1-p)*ease(t-3))}
}
function scQuartos(c,t){
  const L=looks(),N=names(),h=CW/2;
  room(c,'#2e2547','#3a2f52',310,0,h);room(c,'#1f3247','#2a3f56',310,h,h);
  windowNight(c,50,70,110,90,t);windowNight(c,h+330,70,100,90,t);
  fill(c,'#d9d2c3',150,276,170,36);fill(c,L[0].shirt,200,270,120,26);
  fill(c,'#8e7fae',60,240,70,70);fill(c,'#d9d2c3',60,236,70,10);
  fill(c,'#d9d2c3',h+40,276,170,36);fill(c,L[1].shirt,h+40,270,120,26);
  drawChar(c,370,282,L[0],'d',0,3);phoneGlow(c,374,286);
  drawChar(c,h+280,282,L[1],'d',0,3);phoneGlow(c,h+284,286);
  fill(c,'#0d0a08',h-4,0,8,CH);
  const p=(t%2.6)/2.6;heart(c,lerp(380,h+270,p),250-Math.sin(p*Math.PI)*90,26,Math.sin(p*Math.PI));
  lbl(c,'casa dos pais de '+N[0],h/2,36,15,'rgba(255,255,255,.7)');lbl(c,'casa dos pais de '+N[1],h+h/2,36,15,'rgba(255,255,255,.7)');
}
function scJantar(c,t){
  room(c,'#ecd9b6','#b9875a',300);
  fill(c,'#8a6a4a',80,60,160,120);fill(c,'#bfe3f5',88,68,144,104);glow(c,160,120,160,'rgba(255,240,190,.35)');
  fill(c,'#7a5a3a',720,90,60,70);fill(c,'#d9c3a0',726,96,48,58);fill(c,'#7a5a3a',800,110,50,50);fill(c,'#c7d9b0',806,116,38,38);
  drawChar(c,400,250,PAI,'d',0,3);drawChar(c,560,250,MAE,'d',0,3);
  c.fillStyle='#7a4e36';c.beginPath();c.ellipse(480,304,240,48,0,0,7);c.fill();
  c.fillStyle='#fff';[[380,300],[480,292],[580,300],[430,318],[530,318]].forEach(([x,y])=>{c.beginPath();c.ellipse(x,y,22,8,0,0,7);c.fill()});
  const L=looks();drawChar(c,430,360,L[0],'up',0,3.2);drawChar(c,530,360,L[1],'up',0,3.2);
  say(c,580,170,'E aí, quando sai o cantinho de vocês?',ease((t-1.2)*2));
}
function scChuva(c,t){
  sky(c,['#070b18','#141c33','#1e2740']);city(c,'#0c1222',320,.5);
  fill(c,'#141b26',0,320,CW,100);
  glow(c,760,150,240,'rgba(255,205,130,.22)');fill(c,'#2b2b33',756,140,7,185);fill(c,'#2b2b33',746,134,34,10);
  glow(c,760,360,160,'rgba(255,205,130,.12)');
  fill(c,'rgba(160,190,220,.12)',310,180,350,120);fill(c,'#3b4652',300,170,8,150);fill(c,'#3b4652',660,170,8,150);fill(c,'#2a333d',280,160,410,16);
  fill(c,'#5a4a3e',360,288,250,8);
  const L=looks(),k=ease((t-1.5)/3);
  drawChar(c,lerp(380,452,k),292,L[0],'r',0,3);drawChar(c,lerp(600,520,k),292,L[1],'l',0,3);
  for(let i=0;i<3;i++){const p=(t*.35+i/3)%1;if(t>6)heart(c,486+Math.sin(p*6+i)*12,220-p*80,20,(1-p)*ease(t-6))}
  rain(c,t,240,.42);
}
function scLig(parent,who,warm){return (c,t)=>{
  const L=looks(),h=CW/2;
  room(c,'#2b2433','#3a2f3c',310,0,h);windowNight(c,40,70,120,90,t);box(c,70,262,56,48);box(c,130,276,46,34);box(c,90,236,40,28);
  drawChar(c,300,282,L[who],'r',0,3);phoneGlow(c,318,234);
  room(c,warm,'#5a3f2c',310,h,h);glow(c,h+240,120,260,'rgba(255,190,110,.35)');
  fill(c,'#7a4e36',h+40,250,150,14);fill(c,'#5a3a28',h+50,264,10,46);fill(c,'#5a3a28',h+170,264,10,46);
  fill(c,'#e8e0d0',h+70,236,24,14);
  drawChar(c,h+230,282,parent,'l',0,3);phoneGlow(c,h+212,234);tears(c,h+222,226,t);
  fill(c,'#0d0a08',h-4,0,8,CH);
}}
function car(c,x){
  c.fillStyle='#7d8f6a';c.beginPath();c.roundRect(x,262,220,52,12);c.fill();c.beginPath();c.roundRect(x+130,228,82,40,10);c.fill();
  fill(c,'#bfe3f5',x+142,236,58,24);fill(c,'#e9e2d3',x+8,244,118,18);box(c,x+20,216,34,28);box(c,x+60,222,30,22);
  c.fillStyle='#222';[x+45,x+175].forEach(wx=>{c.beginPath();c.arc(wx,316,17,0,7);c.fill()});c.fillStyle='#888';[x+45,x+175].forEach(wx=>{c.beginPath();c.arc(wx,316,6,0,7);c.fill()});
}
function scMudanca(c,t){
  sky(c,['#93a8bb','#dfe5ea']);
  c.fillStyle='rgba(255,255,255,.7)';[[200,80,90],[520,60,120],[800,100,80]].forEach(([x,y,r])=>{c.beginPath();c.ellipse(x+t*4,y,r,r*.32,0,0,7);c.fill()});
  fill(c,'#c7b39a',600,80,300,250);for(let y=100;y<260;y+=50)for(let x=620;x<890;x+=56)fill(c,'#8fa9bd',x,y,34,30);
  fill(c,'#5b4636',726,262,52,68);lbl(c,'Ed. Recomeço',750,254,14,'#5b4636');
  fill(c,'#bdb6a8',0,330,CW,26);fill(c,'#6a6e75',0,356,CW,64);
  car(c,lerp(-260,110,ease(t/2.2)));
  const L=looks(),p=(t-2.4)/5;
  if(t>2.4&&p<1)[0,1].forEach(i=>{const x=lerp(330,740,p-i*.08),y=304;drawChar(c,x,y,L[i],'r',t*10,3);box(c,x-16,y-36,32,26)});
}
function scNoite(c,t,amigos){
  room(c,amigos?'#262433':'#2a2232',amigos?'#33303f':'#3a2f3c',310);
  windowNight(c,620,60,210,150,t,amigos);
  lamp(c,amigos?470:300,316,t,amigos?.22:.36);
  box(c,100,264,60,46);box(c,166,280,50,30);box(c,820,268,60,42);
  const L=looks();
  drawChar(c,430,294,L[0],amigos?'r':'d',0,3);drawChar(c,amigos?540:520,294,L[1],amigos?'l':'d',0,3);
  if(amigos){c.fillStyle=L[0].shirt;c.beginPath();c.roundRect(360,306,150,26,10);c.fill();c.fillStyle=L[1].shirt;c.beginPath();c.roundRect(480,306,150,26,10);c.fill();
    fill(c,'#c9a06b',452,322,46,8)}
  else{fill(c,'#d8cfbf',360,302,260,28);fill(c,'#efe9dc',370,296,60,12);
    if(t>1){c.fillStyle='#d9a35b';c.beginPath();c.ellipse(476,302,14,7,0,0,7);c.fill()}}
  if(t>3.5){c.save();c.globalAlpha=ease((t-3.5)/1.5);fill(c,'#f6e27a',170,110,170,84);c.textAlign='center';c.fillStyle='#2a1d17';c.font='800 26px "Baloo 2",sans-serif';
    c.fillText('R$ 350',255,148);c.fillStyle='#c0392b';c.font='800 15px Nunito,sans-serif';c.fillText('aluguel R$ 700 · dia 5',255,178);c.restore()}
}
function scEscola(c,t){
  sky(c,['#ff8f6b','#ffc58a','#ffe1a8']);glow(c,780,260,260,'rgba(255,240,180,.55)');c.fillStyle='#fff2c8';c.beginPath();c.arc(780,270,44,0,7);c.fill();
  fill(c,'#b9553e',70,120,330,200);fill(c,'#8f3c2b',60,110,350,16);lbl(c,'ESCOLA',235,160,30,'#fff');
  for(let x=95;x<390;x+=60)fill(c,'#ffe8b0',x,190,36,40);
  fill(c,'#7a9a5a',0,320,CW,100);
  const L=looks();
  drawChar(c,530,262,L[0],'r',0,2.3);drawChar(c,600,262,L[1],'l',0,2.3);
  fill(c,'#c8b79c',440,286,280,44);for(let y=294;y<330;y+=11)for(let x=440+((y/11|0)%2)*14;x<720;x+=28)fill(c,'rgba(0,0,0,.08)',x,y,26,2);
  fill(c,'#3c6fb0',470,272,22,18);fill(c,'#d45a5a',650,272,22,18);
  if(t>4)say(c,600,190,'Promessa é promessa!',ease((t-4)*2));
}
function scSofa(c,t){
  room(c,'#232338','#2f2f45',310);
  const fl=.6+.4*Math.sin(t*7)*Math.sin(t*2.3);glow(c,120,230,220,`rgba(110,160,255,${.28*fl})`);
  fill(c,'#111',60,200,120,80);fill(c,`rgba(120,170,255,${.6+.3*fl})`,66,206,108,68);fill(c,'#3a3a4a',100,280,40,30);
  fill(c,'#5a4a90',220,262,290,56);fill(c,'#6b5aa0',220,236,290,30);fill(c,'#5a4a90',206,236,24,82);fill(c,'#5a4a90',500,236,24,82);
  const L=looks();c.save();c.translate(360,262);c.rotate(-Math.PI/2);drawChar(c,0,0,L[0],'d',0,2.6);c.restore();
  fill(c,'#8d7fc0',300,250,190,24);
  fill(c,'#1a1410',690,100,120,210);fill(c,'#f3d79e',698,108,104,202);glow(c,750,200,200,'rgba(255,215,150,.25)');
  drawChar(c,750,282,TIA,'l',0,3);
  say(c,700,140,'Vou precisar da sala...',ease((t-1.5)*2));
}
function scInterior(c,t){
  sky(c,['#3d2a5c','#c8606b','#f2a65a']);glow(c,700,300,260,'rgba(255,200,140,.5)');
  c.fillStyle='#2d3a26';c.beginPath();c.ellipse(250,350,420,90,0,0,7);c.fill();c.beginPath();c.ellipse(800,360,380,80,0,0,7);c.fill();
  fill(c,'#3e4a2e',0,330,CW,90);
  fill(c,'#7d6a5a',90,190,250,140);fill(c,'#5b4a3e',80,180,270,16);lbl(c,'OFICINA',215,222,24,'#f2e6c8');
  fill(c,'#4a4038',170,250,90,80);fill(c,'#c0392b',150,262,130,26);lbl(c,'FECHADO',215,281,18,'#fff');
  fill(c,'#d8c3a0',560,236,150,94);c.fillStyle='#8a4a34';c.beginPath();c.moveTo(548,238);c.lineTo(635,190);c.lineTo(722,238);c.fill();fill(c,'#5b4636',620,280,30,50);
  fill(c,'#6b4b3a',760,268,6,62);fill(c,'#f6efe0',730,250,70,30);lbl(c,'VENDE-SE',765,271,13,'#c0392b');
  const L=looks(),x=lerp(880,470,t/7);fill(c,'#5a6b8a',x+6,248,18,26);drawChar(c,x,290,L[1],'l',t*10,3);
}
function bus(c,x){
  c.fillStyle='#ece6da';c.beginPath();c.roundRect(x,200,400,118,14);c.fill();fill(c,'#d6463a',x,278,400,14);
  for(let wx=x+60;wx<x+390;wx+=58)fill(c,'#27364f',wx,216,48,44);fill(c,'#27364f',x+12,216,36,92);
  c.fillStyle='#222';[x+80,x+320].forEach(wx=>{c.beginPath();c.arc(wx,320,20,0,7);c.fill()});
  glow(c,x+4,290,60,'rgba(255,240,180,.5)');
}
function scRodoviaria(c,t){
  sky(c,['#2b3c6b','#e59a8a','#f6d1a0']);glow(c,480,330,360,'rgba(255,210,160,.35)');
  fill(c,'#4d5158',0,340,CW,80);
  const bx=lerp(1000,470,ease(t/2.5));bus(c,bx);
  fill(c,'#9a958c',0,316,CW,26);
  fill(c,'#3a4048',0,100,CW,22);for(let x=40;x<CW;x+=200)fill(c,'#3a4048',x,120,10,196);
  fill(c,'#1d2a44',360,60,240,40);lbl(c,'RODOVIÁRIA',480,88,22,'#f2b134');
  const L=looks(),meet=ease((t-3)/2.2);
  drawChar(c,lerp(200,432,meet),298,L[0],'r',t<5.2&&t>3?t*10:0,3);
  if(t>2.8){const x2=lerp(bx+30,500,ease((t-2.8)/2.2));fill(c,'#5a6b8a',x2+6,256,18,26);drawChar(c,x2,298,L[1],'l',t<5?t*10:0,3)}
  if(t>5.6)say(c,466,190,'Chegou, irmão.',ease((t-5.6)*2));
}
function scVaquinha(c,t){
  room(c,'#3a3026','#4a3a2c',310);glow(c,480,40,360,'rgba(255,200,120,.35)');fill(c,'#2a1d17',478,0,4,46);c.fillStyle='#f0d9a8';c.beginPath();c.arc(480,52,12,0,7);c.fill();
  const L=looks();drawChar(c,240,282,L[0],'r',0,3);drawChar(c,720,282,L[1],'l',0,3);
  fill(c,'#7a4e36',300,252,360,18);fill(c,'#5a3a28',320,270,12,60);fill(c,'#5a3a28',628,270,12,60);
  for(let i=0;i<6;i++){const n=Math.floor(clamp(t*3-i*1.2,0,6+i));for(let k=0;k<n;k++){c.fillStyle=k%2?'#e0a22b':'#f2b134';c.beginPath();c.ellipse(350+i*52,248-k*6,18,6,0,0,7);c.fill()}}
  if(t>1.5){fill(c,'#5f9a5a',560,238,60,14);fill(c,'#6fb06a',566,230,60,14)}
  lbl(c,'R$ '+Math.round(ease(t/4.5)*350),480,150,58,'#f2b134');
}
function scTitulo(c,t,sub){
  fill(c,'#000',0,0,CW,CH);glow(c,CW/2,CH/2,380,`rgba(242,177,52,${.12*ease(t/2)})`);
  c.save();c.globalAlpha=ease(t/1.6);c.textAlign='center';c.fillStyle='#f2b134';c.font='800 76px "Baloo 2",sans-serif';c.fillText('Começo do Zero',CW/2,CH/2+10);
  c.globalAlpha=ease((t-1.3)/1.2);c.fillStyle='#e7d7c6';c.font='700 22px Nunito,sans-serif';c.fillText(sub,CW/2,CH/2+56);c.restore();
}
const SCENES={
  casal:[
    {d:scBanco,lines:['{0} e {1}. Dois anos de namoro, contando as horas pra se ver.','Toda noite terminava igual: um beijo no ponto de ônibus, e cada um voltando pra casa dos pais.']},
    {d:scQuartos,lines:['{0} divide o quarto com o irmão mais novo. {1} dorme ouvindo os pais discutindo as contas do outro lado da parede.','{1}: "boa noite ♥ queria você aqui"','{0}: "um dia vai ser todo dia"']},
    {d:scJantar,lines:['Almoço de domingo na casa dos pais de {1}.','Mãe de {1}: "E aí, quando é que sai o cantinho de vocês?"','Pela primeira vez, nenhum dos dois respondeu "um dia".']},
    {d:scChuva,lines:['Naquela noite choveu. O mesmo ponto de ônibus de sempre.','{0}: "Eu cansei de me despedir de você todo dia."','{0}: "E se a gente morasse junto? Do zero. Sem ajuda de ninguém."','{1}: "Mesmo sem dinheiro? Mesmo sem nada?"','{1}: "...Sim. Mil vezes sim."']},
    {d:scLig(MAE,1,'#4a3424'),lines:['Véspera da mudança. A última ligação pra casa.','Mãe de {1}: "{f1}, tem certeza? Aqui sempre vai ter um prato de comida pra você."','{1}: "Eu sei, mãe. É justamente por isso que eu consigo ir."','Mãe de {1}: "Então vai. E me liga todo dia. Promete?"','Do outro lado da cidade, o pai de {0} só disse: "Tô orgulhoso de você." E desligou rápido, pra não chorar.']},
    {d:scMudanca,lines:['Sábado de manhã. Um carro emprestado do tio.','Tudo o que eles tinham coube numa viagem só: quatro caixas, um colchão e um ventilador.']},
    {d:(c,t)=>scNoite(c,t,false),lines:['Primeira noite. Sem cama, sem cortina, sem fogão funcionando.','Um pão dividido no meio, em cima do colchão no chão.','{1}: "A gente não tem nada, né?"','{0}: "A gente tem a gente. E amanhã cedo eu saio pra procurar emprego."','R$ 350 guardados. Um aluguel de R$ 700 que vence no dia 5. O relógio começou a correr.']},
    {d:(c,t)=>scTitulo(c,t,'Capítulo 1 · O apê vazio'),title:1,lines:['']}
  ],
  amigos:[
    {d:scEscola,lines:['{0} e {1}. Amigos desde a quinta série.','{1}: "Quando a gente crescer, a gente divide um apê. Videogame e pizza todo dia."','{0}: "Fechado. Promessa é promessa."']},
    {d:scSofa,lines:['Dez anos depois. {0} dorme no sofá da tia desde que a mãe se mudou pra outro estado.','Tia: "Meu bem, o seu primo volta mês que vem. Vou precisar da sala."','{0}: "Pode deixar, tia. Eu dou um jeito."','Não tinha jeito nenhum.']},
    {d:scInterior,lines:['Longe dali, a oficina onde {1} trabalhava desde os 16 fechou as portas.','A casa da família foi posta à venda pra pagar as dívidas.','{1}: "Aqui não tem mais nada pra mim."','Uma mochila, uma passagem só de ida, e uma mensagem pro melhor amigo.']},
    {d:scRodoviaria,lines:['Seis da manhã. Rodoviária.','{1}: "Eu não tenho pra onde ir, cara."','{0}: "Eu também não. Então a gente vai junto."','{0}: "Lembra da promessa?"']},
    {d:scLig(PAI,1,'#3a2c3c'),lines:['Na primeira noite na cidade, {1} liga pra casa.','Pai de {1}: "Chegou bem? Se apertar, você volta. A porta aqui tá sempre aberta."','{1}: "Valeu, pai. Mas dessa vez eu vou ficar."','O pai ficou um tempão em silêncio. Depois disse só: "Cuida do seu amigo."']},
    {d:scVaquinha,lines:['Juntaram tudo: o acerto da oficina, o último salário, as moedas do pote da tia.','R$ 350. Nem um real a mais.']},
    {d:(c,t)=>scNoite(c,t,true),lines:['Primeira noite. Dois sacos de dormir, chuva na janela, uma caixa de pizza vazia de enfeite.','{1}: "Nem videogame, nem pizza todo dia, né?"','{0}: "Ainda não. Mas a promessa era dividir um apê. Essa parte a gente já cumpriu."','R$ 350 no bolso. Um aluguel de R$ 700 vencendo no dia 5.']},
    {d:(c,t)=>scTitulo(c,t,'Capítulo 1 · Promessa é promessa'),title:1,lines:['']}
  ]
};
const TYPE=42;
function lineText(s){const N=names();return s.replaceAll('{0}',N[0]).replaceAll('{1}',N[1]).replaceAll('{f1}',gx(S.setup[1].sex,'Filho','Filha'))}
function splitLine(s){const m=s.match(/^([^:"]{1,30}): (.*)$/);return m?[m[1],m[2]]:['',s]}
function goScene(i){
  const sc=SCENES[S.mode];
  if(i>=sc.length){newGame();return}
  S.slide=i;CUT.t=0;CUT.line=0;CUT.lt=0;CUT.leave=0;CUT.shown='';
}
function cutAdvance(){
  if(CUT.leave>0)return;
  const sc=SCENES[S.mode][S.slide];
  if(sc.title){newGame();return}
  const [,body]=splitLine(lineText(sc.lines[CUT.line]));
  if(CUT.lt*TYPE<body.length){CUT.lt=body.length/TYPE;return}
  if(CUT.line<sc.lines.length-1){CUT.line++;CUT.lt=0}else CUT.leave=.7;
}
function cutUpdate(dt){
  CUT.t+=dt;CUT.lt+=dt;
  if(CUT.leave>0){CUT.leave-=dt;if(CUT.leave<=0)goScene(S.slide+1);return}
  const sc=SCENES[S.mode][S.slide];
  if(sc.title){if(CUT.t>5.5)newGame();return}
  const [,body]=splitLine(lineText(sc.lines[CUT.line]));
  if(CUT.lt>body.length/TYPE+2.9)cutAdvance();
}
function cutDraw(){
  const c=$('cc').getContext('2d'),sc=SCENES[S.mode][S.slide];
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,CW,CH);
  c.save();const z=1+Math.min(CUT.t,14)*.005;c.translate(CW/2,CH/2);c.scale(z,z);c.translate(-CW/2,-CH/2);
  sc.d(c,CUT.t);c.restore();
  const v=c.createRadialGradient(CW/2,CH/2,CH*.35,CW/2,CH/2,CW*.62);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=v;c.fillRect(0,0,CW,CH);
  fill(c,'#000',0,0,CW,22);fill(c,'#000',0,CH-22,CW,22);
  const a=Math.max(1-CUT.t/.9,CUT.leave>0?1-CUT.leave/.7:0);if(a>0)fill(c,`rgba(0,0,0,${clamp(a,0,1)})`,0,0,CW,CH);
  const [sp,body]=splitLine(lineText(sc.lines[CUT.line])),txt=body.slice(0,Math.floor(CUT.lt*TYPE)),key=S.slide+'|'+CUT.line+'|'+txt.length;
  if(key!==CUT.shown){CUT.shown=key;const el=$('ctext');el.className=sp?'':'narr';el.innerHTML=(sp?`<b>${esc(sp)}</b> `:'')+esc(txt)}
  $('cnext').textContent=sc.title?'Começar a vida':'Continuar';
  cutSkipUI();
}
/* online: a abertura passa nos dois aparelhos; qualquer um avança, e só pula quando os dois apertarem Pular */
const cutOnline=()=>NET.role==='guest'||(NET.role==='host'&&NET.on);
function cutSkipUI(){const on=cutOnline(),n=CUT.skip.filter(Boolean).length,eu=CUT.skip[NET.role==='guest'?1:0];
  const t=on?(eu?`Esperando o outro… (${n}/2)`:`Pular (${n}/2)`):'Pular abertura';const b=$('cskip');if(b.textContent!==t){b.textContent=t;b.classList.toggle('voted',!!(on&&eu))}}
function cutSkip(){
  if(NET.role==='guest'){CUT.skip[1]=1;netAct(['s',1]);cutSkipUI();return}
  if(cutOnline()){CUT.skip[0]=1;cutSkipUI();if(CUT.skip[1])newGame();return}
  newGame()}
function cutNext(){if(NET.role==='guest')netAct(['n',1]);else cutAdvance()}
function guestCut(d){const c=d.cut,[mode,slide,line]=c;if(!SCENES[mode]||!SCENES[mode][slide])return;NET.lastHeard=performance.now();
  if(S.screen!=='cut'){S={screen:'cut',mode,setup:d.su||S.setup,slide:0,fast:S.fast};UI.pan=[null,null];goScene(slide);CUT.line=line;musicStart(mode);show()}
  else{if(d.su)S.setup=d.su;if(slide!==S.slide){goScene(slide);CUT.line=line}else if(line!==CUT.line){CUT.line=line;CUT.lt=0}}
  CUT.skip=[c[3]?1:0,c[4]?1:0];cutSkipUI()}
$('cnext').addEventListener('click',cutNext);
$('cskip').addEventListener('click',cutSkip);

/* ---------- jogo ---------- */
function newGame(){
  const casal=S.mode==='casal';
  musicStop();svBackup();
  S={screen:'game',mode:S.mode,setup:S.setup,slide:0,fast:S.fast,cfast:S.cfast,cid:{pts:0,fase:0},t:7*60,speed:1,money:350,earned:0,
     rent:{val:700,due:CYCLE,paid:0},casa:{ref:casal?3:0,ingr:0,moveis:[],suj:15,po:10,v2:1},porta:{aberta:false,avisou:false},chave:'casa',animo:70,ev:null,evDone:{},kit:{b:mkKit(),p:mkKit()},
     vis:{n:0,next:{t:S.fast?14*60:1440+16*60,tipo:'amigos'},told:false,cur:null,ate:0},contas:null,corte:false,surp:null,stats:{ped:0,cursos:0,visOk:0,contas:0},goals:{},
     clima:{hoje:!!S.fast,amanha:true},rel:{stage:0,juntos:-1,since:0},bebe:null,city:1,lastDay:0,zero:0,final:null,mapV2:true,
     players:S.setup.map((s,i)=>({name:s.name,look:lookOf(i),skills:{...FORM[s.form].s},x:180+i*60,y:160,dir:'d',ph:0,
       fome:80,sede:75,energia:90,job:null,faltas:0,chk:-1,wd:-1,busy:null,warn:{},doente:0,piora:0,trial:null,hold:null,turno:null,stress:0,nivel:{b:0,p:0},xp:{b:0,p:0},rep:50,guarda:false,molhado:0,dur:0,bons:{},prom:{},tarefa:null,bronca:null}))};
  Object.assign(S,{tut:0,viva:vivaNovo(),tutO:{},medals:{},diaRes:{g:0,s:0},extrato:[],msgs:[],msgN:[0,0],pet:null,resumo:null,viz:{neusa:{a:10},ze:{a:10}},banco:{poup:0,div:0},corteA:false,horta:{c:[null,null,null],cerca:false},radio:false,neg:null,aniv:[{d:21,m:12},{d:29,m:12}],luxoDia:0,rankOk:0});
  // jogo novo, álbum novo (o do jogo anterior fica guardado como "antigo" neste navegador)
  try{const a=localStorage.getItem(ALB_KEY);if(a)localStorage.setItem(ALB_KEY+'-antigo',a);localStorage.removeItem(ALB_KEY)}catch(e){}G.albOk=0;
  UI.pan=[null,null];UI.toasts=[];UI.tutHide=false;
  show();saveNow(true);
}
function show(){
  document.body.classList.toggle('inmenu',S.screen==='menu');document.body.classList.toggle('mob',TOUCH&&(S.screen==='game'||S.screen==='over'));$('mmenu').hidden=true;
  document.body.classList.toggle('fs',S.screen==='game'||S.screen==='over');document.body.classList.toggle('cutfs',S.screen==='cut');if(S.players)S.players.forEach((p,i)=>document.documentElement.style.setProperty('--p'+i,p.look.shirt));
  ['menu','cut','game'].forEach(id=>$(id).hidden=!(S.screen===id||(id==='game'&&S.screen==='over')));
  if(S.screen==='menu')syncMenu();
  if(S.screen==='game'||S.screen==='over'){resize();renderPanels();hud(true)}
  $('over').hidden=S.screen!=='over';
  if(S.screen==='over')renderOver();
  renderEv();
}
// cada aviso aparece uma vez só: se o mesmo texto já está na tela, só renova o tempo; no máximo 3 na tela ao mesmo tempo
const TOAST_MAX=3;
function pushToast(o){const now=performance.now(),ja=UI.toasts.find(t=>t.who===o.who&&t.txt===o.txt&&!!t.av===!!o.av);
  if(ja){ja.until=Math.max(ja.until,o.until);return}
  UI.toasts.push(o);const mine=UI.toasts.filter(t=>t.who===o.who);if(mine.length>TOAST_MAX)UI.toasts.splice(UI.toasts.indexOf(mine[0]),1);renderToasts()}
function toast(txt,who,bad){pushToast({txt,who,bad,until:performance.now()+5500})}
// avisos importantes: pílula que desliza no topo ("Salário recebido!", "Aluguel vence amanhã")
function aviso(txt,ic,bad){let who=-1;const P=S.players;if(P&&P.length===2){const a=txt.includes(esc(P[0].name)),b=txt.includes(esc(P[1].name));if(a!==b)who=a?0:1}
  pushToast({txt,who,bad,av:ic||'🔔',until:performance.now()+6500})}
// redesenha só o que mudou: quem já está na tela não repete a animação de entrada
// cada jogador vê só os avisos dele: tela dividida = cada um na sua metade; online = cada aparelho só os seus
function renderToasts(){const sp=document.body.classList.contains('split2'),host=remoto()&&NET.role==='host';
  renderToastBox($('toasts'),UI.toasts.filter(t=>host?t.who!==1:sp?t.who!==1:true));renderToastBox($('toasts1'),sp?UI.toasts.filter(t=>t.who!==0):[])}
function renderToastBox(box,lista){const old=new Map();[...box.children].forEach(el=>old.set(el.dataset.k,el));
  const els=lista.map(t=>{const k=(t.av?'a':'t')+t.who+'|'+t.txt;let el=old.get(k);
    if(el)old.delete(k);else{el=document.createElement('div');el.dataset.k=k;el.className=(t.av?'avs ':'')+(t.bad?'bad':t.who>=0?'t'+t.who:'');el.innerHTML=t.av?`<i>${t.av}</i><span>${t.txt}</span>`:t.txt}return el});
  old.forEach(el=>el.remove());els.forEach((el,k)=>{if(box.children[k]!==el)box.insertBefore(el,box.children[k]||null)})}

const LEVANTA=new Set(['comer','sono','juntos','pet','study','banho','pia','papo','casal']);
const busyLabel=b=>({sono:'Dormindo',aula:'Na aula: '+(CURSOS[b.cu]?.n||''),work:'Trabalhando: '+(JOBS[b.j]?.nome||''),study:'Estudando '+(SK[b.sk]||''),cook:'Cozinhando',hosp:'No posto de saúde',clean:'Fazendo faxina',bico:'Fazendo um bico',juntos:S.mode==='casal'?'Tempo a dois':'Resenha em casa',bebe:'Cuidando do bebê',npc:'Parado(a) na rua',chaveiro:'Esperando o chaveiro',pet:'Brincando com o pet',banho:'Tomando banho',pia:'Se lavando na pia',papo:'Conversando com o vizinho',ajuda:'Ajudando o vizinho',balcao:'No balcão da lanchonete',horta:'Cuidando da horta',festa:'Na festa em casa',bola:'Jogando bola no campinho',comer:'Comendo na mesa',casal:'Com o amor'})[b.k];
function setBusy(p,k,min,extra={}){p.busy={k,t0:S.t,t1:S.t+min,...extra}}
function eat(p,v){fxNoise(.07,'bandpass',900,.12,2);fxNoise(.07,'bandpass',800,.1,2,.15);p.fome=Math.min(100,p.fome+v);p.warn.f=0}
function drink(p,v){fxTone(320,210,.12,.08);fxTone(300,190,.12,.08,'sine',.2);p.sede=Math.min(100,p.sede+v);p.warn.s=0}
const isOpen=id=>{const o=PLACES[id].open,h=hourOf(S.t);return h>=o[0]&&h<o[1]&&vivaAb(id)};
const payMult=()=>(S.animo<30?.8:S.animo>=75?1.1:1)*(S.city>=2?1.5:1);
const animoTxt=a=>a>=75?'Unidos':a>=50?'Bem':a>=30?'Abalados':'Em crise';
function addAnimo(v){S.animo=clamp(S.animo+v,0,100)}

function workPay(p,upto){
  if(p.trial)return 0;
  const b=p.busy,j=JOBS[b.j],ds=Math.floor(b.t0/1440)*1440,start=Math.max(b.t0,ds+j.ini*60);
  const frac=Math.max(0,Math.min(1,(upto-start)/((j.fim-j.ini)*60)));return Math.round(j.pay*frac*payMult()*(1+.2*((p.prom||{})[b.j]||0)));
}
function finish(p,i,cancel){
  const b=p.busy;if(!b)return;
  if(b.k==='work'){
    if(p.trial){p.busy=null;
      if(cancel){toast(`${esc(p.name)} saiu mais cedo. Esse dia de experiência não conta.`,i,true);return}
      p.trial.done++;
      if(p.trial.done<3){toast(`${esc(p.name)} concluiu o dia de experiência ${p.trial.done}/3 (sem salário).`,i);return}
      p.trial=null;
      if(Math.random()<.6){addAnimo(15);openEv('sonhoOk',i)}else{p.job=null;addAnimo(-15);openEv('sonhoNao',i)}
      return}
    const sai=Math.min(S.t,b.t1),pt=pontoReg(p,i,b.j,b.t0,sai,workPay(p,sai)),v=pt.liq;S.money+=v;S.earned+=v;aviso(`Salário recebido! ${esc(p.name)} ${cancel?'saiu mais cedo e ':''}ganhou <b>${money(v)}</b> pelo turno.<br><small>${pt.txt}</small>`,'💰');
    if((p.hig??80)<25){addRep(p,i,-2,'clientes reclamaram do cheiro');b.ok=false}
    if(cancel)addRep(p,i,-2,'saiu mais cedo do trabalho');else if(b.ok){addRep(p,i,3,'turno completo, no horário e bem-disposto(a)');p.bons=p.bons||{};p.bons[b.j]=(p.bons[b.j]||0)+1;cidAdd(1)}
    taskCheck(p,i,b.j,!cancel&&b.ok);
    if(p.job)riskFire(p,i)}
  if(b.k==='aula'){const c=p.curso,C=CURSOS[b.cu],nm=esc(p.name);
    if(cancel)toast(`${nm} saiu no meio da aula. Essa não conta: volte no próximo dia.`,i,true);
    else if(c&&c.id===b.cu&&C){c.feitas++;c.dia=Math.floor(b.t0/1440);
      if(c.feitas>=C.dias){p.curso=null;p.cert=p.cert||{};p.cert[b.cu]=1;if(p.skills[C.sk]<5)p.skills[C.sk]++;S.stats.cursos++;cidAdd(2);addAnimo(4);
        const J=JOBS[C.lib];toast(`${nm} se formou em ${C.n}! +1 de ${SK[C.sk]} e certificado na mão. Agora dá pra entregar currículo pra ${J.nome} (${PLACES[J.local].n}, ${payTxt(J)}).`,i)}
      else toast(`${nm} fez a aula ${c.feitas} de ${C.dias} de ${C.n}. A próxima é amanhã, às ${C.ini}h.`,i)}}
  if(b.k==='study'){if(cancel)toast(`${esc(p.name)} parou o curso no meio. Nada aprendido.`,i);else{p.skills[b.sk]++;S.stats.cursos++;toast(`${esc(p.name)} subiu ${SK[b.sk]} para ${p.skills[b.sk]}!`,i)}}
  if(b.k==='cook'){if(cancel){S.casa.ingr++;toast(`${esc(p.name)} largou o fogão. Ingredientes guardados.`,i)}else{const n=2+p.skills.co;S.casa.ref+=n;toast(`${esc(p.name)} cozinhou ${n} refeições.`,i)}}
  if(b.k==='hosp'&&b.hp){p.x=HOSP.porta.x+(i?14:-14);p.y=HOSP.porta.y}
  if(b.k==='hosp')toast(`${esc(p.name)} está de pé de novo.`,i);
  if(b.k==='sono')toast(`${esc(p.name)} ${cancel?'levantou antes da hora':'acordou'}: energia ${Math.round(p.energia)}.`,i);
  if(b.k==='bebe'&&S.bebe){S.bebe.cuid=cancel?Math.max(S.bebe.cuid,60):100;S.bebe.warn=0;if(!cancel)toast(`${esc(p.name)} deu banho, mamadeira e fez o bebê dormir.`,i)}
  if(b.k==='clean'){const f=cancel?Math.min(1,(S.t-b.t0)/(b.t1-b.t0)):1;sujar(-70*f);S.casa.po=Math.max(0,S.casa.po-90*f);toast(`${esc(p.name)} ${cancel?'parou a faxina no meio':'deixou a casa brilhando, sem sujeira e sem pó'}. Nota da casa: ${casaNota()}/100.`,i)}
  if(b.k==='banho'){p.hig=cancel?Math.max(p.hig,60):100;p.warn.h=0;if(!cancel)toast(`${esc(p.name)} tomou banho: cheiroso(a) e pronto(a) pra entrevista!`,i)}
  if(b.k==='pia'){p.hig=Math.min(100,(p.hig??50)+30);p.warn.h=0;toast(`${esc(p.name)} se lavou na pia (+30 de higiene). Um chuveiro de verdade deixa em 100.`,i)}
  if(b.k==='papo'||b.k==='ajuda'){const V=S.viz[b.vz];if(V&&!cancel){const g=b.k==='ajuda'?12:6;V.a=Math.min(100,V.a+g);addAnimo(b.k==='ajuda'?3:2);toast(`${VIZ_N[b.vz]} ${b.k==='ajuda'?'agradeceu muito a ajuda':'adorou a conversa'}! Amizade +${g} (agora ${Math.round(V.a)}).`,i)}}
  if(b.k==='bola'&&!cancel)bolaFim(p,i);
  if(b.k==='festa')toast(cancel?`${esc(p.name)} saiu da festa mais cedo.`:'A festa acabou. Foi ótima... e a casa ficou de pernas pro ar.',i);
  if(b.k==='balcao'&&!cancel)toast(`${esc(p.name)} tocou o balcão da Lanchonete da Dupla: hoje ela abre e vende 20% a mais.`,i);
  if(b.k==='chaveiro'&&!cancel){S.porta.aberta=true;toast(`O chaveiro abriu a porta pra ${esc(p.name)}. Da próxima vez, levem a chave!`,i)}
  if(b.k==='bico'&&!cancel){if(Math.random()<.65){S.money+=200;S.earned+=200;aviso(`Pagamento recebido! ${esc(p.name)} ganhou <b>R$ 200</b> pelo bico.`,'💰')}else{addAnimo(-6);toast(`${esc(p.name)} terminou o bico... e o conhecido sumiu sem pagar.`,i,true)}}
  p.busy=null;
}
/* ---------- a avenida: duas faixas pra cada lado, meio-fio, calçadas largas, faixas de pedestre e semáforos ----------
   desenho (y do desenho 3D): calçada norte 250-296 · asfalto 296-416 (centro 356) · calçada sul 416-466
   mão inglesa não: aqui é Brasil, mão direita. Quem vai pro fim da rua (→) anda do lado de baixo; quem volta (←), do lado de cima.
   faixas (no desenho): ← ônibus 311 · ← carros 341 · → carros 371 · → ônibus 401 */
const FAIXA={bus:{[-1]:MYc(311),[1]:MYc(401)},car:{[-1]:MYc(341),[1]:MYc(371)}};
function MYc(v){const a=280,va=296,b=330,vb=416;return a+(v-va)*(b-a)/(vb-va)}
// cruzamentos: o da rua de cima (x 440-490) e duas faixas de pedestre no meio da avenida; off = defasagem do semáforo
const CRUZ=[{x:465,x0:408,x1:522,rua:1,off:0},{x:1105,x0:1090,x1:1120,off:17},{x:1690,x0:1675,x1:1705,off:33}];
const SEM_CICLO=50; // minutos do jogo: verde 30, amarelo 6, vermelho 14 (pra quem anda na avenida)
// tempo do semáforo: desconta o relógio rápido, pra o sinal abrir e fechar no mesmo ritmo de antes
const tSem=t=>{const K=RITMO.diaRapido,N=K/RITMO.noiteLenta,m=t%1440,D=840/K;return Math.floor(t/1440)*(600/N+D)+(m<360?m/N:m<1200?360/N+(m-360)/K:(m-840)/N+D)};
const semaforo=c=>{const t=((tSem(S.t||0)+c.off)%SEM_CICLO+SEM_CICLO)%SEM_CICLO;return t<30?'g':t<36?'y':'r'};
const naFaixaPed=p=>p.y>279&&p.y<331&&CRUZ.some(c=>p.x>c.x0-6&&p.x<c.x1+6&&(!c.rua||p.x<c.x0+30||p.x>c.x1-30));
// quanto um veículo (centro x, sentido, comprimento) pode andar sem furar o sinal nem atropelar quem está na faixa de pedestre
function vehLimit(x,dir,v,len){
  for(const c of CRUZ){const line=dir>0?c.x0-8:c.x1+8,d=(line-x)*dir-len/2;if(d<0||d>v+160)continue;
    const st=semaforo(c),gente=S.players&&S.players.some(p=>!p.bus&&naFaixaPed(p)&&p.x>c.x0-10&&p.x<c.x1+10);
    if(gente||st==='r'||(st==='y'&&d>18))v=Math.min(v,Math.max(0,d-2))}
  return v}
function ruaDesenho(){
  const T=THREE,cal='#d9d2c3',jun='#c4bcab',asf='#45494f',bra='#f4f1ea',ama='#f2c230',meio='#bdb7aa';
  const corta=(x0,x1,fn)=>{let a=x0;CRUZ.forEach(c=>{if(c.x0-12>a){fn(a,c.x0-12)}a=Math.max(a,c.x1+12)});if(a<x1)fn(a,x1)};
  // calçadas largas com juntas das placas
  [[-1200,437],[493,3600]].forEach(([a,b])=>{bxv(a,250,b-a,46,0,.06,cal);bxv(a,416,b-a,50,0,.06,cal);
    for(let x=a;x<b;x+=36){bxv(x,250,1.2,46,.06,.003,jun);bxv(x,416,1.2,50,.06,.003,jun)}
    bxv(a,273,b-a,1.2,.06,.003,jun);bxv(a,441,b-a,1.2,.06,.003,jun)});
  bx(420,-1200,17,1450,0,.06,cal,false);bx(493,-1200,17,1450,0,.06,cal,false);bx(420,362,17,1500,0,.06,cal,false);bx(493,362,17,1500,0,.06,cal,false);
  // asfalto da avenida e meio-fio dos dois lados
  bxv(-1200,296,4800,120,0,.05,asf);
  corta(-1200,3600,(a,b)=>{bxv(a,293,b-a,4,0,.14,meio);bxv(a,415,b-a,4,0,.14,meio)});
  // faixa amarela dupla no meio e tracejado branco separando as duas faixas de cada lado
  corta(-1200,3600,(a,b)=>{bxv(a,353.2,b-a,2,.05,.007,ama);bxv(a,357.8,b-a,2,.05,.007,ama);
    for(let x=a;x<b-30;x+=60){bxv(x,325,30,2,.05,.007,bra);bxv(x,386,30,2,.05,.007,bra)}});
  // rua de cima (vertical), com meio-fio e faixa amarela
  bx(440,-1200,50,1450,0,.05,asf,false);bx(440,362,50,1500,0,.05,asf,false);bxv(440,250,50,216,0,.05,asf);
  bx(437,-1200,3,1450,0,.14,meio,false);bx(490,-1200,3,1450,0,.14,meio,false);bx(437,362,3,1500,0,.14,meio,false);bx(490,362,3,1500,0,.14,meio,false);
  for(let y=-1200;y<230;y+=40){bx(463.5,y,1.5,22,.05,.007,ama,false);bx(465.5,y,1.5,22,.05,.007,ama,false)}
  for(let y=380;y<1800;y+=40){bx(463.5,y,1.5,22,.05,.007,ama,false);bx(465.5,y,1.5,22,.05,.007,ama,false)}
  // faixas de pedestre (zebra) e linha de parada
  CRUZ.forEach(c=>{
    const zeb=(x0,w)=>{for(let v=300;v<412;v+=10)bxv(x0,v,w,5.5,.05,.008,bra)};
    if(c.rua){zeb(c.x0,26);zeb(c.x1-26,26);for(let x=444;x<488;x+=8){bxv(x,258,4.5,30,.05,.008,bra);bxv(x,424,4.5,32,.05,.008,bra)}}
    else zeb(c.x0,c.x1-c.x0);
    bxv(c.x0-10,358,3,56,.05,.008,bra);bxv(c.x1+7,298,3,54,.05,.008,bra);
    // semáforos: um em cada lado, virados pra quem chega
    const M={r:new T.MeshStandardMaterial({color:'#5a1410',emissive:'#ff2a1a',emissiveIntensity:0}),y:new T.MeshStandardMaterial({color:'#5a4410',emissive:'#ffc21a',emissiveIntensity:0}),
      g:new T.MeshStandardMaterial({color:'#0f4a1e',emissive:'#2aff6a',emissiveIntensity:0})};
    [[c.x0-18,428,1],[c.x1+18,284,-1]].forEach(([x,v,face])=>{const X=wx(x),Z=v/U-15;
      const p=new T.Mesh(new T.CylinderGeometry(.06,.08,2.9,8),mat('#2b2b33'));p.position.set(X,1.45,Z);add(p);
      const arm=new T.Mesh(new T.BoxGeometry(.06,.06,1.1),mat('#2b2b33'));arm.position.set(X,2.85,Z-face*.5);G.sc.add(arm);
      const bxm=new T.Mesh(new T.BoxGeometry(.34,.95,.3),mat('#1b1c1f'));bxm.position.set(X,2.5,Z-face*1.0);add(bxm);
      ['r','y','g'].forEach((k,j)=>{const l=new T.Mesh(new T.SphereGeometry(.1,10,8),M[k]);l.position.set(X+(face>0?-.18:.18)*0,2.8-j*.3,Z-face*1.0+face*.16);G.sc.add(l)});
      // semáforo de pedestre no poste
      const pm=new T.Mesh(new T.BoxGeometry(.22,.3,.18),mat('#1b1c1f'));pm.position.set(X,1.6,Z+face*.12);G.sc.add(pm)});
    (G.sem||(G.sem=[])).push({c,M});
    if(c.rua){sign('AV. DO COMEÇO','#2f7a3e','#fff',2.2,.34,wx(c.x0-30),3.2,280/U-15);sign('R. DA ESPERANÇA','#2f7a3e','#fff',2.2,.34,wx(c.x1+34),3.2,440/U-15)}
  });
}
function semDraw(){(G.sem||[]).forEach(({c,M})=>{const st=semaforo(c);M.r.emissiveIntensity=st==='r'?1.6:0;M.y.emissiveIntensity=st==='y'?1.6:0;M.g.emissiveIntensity=st==='g'?1.6:0})}

/* ---------- ônibus ---------- */
const BUSES=[{x:60,dir:1,wait:0,at:-1},{x:1050,dir:-1,wait:0,at:-1},{x:1700,dir:1,wait:0,at:-1}];
const BUS_SP=300,FARE=5,BUS_LEN=92,laneY=b=>FAIXA.bus[b.dir>0?1:-1];
// cada ônibus só para nos pontos do seu lado da avenida: quem volta (←) para em cima, quem vai (→) para embaixo
const ladoOk=(s,b)=>(s.y<305)===(b.dir<0);
const waitingAt=k=>S.players.some(p=>!p.bus&&!p.busy&&Math.hypot(p.x-STOPS[k].x,p.y-STOPS[k].y)<44);
const busHere=k=>BUSES.findIndex(b=>b.at===k&&b.wait>0);
function busTick(dt){
  if(!S.speed)return;
  BUSES.forEach((b,bi)=>{
    const riders=S.players.filter(p=>p.bus?.b===bi);
    // quem acabou de entrar escolhe o destino: o ônibus só sai depois da escolha; se ninguém escolher a tempo, deixa a pessoa no ponto e vai embora
    const pend=b.at>=0?riders.filter(p=>p.bus.dest==null):[];
    if(pend.length){b.hold=(b.hold??RITMO.onibusEsperaSeg)-dt;b.wait=Math.max(b.wait,.3);
      if(b.hold<=0){const st=STOPS[b.at];pend.forEach(p=>{const i=S.players.indexOf(p);p.bus=null;p.x=st.x;p.y=st.y;S.money+=FARE;if(UI.pan[i]?.id==='busdest')UI.pan[i]=null;
        toast(`${esc(p.name)} não escolheu o destino a tempo: ficou no ponto ${st.n} e o ônibus foi embora (a passagem foi devolvida).`,i,true)});b.hold=null;b.wait=.3}}
    else b.hold=null;
    if(b.wait>0){b.wait-=dt;if(b.wait<=0){b.at=-1;fxHiss()}}
    else{let v=BUS_SP*dt;
      // fila: não atravessa o ônibus da frente (no ponto, para atrás dele) e respeita o semáforo
      BUSES.forEach(o=>{if(o!==b&&o.dir===b.dir){const d=(o.x-b.x)*b.dir;if(d>0&&d<BUS_LEN+60)v=Math.min(v,Math.max(0,d-BUS_LEN-18))}});
      v=vehLimit(b.x,b.dir,v,BUS_LEN);
      const nx=b.x+b.dir*v;let stop=-1;
      STOPS.forEach((s,k)=>{if(stop<0&&ladoOk(s,b)&&((b.dir>0&&s.x>b.x&&s.x<=nx)||(b.dir<0&&s.x<b.x&&s.x>=nx)))stop=k});
      if(stop>=0){b.x=STOPS[stop].x;b.at=stop;b.wait=waitingAt(stop)?3:1.8;fxHiss();
        riders.filter(p=>p.bus.dest===stop||p.bus.dest==null).forEach(p=>{const i=S.players.indexOf(p);p.bus=null;p.x=STOPS[stop].x;p.y=STOPS[stop].y;
          if(UI.pan[i]?.id==='busdest')UI.pan[i]=null;toast(`${esc(p.name)} desceu do ônibus no ponto ${STOPS[stop].n}.`,i)})}
      else{b.x=nx;if(b.x>W-50){b.x=W-50;b.dir=-1}if(b.x<40){b.x=40;b.dir=1}}
      if(!b.horn||b.horn<performance.now())S.players.forEach(p=>{if(!p.bus&&p.y>282&&p.y<328&&Math.abs(p.y-laneY(b))<14&&(p.x-b.x)*b.dir>0&&(p.x-b.x)*b.dir<120){fxHorn();b.horn=performance.now()+2500}})
      // o ônibus também atropela quem está na pista dele (fora da faixa de pedestre)
      if(v>0)S.players.forEach((p,i)=>{if(p.bus||p.busy||veic(p)==='carro'||p.y<283||p.y>327||naFaixaPed(p))return;const d=(p.x-b.x)*b.dir;
        if(Math.abs(p.y-laneY(b))<11&&d>-BUS_LEN/2&&d<BUS_LEN/2+12)atropelo(p,i,'um ônibus')})}
    S.players.forEach(p=>{if(p.bus?.b===bi){p.x=b.x;p.y=laneY(b)}});
  });
}
function busAct(p,i,k){
  const bi=busHere(k);
  if(bi<0){let eta=1e9;BUSES.forEach(b=>{const d=(STOPS[k].x-b.x)*b.dir;eta=Math.min(eta,d>=0?d:(b.dir>0?(W-b.x)+(W-STOPS[k].x):b.x+STOPS[k].x))});
    toast(`Ponto ${STOPS[k].n}: fique aqui que o ônibus para. Ele chega em uns ${Math.max(5,Math.round(eta/BUS_SP*MPS*clockK()/5)*5)} minutos.`,i);return}
  if(S.money<FARE){toast(`A passagem custa ${money(FARE)} e não tem dinheiro.`,i,true);return}
  S.money-=FARE;p.bus={b:bi,dest:null,from:k};UI.pan[i]={id:'busdest',sel:0};renderPanels();fxHiss();
  toast(`${esc(p.name)} pagou ${money(FARE)} e entrou no ônibus. Escolha onde descer.`,i);
}
/* carros na avenida: só enfeite (cada aparelho anima os seus). Pobre: nenhum; cada fase traz mais.
   Andam na faixa certa de cada sentido e esperam atrás do ônibus e de outro carro, em vez de atravessar */
const CARC=['#d64541','#3d6fd1','#f2f2f2','#2b2b33','#f2b134','#2f7a3e','#8e63b0','#9aa3ad'];
const carsWant=()=>[2,4,6,8][vidaF()]+(cidF()>=3?2:0);
function bikeMesh(){const T=THREE,g=new T.Group(),dk=mat('#1d1d22'),fr=mat('#e8573f');
  [-.42,.42].forEach(x=>{const w=new T.Mesh(new T.TorusGeometry(.26,.04,6,16),dk);w.position.set(x,.3,0);g.add(w)});
  const b=new T.Mesh(new T.BoxGeometry(.84,.05,.05),fr);b.position.set(0,.5,0);g.add(b);
  const s=new T.Mesh(new T.BoxGeometry(.05,.3,.05),fr);s.position.set(-.1,.38,0);g.add(s);
  const h=new T.Mesh(new T.BoxGeometry(.05,.05,.4),dk);h.position.set(.38,.72,0);g.add(h);g.visible=false;return g}
function carMesh(c){const T=THREE,g=new T.Group(),dk=mat('#1d1d22');
  const b=new T.Mesh(new T.BoxGeometry(2.1,.5,1),mat(c));b.position.y=.42;b.castShadow=true;g.add(b);
  const t=new T.Mesh(new T.BoxGeometry(1.15,.42,.9),G.busGlass||mat('#9fc9e3'));t.position.set(-.12,.86,0);g.add(t);
  const r=new T.Mesh(new T.BoxGeometry(1.2,.06,.94),mat(c));r.position.set(-.12,1.08,0);g.add(r);
  [[-.68,.5],[.68,.5],[-.68,-.5],[.68,-.5]].forEach(([x,z])=>{const w=new T.Mesh(new T.CylinderGeometry(.21,.21,.14,10),dk);w.rotation.x=Math.PI/2;w.position.set(x,.21,z);g.add(w)});
  const fl=new T.Mesh(new T.BoxGeometry(.04,.12,.7),G.bulb||mat('#fff3d0'));fl.position.set(1.06,.45,0);g.add(fl);
  return g}
// os carros andam em quem roda o jogo (PC) e a posição vai pro celular, como os ônibus
const CARS=[];
function carSim(dt){
  const want=carsWant();
  while(CARS.length<want){const k=CARS.length;CARS.push({x:(k*523+200)%W,dir:k%2?-1:1,sp:150+(k%3)*35})}
  if(CARS.length>want)CARS.length=want;
  if(!S.speed)return;const s=Math.min(S.speed,2);
  CARS.forEach(c=>{let v=c.sp*s*dt;
    CARS.forEach(o=>{if(o!==c&&o.dir===c.dir){const d=(o.x-c.x)*c.dir;if(d>0&&d<70)v=Math.min(v,Math.max(0,d-52))}});
    v=vehLimit(c.x,c.dir,v,42);
    c.x+=c.dir*v;if(c.x>W+160)c.x=-160;if(c.x<-160)c.x=W+160});
  // atravessar fora da faixa de pedestre é perigoso: os carros não param e podem atropelar
  S.players.forEach((p,i)=>{if(p.bus||p.busy||veic(p)==='carro'||p.y<283||p.y>327||naFaixaPed(p))return;
    for(const c of CARS){const ly=FAIXA.car[c.dir],d=(p.x-c.x)*c.dir;if(Math.abs(p.y-ly)<9&&d>-14&&d<30){atropelo(p,i);break}
      if(Math.abs(p.y-ly)<14&&d>0&&d<110&&(p.buzina||0)<performance.now()){p.buzina=performance.now()+2500;fxHorn();toast(`Fom fom! ${esc(p.name)}, atravesse na faixa de pedestre (com o sinal vermelho pros carros).`,i,true)}}})}
function atropelo(p,i,por='um carro'){
  if(p.turno)endShift(p,i,'foi atropelado(a) e saiu do turno');if(p.busy)finish(p,i,true);
  S.money-=150;addAnimo(-10);hospital(p,i,240);S.stats.atrop=(S.stats.atrop||0)+1;
  aviso(`${esc(p.name)} atravessou fora da faixa e foi atropelado(a) por ${por}! A ambulância levou pro Hospital: 4 horas internado(a) e R$ 150 de conta.`,'🚑',true)}
// hospital da cidade: quem se machuca ou passa mal é levado pra lá, fica deitado(a) num leito e sai pela porta
const HOSP={r:[790,392,110,160],leitos:[[812,505],[845,505],[878,505]],porta:{x:845,y:378}};
SOLID.push([790,392,35,8],[865,392,35,8],[790,392,8,160],[892,392,8,160],[790,544,110,8],[858,414,34,12]);
SPOTS.push({id:'hospital',n:'Hospital · recepção',x:860,y:436})
function hospital(p,i,min){p.bus=null;if(p.entrega)p.entrega=null;const k=S.players.indexOf(p),L=HOSP.leitos[k%3];p.x=L[0];p.y=L[1];UI.pan[i]=null;setBusy(p,'hosp',min,{hp:1})}
function carTick(dt){
  const C=G.cars||(G.cars=[]);
  while(C.length<CARS.length){const k=C.length,m=carMesh(CARC[k%CARC.length]);G.sc.add(m);C.push(m)}
  while(C.length>CARS.length)G.sc.remove(C.pop());
  CARS.forEach((c,k)=>{const m=C[k];m.position.set(wx(c.x),.07,wz(FAIXA.car[c.dir>0?1:-1]));m.rotation.y=c.dir>0?0:Math.PI})}
function busPanel(p,i,o,info){
  const b=BUSES[p.bus?.b],sent=b&&b.dir>0?'→ indo pro fim da rua (Rodoviária)':'← indo pro começo da rua (Casa)';
  info.push(`Avenida de mão dupla: este ônibus está ${sent}. Ele anda bem mais rápido que a pé, vai até o fim da rua e volta.`);
  if(p.bus&&p.bus.dest==null&&b&&b.hold!=null)info.push(`<b>Escolha onde descer.</b> O ônibus só sai depois da escolha: espera mais <b>${Math.max(0,Math.ceil(b.hold))} s</b>, senão vai embora e deixa você no ponto.`);
  STOPS.forEach((s,k)=>{if(k!==p.bus?.from)o.push({l:`Descer no ponto ${s.n}`,s:k===p.bus?.dest?'escolhido':'',fn:()=>{p.bus.dest=k;UI.pan[i]=null;toast(`${esc(p.name)} vai descer no ponto ${s.n}.`,i)}})});
  if(p.bus&&p.bus.dest==null&&b&&b.at>=0)o.push({l:'Desistir e descer aqui',s:'a passagem é devolvida',fn:()=>{const st=STOPS[b.at];p.bus=null;p.x=st.x;p.y=st.y;S.money+=FARE;UI.pan[i]=null;toast(`${esc(p.name)} desceu do ônibus.`,i)}});
  return 'Dentro do ônibus';
}

/* ---------- efeitos sonoros e volume (salvo neste navegador) ---------- */
const VOL={mus:.5,fx:.8};try{Object.assign(VOL,JSON.parse(localStorage.getItem('cdz3d-vol')||'{}'));if(VOL.mute)AU.on=false}catch(e){}
function applyVol(){
  try{localStorage.setItem('cdz3d-vol',JSON.stringify({mus:VOL.mus,fx:VOL.fx,mute:!AU.on}))}catch(e){}
  if(AU.ctx){const n=AU.ctx.currentTime;AU.out.gain.cancelScheduledValues(n);AU.out.gain.setTargetAtTime(AU.on?VOL.mus:0,n,.08);if(AU.fx)AU.fx.gain.setTargetAtTime(AU.on?VOL.fx:0,n,.08)}
  document.querySelectorAll('.volbox').forEach(v=>{v.querySelector('.vm').textContent=AU.on?'🔊 Som ligado':'🔇 Mudo';v.querySelector('.vm').setAttribute('aria-pressed',!AU.on);
    v.querySelector('.vmus').value=Math.round(VOL.mus*100);v.querySelector('.vfx').value=Math.round(VOL.fx*100)});
  if($('cmute'))$('cmute').textContent='Som: '+(AU.on?'ligado':'desligado');
}
function volBox(el){el.classList.add('volbox');el.innerHTML='<button class="vm pill"></button><label>Música <input class="vmus" type="range" min="0" max="100"></label><label>Efeitos <input class="vfx" type="range" min="0" max="100"></label>';
  el.querySelector('.vm').onclick=()=>{AU.on=!AU.on;if(AU.on&&!AU.ctx)audioInit();applyVol()};
  el.querySelector('.vmus').oninput=e=>{VOL.mus=e.target.value/100;applyVol()};el.querySelector('.vfx').oninput=e=>{VOL.fx=e.target.value/100;applyVol();fxCoin()}}
function fxReady(){if(!AU.ctx)return false;if(!AU.fx){const x=AU.ctx;AU.fx=x.createGain();AU.fx.gain.value=AU.on?VOL.fx:0;AU.fx.connect(x.destination);
  const b=x.createBuffer(1,x.sampleRate*2,x.sampleRate),d=b.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1;AU.noise=b;AU.loops={}}return AU.on}
function fxNoise(dur,type,f,vol,q=1,t0=0){if(!fxReady())return;const x=AU.ctx,t=x.currentTime+t0,s=x.createBufferSource(),fl=x.createBiquadFilter(),g=x.createGain();
  s.buffer=AU.noise;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(fl);fl.connect(g);g.connect(AU.fx);s.start(t,Math.random());s.stop(t+dur+.05)}
function fxTone(f0,f1,dur,vol,type='sine',t0=0){if(!fxReady())return;const x=AU.ctx,t=x.currentTime+t0,o=x.createOscillator(),g=x.createGain();o.type=type;
  o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(AU.fx);o.start(t);o.stop(t+dur+.05)}
function loopSet(name,vol,build){if(!AU.ctx||!AU.fx)return;let L=AU.loops[name];
  if(!L){if(vol<=.001)return;const x=AU.ctx,g=x.createGain();g.gain.value=0;g.connect(AU.fx);L=AU.loops[name]={g};build(x,g,L)}
  L.g.gain.setTargetAtTime(vol,AU.ctx.currentTime,.4)}
const noiseLoop=(type,f,q=.7)=>(x,g,L)=>{const s=x.createBufferSource(),fl=x.createBiquadFilter();s.buffer=AU.noise;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;s.connect(fl);fl.connect(g);s.start()};
const fxStep=wet=>fxNoise(.06,wet?'bandpass':'highpass',wet?1400:2600,wet?.09:.05,wet?2:.7);
const fxCoin=()=>{fxTone(1320,1320,.12,.09,'square');fxTone(1760,1760,.35,.08,'square',.08)};
const fxHiss=()=>fxNoise(.35,'highpass',3500,.06);
const fxHorn=()=>{fxTone(330,320,.35,.06,'square');fxTone(415,405,.35,.05,'square')};
const fxThunder=()=>{fxNoise(2.8,'lowpass',140,.55,.5);fxNoise(.4,'lowpass',600,.25,.5)};
const fxBird=()=>{const b=2200+Math.random()*1800;for(let k=0;k<2+Math.floor(Math.random()*3);k++)fxTone(b,b*1.35,.09,.035,'sine',k*.13)};
const fxCricket=()=>{for(let k=0;k<4;k++)fxTone(4300,4250,.03,.012,'square',k*.06)};
function sfx(f){if(f===500){fxNoise(.25,'lowpass',500,.25);fxTone(180,120,.15,.08)}else if(f===300){fxNoise(.18,'lowpass',260,.4);fxTone(90,60,.2,.15)}else{for(let k=0;k<3;k++)fxNoise(.08,'lowpass',400,.35,1,k*.18)}}
function ambientTick(dt){
  if(!fxReady())return;const game=S.screen==='game'&&S.players&&S.speed,menu=S.screen==='menu';
  const rn=game&&S.clima?.hoje,h=S.t!=null?hourOf(S.t):17;
  loopSet('rain',rn?.2:0,noiseLoop('lowpass',1400));
  if(rn&&Math.random()<dt/22){fxThunder();G.flash=1}
  if((menu||game&&!rn&&h>=6&&h<18.5)&&Math.random()<dt/(menu?2.5:4))fxBird();
  if(game&&!rn&&(h>=19.5||h<5.5)&&Math.random()<dt/1.1)fxCricket();
  const siz=game&&S.players.some(p=>p.turno?.in)&&Object.values(S.kit||{}).some(K=>K.slots.length);
  loopSet('siz',siz?.06:0,noiseLoop('highpass',3200));
  let bd=1e9;if(game)BUSES.forEach(b=>S.players.forEach(p=>{if(!p.bus)bd=Math.min(bd,Math.hypot(b.x-p.x,laneY(b)-p.y))}));
  if(game&&S.players.some(p=>p.bus))bd=0;
  loopSet('eng',game?Math.max(0,.16*(1-bd/650)):0,(x,g,L)=>{const o=x.createOscillator(),fl=x.createBiquadFilter();o.type='sawtooth';o.frequency.value=46;fl.type='lowpass';fl.frequency.value=220;o.connect(fl);fl.connect(g);o.start();noiseLoop('lowpass',160)(x,g,L)});
}
addEventListener('keydown',()=>{if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume()},true);

/* ---------- porta e chave ---------- */
const inHouse=p=>inRect(p,[30,30,370,215]);
const keyWho=()=>S.chave==='casa'?'no chaveiro':esc(S.players[S.chave].name);
function doorAct(p,i){
  const P=S.porta,dentro=p.y<246,q=S.players[1-i];
  if(P.aberta){
    if(S.players.some(x=>x.x>189&&x.x<261&&x.y>231&&x.y<261)){toast('Tem alguém parado bem na porta. Dê um passo pra dentro ou pra fora.',i,true);return}
    P.aberta=false;P.avisou=false;sfx(300);toast(`${esc(p.name)} fechou a porta.${dentro?'':' Ela tranca sozinha: por fora, só abre com a chave.'}`,i);return}
  if(dentro||S.chave===i){P.aberta=true;sfx(500);toast(`${esc(p.name)} abriu a porta${!dentro?' com a chave':''}.`,i);return}
  if(inHouse(q)&&!q.turno){toast(`${esc(p.name)} está trancado(a) do lado de fora e bateu na porta! ${esc(q.name)}, venha abrir por dentro.`,-1,true);sfx(180);return}
  openPanel(i,'porta');
}
function keyAct(p,i){
  if(S.chave==='casa'){S.chave=i;toast(`${esc(p.name)} pegou a chave de casa. Quem sair sem ela fica trancado do lado de fora.`,i);return}
  if(S.chave===i){S.chave='casa';toast(`${esc(p.name)} pendurou a chave no chaveiro.`,i);return}
  toast(`O chaveiro está vazio: a chave está com ${esc(S.players[S.chave].name)}.`,i);
}
function sfx(f){try{const A=window.__ac||(window.__ac=new (window.AudioContext||window.webkitAudioContext)()),o=A.createOscillator(),g=A.createGain();o.frequency.value=f;o.type='square';g.gain.setValueAtTime(.04,A.currentTime);g.gain.exponentialRampToValueAtTime(.001,A.currentTime+.12);o.connect(g).connect(A.destination);o.start();o.stop(A.currentTime+.13)}catch(e){}}

/* ---------- poeira ---------- */
function poTick(dm){
  const C=S.casa,a=C.po;C.po=Math.min(100,C.po+dm/1440*11*(S.porta.aberta?2:1));
  if(a<50&&C.po>=50)toast(S.casa.moveis.includes('vassoura')?'A casa está juntando poeira. Passem a vassoura antes que alguém fique com alergia.':'A casa está juntando poeira. Comprem uma vassoura no computador (Loja de móveis, R$ 25) e limpem.',-1);
  if(a<75&&C.po>=75)toast('Poeira demais em casa! Quem ficar em casa assim pode pegar alergia.',-1,true);
  if(C.po>=75)S.players.forEach((p,i)=>{if(!inHouse(p)||p.alergia||p.doente>S.t)return;
    if(Math.random()<(C.po-70)/30*.0016*dm){p.alergia=true;p.doente=S.t+1440;addAnimo(-6);
      toast(`${esc(p.name)} pegou alergia de tanto pó! Fica doente (fome e sede caem mais rápido). Remédio no mercado (R$ 30) ou esperar passar. E limpem a casa!`,i,true)}});
  S.players.forEach(p=>{if(p.alergia&&p.doente<=S.t)p.alergia=false});
  if(S.porta.aberta&&!S.porta.avisou&&!S.players.some(inHouse)){S.porta.avisou=true;toast('A porta de casa ficou aberta e não tem ninguém lá: entra poeira e sujeira mais rápido.',-1,true)}
}

/* ---------- pessoas na rua ---------- */
const NPCK={
  info:{t:'Pedindo informação',fala:['Com licença, sabe onde fica o shopping?','Moço(a), qual ônibus vai pro centro?','Desculpa, a farmácia é pra que lado?']},
  ajuda:{t:'Precisando de ajuda',fala:['Uma senhora com quatro sacolas pesadas pede ajuda pra atravessar a rua.','Um senhor deixou cair as laranjas na calçada e não consegue juntar sozinho.']},
  vend:{t:'Vendedor insistente',fala:['Pano de prato, três por quinze! Leva, leva, é o último!','Bilhete premiado! Só R$ 15 e você concorre a uma moto!']},
  pede:{t:'Pedindo uma ajuda',fala:['Um rapaz pede R$ 5 pra completar a passagem do ônibus.','Uma moça diz que esqueceu a carteira e precisa de R$ 5 pro ônibus.']}
};
const DICAS=['Dica: entregar o pedido rápido rende gorjeta na cozinha.','Dica: o shopping vende guarda-chuva que nunca quebra.','Dica: casa limpa e com móveis agrada as visitas exigentes.','Dica: chegar no horário, seco e alimentado sobe a reputação.','Dica: quem sai sem a chave só entra se alguém abrir por dentro.'];
const NPCS=[];const NLOOK=['#7a5ea8','#c2703d','#3d8a8a','#8a8a3d','#b0456a','#4a6fa8','#6a8a4a','#a85a3a'];
const NPC_GAP=RITMO.ambulanteSeg;
// pouca gente na rua no começo (fase Pobre); cada fase de vida e cada fase da cidade trazem mais movimento
const npcWant=()=>Math.max(2,([3,5,7,10,13][cidF()]??8)+vidaF()*2);
function npcInit(){NPCS.length=0;const N=npcWant();for(let k=0;k<N;k++){const lane=k%2?262:352;
  NPCS.push({x:60+k*Math.round(1980/N),y:lane,dir:k%3?1:-1,sp:26+(k%3)*6,look:{shirt:NLOOK[k%8],skin:['#f1c7a3','#b98058','#8a5a3c','#e0b08a'][k%4],hair:['#222','#6b3b1e','#bbb','#c9a04a'][k%4],sex:k%2?'f':'m'},kind:null,fala:'',cd:0,stop:false,ph:0})}
  NPCS.forEach(n=>npcRoll(n))}
function npcRoll(n){const ks=Object.keys(NPCK);n.kind=Math.random()<.2?ks[Math.floor(Math.random()*ks.length)]:null;n.fala=n.kind?NPCK[n.kind].fala[Math.floor(Math.random()*NPCK[n.kind].fala.length)]:''}
function npcTick(dt){
  if(NPCS.length!==npcWant())npcInit();
  NPCS.forEach(n=>{n.stop=UI.npc.some((m,i)=>m===n&&UI.pan[i]?.id==='npc');if(n.stop)return;
    n.x+=n.dir*n.sp*dt*Math.min(S.speed,2)*(S.clima.hoje?1.3:1);n.ph+=dt*9*Math.min(S.speed,2);
    if(n.x>W-40){n.dir=-1}if(n.x<15){n.dir=1}
    if(n.cd<S.t-600&&!n.kind&&Math.random()<dt*.02)npcRoll(n)});
  // no máximo 1 pessoa parando vocês a cada 3 minutos de jogo rodando (pausa não conta), e nunca a mesma duas vezes seguidas
  if(S.npcT==null)S.npcT=NPC_GAP/2;if(S.npcT>0){S.npcT-=dt;return}
  S.players.forEach((p,i)=>{
    if(S.npcT>0||p.busy||UI.pan[i]||p.turno||p.hold||p.bus||onFloor(p.x,p.y)||(p.npcCd||0)>S.t)return;
    const n=NPCS.find((n,k)=>n.kind&&n.cd<=S.t&&k!==S.npcLast&&n.kind!==S.npcKind&&Math.hypot(n.x-p.x,n.y-p.y)<30);if(!n)return;
    n.cd=S.t+300;p.npcCd=S.t+90;S.npcT=NPC_GAP;S.npcLast=NPCS.indexOf(n);S.npcKind=n.kind;UI.npc[i]=n;UI.pan[i]={id:'npc',sel:0};renderPanels()});
}
function npcPanel(p,i,o,info){
  const n=UI.npc[i];if(!n){UI.pan[i]=null;return 'Rua'}
  const k=n.kind,done=(txt)=>{n.kind=null;UI.npc[i]=null;if(txt)toast(txt,i)},nm=esc(p.name);
  info.push(`<q>${n.fala}</q>`);
  if(k==='info'){
    o.push({l:'Parar e explicar o caminho',s:'15 min · +3 de ânimo · pode ganhar uma dica',fn:()=>{setBusy(p,'npc',15);addAnimo(3);done(`${nm} explicou o caminho. A pessoa agradeceu e contou: ${DICAS[Math.floor(Math.random()*DICAS.length)]}`)}});
    o.push({l:'Seguir sem parar',s:'sem perder tempo',fn:()=>{UI.pan[i]=null;done(Math.random()<.3?(addAnimo(-2),`${nm} passou reto e ouviu um "grosso!" pelas costas (-2 de ânimo).`):'')}})}
  if(k==='ajuda'){
    o.push({l:'Parar e ajudar',s:'30 min · +6 de ânimo · às vezes ganha um agrado',fn:()=>{setBusy(p,'npc',30);addAnimo(6);const g=Math.random()<.35;if(g){S.money+=20}done(`${nm} ajudou. ${g?'Ganhou R$ 20 de agradecimento: "Toma, compra um lanche!"':'Ganhou um sorriso e um "Deus te abençoe".'}`)}});
    o.push({l:'Seguir sem parar',s:'sem perder tempo · pode pesar na consciência',fn:()=>{UI.pan[i]=null;done(Math.random()<.5?(addAnimo(-3),`${nm} seguiu, mas ficou com a consciência pesada (-3 de ânimo).`):'')}})}
  if(k==='vend'){
    o.push({l:'Comprar pra se livrar · R$ 15',s:'5 min · o pano de prato tira um pouco da sujeira de casa',dis:S.money<15,fn:()=>{S.money-=15;setBusy(p,'npc',5);sujar(-6);done(`${nm} comprou. O vendedor sorriu e já foi atrás de outra pessoa.`)}});
    o.push({l:'Ouvir e recusar com educação',s:'20 min presa na conversa',fn:()=>{setBusy(p,'npc',20);done(`${nm} ouviu a história inteira do vendedor e recusou. Vinte minutos perdidos.`)}});
    o.push({l:'Seguir andando',s:'ele vai atrás por um tempo: 10 min perdidos',fn:()=>{setBusy(p,'npc',10);done(`O vendedor seguiu ${nm} por meio quarteirão insistindo. Dez minutos perdidos.`)}})}
  if(k==='pede'){
    o.push({l:'Dar R$ 5',s:'+3 de ânimo',dis:S.money<5,fn:()=>{S.money-=5;addAnimo(3);UI.pan[i]=null;done(`${nm} ajudou com R$ 5. "Valeu demais!"`)}});
    o.push({l:'Dizer que não tem e seguir',s:'sem gastar',fn:()=>{UI.pan[i]=null;done(Math.random()<.4?(addAnimo(-2),`${nm} seguiu, meio sem graça (-2 de ânimo).`):'')}})}
  return NPCK[k]?.t||'Rua';
}

/* ---------- a cidade que cresce ---------- */
const CFASES=[
  {n:'Bairro esquecido',min:0,txt:''},
  {n:'Bairro acordando',min:10,txt:'O terreno baldio virou praça com banco e árvores, os buracos da rua foram tapados, a padaria reabriu (com vaga de padeiro) e começou a obra de uma academia.'},
  {n:'Bairro crescendo',min:25,txt:'O Edifício Aurora ficou pronto, a rua ganhou asfalto novo e postes, a praça ficou florida e a academia abriu, com vaga de recepcionista.'},
  {n:'Bairro próspero',min:45,txt:'A praça ganhou chafariz, a calçada ganhou floreiras, tem gente pra todo lado e a academia abriu vaga de instrutor(a).'},
  {n:'Centro movimentado',min:70,txt:'Arranha-céus novos tomaram o horizonte da cidade grande e o movimento não para.'}
];
const cidF=()=>S.cid?S.cid.fase:0;
const cidMax=()=>S.city>=2?4:3;
function cidAdd(v){
  if(!S.cid)return;S.cid.pts+=v*(S.cfast?8:1)*(S.city>=2?1.5:1);
  let f=S.cid.fase;while(f<cidMax()&&S.cid.pts>=CFASES[f+1].min)f++;
  if(f!==S.cid.fase){S.cid.fase=f;toast(`A cidade cresceu: <b>${CFASES[f].n}</b>! ${CFASES[f].txt}`,-1);try{chime()}catch(e){}}
}

/* ---------- salvar o jogo (navegador + conta) ---------- */
const SV={k:'cdz3d-save',old:'cdz3d-save-old',db:null,uid:null,cloud:null,cloudOld:null,checked:false,busy:false,q:{},lastCloud:0,lastLocal:0,err:'',localErr:false};
function svRead(k){try{const j=localStorage.getItem(k);return j?JSON.parse(j):null}catch(e){return null}}
function svPack(){return {v:1,at:Date.now(),dia:Math.floor(S.t/1440)+1,money:S.money,names:S.players.map(p=>p.name),mode:S.mode,city:S.city,fim:S.screen==='over',json:JSON.stringify(FORA.p?{...S,speed:FORA.spd}:S)}}
const newer=(a,b)=>!a?b:!b?a:(b.at>a.at?b:a);
const svBest=()=>newer(svRead(SV.k),SV.cloud),svOldBest=()=>newer(svRead(SV.old),SV.cloudOld);
function saveNow(cloudToo){
  if(NET.role==='guest'||!S.players||!(S.screen==='game'||S.screen==='over'))return;
  let pk;try{pk=svPack()}catch(e){SV.localErr=true;svHud();return}
  try{localStorage.setItem(SV.k,JSON.stringify(pk));SV.lastLocal=Date.now();SV.localErr=false}catch(e){SV.localErr=true}
  if(cloudToo||Date.now()-SV.lastCloud>45000)cloudPut('main',pk);
  svHud();
}
async function cloudPut(id,pk){
  if(!SV.db||!SV.uid||!SV.checked)return;
  if(SV.busy){SV.q[id]=pk;return}
  SV.busy=true;
  try{await SV.db.doc(`data/users/${SV.uid}/${id}`).set(pk);if(id==='main'){SV.lastCloud=Date.now();SV.cloud=pk}else SV.cloudOld=pk;SV.err=''}
  catch(e){SV.err='a conta não respondeu'}
  SV.busy=false;svHud();
  const nx=Object.keys(SV.q)[0];if(nx){const v=SV.q[nx];delete SV.q[nx];cloudPut(nx,v)}
}
function svBackup(){
  const cur=svBest();if(!cur||cur.fim)return;const old=svOldBest();
  if(old&&cur.dia<3&&cur.dia<old.dia)return;  // não troca um jogo longo por um que mal começou
  try{localStorage.setItem(SV.old,JSON.stringify(cur))}catch(e){}SV.cloudOld=cur;cloudPut('old',cur);
}
function svHud(){
  const el=$('hSave');if(!el)return;const t=SV.lastLocal?new Date(SV.lastLocal).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'';
  const nuvem=SV.lastCloud&&Date.now()-SV.lastCloud<120000;
  el.textContent=SV.localErr&&!nuvem?'erro ao salvar!':!t?'ainda não':`${t} · ${nuvem?'navegador + conta':SV.db&&SV.checked?'navegador (conta em seguida)':'só neste navegador'}`;
  $('hSaveBox').classList.toggle('bad',SV.localErr&&!nuvem);
}
function migrate(){
  S.animo??=70;S.evDone??={};S.ev??=null;S.kit??={b:mkKit(),p:mkKit()};S.casa.moveis??=[];if(!S.casa.v2){['vassoura','tapete','sofa'].forEach(id=>{if(!S.casa.moveis.includes(id))S.casa.moveis.push(id)});S.casa.v2=1}S.casa.suj??=15;S.casa.po??=10;S.porta??={aberta:true,avisou:false};S.chave??='casa';S.vis??={n:0,next:null,told:false,cur:null,ate:0};S.contas??=null;S.corte??=false;S.surp??=null;S.stats??={ped:0,cursos:0,visOk:0,contas:0};S.goals??={};S.rel??={stage:0,juntos:-1,since:0};S.clima??={hoje:false,amanha:false};S.bebe??=null;S.city??=1;S.lastDay??=Math.floor(S.t/1440);S.zero??=0;
  S.cid??={pts:Math.floor(S.t/1440),fase:0};
  S.vida??=S.city>=2?2:0;
  S.tut??=S.t>2*1440?99:0;S.viva??=vivaNovo();S.tutO??={};S.diaRes??={g:0,s:0};S.extrato??=[];S.msgs??=[];S.msgN??=[0,0];S.pet??=null;S.resumo??=null;S.viz??={neusa:{a:10},ze:{a:10}};S.banco??={poup:0,div:0};S.corteA??=!!S.corte;S.horta??={c:[null,null,null],cerca:false};S.radio??=false;S.neg??=null;if(!S.aniv){const a=dataDe(S.t+4*1440),b=dataDe(S.t+10*1440);S.aniv=[{d:a.getUTCDate(),m:a.getUTCMonth()+1},{d:b.getUTCDate(),m:b.getUTCMonth()+1}]}S.luxoDia??=(S.vida>=3?Math.floor(S.t/1440)+1:0);S.rankOk??=0;
  if(!S.medals){S.medals={};MEDALS.forEach(m=>{try{if(m.ok())S.medals[m.id]=Math.floor(S.t/1440)+1}catch(e){}})}  // save antigo: o que já tinha feito conta sem fazer festa
  S.players.forEach(p=>{p.treino??=(p.job&&p.wd>=0?{[treKey(p.job)]:1}:{});p.tre??=null;p.energia??=90;p.doente??=0;p.piora??=0;p.trial??=null;p.hold??=null;p.turno??=null;p.stress??=0;p.nivel??={b:0,p:0};p.xp??={b:0,p:0};p.rep??=50;p.bons??={};p.prom??={};p.tarefa??=null;p.bronca??=null;p.guarda??=false;p.molhado??=0;p.dur??=0;p.roupas??={};if(p.roupa){p.roupas.social=1;p.veste??='social'}p.risco??=0;if(!S.mapV2)p.x=SX(p.x)});S.mapV2=true;
  cidAdd(0);
}
function loadSave(pk){
  let d;try{d=JSON.parse(pk.json)}catch(e){alert('Esse jogo salvo está danificado.');return false}
  if(!d||!d.players){alert('Esse jogo salvo está danificado.');return false}
  musicStop();S=d;migrate();
  S.players.forEach(p=>{if(p.bus){const st=STOPS[p.bus.dest??p.bus.from]||STOPS[0];p.x=st.x;p.y=st.y;p.bus=null}});
  if(S.screen!=='over')S.screen='game';if(S.speed==null)S.speed=1;
  UI.pan=[null,null];UI.toasts=[];if(UI.npc)UI.npc=[null,null];NPCS.length=0;G.cidKey=null;
  show();if(S.screen==='game')toast(`Jogo carregado: dia ${pk.dia}. Continuem de onde pararam!`,-1);
  return true;
}
const bkEncode=pk=>'CDZ1:'+btoa(unescape(encodeURIComponent(JSON.stringify(pk))));
const bkDecode=s=>{s=s.trim();if(!s.startsWith('CDZ1:'))throw 0;return JSON.parse(decodeURIComponent(escape(atob(s.slice(5)))))};
function syncSaveUI(){
  const b=svBest(),o=svOldBest(),r=$('resume');if(!r)return;
  r.hidden=!b;$('play').textContent=b?'Novo jogo':'Jogar';$('play').classList.toggle('alt',!!b);
  const ago=ms=>{const m=Math.round(ms/60000);return m<1?'agora há pouco':m<60?`há ${m} min`:m<1440?`há ${Math.round(m/60)}h`:`há ${Math.round(m/1440)} dia(s)`};
  const onde=SV.db&&SV.checked?'neste navegador e na sua conta (abre em outro aparelho também)':SV.err?'neste navegador (a conta não respondeu agora)':'neste navegador';
  let html=b?`${esc(b.names.join(' e '))} · dia ${b.dia} · ${money(b.money)}${b.city===2?' · cidade grande':''}${b.fim?' · história terminada':''}<small>Salvo ${ago(Date.now()-b.at)}, ${onde}. O jogo salva sozinho a cada 15 segundos.</small>`:`<small>O jogo salva sozinho enquanto vocês jogam: ${onde}.</small>`;
  if(o&&(!b||o.json!==b.json))html+=`<small><button class="linkb" id="resumeOld">Recuperar o jogo anterior (${esc(o.names.join(' e '))}, dia ${o.dia})</button></small>`;
  $('svinfo').innerHTML=html;
  if($('resumeOld'))$('resumeOld').onclick=()=>{const cur=svBest(),old=svOldBest();if(cur&&!cur.fim){try{localStorage.setItem(SV.old,JSON.stringify(cur))}catch(e){}SV.cloudOld=cur;cloudPut('old',cur)}if(loadSave(old))saveNow(true)};
}
$('resume').addEventListener('click',()=>{const b=svBest();if(b&&loadSave(b))saveNow(false)});
setInterval(()=>{if(S.screen==='game')saveNow(false);else if(S.screen==='menu')syncSaveUI()},15000);
addEventListener('pagehide',()=>saveNow(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow(true)});
(function cloudInit(tries){
  (async()=>{
    const w=window.claude;if(!w||!w.use)return;
    const [db,user]=await Promise.all([w.use('db'),w.use('user')]);if(!db||!user)return;
    const uid=await user.id();if(!uid)return;SV.db=db;SV.uid=uid;
    const tm=new Promise((_,r)=>setTimeout(()=>r(new Error('tempo')),10000));
    const [a,b]=await Promise.race([Promise.all([db.doc(`data/users/${uid}/main`).get(),db.doc(`data/users/${uid}/old`).get()]),tm]);
    if((!a.exists&&a.metadata?.fromCache)||(!b.exists&&b.metadata?.fromCache))throw new Error('cache');
    if(a.exists)SV.cloud={...a.data()};if(b.exists)SV.cloudOld={...b.data()};
    SV.checked=true;SV.err='';
    if(S.players&&SV.cloud&&!SV.cloud.fim&&(!SV.cloudOld||SV.cloud.dia>=SV.cloudOld.dia)){SV.cloudOld=SV.cloud;cloudPut('old',SV.cloud)}  // já está jogando: guarda o que estava na conta
    syncSaveUI();svHud();
    const l=svRead(SV.k);if(l&&(!SV.cloud||l.at>SV.cloud.at))cloudPut('main',l);  // o navegador tinha algo mais novo: manda pra conta
  })().catch(()=>{SV.err='a conta não respondeu';syncSaveUI();if(tries<4)setTimeout(()=>cloudInit(tries+1),15000)});
})(0);

/* ---------- online: cada um na sua casa ----------
   Quem cria a sala (anfitrião) roda o jogo inteiro e manda o estado; quem entra manda só teclas e cliques. */
const NET={room:null,r:null,role:null,code:'',me:0,on:false,myPeer:null,hostPeer:null,guestPeer:null,guestName:'',gsess:'',gheld:new Set(),gact:0,
  held:new Set(),acts:[],actId:0,sess:Math.random().toString(36).slice(2,8),parts:{},lastQ:0,q:0,tick:0,waitT:null,lastHeard:0,offs:[],wait:null,lost:0,gid:'',glast:0};
// identidade deste aparelho (fica no navegador): se o celular cair e entrar de novo, o PC reconhece e devolve o mesmo personagem
const GID=(()=>{try{let g=localStorage.getItem('cdz3d-gid');if(!g){g=Math.random().toString(36).slice(2,10);localStorage.setItem('cdz3d-gid',g)}return g}catch(e){return NET.sess}})();
const WAITMS=5*60000,mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
/* sair da tela (trocar de aba, minimizar, ir pra outro app) não pausa: só depois de 1 minuto fora, e volta sozinho quando a pessoa volta.
   FORA.eu = quando ESTA tela foi escondida; NET.wait = o outro jogador está fora (desde) e, passado o minuto, até quando o lugar fica guardado (until) */
const FORAMS=60000,FORA={eu:0,p:false,spd:0,w:null,iv:null,bat:0,hud:0};
const PAIR={KeyW:'ArrowUp',KeyS:'ArrowDown',KeyA:'ArrowLeft',KeyD:'ArrowRight',KeyE:'Enter',KeyQ:'ShiftRight',NumpadEnter:'Enter',Backspace:'ShiftRight',KeyC:'Period'};
const PAIRR={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD',Enter:'KeyE',NumpadEnter:'KeyE',ShiftRight:'KeyQ',Backspace:'KeyQ',Period:'KeyC',NumpadDecimal:'KeyC'};
function netMap(c){if(NET.role==='guest')return PAIR[c]||c;if(NET.role==='host'&&remoto())return PAIRR[c]||c;return c}
// quem esta tela controla: online, só o próprio personagem (mesmo se a internet piscar); no mesmo PC, os dois
const remoto=()=>NET.role==='guest'||(NET.role==='host'&&(NET.on||!!NET.wait));
const meu=i=>!remoto()||i===NET.me;
const isHeld=x=>UI.keys.has(x)||(NET.role==='host'&&NET.on&&NET.gheld.has(x));
const P2CODES=new Set(Object.values(KEYS[1]).flat());
const ostat=html=>{$('ostat').innerHTML=html};
async function netRoom(){
  if(NET.room)return NET.room;
  const w=window.claude;if(!w||!w.use){ostat('Não deu pra ligar o modo online neste navegador.');return null}
  ostat('Conectando…');
  const room=await Promise.race([w.use('room').catch(()=>null),new Promise(r=>setTimeout(()=>r(null),8000))]);if(!room)return null;
  NET.room=room;return room;
}
/* sala pelo saguão (lobby) da página: todo mundo com o jogo aberto está nele; o código vai na presença */
function netErr(e){if(NET.role==='guest'&&!NET.on)ostat('Erro de conexão ('+esc(e&&e.code||'?')+'). Atualize a página e tente de novo.')}
async function netDb(){try{return SV.db||(window.claude&&await window.claude.use('db'))||null}catch(e){return null}}
/* dois caminhos ao mesmo tempo: a conexão ao vivo (room) e um canal reserva pela conta (db), que funciona
   mesmo quando os dois aparelhos não se enxergam ao vivo (ex.: app do Claude no celular + navegador no PC) */
function netLink(room,db,role){
  const code=NET.code,me=role==='host'?'h':'g',them=role==='host'?'g':'h';
  const L={room,db,mine:{},theirs:null,rp:[],fns:[],tfn:{},busy:false,dirty:false,offs:[],buf:{},pend:{},lastW:0};
  const myDoc=db?db.doc(`salas/${code}/x/${me}`):null,theirDoc=db?db.doc(`salas/${code}/x/${them}`):null;
  const fake=()=>{const t=L.theirs;if(!t||Math.abs(Date.now()-(t.at||0))>120000)return [];const p={...(t.p||{})};
    if(role==='guest'&&p.g==='db-g')p.g=NET.myPeer||'db-g';return [{peer:'db-'+them,sameTab:false,isMe:false,presence:p}]};
  const fire=()=>{const self=L.rp.some(p=>p.sameTab)?[]:[{peer:'db-'+me,sameTab:true,isMe:true,presence:L.mine}];
    const ps=[...L.rp,...self,...fake()];L.fns.forEach(f=>{try{f({peers:ps})}catch(e){console.error(e)}})};
  const write=async()=>{if(!myDoc||L.busy||!L.dirty)return;const w=300-(Date.now()-L.lastW);if(w>0){setTimeout(write,w);return}
    L.busy=true;L.dirty=false;L.lastW=Date.now();try{await myDoc.set({at:Date.now(),j:JSON.stringify({p:L.mine,...L.pend})})}catch(e){}L.busy=false;if(L.dirty)write()};
  const mark=()=>{L.dirty=true;write()};
  if(theirDoc){try{const off=theirDoc.onSnapshot(s=>{
      if(!s.exists){L.theirs=null;fire();return}let d;try{const raw=s.data();d={at:raw.at,...JSON.parse(raw.j||'{}')}}catch(e){return}const prev=L.theirs;L.theirs=d;
      if(role==='guest'){const H=x=>(L.tfn[x]||[]);
        if(d.st&&(!prev||!prev.st||prev.st.q!==d.st.q))H('st').forEach(f=>f({peer:'db-h',data:{q:d.st.q,k:0,n:1,d:d.st.txt}}));
        if(d.ps)H('ps').forEach(f=>f({peer:'db-h',data:d.ps}));
        if(d.wt&&(!prev||prev.wt!==d.wt))H('wt').forEach(f=>f({peer:'db-h',data:1}))}
      fire()},()=>{});if(typeof off==='function')L.offs.push(off)}catch(e){}}
  if(room){try{L.offs.push(room.onPeers(ch=>{L.rp=ch.peers.filter(p=>p.sameTab||(p.presence&&p.presence.c===code));fire()},netErr))}catch(e){}}
  const hb=setInterval(()=>{mark();fire()},10000);L.offs.push(()=>clearInterval(hb));
  return {db,
    presence:p=>{for(const k in p){if(p[k]===null)delete L.mine[k];else L.mine[k]=p[k]}mark();return room?room.presence(p).catch(()=>{}):Promise.resolve()},
    onPeers:fn=>{L.fns.push(fn);setTimeout(fire,0);return ()=>{L.fns=L.fns.filter(x=>x!==fn)}},
    on:(t,f)=>{(L.tfn[t]||(L.tfn[t]=[])).push(f);const u=room?room.on(t,f,netErr):null;return ()=>{L.tfn[t]=(L.tfn[t]||[]).filter(x=>x!==f);if(u)u()}},
    emit:(t,d)=>{if(room)room.emit(t,d).catch(()=>{});
      if(myDoc&&role==='host'&&NET.guestPeer==='db-g'){
        if(t==='st'){const B=L.buf[d.q]||(L.buf[d.q]={n:d.n,got:[],c:0});if(B.got[d.k]==null){B.got[d.k]=d.d;B.c++}
          if(B.c>=B.n){L.pend.st={q:d.q,txt:B.got.join('')};for(const q in L.buf)if(+q<=d.q)delete L.buf[q];mark()}}
        else if(t==='ps'){L.pend.ps=d;mark()}else if(t==='wt'){if(!L.pend.wt||Date.now()-L.pend.wt>3000){L.pend.wt=Date.now();mark()}}}
      return Promise.resolve()},
    leave:()=>{L.offs.forEach(f=>{try{f()}catch(e){}});L.fns=[];if(myDoc)myDoc.delete().catch(()=>{});
      if(room)room.presence({r:null,c:null,g:null,nm:null,s:null,h:null,a:null,v:null,lb:null,md:null,f:null}).catch(()=>{})}};
}
/* teste de conexão: diz na tela (e grava em diag/) se este aparelho está logado, se grava na conta e se vê a sala ao vivo */
async function netProbe(){const out=[];let uid=null,R=NET.room;
  try{const u=window.claude&&await Promise.race([window.claude.use('user'),new Promise(r=>setTimeout(()=>r(null),6000))]);uid=u?await u.id():null}catch(e){}
  
  try{out.push('servidor: '+(R?(R.connected()?'ligado':'acordando (pode levar até 1 minuto)')+', '+R.peers().length+' aparelho(s)':'indisponível'))}catch(e){out.push('ao vivo: erro')}
  const db=await netDb(),ua=navigator.userAgent,dev=/iPhone|iPad|Android/i.test(ua)?'celular':'pc',app=matchMedia('(display-mode: standalone)').matches?'app instalado':'navegador';out.push(dev+' · '+app);
  if(db){try{await Promise.race([db.doc('diag/'+NET.sess).set({at:Date.now(),dev,app,login:!!uid,role:NET.role,code:NET.code,live:R?!!R.connected():false,peers:R?R.peers().length:0}),new Promise((_,r)=>setTimeout(()=>r({code:'sem resposta'}),8000))]);out.push('conta: gravou OK')}
    catch(e){out.push('conta: NÃO gravou ('+esc(String(e&&e.code||'erro'))+')')}}
  NET.probe='Teste de conexão: '+out.join(' · ');
  if(NET.role==='host'&&!NET.on&&$('ostat'))$('ostat').insertAdjacentHTML('beforeend','<small style="display:block;opacity:.75;font-weight:700;font-size:13px;margin-top:6px">'+NET.probe+'</small>');}
function netDiag(){const r=NET.room;if(!r)return '';let n=0,ok=false;try{n=r.peers().length;ok=r.connected()}catch(e){}
  return `<small style="display:block;opacity:.75;font-weight:700;font-size:13px;margin-top:6px">${ok?'Conectado ao servidor':'Ligando ao servidor (se ele estava dormindo, leva até 1 minuto)…'} · ${n} aparelho(s) nesta sala${NET.probe?'<br>'+NET.probe:''}</small>`}
function netReset(){NET.offs.forEach(f=>{try{f()}catch(e){}});NET.offs=[];try{NET.r&&NET.r.leave()}catch(e){}
  clearTimeout(NET.busyT);NET.busyT=null;
  Object.assign(NET,{r:null,role:null,on:false,me:0,hostPeer:null,guestPeer:null,guestName:'',gheld:new Set(),gact:0,held:new Set(),acts:[],parts:{},lastQ:0,gpos:null,gfr:false,lp:null,sx:null,wait:null,lost:0,gid:'',glast:0,gold:new Set(),fo:'',semEsp:false});foraTick();clearTimeout(NET.waitT);$('ohostbtns').hidden=true;$('onl').classList.remove('linked');LOB.me=null;LOB.them=null;LOB.lastK='';$('olob').hidden=true}
async function netHost(){
  netReset();const room=await netRoom(),db=await netDb();if(!room&&!db){ostat('Não deu pra conectar agora. Confira a internet e tente de novo.');return}
  const code=String(1000+Math.floor(Math.random()*9000));
  NET.code=code;NET.r=netLink(room,db,'host');
  NET.role='host';NET.me=0;NET.r.presence({r:'h',c:code,v:7,g:null}).catch(()=>{});
  NET.offs.push(NET.r.on('ps',m=>{if(NET.role==='host'&&m.peer===NET.guestPeer&&m.data){NET.glast=performance.now();if(m.data.g)netGotPos(m.data.g)}}));
  NET.offs.push(NET.r.onPeers(netPeersHost));NET.probe='';netProbe();
  ostat(`Código da sala:<span class="ocode">${code}</span><b class="owait">⏳ Esperando parceiro...</b><br>Mande esse código pro seu parceiro(a) e deixe esta tela aberta.`);
}
function netPeersHost(ch){
  const ps=ch.peers,now=performance.now();let g=NET.guestPeer&&ps.find(p=>p.peer===NET.guestPeer);
  // o celular voltou com uma conexão nova enquanto a antiga ainda aparece (travou, fechou o app...):
  // se é o mesmo aparelho, o mesmo nome, ou a antiga está muda há 12 s, a nova assume o lugar na hora
  const gold=NET.gold||(NET.gold=new Set()),isG=p=>!p.sameTab&&!gold.has(p.peer)&&p.presence&&p.presence.r==='g';
  const cand=ps.find(p=>isG(p)&&p.peer!==NET.guestPeer&&!/^db-/.test(p.peer));  // o canal reserva é o mesmo aparelho, não conta
  if(g&&cand){const pc=cand.presence,same=(pc.id&&pc.id===NET.gid)||String(pc.nm||'').trim().toLowerCase()===NET.guestName.toLowerCase();if(same||now-(NET.glast||0)>12000){gold.add(g.peer);g=null}}
  if(NET.guestPeer&&!g){const nm=NET.guestName;NET.guestPeer=null;NET.on=false;$('onl').classList.remove('linked');NET.gheld=new Set();NET.r.presence({g:null});
    // em jogo: continua por 1 minuto; se não voltar, pausa e guarda o lugar por 5 minutos (foraTick)
    if(S.screen==='game'){foraParceiro(nm)}
    else ostat(`Código da sala:<span class="ocode">${NET.code}</span>${esc(nm)} saiu.<br><b class="owait">⏳ Esperando parceiro...</b>`);LOB.them=null;LOB.lastK='';if(LOB.me)LOB.me.ok=0;lobRender();hud(true)}
  if(!g){g=cand||ps.find(isG);
    if(g){NET.guestPeer=g.peer;NET.on=true;NET.gpos=null;NET.glast=now;NET.gid=String(g.presence.id||'');$('onl').classList.add('linked');NET.gact=0;NET.gsess='';NET.guestName=String(g.presence.nm||'Jogador 2').slice(0,12);NET.r.presence({g:g.peer});
      const back=NET.wait;if(back){if(!g.presence.f)NET.wait=null;foraTick();NET.gep=(NET.gep||0)+1;NET.lst='';NET.lp=null;netWaitShow()}
      if(S.screen==='menu'){ostat(`Código da sala:<span class="ocode">${NET.code}</span><b>${esc(NET.guestName)} entrou!</b> Agora cada um escolhe quem vai ser.`);$('ohostbtns').hidden=!svBest();$('ocont').hidden=!svBest();lobInit()}
      else if(S.screen==='game'&&!NET.wait)toast(back?`${esc(NET.guestName)} voltou! O jogo continua, com o(a) ${esc(S.players[1].name)}.`:`${esc(NET.guestName)} entrou na sala e controla o(a) ${esc(S.players[1].name)}.`,-1);
      UI.keys.clear();hud(true)}}
  if(!g)return;
  const pr=g.presence||{};if(S.screen==='menu')lobGot(pr.lb);
  // o outro jogador avisou que saiu da tela (f) ou que voltou
  if(pr.f){if(S.screen==='game')foraParceiro(NET.guestName)}
  else{NET.semEsp=false;if(NET.wait){NET.wait=null;foraTick();netWaitShow();if(S.screen==='game')toast(`${esc(NET.guestName)} voltou! O jogo continua.`,-1)}}
  NET.gheld=new Set((pr.h||[]).filter(c=>P2CODES.has(c)));
  if(pr.s!==NET.gsess){NET.gsess=pr.s;NET.gact=0;NET.gpos=null}
  if(pr.q)netGotPos(pr.q);
  (pr.a||[]).forEach(a=>{if(!Array.isArray(a)||!(a[0]>NET.gact))return;NET.gact=a[0];
    if(a[1]==='s'||a[1]==='n'){if(S.screen==='cut'){if(a[1]==='n')cutAdvance();else{CUT.skip[1]=1;cutSkipUI();if(CUT.skip[0])newGame()}}return}
    if(S.screen!=='game')return;
    const [,t,v,pos]=a,p2=S.players&&S.players[1];
    // a ação vem com a posição de quem apertou: o PC usa ela, senão o "Usar" erraria o lugar por causa do atraso
    if(p2&&Array.isArray(pos)&&!p2.busy&&!p2.bus&&Math.hypot(pos[0]-p2.x,pos[1]-p2.y)<80&&!collide(pos[0],pos[1],11)){p2.x=pos[0];p2.y=pos[1]}if(t==='k'&&P2CODES.has(v))keyPress(v);else if(t==='c'&&Number.isInteger(v))choose(1,v);else if(t==='e'&&Number.isInteger(v)&&S.ev)chooseEv(v,1);else if(t==='t')treSkip(1)});
}
async function netJoin(){
  const code=$('ocode').value.trim(),nm=$('oname').value.trim().slice(0,12);
  if(!/^\d{4}$/.test(code)){ostat('O código tem 4 números.');return}if(!nm){ostat('Escreva seu nome.');$('oname').focus();return}
  netReset();const room=await netRoom(),db=await netDb();if(!room&&!db){ostat('Não deu pra conectar agora. Confira a internet e tente de novo.');return}
  NET.code=code;NET.r=netLink(room,db,'guest');
  NET.role='guest';NET.me=1;NET.r.presence({r:'g',c:code,nm,s:NET.sess,id:GID,h:[],a:[],f:document.hidden?1:null}).catch(()=>{});
  try{localStorage.setItem('cdz3d-sala',JSON.stringify({code,nm,at:Date.now()}))}catch(e){}
  ostat('Procurando a sala…'+netDiag());
  NET.offs.push(NET.r.onPeers(netPeersGuest));NET.probe='';netProbe();
  NET.offs.push(NET.r.on('st',m=>{if(m.peer===NET.hostPeer)netPart(m.data)}));
  NET.offs.push(NET.r.on('ps',m=>{if(m.peer===NET.hostPeer)netPos(m.data)}));
  NET.offs.push(NET.r.on('wt',m=>{if(m.peer===NET.hostPeer&&S.screen!=='menu')guestToMenu('Quem criou a sala voltou pro menu. Esperando o jogo recomeçar…')}));
  NET.waitT=setTimeout(()=>{if(!NET.hostPeer){ostat('Não achei sala com esse código. Confira com quem criou e se a pessoa está na tela "Jogar online".'+netDiag());netReset()}},15000);
}
function netPeersGuest(ch){
  // numa piscada da conexão ao vivo a lista vem sem este aparelho e aparece só o canal reserva ("db-g"): não troca o nome verdadeiro por ele
  const me=ch.peers.find(p=>p.sameTab);if(me&&!(/^db-/.test(me.peer)&&NET.myPeer&&!/^db-/.test(NET.myPeer)&&NET.hostPeer!=='db-h'))NET.myPeer=me.peer;
  const h=ch.peers.find(p=>!p.sameTab&&p.presence&&p.presence.r==='h');
  if(!h&&!NET.hostPeer&&NET.role==='guest'&&!NET.lost)ostat('Procurando a sala…'+netDiag());
  if(!h){if(NET.hostPeer){NET.hostPeer=null;NET.on=false;
      // no meio do jogo: segura o personagem e fica tentando voltar por 5 minutos
      if(S.screen==='game'){NET.lost=Date.now();netWaitShow()}
      else{guestToMenu('Quem criou a sala saiu. A partida acabou por aqui (o jogo fica salvo com essa pessoa).');netReset()}}
    return}
  if(h.presence.g&&NET.myPeer&&h.presence.g!==NET.myPeer){
    // a sala ainda está presa na conexão antiga deste aparelho: o PC troca pra nova em instantes
    if(!NET.busyT){if(!NET.lost)ostat('A sala ainda está ligada na sua conexão antiga. Retomando o seu lugar…');
      NET.busyT=setTimeout(()=>{NET.busyT=null;if(NET.role==='guest'&&!NET.on){if(S.screen==='game')guestToMenu('');ostat('Essa sala já tem dois jogadores.');netReset()}},15000)}
    if(!NET.hostPeer)NET.hostPeer=h.peer;clearTimeout(NET.waitT);return}
  if(!NET.hostPeer||NET.hostPeer!==h.peer&&NET.lost){NET.hostPeer=h.peer;clearTimeout(NET.waitT);
    if(h.presence.v!==7){ostat('Achei a sala, mas o computador de quem criou está com a <b>versão antiga</b> do jogo. No PC: atualize a página (F5), clique em Jogar online e crie a sala de novo. Depois use o código novo aqui.');netReset();return}
    if(!NET.on&&!NET.lost)ostat('Sala encontrada! Conectando…');
    if(!NET.lost)NET.waitT=setTimeout(()=>{if(!NET.on&&NET.role==='guest'){ostat('Achei a sala, mas quem criou não respondeu. No PC: atualize a página (F5), crie a sala de novo e tente com o código novo.');netReset()}},12000)}
  if(h.presence.g===NET.myPeer&&!NET.on){NET.on=true;clearTimeout(NET.waitT);clearTimeout(NET.busyT);NET.busyT=null;$('onl').classList.add('linked');
    try{localStorage.setItem('cdz3d-sala',JSON.stringify({code:NET.code,nm:$('oname').value.trim(),at:Date.now()}))}catch(e){}
    if(NET.lost){NET.lost=0;netWaitShow();toast('Conexão de volta! O jogo continua.',NET.me)}
    if(S.screen==='menu'){ostat('<b>Conectado!</b> Agora cada um escolhe quem vai ser. O jogo começa quando os dois confirmarem.');lobInit()}}
  if(h&&S.screen==='menu')lobGot(h.presence.lb,h.presence.md)
}
function guestToMenu(msg){if(S.screen!=='menu'){S={screen:'menu',mode:S.mode||'casal',setup:S.setup||JSON.parse(JSON.stringify(DEF.casal)),slide:0};UI.pan=[null,null];UI.toasts=[];renderToasts();show();M.view='onl';$('title').hidden=true;$('select').hidden=true;$('onl').hidden=false}ostat(msg)}
function netPres(){if(NET.role==='guest'&&NET.r)NET.r.presence({h:[...NET.held]}).catch(()=>{})}
/* reconexão: aviso por cima do jogo enquanto o parceiro (ou o PC) está fora */
function netWaitShow(){const el=$('nwait');if(!el)return;const now=Date.now();
  if(NET.role==='host'&&NET.wait&&S.screen==='game'){const w=NET.wait,left=w.until-now;if(!w.until){el.hidden=true;return}if(left<=0){netWaitEnd();return}
    el.hidden=false;$('nwaitT').innerHTML=NET.on?`${esc(w.nm)} saiu da tela há mais de 1 minuto<small>O jogo pausou e continua sozinho quando ${esc(w.nm)} voltar. Esperando por mais ${mmss(left)}.</small>`:`${esc(w.nm)} saiu há mais de 1 minuto, aguardando...<small>O jogo fica pausado e o lugar guardado por mais ${mmss(left)}. Pra voltar, é só abrir o jogo de novo e entrar com o código <b>${NET.code}</b>.</small>`;$('nwaitB').textContent='Jogar sem esperar'}
  else if(NET.role==='guest'&&NET.lost&&S.screen==='game'){const left=NET.lost+WAITMS-now;
    if(left<=0){const c=NET.code;NET.lost=0;guestToMenu(`Não deu pra reconectar. Quando o PC estiver com o jogo aberto, entre de novo com o código ${c}.`);netReset();el.hidden=true;return}
    el.hidden=false;$('nwaitT').innerHTML=`Sem conexão com o PC, tentando voltar...<small>Seu personagem fica guardado. Tentando por mais ${mmss(left)}.</small>`;$('nwaitB').textContent='Sair da sala'}
  else if(NET.role==='guest'&&NET.fo&&S.screen==='game'){el.hidden=false;$('nwaitT').innerHTML=`${esc(NET.fo)} saiu da tela há mais de 1 minuto<small>O jogo pausou e continua sozinho quando ${esc(NET.fo)} voltar.</small>`;$('nwaitB').textContent='Sair da sala'}
  else el.hidden=true}
function netWaitEnd(){const w=NET.wait;if(!w)return;NET.wait=null;NET.semEsp=true;foraTick();netWaitShow();
  if(S.screen==='game'){toast(NET.on?`O jogo segue sem esperar ${esc(w.nm)}.`:`${esc(w.nm)} não voltou. O Jogador 2 usa as setas deste teclado; se voltar, é só entrar com o código ${NET.code}.`,-1,true);hud(true)}}
setInterval(()=>{foraTick();netWaitShow()},500);
function foraParceiro(nm){if(NET.wait||NET.semEsp)return;NET.wait={nm,desde:Date.now(),until:0};toast(`${esc(nm)} saiu da tela. O jogo continua; se passar de 1 minuto, ele pausa.`,-1)}
// decide se o jogo fica pausado por ausência (quem roda o jogo decide pelos dois)
function foraTick(){
  if(NET.role==='guest'||S.screen!=='game'){FORA.p=false;return}
  const now=Date.now(),w=NET.wait;if(w&&!w.until&&now-w.desde>=FORAMS)w.until=now+WAITMS;
  const eu=document.hidden&&FORA.eu&&now-FORA.eu>=FORAMS,deve=!!(eu||(w&&w.until));
  if(deve&&!FORA.p){FORA.p=true;FORA.spd=S.speed;S.speed=0;NET.lst='';hud(true)}
  else if(!deve&&FORA.p){FORA.p=false;if(!S.speed)S.speed=FORA.spd;NET.lst='';hud(true)}
}
// com a tela escondida o navegador para o desenho e freia os relógios da página; um Worker não é freado e mantém o jogo andando
function foraPasso(){
  if(!document.hidden)return;foraTick();
  const now=performance.now();let dt=Math.min(1.2,(now-last)/1000);
  if(now-FORA.bat>2000){FORA.bat=now;if(NET.r&&NET.role)NET.r.presence({}).catch(()=>{})}  // sinal de vida: não cai da sala
  if(NET.role==='guest'||dt<.04)return;last=now;
  for(;dt>.001;dt-=.05){const d=Math.min(.05,dt);
    if(S.screen==='game'){update(d);if(S.speed)evTick(d)}else if(S.screen==='cut'&&NET.on)cutUpdate(d);else break}
  if(S.screen==='game'&&now-FORA.hud>500){FORA.hud=now;hud()}
  netEnvia();
}
function foraMuda(){
  const h=document.hidden,jogo=S.screen==='game',antes=FORA.p;FORA.eu=h?Date.now():0;
  if(h&&!FORA.w&&!FORA.iv){
    try{const u=URL.createObjectURL(new Blob(['setInterval(()=>postMessage(1),50)'],{type:'text/javascript'}));FORA.w=new Worker(u);URL.revokeObjectURL(u);FORA.w.onmessage=foraPasso;
      FORA.w.onerror=()=>{if(FORA.w){FORA.w.terminate();FORA.w=null;FORA.iv=setInterval(foraPasso,50)}}}
    catch(e){FORA.w=null;FORA.iv=setInterval(foraPasso,50)}}
  else if(!h){if(FORA.w)FORA.w.terminate();FORA.w=null;clearInterval(FORA.iv);FORA.iv=null}
  if(NET.role==='guest'){if(h){NET.held.clear();UI.keys.clear()}if(NET.r)NET.r.presence(h?{f:1,h:[]}:{f:null}).catch(()=>{});return}
  foraTick();
  if(jogo&&NET.role==='host'&&NET.on){const nm=esc(S.players[0].name);toast(h?`${nm} saiu da tela. O jogo continua; se passar de 1 minuto, ele pausa.`:`${nm} voltou! O jogo continua.`,1)}
  if(jogo&&!h&&antes&&!FORA.p)toast('Você ficou mais de 1 minuto fora e o jogo pausou. Continuando de onde parou!',0);
}
document.addEventListener('visibilitychange',foraMuda);
/* ---------- online: os dois escolhem o próprio personagem numa tela compartilhada ----------
   cada aparelho manda a sua escolha pela presença (lb); ninguém escolhe pelo outro; não pode a mesma roupa nem o mesmo nome;
   quem criou a sala só começa quando os dois confirmarem */
const LOB={me:null,them:null,md:'casal'};
const lobKey=c=>c?String(c.nm||'').trim().toLowerCase():'';
function lobInit(){const i=NET.role==='host'?0:1,d=DEF[S.mode||'casal'][i];
  if(!LOB.me)LOB.me={sx:d.sex,nm:i?($('oname').value.trim()||d.name).slice(0,12):(S.setup?.[0]?.name||d.name).slice(0,12),sh:LOOK[i].shirt,hr:LOOK[i].hair,sk:LOOK[i].skin,ok:0};
  LOB.md=S.mode||'casal';lobSend();lobRender()}
function lobSend(){if(!NET.r)return;const p={lb:LOB.me};if(NET.role==='host')p.md=LOB.md;NET.r.presence(p).catch(()=>{})}
// se uma mensagem da escolha se perder, ela vai de novo: reenvia a cada 2 s enquanto a tela de escolha está aberta
setInterval(()=>{if(LOB.me&&!$('olob').hidden&&S.screen==='menu'){lobSend();lobTryStart()}},2000);
function lobConf(){const a=LOB.me,b=LOB.them,c=[];if(!a)return c;
  if(b&&b.sh===a.sh)c.push('a mesma roupa');if(b&&lobKey(a)&&lobKey(a)===lobKey(b))c.push('o mesmo nome');if(!lobKey(a))c.push('falta o nome');return c}
function lobCard(el,c,mine,quem){
  if(!c){el.innerHTML=`<h3>${quem}</h3><p><small>Esperando escolher…</small></p>`;el.classList.remove('pronto');return}
  el.classList.toggle('pronto',!!c.ok);
  if(!mine||c.ok){el.innerHTML=`<h3>${quem}${c.ok?' <small class="ok">pronto(a)</small>':' <small>escolhendo…</small>'}</h3><div class="prev"><i class="dot" style="background:${esc(c.sh)}"></i><div><b>${esc(c.nm||'?')}</b><br><small>${c.sx==='f'?'Mulher':'Homem'}</small></div></div>`+
    (mine?`<button class="pill" data-lb="editar">Mudar minha escolha</button>`:'');return}
  const outra=LOB.them,conf=lobConf();
  el.innerHTML=`<h3>${quem}</h3>
    <div class="row2"><span>Sou</span><button class="pill" data-lb="sx" data-v="m" aria-pressed="${c.sx==='m'}">Homem</button><button class="pill" data-lb="sx" data-v="f" aria-pressed="${c.sx==='f'}">Mulher</button></div>
    <label>Nome <input data-lb="nm" maxlength="12" value="${esc(c.nm||'')}" autocomplete="off"></label>
    <div class="row2"><span>Roupa</span>${SWATCH.shirt.map(x=>`<button class="sw" data-lb="sh" data-v="${x}" style="background:${x}" aria-label="Roupa ${x}" aria-pressed="${c.sh===x}" ${outra&&outra.sh===x?'disabled title="o outro jogador já escolheu essa"':''}></button>`).join('')}</div>
    <div class="row2"><span>Cabelo</span>${SWATCH.hair.map(x=>`<button class="sw" data-lb="hr" data-v="${x}" style="background:${x}" aria-label="Cabelo ${x}" aria-pressed="${c.hr===x}"></button>`).join('')}</div>
    <div class="row2"><span>Pele</span>${SWATCH.skin.map(x=>`<button class="sw" data-lb="sk" data-v="${x}" style="background:${x}" aria-label="Pele ${x}" aria-pressed="${c.sk===x}"></button>`).join('')}</div>
    ${conf.length?`<small class="no">Não pode: ${conf.join(' e ')}.</small>`:''}
    <button class="cta" data-lb="ok" ${conf.length?'disabled':''}>Confirmar</button>`}
function lobRender(){const box=$('olob');if(!box)return;const on=NET.on&&S.screen==='menu'&&!!LOB.me;box.hidden=!on;if(!on)return;
  const host=NET.role==='host',mi=host?0:1;
  $('olmode').innerHTML=host?`Modo: <button class="pill" data-lb="md" data-v="casal" aria-pressed="${LOB.md==='casal'}">Casal</button><button class="pill" data-lb="md" data-v="amigos" aria-pressed="${LOB.md==='amigos'}">Amigos</button>`:`Modo escolhido por quem criou a sala: <b>${LOB.md==='amigos'?'Amigos':'Casal'}</b>`;
  // não redesenha o cartão enquanto a pessoa digita o nome
  const ae=document.activeElement,digitando=ae&&ae.dataset&&ae.dataset.lb==='nm'&&$('olc'+mi).contains(ae);
  if(!digitando)lobCard($('olc'+mi),LOB.me,true,'Você');lobCard($('olc'+(1-mi)),LOB.them,false,host?esc(NET.guestName||'Jogador 2'):'Quem criou a sala');
  const a=LOB.me,b=LOB.them;
  $('olst').innerHTML=a.ok&&b&&b.ok?(host?'Os dois confirmaram! Começando…':'Os dois confirmaram! Começando…'):a.ok?'Você confirmou. Esperando o outro jogador confirmar…':'Escolha quem você vai ser e clique em <b>Confirmar</b>.';
  if(host)lobTryStart()}
function lobTryStart(){const a=LOB.me,b=LOB.them;if(NET.role!=='host'||!a||!b||!a.ok||!b.ok||lobConf().length||S.screen!=='menu'||LOB.go)return;LOB.go=1;
  S.mode=LOB.md;S.setup=JSON.parse(JSON.stringify(DEF[S.mode]));S.sexLivre=true;
  [a,b].forEach((c,i)=>Object.assign(S.setup[i],{name:String(c.nm).trim().slice(0,12)||DEF[S.mode][i].name,sex:c.sx==='f'?'f':'m',shirt:c.sh,hair:c.hr,skin:c.sk}));
  setTimeout(()=>{LOB.go=0;$('olob').hidden=true;$('ohostbtns').hidden=true;$('go').click()},600)}
$('olob').addEventListener('click',e=>{const b=e.target.closest('[data-lb]');if(!b||b.disabled||!LOB.me)return;const k=b.dataset.lb,c=LOB.me;
  if(k==='md'&&NET.role==='host'){LOB.md=b.dataset.v;S.mode=LOB.md}
  else if(k==='editar')c.ok=0;
  else if(k==='ok'){c.nm=String(c.nm||'').trim().slice(0,12);if(lobConf().length)return;c.ok=1}
  else if(k!=='nm'&&!c.ok)c[k]=b.dataset.v;
  blip(700);lobSend();lobRender()});
$('olob').addEventListener('input',e=>{if(e.target.dataset.lb==='nm'&&LOB.me){LOB.me.nm=e.target.value.slice(0,12);lobSend();
  const conf=lobConf(),bt=$('olob').querySelector('[data-lb="ok"]');if(bt)bt.disabled=!!conf.length}});
$('olob').addEventListener('focusout',e=>{if(e.target.dataset&&e.target.dataset.lb==='nm')setTimeout(lobRender,0)});
// recebe a escolha do outro aparelho
function lobGot(lb,md){const t=lb&&typeof lb==='object'?{sx:lb.sx==='f'?'f':'m',nm:String(lb.nm||'').slice(0,12),sh:SWATCH.shirt.includes(lb.sh)?lb.sh:'#3a3a48',hr:SWATCH.hair.includes(lb.hr)?lb.hr:'#1c1410',sk:SWATCH.skin.includes(lb.sk)?lb.sk:'#d9a07a',ok:lb.ok?1:0}:null;
  if(md==='casal'||md==='amigos')LOB.md=md;
  const k=JSON.stringify(t)+LOB.md;if(k===LOB.lastK)return;LOB.lastK=k;LOB.them=t;
  // a outra pessoa pegou a roupa que eu tinha escolhido (sem confirmar): troco pra outra livre
  if(t&&LOB.me&&!LOB.me.ok&&t.sh===LOB.me.sh&&t.ok){LOB.me.sh=SWATCH.shirt.find(x=>x!==t.sh);lobSend()}
  if(S.screen==='menu')lobRender()}
// quem entrou dá sinal de vida a cada 2 s (assim o PC sabe se a conexão antiga morreu)
setInterval(()=>{if(NET.role==='guest'&&NET.on&&NET.r&&NET.hostPeer&&NET.hostPeer!=='db-h')NET.r.emit('ps',{k:1}).catch(()=>{})},2000);
function netAct(a){if(NET.role!=='guest'||!NET.r)return;const me=S.players&&S.players[NET.me];NET.acts.push([++NET.actId,...a,me?[Math.round(me.x),Math.round(me.y)]:0]);if(NET.acts.length>10)NET.acts.shift();NET.r.presence({a:NET.acts,h:[...NET.held]}).catch(()=>{})}
// anfitrião: manda posições 20x por segundo (só o que mudou; tudo de novo a cada 1 s)
// e o estado inteiro ~2,5x por segundo (em pedaços de até 4 KB, e só se mudou)
NET.lp=null;NET.lst='';
function netEnvia(){
  if(NET.role!=='host'||!NET.on||!NET.r)return;NET.tick++;
  if(S.screen==='cut'){if(NET.tick%4===0)NET.r.emit('ps',{cut:[S.mode,S.slide,CUT.line,CUT.skip[0],CUT.skip[1]],su:S.setup}).catch(()=>{});return}
  if(!(S.screen==='game'||S.screen==='over')){if(NET.tick%20===0)NET.r.emit('wt',1).catch(()=>{});return}
  const ep=NET.gep||0,full=NET.tick%20===0||!NET.lp||NET.guestPeer==='db-g'||ep!==NET.lp.e,P=S.players.map(p=>[Math.round(p.x),Math.round(p.y)]),B=BUSES.map(b=>Math.round(b.x)),N=NPCS.map(n=>Math.round(n.x)),L=NET.lp,m={t:Math.round(S.t*10)/10,e:ep,c:CARS.map(c=>Math.round(c.x)*c.dir)};
  if(full||P.some((q,i)=>!L.p[i]||q[0]!==L.p[i][0]||q[1]!==L.p[i][1]))m.p=P;
  if(full)m.b=B;else{const d=[];B.forEach((x,k)=>{if(x!==L.b[k])d.push([k,x])});if(d.length)m.db=d}
  if(full||N.length!==L.n.length)m.n=N;else{const d=[];N.forEach((x,k)=>{if(x!==L.n[k])d.push([k,x])});if(d.length)m.dn=d}
  NET.lp={p:P,b:B,n:N,e:ep};
  if(m.p||m.b||m.db||m.n||m.dn||NET.tick%5===0)NET.r.emit('ps',m).catch(()=>{});
  if(NET.tick%8)return;
  const now=performance.now(),snap={s:S,pan:UI.pan,ni:UI.npc&&UI.npc[1]?NPCS.indexOf(UI.npc[1]):-1,np:NPCS,
    bu:BUSES.map(b=>[b.dir,b.at,b.wait,b.hold??null]),to:UI.toasts.filter(t=>t.who!==0).map(t=>[t.txt,t.who,t.bad?1:0,Math.round((t.until-now)/500)*500,t.av||0])};
  snap.fo=FORA.p&&document.hidden?S.players[0].name:'';
  const txt=JSON.stringify(snap);if(txt===NET.lst&&NET.tick%40)return;NET.lst=txt;
  const q=++NET.q,CH=2400,n=Math.ceil(txt.length/CH);
  for(let k=0;k<n;k++)NET.r.emit('st',{q,k,n,d:txt.slice(k*CH,(k+1)*CH)}).catch(()=>{});
}
setInterval(netEnvia,50);
// quem entrou manda a própria posição (anda na hora no celular; o PC só confirma)
function netSendPos(force){const p=S.players&&S.players[NET.me];if(!p||!NET.r)return;const now=performance.now(),x=Math.round(p.x*10)/10,y=Math.round(p.y*10)/10;
  if(!force&&x===NET.sx&&y===NET.sy)return;const viaDb=NET.hostPeer==='db-h';if(now-NET.st<(viaDb?250:50))return;
  NET.st=now;NET.sx=x;NET.sy=y;NET.pseq=(NET.pseq||0)+1;
  const g=[x,y,NET.pseq,NET.gep||0];if(viaDb)NET.r.presence({q:g}).catch(()=>{});else NET.r.emit('ps',{g}).catch(()=>{})}
function netGotPos(g){if(!Array.isArray(g)||!isFinite(g[0])||!isFinite(g[1]))return;if(NET.gpos&&g[2]<=NET.gpos.s&&g[2]>3)return;NET.gpos={x:+g[0],y:+g[1],s:+g[2]||0,e:+g[3]||0,t:performance.now()}}
function netPart(d){
  if(!d||typeof d.d!=='string'||!(d.q>NET.lastQ))return;
  const P=NET.parts[d.q]||(NET.parts[d.q]={n:d.n,got:[],c:0});if(P.got[d.k]==null){P.got[d.k]=d.d;P.c++}
  if(P.c<P.n)return;let snap;try{snap=JSON.parse(P.got.join(''))}catch(e){return}
  for(const q in NET.parts)if(+q<=d.q)delete NET.parts[q];NET.lastQ=d.q;guestApply(snap);
}
function guestApply(snap){
  const ns=snap.s;if(!ns||!ns.players)return;NET.lastHeard=performance.now();NET.fo=String(snap.fo||'').slice(0,12);
  const old=S,prevScr=old.screen,prevEv=JSON.stringify(old.ev||null);
  ns.players.forEach((p,i)=>{const o=old.players&&old.players[i];if(!o){p._tx=p.x;p._ty=p.y;return}
    // posição/animação vêm do canal rápido (ps); o estado completo não mexe nelas, senão o boneco "volta"
    p._tx=o._tx!=null?o._tx:p.x;p._ty=o._ty!=null?o._ty:p.y;p._vx=o._vx||0;p._vy=o._vy||0;p._ta=o._ta;p.ph=o.ph;
    if(Math.hypot(o.x-p.x,o.y-p.y)<300){p.x=o.x;p.y=o.y}});
  const oldN=NPCS.slice();NPCS.length=0;(snap.np||[]).forEach((n,k)=>{n._tx=n.x;if(oldN[k])n.x=oldN[k].x;NPCS.push(n)});
  (snap.bu||[]).forEach((b,k)=>{if(BUSES[k]){BUSES[k].dir=b[0];BUSES[k].at=b[1];BUSES[k].wait=b[2];BUSES[k].hold=b[3]}});
  S=ns;UI.pan=snap.pan||[null,null];UI.npc=UI.npc||[null,null];UI.npc[1]=snap.ni>=0?NPCS[snap.ni]:null;
  const now=performance.now(),to=(snap.to||[]).map(t=>({txt:t[0],who:t[1],bad:!!t[2],until:now+t[3],av:t[4]||0}));
  if(to.map(t=>t.txt).join('|')!==UI.toasts.map(t=>t.txt).join('|')){UI.toasts=to;renderToasts()}
  if(prevScr!==S.screen){musicStop();show()}else{if(JSON.stringify(S.ev||null)!==prevEv)renderEv();renderPanels()}
}
function netPos(d){if(d&&d.cut){guestCut(d);return}if(!d||!S.players)return;const now=performance.now();
  S.players.forEach((p,i)=>{const q=Array.isArray(d.p)&&d.p[i];
    if(q){const a=(now-(p._ta||now))/1000;if(p._tx!=null&&a>.02&&a<.5){p._vx=clamp((q[0]-p._tx)/a,-200,200);p._vy=clamp((q[1]-p._ty)/a,-200,200)}else{p._vx=p._vy=0}p._tx=q[0];p._ty=q[1];p._ta=now}
    else if(p._ta&&now-p._ta>90){p._vx=p._vy=0}});
  (d.b||[]).forEach((x,k)=>{if(BUSES[k])BUSES[k]._tx=x});(d.db||[]).forEach(([k,x])=>{if(BUSES[k])BUSES[k]._tx=x});
  if(Array.isArray(d.c)){CARS.length=d.c.length;d.c.forEach((v,k)=>{const c=CARS[k]||(CARS[k]={x:Math.abs(v)});c.dir=v<0?-1:1;if(Math.abs(Math.abs(v)-c.x)>300)c.x=Math.abs(v);c._tx=Math.abs(v)})}
  (d.n||[]).forEach((x,k)=>{if(NPCS[k])NPCS[k]._tx=x});(d.dn||[]).forEach(([k,x])=>{if(NPCS[k])NPCS[k]._tx=x});
  if(typeof d.t==='number')S.t=d.t;
  if(typeof d.e==='number'&&d.e!==NET.gep){NET.gep=d.e;const me=S.players[NET.me];if(me&&me._tx!=null){me.x=me._tx;me.y=me._ty}NET.sx=null}}
// o boneco de quem entrou anda na hora, no próprio aparelho (sem esperar o PC)
function guestFree(p){return p&&!p.busy&&!p.bus&&!UI.pan[NET.me]&&!S.ev&&S.speed&&S.screen==='game'}
function guestSmooth(dt){const k=1-Math.exp(-dt*14),now=performance.now();
  const me=S.players[NET.me],free=guestFree(me);
  if(me&&me.busy&&LEVANTA.has(me.busy.k)&&!UI.pan[NET.me]&&Math.hypot(JOY.x,JOY.y)>.5&&performance.now()-(NET.lev||0)>800){NET.lev=performance.now();netAct(['k','ShiftRight'])}
  if(me&&andaFecha(NET.me)&&performance.now()-(NET.lev||0)>800){NET.lev=performance.now();netAct(['k','ShiftRight'])}
  if(free){const K=KEYS[NET.me],h=c=>K[c].some(x=>NET.held.has(x));let dx=(h('r')?1:0)-(h('l')?1:0),dy=(h('d')?1:0)-(h('u')?1:0),mag=1;
    if(JOY.x||JOY.y){dx=JOY.x;dy=JOY.y;mag=Math.hypot(dx,dy)}
    if(dx||dy)stepMove(me,dx,dy,mag,dt);
    // só segue o PC se ficou muito longe (ônibus, hospital, porta trancada...)
    if(me._tx!=null&&Math.hypot(me._tx-me.x,me._ty-me.y)>160&&now-(me._ta||0)<300){me.x=me._tx;me.y=me._ty}
    netSendPos()}
  S.players.forEach((p,i)=>{if(p._tx==null||(free&&i===NET.me))return;
    const ex=Math.min(.08,(now-(p._ta||now))/1000),tx=p._tx+(p._vx||0)*ex,ty=p._ty+(p._vy||0)*ex;
    if(Math.hypot(tx-p.x,ty-p.y)>300){p.x=tx;p.y=ty}else{p.x+=(tx-p.x)*k;p.y+=(ty-p.y)*k}
    if(i!==NET.me&&((p._vx||0)||(p._vy||0)))p.ph+=dt*14});
  if(!free&&me)NET.sx=null;
  BUSES.forEach(b=>{if(b._tx!=null)b.x+=(b._tx-b.x)*k});CARS.forEach(c=>{if(c._tx!=null)c.x+=(c._tx-c.x)*k});NPCS.forEach(n=>{if(n._tx!=null)n.x+=(n._tx-n.x)*k})}
function netHud(){
  const box=$('hNetBox');if(!box)return;box.hidden=!NET.role;if(!NET.role)return;
  const late=NET.role==='guest'&&performance.now()-NET.lastHeard>4000;
  $('hNet').textContent=NET.role==='host'?(NET.on?`${NET.guestName} conectado(a) · sala ${NET.code}`:`sala ${NET.code} · esperando`):(late?'sinal fraco…':`conectado · sala ${NET.code}`);
  box.classList.toggle('bad',late||(NET.role==='host'&&!NET.on));
  $('spd').hidden=$('split').parentNode.hidden=NET.role==='guest';
}
/* celular: joystick (polegar esquerdo) + botão Usar grande (polegar direito); os botões fingem as teclas do Jogador 1,
   e online quem entrou vira o Jogador 2 sozinho */
const TOUCH=matchMedia('(pointer:coarse)').matches||/[?&]toque/.test(location.search);
$('tpad').addEventListener('pointerdown',e=>{const b=e.target.closest('button[data-k]');if(!b)return;e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}b.classList.add('on');if(navigator.vibrate)try{navigator.vibrate(12)}catch(x){}dispatchEvent(new KeyboardEvent('keydown',{code:b.dataset.k}))});
['pointerup','pointercancel','lostpointercapture'].forEach(t=>$('tpad').addEventListener(t,e=>{const b=e.target.closest('button[data-k]');if(!b||!b.classList.contains('on'))return;b.classList.remove('on');dispatchEvent(new KeyboardEvent('keyup',{code:b.dataset.k}))}));
$('tpad').addEventListener('contextmenu',e=>e.preventDefault());
// joystick analógico que aparece onde o polegar encosta (metade esquerda da tela)
const JOY={x:0,y:0,id:null,cx:0,cy:0};let JR=54;
function joySet(dx,dy){JR=document.body.classList.contains('mob')?32:54;const d=Math.hypot(dx,dy),m=Math.min(d,JR),a=d?m/d:0;$('joyk').style.transform=`translate(${(dx*a).toFixed(1)}px,${(dy*a).toFixed(1)}px)`;
  const t=m/JR;if(t<.16){JOY.x=JOY.y=0;return}const s=.35+.65*Math.min(1,(t-.16)/.6);JOY.x=dx/d*s;JOY.y=dy/d*s}
function joyReset(){JOY.id=null;JOY.x=JOY.y=0;const b=$('joyb');b.classList.remove('on');b.style.left=b.style.top='';$('joyk').style.transform=''}
$('joy').addEventListener('pointerdown',e=>{if(JOY.id!=null)return;e.preventDefault();JOY.id=e.pointerId;try{$('joy').setPointerCapture(e.pointerId)}catch(x){}
  const r=$('joy').getBoundingClientRect(),b=$('joyb');JOY.cx=clamp(e.clientX,r.left+42,r.right-20);JOY.cy=clamp(e.clientY,r.top+20,r.bottom-42);
  b.style.left=(JOY.cx-r.left)+'px';b.style.top=(JOY.cy-r.top)+'px';b.classList.add('on');joySet(e.clientX-JOY.cx,e.clientY-JOY.cy)});
$('joy').addEventListener('pointermove',e=>{if(e.pointerId===JOY.id){e.preventDefault();joySet(e.clientX-JOY.cx,e.clientY-JOY.cy)}});
['pointerup','pointercancel','lostpointercapture'].forEach(t=>$('joy').addEventListener(t,e=>{if(e.pointerId===JOY.id)joyReset()}));
// menu ☰ do celular: o que não cabe na barrinha (aluguel, casa, clima, cidade, emprego, som, metas)
$('mmenu').append($('hud'),$('cards'),$('goals'),$('help'));if(TOUCH)document.body.classList.add('touch');
function mmenu(open){$('mmenu').hidden=!open;$('mbtn').setAttribute('aria-expanded',open);if(open){joyReset();UI.keys.clear();hud(true)}}
/* ---------- tela cheia ----------
   Botões [data-full] (início, canto do PC, menu ☰) e tecla F. No celular também entra sozinha ao tocar em jogar,
   a não ser que a pessoa tenha saído de propósito. O iPhone não deixa página da web fazer isso: lá o botão ensina
   a pôr o jogo na Tela de Início, onde ele abre sem as barras do Safari. */
const FULL={nao:false,app:navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||(TOUCH&&matchMedia('(display-mode: fullscreen)').matches)};
const fullEl=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
const fullTem=()=>{const el=document.documentElement;return !!(el.requestFullscreen||el.webkitRequestFullscreen)&&(document.fullscreenEnabled??document.webkitFullscreenEnabled)!==false};
function fullEntra(avisa){const el=document.documentElement;
  try{Promise.resolve((el.requestFullscreen||el.webkitRequestFullscreen).call(el,{navigationUI:'hide'})).then(()=>TOUCH&&screen.orientation?.lock?.('landscape')).catch(()=>{if(avisa&&!fullEl())fullAjuda()})}catch(e){if(avisa)fullAjuda()}}
function fullSai(){try{Promise.resolve((document.exitFullscreen||document.webkitExitFullscreen).call(document)).catch(()=>{})}catch(e){}}
function fullTroca(){if(fullEl()){FULL.nao=true;fullSai()}else if(fullTem()){FULL.nao=false;fullEntra(true)}else fullAjuda()}
function fullAjuda(){const ios=/iPhone|iPod/.test(navigator.userAgent);joyReset();
  $('fajudaX').innerHTML=ios?'<p>O iPhone não deixa um site abrir em tela cheia, mas dá pra abrir o jogo como aplicativo:</p><ol><li>No Safari, toque em <b>Compartilhar</b> (o quadrado com a seta pra cima; pode estar dentro do botão <b>⋯</b>).</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Abra o jogo pelo ícone novo, <b>Começo do Zero</b>.</li></ol><small>O aplicativo guarda o jogo separado do Safari: um jogo salvo aqui no Safari não aparece lá. Pra entrar na sala de outra pessoa não muda nada.</small>'
    :'<p>Este navegador não deixou abrir em tela cheia por aqui.</p><p>'+(TOUCH?'Tente abrir o jogo pelo Chrome.':'Aperte <b>F11</b> no teclado, ou abra o jogo pelo Chrome ou Edge.')+'</p>';
  $('fajuda').hidden=false}
function fullSync(){const on=!!fullEl(),tx=on?'Sair da tela cheia':'Tela cheia';
  document.querySelectorAll('[data-full]').forEach(b=>{b.hidden=FULL.app;b.setAttribute('aria-pressed',on);const s=b.querySelector('span');if(s)s.textContent=tx;else{b.title=tx+' (F)';b.setAttribute('aria-label',tx+' (tecla F)')}})}
['fullscreenchange','webkitfullscreenchange'].forEach(n=>document.addEventListener(n,fullSync));fullSync();
document.querySelectorAll('[data-full]').forEach(b=>b.addEventListener('click',()=>{b.blur();fullTroca()}));
$('fajudaB').addEventListener('click',()=>{$('fajuda').hidden=true});
addEventListener('keydown',e=>{if(e.code!=='KeyF'||e.ctrlKey||e.altKey||e.metaKey||FULL.app||/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName||''))return;e.stopImmediatePropagation();if(!e.repeat)fullTroca()},true);
function goFull(){if(TOUCH&&!FULL.nao&&!FULL.app&&!fullEl()&&fullTem())fullEntra(false)}
document.addEventListener('click',e=>{if(e.target.closest('#play,#resume,#ojoin,#ohost,#go,#cskip,#onew,#ocont'))goFull()},true);
$('mbtn').addEventListener('click',()=>mmenu($('mmenu').hidden));
// 📱 finge a tecla do celular (C do Jogador 1; online, quem entrou vira o Jogador 2 sozinho)
$('cbtn').addEventListener('click',()=>{dispatchEvent(new KeyboardEvent('keydown',{code:'KeyC'}));dispatchEvent(new KeyboardEvent('keyup',{code:'KeyC'}))});
$('dicaX').addEventListener('click',()=>{if(UI.tip&&UI.tip.until>performance.now())UI.tip=null;else UI.tutHide=true;hud(true)});
$('dicasB').addEventListener('click',()=>{try{localStorage.setItem('cdz3d-dicas',dicasOn()?'0':'1')}catch(e){}UI.tip=null;syncDicas();hud(true)});
$('resumo').addEventListener('click',e=>{if(e.target.closest('#resX')&&S.resumo){UI.resX=S.resumo.dia;hud(true)}});$('mclose').addEventListener('click',()=>mmenu(false));
$('mmenu').addEventListener('click',e=>{if(e.target===$('mmenu'))mmenu(false)});
$('online').addEventListener('click',()=>{menuMusic();menuView('onl');if(!NET.role){ostat('');
    // caiu? a última sala já vem preenchida (vale por 3 horas)
    let L=null;try{L=JSON.parse(localStorage.getItem('cdz3d-sala')||'null')}catch(e){}
    if(L&&Date.now()-L.at<3*3600000&&!$('ocode').value){$('ocode').value=L.code;if(!$('oname').value)$('oname').value=L.nm||'';ostat(`Sua última sala foi a <b>${esc(L.code)}</b>: o código já está preenchido. Se o PC ainda estiver com ela aberta, é só tocar em <b>Entrar</b> pra voltar com o mesmo personagem.`)}}});
$('nwaitB').addEventListener('click',()=>{if(NET.role==='host')netWaitEnd();else{NET.lost=0;guestToMenu('Você saiu da sala.');netReset();netWaitShow()}});
$('oback').addEventListener('click',()=>{netReset();ostat('');menuView('title')});
$('ohost').addEventListener('click',netHost);
$('ojoin').addEventListener('click',netJoin);
$('ocode').addEventListener('keydown',e=>{if(e.code==='Enter'||e.code==='NumpadEnter')netJoin()});
$('onew').addEventListener('click',()=>{S.setup[1].name=NET.guestName||S.setup[1].name;syncMenu();menuView('select')});
$('ocont').addEventListener('click',()=>{const b=svBest();if(b&&loadSave(b))saveNow(false)});

/* ---------- patrões ---------- */
const BOSS={
  mercado:{n:'Seu Jorge',look:{shirt:'#2f6ea8',skin:'#c98d62',hair:'#8a8a8a',sex:'m'}},
  lanch:{n:'Dona Cida',look:{shirt:'#c94f2c',skin:'#e0b08a',hair:'#5a3a2a',sex:'f'}},
  escr:{n:'Dr. Marcos',look:{shirt:'#3a3a48',skin:'#f1c7a0',hair:'#222',sex:'m'}},
  obra:{n:'Mestre Zé',look:{shirt:'#f2b134',skin:'#8a5a3c',hair:'#222',sex:'m'}},
  hamb:{n:'Keko',look:{shirt:'#c0392b',skin:'#d9a07a',hair:'#1c1410',sex:'m'}},
  pizz:{n:'Dona Rosa',look:{shirt:'#2f7a3e',skin:'#f1c7a0',hair:'#b0412a',sex:'f'}},
  pad:{n:'Seu Antônio',look:{shirt:'#f4efe6',skin:'#e0b08a',hair:'#d8d8d8',sex:'m'}},
  acad:{n:'Carla',look:{shirt:'#e8573f',skin:'#b98058',hair:'#1c1410',sex:'f'}},
  shop:{n:'Dona Lúcia',look:{shirt:'#8e63b0',skin:'#f1c7a0',hair:'#3a2a1a',sex:'f'}},
  escola:{n:'Professora Vera',look:{shirt:'#2f7a3e',skin:'#8a5a3c',hair:'#1c1410',sex:'f'}}
};
const bossPos=k=>{if(k==='hamb')return {x:SX(1236),y:158};if(LOJA[k])return LOJA[k].own;const P=PLACES[k];return {x:P.x+44,y:P.y}};
const myLoc=p=>p.job?JOBS[p.job].local:null;
let shellLanch=()=>{};
/* ===== CIDADE VIVA: toda semana do jogo o bairro muda sozinho =====
   - Lanchonete e Padaria são "pontos" que podem fechar (placa FECHADO ou PASSO O PONTO) e, uns dias depois, virar outro negócio.
   - Apartamentos do Residencial e salas do Edifício Aurora são alugados e desocupados (placa ALUGA-SE na janela).
   - Keko, Hospital, a casa de vocês e as lojas principais (mercado, shopping, escritório, escola, academia, obra) nunca fecham.
   - Um ponto onde alguém de vocês trabalha também não fecha.
   - Tudo fica em S.viva: salva junto com o jogo e vai igual pro outro aparelho no online. */
const VIVA_SLOTS=['lanch','pad'],VIVA_ONDE={lanch:'ao lado do Mercado',pad:'perto da praça'};
const VT={
  lanch:{n:'Lanchonete',art:'a',ic:'🍔'},pad:{n:'Padaria',art:'a',ic:'🥖'},
  farm:{n:'Farmácia',art:'a',ic:'💊',fach:'#eaf6ef',faixa:'#2f9a6a',cor:{piso:'#f3f7f5',par:'#d6eee2',balc:'#2f9a6a'},staff:'#2f9a6a',boss:{n:'Dr. Paulo',look:{shirt:'#f4f4f4',skin:'#c98d62',hair:'#222',sex:'m'}}},
  sorv:{n:'Sorveteria',art:'a',ic:'🍦',fach:'#ffe3ee',faixa:'#e86fa1',cor:{piso:'#fff4f8',par:'#ffd1e3',balc:'#e86fa1'},staff:'#e86fa1',boss:{n:'Dona Lili',look:{shirt:'#e86fa1',skin:'#f1c7a0',hair:'#c9a04a',sex:'f'}}},
  barb:{n:'Barbearia',art:'a',ic:'💈',fach:'#3a3330',faixa:'#c0392b',cor:{piso:'#3a3330',par:'#d9cbb5',balc:'#1b1c1f'},staff:'#1b1c1f',boss:{n:'Seu Beto',look:{shirt:'#1b1c1f',skin:'#8a5a3c',hair:'#111',sex:'m'}}},
  flor:{n:'Floricultura',art:'a',ic:'💐',fach:'#e6f2da',faixa:'#b04ad0',cor:{piso:'#eef6e6',par:'#cfe8b8',balc:'#6a8a4a'},staff:'#6a8a4a',boss:{n:'Dona Flora',look:{shirt:'#b04ad0',skin:'#e0b08a',hair:'#6b4a2a',sex:'f'}}},
  pet:{n:'Pet shop',art:'o',ic:'🐾',fach:'#e3edfa',faixa:'#f2b134',cor:{piso:'#eef3fb',par:'#bcd3f0',balc:'#3d6fd1'},staff:'#3d6fd1',boss:{n:'Rafa',look:{shirt:'#3d6fd1',skin:'#b98058',hair:'#1c1410',sex:'m'}}},
  cafe:{n:'Cafeteria',art:'a',ic:'☕',fach:'#c8a27e',faixa:'#5a3a2a',cor:{piso:'#efe4d6',par:'#b08a6a',balc:'#5a3a2a'},staff:'#5a3a2a',boss:{n:'Dona Bia',look:{shirt:'#5a3a2a',skin:'#f1c7a0',hair:'#3a2a1a',sex:'f'}}}
};
const AP_R=['101','102','201','202'],AP_A=['T01','T02','101','102','201','202','301','302'];
const SALA_QUEM=['um escritório de contabilidade','um consultório de dentista','uma agência de viagens','um estúdio de fotografia','uma escola de inglês','um escritório de advocacia','uma corretora de imóveis','um estúdio de pilates'];
const vivaNovo=()=>({sem:0,pts:{lanch:{t:'lanch',e:'a'},pad:{t:'pad',e:'a'}},ap:{r:[1,0,1,1],a:[1,0,0,1,0,1,1,0]},news:[],nv:[0,0]});
const vt=k=>S.viva?.pts?.[k]?.t||k,vivaOrig=k=>vt(k)===k,vivaAb=k=>(S.viva?.pts?.[k]?.e??'a')==='a';
const vagaViva=k=>!VIVA_SLOTS.includes(k)||(vivaOrig(k)&&vivaAb(k));
const vtNome=(t,cap)=>{const v=VT[t];return (cap?v.art.toUpperCase():v.art)+' '+v.n};
// nome do lugar, dono e placa acompanham o negócio que está no ponto
VIVA_SLOTS.forEach(k=>{const base=PLACES[k].n,b0=BOSS[k];
  Object.defineProperty(PLACES[k],'n',{configurable:true,get(){const P=S.viva?.pts?.[k];if(!P)return base;const nm=P.t===k?base:VT[P.t].n;return P.e==='a'?nm:nm+((VT[P.t]?.art==='o')?' (fechado)':' (fechada)')}});
  Object.defineProperty(BOSS,k,{configurable:true,enumerable:true,get(){const t=vt(k);return t===k?b0:VT[t].boss}});
  SPOTS.filter(s=>s.id===k).forEach(s=>Object.defineProperty(s,'n',{configurable:true,get(){return PLACES[k].n}}))});
function vivaNews(t,ic){const V=S.viva;if(!V)return;V.news.unshift({d:Math.floor(S.t/1440),t,ic});if(V.news.length>20)V.news.length=20;V.nv=[(V.nv?.[0]||0)+1,(V.nv?.[1]||0)+1];aviso(`📰 ${t}`,ic||'📰')}
const vivaProt=k=>S.players.some(p=>p.job&&JOBS[p.job]?.local===k)||(k==='pad'&&cidF()<1);
function vivaSemana(){const V=S.viva,dia=Math.floor(S.t/1440);V.sem++;
  for(const k of VIVA_SLOTS){const P=V.pts[k];if(P.e!=='a'||vivaProt(k)||Math.random()>=.35)continue;
    P.e='f';P.placa=Math.random()<.5?'PASSO O PONTO':'FECHADO';P.ate=dia+2+Math.floor(Math.random()*3);
    vivaNews(`${vtNome(P.t,1)} ${VIVA_ONDE[k]} fechou as portas. Na porta, a placa: "${P.placa}".`,'🔒')}
  const lista=n=>n.length<2?n[0]:n.slice(0,-1).join(', ')+' e '+n[n.length-1];
  const mexe=(arr,nomes,msgEntra,msgSai)=>{const entra=[],sai=[];arr.forEach((v,k)=>{if(!v&&Math.random()<.4){arr[k]=1;entra.push(nomes[k])}else if(v&&Math.random()<.15){arr[k]=0;sai.push(nomes[k])}});
    if(entra.length)vivaNews(msgEntra(entra,entra.length>1),'🚚');if(sai.length)vivaNews(msgSai(sai,sai.length>1),'📦')};
  mexe(V.ap.r,AP_R,(n,pl)=>`Moradores novos no Residencial: ${pl?'os aptos':'o apto'} ${lista(n)} ${pl?'foram alugados':'foi alugado'}.`,
    (n,pl)=>`Mudança no Residencial: ${pl?'os aptos':'o apto'} ${lista(n)} ${pl?'ficaram vagos':'ficou vago'}, com placa de ALUGA-SE na janela.`);
  if(cidF()>=2)mexe(V.ap.a,AP_A,(n,pl)=>`Edifício Aurora: ${SALA_QUEM[Math.floor(Math.random()*SALA_QUEM.length)]} alugou a sala ${n[0]}${pl?`, e mais ${n.length-1} sala${n.length>2?'s':''} também ${n.length>2?'foram alugadas':'foi alugada'}`:''}.`,
    (n,pl)=>`No Edifício Aurora, ${pl?'as salas':'a sala'} ${lista(n)} ${pl?'ficaram vagas':'ficou vaga'}, com placa de ALUGA-SE.`)}
function vivaDia(){const V=S.viva,dia=Math.floor(S.t/1440);
  for(const k of VIVA_SLOTS){const P=V.pts[k];if(P.e!=='f'||dia<P.ate)continue;
    const outro=VIVA_SLOTS.filter(x=>x!==k).map(x=>V.pts[x].t),pool=Object.keys(VT).filter(t=>t!==P.t&&!outro.includes(t)&&(t===k||!VIVA_SLOTS.includes(t)));
    const bag=pool.flatMap(t=>t===k?[t,t]:[t]),old=P.t;P.t=bag[Math.floor(Math.random()*bag.length)];P.e='a';delete P.placa;
    vivaNews(`Abriu ${vtNome(P.t)} ${VIVA_ONDE[k]}, onde era ${vtNome(old)}! ${VT[P.t].ic}`,'🎉')}}
// o que cada negócio novo vende
function vivaPanel(p,i,k,o,info){const P=S.viva.pts[k],t=P.t,v=VT[t],open=isOpen(k),o2=PLACES[k].open;
  if(P.e!=='a'){info.push(`Porta fechada. Na vitrine, a placa: <b>${esc(P.placa||'FECHADO')}</b>. Daqui a uns dias abre outro negócio aqui.`);return `🔒 ${v.n} (${v.art==='o'?'fechado':'fechada'})`}
  info.push(`${v.ic} ${v.n} ${v.art==='o'?'novo':'nova'} no bairro, ${VIVA_ONDE[k]}. Aberta das ${o2[0]}h às ${o2[1]}h.${open?'':' <b class="no">Fechada agora.</b>'}`);
  const buy=(l,price,fn,s,dis)=>o.push({l:`${l} · ${money(price)}`,s:!open?'fechado agora':s,dis:!open||dis||S.money<price,fn:()=>{S.money-=price;fn()}});
  if(t==='farm'){buy('Remédio pra gripe',45,()=>{p.doente=Math.min(p.doente,S.t+240);p.risco=Math.max(0,(p.risco||0)-30);toast(`${esc(p.name)} tomou o remédio: em 4h melhora.`,i)},p.doente>S.t?'cura mais rápido':'pra quando ficar doente',!(p.doente>S.t));
    buy('Antialérgico',30,()=>{if(p.alergia){p.doente=Math.min(p.doente,S.t+120);p.alergia=false}toast(`${esc(p.name)} tomou o antialérgico.`,i)},'acaba com a alergia de pó',!p.alergia);
    buy('Vitaminas',25,()=>{p.risco=Math.max(0,(p.risco||0)-25);toast(`${esc(p.name)} tomou vitaminas: menos risco de ficar doente.`,i)},'−25 no risco de ficar doente');
    buy('Kit de higiene',15,()=>{p.hig=Math.min(100,(p.hig??80)+30);toast(`${esc(p.name)} se ajeitou com lenço, desodorante e escova.`,i)},'+30 de higiene na hora')}
  if(t==='sorv'){buy('Sorvete de casquinha',12,()=>{eat(p,8);drink(p,10);addAnimo(4)},'ânimo +4 · refresca');buy('Açaí na tigela',22,()=>{eat(p,30);addAnimo(3)},'+30 de fome · ânimo +3')}
  if(t==='barb'){buy('Corte de cabelo',30,()=>{p.corte=S.t+3*1440;addAnimo(3);toast(`${esc(p.name)} saiu da barbearia de cabelo novo: +1 ponto em entrevista por 3 dias.`,i)},'+1 ponto em entrevista por 3 dias',p.corte>S.t)}
  if(t==='flor'){buy('Buquê de flores',35,()=>{addAnimo(S.mode==='casal'?9:5);toast(S.mode==='casal'?`${esc(p.name)} comprou flores: o clima em casa melhorou muito.`:`${esc(p.name)} comprou flores pra casa.`,i)},`ânimo +${S.mode==='casal'?9:5}`);
    buy('Plantinha pra casa',20,()=>{addAnimo(3);S.casa.suj=Math.max(0,(S.casa.suj||0)-5)},'ânimo +3 · casa mais bonita')}
  if(t==='pet'){buy('Saco de ração',20,()=>{S.pet.fome=100;toast(`${esc(S.pet.nome)} encheu a barriga.`,i)},S.pet?'enche a fome do pet':'vocês ainda não têm pet',!S.pet);
    buy('Brinquedo',25,()=>{S.pet.feliz=Math.min(100,S.pet.feliz+30)},S.pet?'pet +30 de alegria':'vocês ainda não têm pet',!S.pet);
    buy('Banho e tosa',40,()=>{S.pet.feliz=Math.min(100,S.pet.feliz+20);addAnimo(2)},S.pet?'pet cheiroso e feliz':'vocês ainda não têm pet',!S.pet)}
  if(t==='cafe'){buy('Cafezinho',7,()=>{drink(p,15);p.energia=Math.min(100,(p.energia??90)+12)},'+12 de energia · +15 de sede');
    buy('Café com pão de queijo',14,()=>{eat(p,20);drink(p,15);p.energia=Math.min(100,(p.energia??90)+15)},'+15 de energia · +20 de fome')}
  info.push('<small>Vagas: por enquanto ninguém está contratando aqui.</small>');
  return `${v.ic} ${v.n}`}
function vivaPage(p,i,info){const V=S.viva;(V.nv||(V.nv=[0,0]))[i]=0;
  const ar=V.ap.r.filter(x=>!x).length,aa=cidF()>=2?V.ap.a.filter(x=>!x).length:0;
  info.push(`Semana ${V.sem+1} do bairro · ${ar} apto${ar===1?'':'s'} vago${ar===1?'':'s'} no Residencial${cidF()>=2?` · ${aa} sala${aa===1?'':'s'} vaga${aa===1?'':'s'} no Aurora`:''}. O bairro muda a cada 7 dias.`);
  info.push('<div class="extr">'+(V.news.map(n=>`<div><span>D${n.d+1}</span><b>${n.ic||'📰'}</b><small>${esc(n.t)}</small></div>`).join('')||'<small>Nenhuma notícia ainda. A primeira semana fecha no dia 8.</small>')+'</div>')}
// ---- 3D ----
function lojaWalls(l){const base=l.walls0||(l.walls0=l.walls.slice(0,6));l.sep=[];
  if(['lanch','pad','farm','sorv','flor','pet','cafe','barb'].includes(l.tipo)){const a=l.cx-l.cw/2,b=l.cx+l.cw/2;
    if(a-l.xl>2)l.sep.push(l.rv(l.xl,l.cv,a-l.xl,l.cv+12));if(l.xr-b>2)l.sep.push(l.rv(b,l.cv,l.xr-b,l.cv+12))}
  l.walls=[...base,...l.sep];l.wallsD=[...l.walls,l.door]}
function vivaPrep(l){l.tipo=vt(l.k);lojaWalls(l);l._sol=false}
function vivaShell(l){const t=vt(l.k),v=VT[t];if(!v.fach)return;const [x,y,w,d]=l.r,fz=wz(y+d);
  bx(x,y,w,d,0,2.3,v.fach);bx(x-4,y-4,w+8,d+8,2.3,.15,v.faixa);
  bx(x,y+d-1,w,7,1.75,.5,v.faixa);
  pane(x+8,l.X0-30,.45,1.6,fz+.01,G.winMat);pane(l.X0+30,x+w-8,.45,1.6,fz+.01,G.winMat);pane(l.X0-25,l.X0+25,0,1.5,fz+.01,mat('#3a2c24'));
  sign(v.n.toUpperCase(),v.faixa,'#fff',Math.min(w/U-.3,v.n.length*.36+.8),.5,wx(x+w/2),2.02,fz+.07)}
function vivaPlaca(l){const P=S.viva?.pts?.[l.k];if(!P||P.e==='a')return;const [x,y,w,d]=l.r,fz=wz(y+d);
  sign(P.placa||'FECHADO','#fff','#c0392b',P.placa==='PASSO O PONTO'?2.7:1.8,.48,wx(l.X0),1.05,fz+.09);
  [[.3,.4],[.9,-.4]].forEach(([h,r])=>{const m=bx(l.X0-26,y+d,52,2,h,.12,'#8a6a4a');m.rotation.z=r*.5})}
function vivaRebuild(k){const l=LOJA[k],key=vt(k)+':'+(vivaAb(k)?'a':'f');
  if(k==='pad'){G.cidKey=null;buildCity();G.vivaBuilt.pad=key;return}
  (G.shell[k]||[]).forEach(m=>m.parent&&m.parent.remove(m));G.shell[k]=[];
  const V=G.loja?.[k];if(V){V.inner.parent&&V.inner.parent.remove(V.inner);(V.fx||[]).forEach(m=>m.parent&&m.parent.remove(m));delete G.loja[k]}
  vivaPrep(l);
  shellOf(k,()=>{if(vivaOrig(k)){const o=OLDC;OLDC=true;try{shellLanch()}finally{OLDC=o}}else NEWC(()=>vivaShell(l));NEWC(()=>vivaPlaca(l))});
  NEWC(()=>lojaBuild(l));G.vivaBuilt[k]=key}
function vivaApBuild(){if(G.vivaAp)G.vivaAp.parent&&G.vivaAp.parent.remove(G.vivaAp);const g=G.vivaAp=new THREE.Group(),real=G.sc;G.sc=g;
  const cor=['#e8573f','#22988a','#f2b134','#b04ad0','#4f6d8f','#7cc36a'];
  const unit=(x0,fy,fz,vago,k,yf)=>{if(vago)sign('ALUGA-SE','#c0392b','#fff',2.2,.34,wx(x0+27),fy+.25,fz+.02);
    else{const c=mat(cor[k%6]);pane(x0+1,x0+8,fy,fy+.5,fz+.012,c);pane(x0+34+1,x0+34+8,fy,fy+.5,fz+.012,c);bx(x0,yf,54,3,fy-.1,.12,k%2?'#7cc36a':'#e86fa1')}};
  try{NEWC(()=>{const V=S.viva;
    V.ap.r.forEach((v,k)=>unit(k%2?612:544,[1.4,2.3][k>>1],wz(230)+.01,!v,k,230));
    if(cidF()>=2)V.ap.a.forEach((v,k)=>unit(k%2?1412:1344,[.5,1.4,2.3,3.2][k>>1],wz(230)+.01,!v,k+3,230))})}finally{G.sc=real}
  real.add(g)}
function vivaDraw(){if(!S.viva||!G.sc||!G.vivaBuilt)return;
  for(const k of VIVA_SLOTS){const key=vt(k)+':'+(vivaAb(k)?'a':'f');if(G.vivaBuilt[k]!==key&&(k!=='pad'||cidF()>=1))vivaRebuild(k)}
  const ak=S.viva.ap.r.join('')+'|'+(cidF()>=2?S.viva.ap.a.join(''):'');if(G.vivaApK!==ak){G.vivaApK=ak;vivaApBuild()}}

function taskCheck(p,i,jid,ok){
  const T=p.tarefa,d=Math.floor(S.t/1440);if(!T||T.d!==d||T.feito||T.job!==jid)return;
  if(ok){T.feito=true;S.money+=T.rw;S.earned+=T.rw;addRep(p,i,2,'cumpriu a tarefa do dia');toast(`${BOSS[JOBS[jid].local].n}: <q>Tarefa cumprida, gostei!</q> Bônus de ${money(T.rw)}.`,i)}
}
function bossPanel(p,i,loc,o,info){
  const B=BOSS[loc],nm=esc(p.name),j=p.job&&JOBS[p.job],aqui=j&&j.local===loc,d=Math.floor(S.t/1440);
  if(!aqui){
    const vs=Object.entries(JOBS).filter(([k,v])=>v.local===loc&&vagaViva(loc)&&!v.hidden&&(!v.fase||cidF()>=v.fase));
    if(!vs.length){info.push(loc==='escola'?`<q>Oi! Aqui é escola: não temos vaga, mas os cursos abrem portas. Faça a matrícula no balcão.</q>`:`<q>Oi! Agora não tenho vaga, volta outro dia.</q>`);o.push({l:'Sair',s:'',fn:()=>{UI.pan[i]=null}});return B.n}
    info.push(`<q>Oi, ${nm}! Tá procurando trabalho? Me diz qual vaga, que a gente conversa.</q>`);
    vs.forEach(([jid,v])=>{const other=S.players.find(q=>q!==p&&q.job===jid),falta=jobFalta(p,jid);
      o.push({l:`Pedir emprego: ${v.nome}`,s:other?`vaga ocupada por ${esc(other.name)}`:falta.length?`ainda falta: ${falta.join(', ')}`:`entrevista com ${B.n} · ${payTxt(v)} · ${v.ini}h às ${v.fim}h`,dis:!!other,fn:()=>apply(p,i,jid)})});
    o.push({l:'Sair',s:'',fn:()=>{UI.pan[i]=null}});return B.n}
  const kit=j.kit,r=p.rep;
  if(p.bronca)info.push(`<q>${p.bronca.atraso?'E aí, vai continuar chegando atrasado?':'Isso não pode se repetir, entendeu?'}</q>`);
  else info.push(`<q>${r>=70?'Tá indo muito bem. Tô pensando em te promover.':r>=45?'Bom te ver. Vamos trabalhar.':r>=25?'Tô de olho em você, hein.':'Mais uma e você está na rua.'}</q>`);
  info.push(`Reputação de ${nm}: <b>${Math.round(r)}</b> (${repTxt(r)}).`);
  if(p.bronca){
    o.push({l:'Engolir e pedir desculpa',s:'mantém o emprego · fica estressado(a) por umas horas',fn:()=>{p.bronca=null;p.stress=S.t+360;UI.pan[i]=null;toast(`${nm} engoliu a bronca: <q>Desculpa, não vai se repetir.</q>`,i)}});
  }
  o.push({l:p.bronca?'Responder à altura':'Reclamar e bater de frente',s:'alivia o estresse na hora · reputação -8 · pode ser demitido(a)',fn:()=>{
    p.bronca=null;p.stress=0;addAnimo(3);UI.pan[i]=null;addRep(p,i,-8,`bateu de frente com ${B.n}`);
    const risco=r<40?.45:.2;if(Math.random()<risco){p.job=null;p.turno&&endShift(p,i,'foi mandado(a) embora');addAnimo(-10);toast(`${B.n}: <q>Pois então pode pegar suas coisas. Você está demitido(a)!</q>`,i,true)}
    else toast(`${nm} falou tudo o que pensava. ${B.n} ficou vermelho(a), mas engoliu. O peso saiu das costas.`,i)}});
  const T=p.tarefa;
  if(!T||T.d!==d)o.push({l:'Pedir a tarefa do dia',s:kit?'entregar 5 pedidos num turno sem perder nenhum':'fazer o turno inteiro, no horário e bem-disposto(a)',fn:()=>{
    p.tarefa={d,job:p.job,rw:kit?40:30,feito:false};toast(`${B.n}: <q>${kit?'Hoje quero 5 pedidos saindo sem nenhum cancelado.':'Hoje quero você o turno inteiro, sem atraso.'}</q> Bônus: ${money(p.tarefa.rw)}.`,i)}});
  else info.push(`Tarefa de hoje: ${T.feito?'<b>cumprida</b>':kit?'5 pedidos num turno sem perder nenhum':'turno inteiro, no horário'} · bônus ${money(T.rw)}.`);
  if(kit){const cg=j.cargo??0,prox=KCARGO[kit][cg+1],pronto=p.xp[kit]>=3,curto=c=>JOBS[c].nome.split(' da ')[0];
    info.push(`Cargo: ${KCARGO[kit].map((c,k)=>k===cg?`<b>${curto(c)}</b>`:curto(c)).join(' → ')}`);
    if(prox)o.push({l:'Pedir promoção',s:pronto?`vira ${JOBS[prox].nome}: ${money(JOBS[prox].pay)} fixo e +30% por pedido`:`faltam ${3-p.xp[kit]} turno(s) perfeito(s) (4+ pedidos sem perder nenhum)`,dis:!pronto,fn:()=>{
      p.xp[kit]=0;p.nivel[kit]=Math.max(p.nivel[kit]||0,cg+1);p.job=prox;addAnimo(8);addRep(p,i,3,'promoção');chime();aviso(`${B.n}: <q>Você merece.</q> PROMOÇÃO! ${nm} agora é <b>${JOBS[prox].nome}</b>.`,'🎉')}});
    else info.push('Você já é gerente: o cargo mais alto da Keko. Cada pedido rende +60%.');
  }else{p.bons=p.bons||{};p.prom=p.prom||{};const nb=p.bons[p.job]||0,pronto=nb>=4&&r>=60;
    o.push({l:'Pedir aumento',s:pronto?`salário +20% neste emprego`:`precisa de 4 turnos bons (${nb}/4) e reputação 60`,dis:!pronto,fn:()=>{
      p.bons[p.job]=0;p.prom[p.job]=(p.prom[p.job]||0)+1;addAnimo(8);chime();toast(`${B.n}: <q>Tá bom, você mereceu.</q> Aumento! ${nm} agora ganha +${20*p.prom[p.job]}% como ${j.nome}.`,i)}});
  }
  o.push({l:'Sair',s:'',fn:()=>{UI.pan[i]=null}});
  return B.n;
}

/* ---------- reputação no trabalho e chuva ---------- */
const repTxt=r=>r>=70?'ótima (abre vagas melhores)':r>=45?'boa':r>=25?'regular':'ruim (risco de demissão)';
function addRep(p,i,v,why){
  const a=p.rep;p.rep=clamp(p.rep+v,0,100);if(p.rep===a)return;
  toast(`Reputação de ${esc(p.name)}: ${v>0?'+':''}${v} (${why}). Agora ${Math.round(p.rep)}.`,i,v<0);
  if(a<70&&p.rep>=70)toast(`${esc(p.name)} ficou com fama de bom funcionário! Vagas melhores abriram no mercado, lanchonete, escritório e obra.`,i);
  if(a>=25&&p.rep<25)toast(`Cuidado: a reputação de ${esc(p.name)} está ruim. A partir de agora, todo fim de turno tem risco de demissão.`,i,true);
}
function riskFire(p,i){
  if(p.rep>=25||!p.job||p.trial||Math.random()>=.3)return;
  const j=JOBS[p.job];p.job=null;addAnimo(-10);
  toast(`O patrão chamou ${esc(p.name)} na sala: <q>Atrasos, faltas, chegando de qualquer jeito... não dá mais.</q> Demitido(a) de ${j.nome}.`,i,true);
}
function arrive(p,i,j){
  const h=hourOf(S.t),probs=[];let d=0;
  if(h>j.ini+10/60){probs.push(`chegou atrasado(a), ${Math.round((h-j.ini)*60)} min`);d-=1}
  if(S.clima.hoje){
    if(!p.guarda){p.molhado=S.t+180;addAnimo(-5);probs.push('chegou encharcado(a) da chuva');d-=3}
    else if(p.guarda==='s'&&Math.random()<.15){p.guarda=false;toast(`O vento virou o guarda-chuva simples de ${esc(p.name)} do avesso. Chegou seco(a), mas o guarda-chuva foi pro lixo.`,i,true)}
  }
  if(p.fome<30||p.sede<30||p.doente>S.t){probs.push(p.doente>S.t?'chegou doente':'chegou cansado(a) e com fome ou sede');d-=2}
  if(probs.length){const B=BOSS[j.local];p.bronca={loc:j.local,atraso:probs[0].includes('atrasad')};toast(`${B.n} chamou ${esc(p.name)}: <q>${p.bronca.atraso&&p.rep<50?'Atrasado de novo?!':probs[0].includes('chuva')?'Olha o estado que você chega! Pingando no meu chão!':'Assim não dá. Quero você inteiro aqui.'}</q> (${probs.join(', ')})`,i,true);addRep(p,i,d,probs.join(', '));if(!(probs.length===1&&p.bronca.atraso)){UI.pan[i]={id:'chefe:'+j.local,sel:0};renderPanels()}}
  return !probs.length;
}
/* ---------- cesta: pega na prateleira, paga no caixa ----------
   p.cesta = {l: loja, it: {produto: quantidade}} · u = só 1 por vez · no(p) = por que não dá pra levar · b(p,i,n) = o que acontece ao pagar */
const PROD={
  mar:{n:'Marmitas (2 refeições)',pr:22,s:'vão pra geladeira de casa',b:(p,i,n)=>{S.casa.ref+=2*n;toast(`${2*n} marmitas guardadas na geladeira de casa.`,i)}},
  agua:{n:'Garrafa de água',pr:4,s:'+35 de sede, bebe ao pagar',b:(p,i,n)=>drink(p,35*n)},
  ing:{n:'Pacote de ingredientes',pr:35,s:'vai pra geladeira de casa',b:(p,i,n)=>{S.casa.ingr+=n;toast(`${n} pacote${n>1?'s':''} de ingredientes na geladeira de casa. É só cozinhar no fogão.`,i)}},
  feira:{n:'Feira da semana (3 pacotes)',pr:90,s:'mais barato que 3 avulsos',b:(p,i,n)=>{S.casa.ingr+=3*n;toast(`${3*n} pacotes de ingredientes na geladeira de casa. É só cozinhar no fogão.`,i)}},
  pao:{n:'Pão com queijo',pr:12,s:'+30 de fome, come ao pagar',b:(p,i,n)=>eat(p,30*n)},
  ale:{n:'Remédio pra alergia',pr:30,u:1,s:'cura a alergia de pó na hora',no:p=>p.alergia?'':'só pra quem está com alergia',b:(p,i)=>{p.alergia=false;p.doente=0;toast(`${esc(p.name)} tomou o remédio e a alergia passou. Se a casa continuar empoeirada, volta.`,i)}},
  gri:{n:'Remédio pra gripe',pr:45,u:1,s:'melhora em 4h',no:p=>p.doente>S.t&&!p.alergia?'':'só pra quem está gripado(a)',b:(p,i)=>{p.doente=Math.min(p.doente,S.t+240);p.risco=Math.max(0,(p.risco||0)-30);toast(`${esc(p.name)} tomou o remédio: em 4h melhora.`,i)}},
  gs:{n:'Guarda-chuva simples',pr:35,u:1,s:'pode quebrar com vento forte',no:p=>p.guarda?'você já tem um':'',b:(p,i)=>{p.guarda='s';toast(`${esc(p.name)} comprou um guarda-chuva simples. Chuva não molha mais no caminho do trabalho.`,i)}},
  gr:{n:'Guarda-chuva reforçado',pr:60,u:1,s:'não quebra nunca',no:p=>p.guarda==='r'?'você já tem um':'',b:(p,i)=>{p.guarda='r';toast(`${esc(p.name)} comprou um guarda-chuva reforçado. Chuva não molha mais no caminho do trabalho.`,i)}},
  soc:{n:'Roupa social',pr:140,u:1,s:'+1 ponto em entrevista (vestindo)',no:p=>p.roupas?.social?'você já tem':'',b:(p,i)=>{(p.roupas||(p.roupas={})).social=1;p.roupa=1;p.veste='social';toast(`${esc(p.name)} comprou e vestiu roupa social: entrevista vai melhor. Troque de roupa no guarda-roupa de casa.`,i)}},
  esp:{n:'Roupa esportiva',pr:90,u:1,s:'academia e futebol dão mais ânimo',no:p=>p.roupas?.esporte?'você já tem':'',b:(p,i)=>{(p.roupas||(p.roupas={})).esporte=1;p.veste='esporte';toast(`${esc(p.name)} comprou e vestiu roupa esportiva: academia e futebol animam mais.`,i)}},
  cas:{n:'Casaco',pr:120,u:1,s:'protege do frio da noite e da chuva',no:p=>p.roupas?.casaco?'você já tem':'',b:(p,i)=>{(p.roupas||(p.roupas={})).casaco=1;p.veste='casaco';toast(`${esc(p.name)} comprou e vestiu um casaco: nada de frio à noite.`,i)}},
  bike:{n:'Bicicleta',pr:350,u:1,s:'na rua: 60% mais rápido que a pé',no:p=>p.bike?'você já tem':'',b:(p,i)=>{p.bike=1;toast(`${esc(p.name)} comprou uma bicicleta! Na rua anda bem mais rápido, de graça.`,i)}},
  pre:{n:'Presente',pr:50,u:1,s:'ânimo +5 (aniversário ou Natal, +15)',no:p=>p.presente===Math.floor(S.t/1440)?'já deu um presente hoje':'',b:(p,i)=>presenteDa(p,i)},
  cafe:{n:'Café e pão de queijo',pr:14,s:'+20 de fome e de sede, na hora de pagar',b:(p,i,n)=>{drink(p,20*n);eat(p,20*n)}},
  sorv:{n:'Sorvete',pr:10,s:'+3 de ânimo, na hora de pagar',b:(p,i,n)=>{addAnimo(3*n);eat(p,8*n)}}
};
const cestaTot=p=>Object.entries(p.cesta?.it||{}).reduce((a,[k,n])=>a+PROD[k].pr*n,0),cestaN=p=>Object.values(p.cesta?.it||{}).reduce((a,n)=>a+n,0);
function cestaPoe(p,l,k,d){const c=p.cesta?.l===l?p.cesta:(p.cesta={l,it:{}});c.it[k]=(c.it[k]||0)+d;if(c.it[k]<=0)delete c.it[k];if(!Object.keys(c.it).length)p.cesta=null}
function pratPanel(p,i,o,info,l,k){const s=GOND[l].find(x=>x.k===k),open=isOpen(l),n=cestaN(p);
  info.push(!open?'<b class="no">Fechado agora.</b>':n?`🧺 ${n} ${n>1?'itens':'item'} · <b>${money(cestaTot(p))}</b> · pague no caixa`:'Escolha e depois pague no caixa.');
  s.it.forEach(id=>{const P=PROD[id],q=p.cesta?.it[id]||0,no=P.no?P.no(p):'';
    o.push({l:`${P.n} · ${money(P.pr)}`,s:q&&P.u?'✓ na cesta · toque pra devolver':no||(q?`✓ ${q} na cesta${q>=5?' (máximo)':' · toque pra pegar mais'}`:P.s),dis:!open||(!q&&!!no)||(!P.u&&q>=5),fn:()=>cestaPoe(p,l,id,q&&P.u?-1:1)})});
  return s.n}
function caixaPanel(p,i,o,info,l){const c=p.cesta?.l===l?p.cesta:null;
  if(!c){info.push('🧺 Cesta vazia. Pegue os produtos nas <b>prateleiras</b> e traga aqui pra pagar.');return}
  const T=cestaTot(p),n=cestaN(p);
  o.push({l:`Pagar ${money(T)}`,s:S.money<T?`faltam ${money(T-S.money)}: devolva alguma coisa`:`${n} ${n>1?'itens':'item'} na cesta`,dis:S.money<T,fn:()=>{S.money-=T;p.cesta=null;Object.entries(c.it).forEach(([k,q])=>PROD[k].b(p,i,q));toast(`${esc(p.name)} pagou ${money(T)} no caixa.`,i)}});
  Object.entries(c.it).forEach(([k,q])=>o.push({l:`${q}x ${PROD[k].n} · ${money(PROD[k].pr*q)}`,s:'toque pra devolver 1',fn:()=>cestaPoe(p,l,k,-1)}))}
// saiu da loja sem pagar: a cesta fica lá e nada é cobrado
function cestaTick(p,i){if(!p.cesta||inRect(p,LOJA[p.cesta.l].r))return;p.cesta=null;toast(`${esc(p.name)} saiu sem pagar: a cesta ficou na loja e nada foi cobrado.`,i)}
// no celular, andar com o joystick fecha o painel da prateleira ou do caixa (precisa soltar o joystick uma vez depois de abrir)
const PRAT_RE=/^(pr:|mercado$|shop$)/,ANDAF={id:null,s:0};
function andaFecha(i){const u=UI.pan[i],m=Math.hypot(JOY.x,JOY.y);if(!u||!PRAT_RE.test(u.id)){ANDAF.id=null;return false}
  if(ANDAF.id!==u.id){ANDAF.id=u.id;ANDAF.s=0}if(m<.2)ANDAF.s=1;return !!ANDAF.s&&m>.5}
function startShift(p,i,jid){
  const j=JOBS[jid],k=j.kit,K=S.kit[k],ds=Math.floor(S.t/1440);
  if(!S.players.some(q=>q.turno?.loc===j.local))Object.assign(K,mkKit());
  p.turno={loc:j.local,k,j:jid,ganho:0,in:false,t0:S.t,ok:arrive(p,i,j)};p.wd=ds;p.hold=null;treStart(p,i,jid);
  toast(`${esc(p.name)} bateu o ponto na ${KIT[k].nome}! Entre na cozinha: os pedidos aparecem no seu canto da tela.`,i);
}
function endShift(p,i,why){
  const t=p.turno;if(!t)return;const J=JOBS[t.j],ent=t.t0??S.t-60,ini=Math.floor(ent/1440)*1440+J.ini*60,frac=t.t0==null?1:Math.max(0,Math.min(1,(S.t-Math.max(ent,ini))/((J.fim-J.ini)*60)));
  const pt=pontoReg(p,i,t.j,ent,S.t,Math.round(J.pay*payMult()*frac)),fixo=pt.liq;
  S.money+=fixo;S.earned+=fixo;t.ganho+=fixo;p.turno=null;p.hold=null;
  aviso(`Salário recebido! ${esc(p.name)} ${why||'encerrou o turno'} na ${KIT[t.k].nome}: <b>${money(t.ganho)}</b> no total (${money(fixo)} fixo pelas horas + pedidos).<br><small>${pt.txt}</small>`,'💰');
  const dn=t.done||0,ls=t.lost||0;
  if((p.hig??80)<25)addRep(p,i,-2,'clientes reclamaram do cheiro');
  if(dn>=4&&ls===0)addRep(p,i,4,'turno perfeito na cozinha');else if(ls>dn)addRep(p,i,-3,'perdeu muitos pedidos');else if(t.ok&&dn>0)addRep(p,i,2,'bom turno');
  if(why==='saiu da cozinha e encerrou o turno'&&hourOf(S.t)<JOBS[t.j].fim-1)addRep(p,i,-2,'largou o turno no meio');
  riskFire(p,i);
  const B=BOSS[KIT[t.k].loc];taskCheck(p,i,t.j,dn>=5&&ls===0);
  if(dn>=4&&ls===0){cidAdd(1);p.xp[t.k]=Math.min(3,p.xp[t.k]+1);toast(p.xp[t.k]>=3?`${B.n}: <q>Turno perfeito de novo! Passa aqui falar comigo, tenho uma proposta.</q> (promoção liberada: fale com ${B.n})`:`${B.n}: <q>Turno perfeito!</q> (${p.xp[t.k]}/3 pra promoção)`,i)}
  else if(ls>dn){p.xp[t.k]=Math.max(0,p.xp[t.k]-1);toast('O gerente reclamou: mais pedidos perdidos que entregues. A promoção ficou mais longe.',i,true)}
  if(!S.players.some(q=>q.turno?.k===t.k))Object.assign(S.kit[t.k],mkKit());
}
function kitAct(p,i,s){
  const k=s.kit,K=S.kit[k],R=KIT[k],d=ST[s.st],h=p.hold,say=(t,bad)=>toast(t,i,bad);
  if(s.st==='lixo'){if(h){p.hold=null;say(`${ITEM[h]} foi pro lixo.`)}else say('Nada na mão pra jogar fora.');return}
  if(s.st==='moto'){
    if(h!==R.fin){say(`O motoboy só leva ${R.it}.`,true);return}
    if(K.away>0){say('O motoboy saiu pra entregar. Já volta!');return}
    if(!K.ord.length){say('Nenhum pedido esperando agora. Segure até chegar o próximo.');return}
    const o=K.ord.shift(),tip=o.left>o.dl/2?8:0,v=Math.round(R.ped*(1+.3*(p.nivel?.[k]||0))*payMult())+tip;
    S.money+=v;S.earned+=v;p.turno.ganho+=v;p.turno.done=(p.turno.done||0)+1;p.hold=null;K.done++;K.away=4;S.stats.ped++;treEv(p,i,'moto');
    say(`Pedido #${o.id} saiu com o motoboy! +${money(v)}${tip?' (com gorjeta pela rapidez)':''}`);return}
  if(d.take){if(h){say('Mãos ocupadas. Termine o que está segurando ou jogue no lixo.',true);return}p.hold=d.take;treEv(p,i,'take');return}
  if(d.from){if(h!==d.from){say(`Aqui precisa chegar com: ${ITEM[d.from]}.`,true);return}p.hold=d.to;treEv(p,i,'to');return}
  if(d.cook){
    if(h===d.cook){if(K.slots.length>=2){say('Está cheio. Tire um antes.',true);return}K.slots.push({t:0,st:0});p.hold=null;treEv(p,i,'in');return}
    if(h){say(`Aqui vai: ${ITEM[d.cook]}.`,true);return}
    let x=K.slots.findIndex(z=>z.st===1);if(x<0)x=K.slots.findIndex(z=>z.st===2);
    if(x<0){say(K.slots.length?'Ainda não ficou pronto.':`Vazio. Traga ${ITEM[d.cook]}.`);return}
    const ok1=K.slots[x].st===1;p.hold=ok1?d.done:d.burnt;K.slots.splice(x,1);if(ok1)treEv(p,i,'out');return}
}
function kitTick(dt){
  for(const k in KIT){
    const K=S.kit[k],R=KIT[k],ws=S.players.map((p,i)=>[p,i]).filter(([p])=>p.turno?.k===k&&p.turno.in);
    if(!ws.length)continue;const who=ws[0][1];
    K.slots.forEach(s=>{const was=s.st;s.t+=dt;s.st=s.t>=R.burn?2:s.t>=R.cook?1:0;
      if(was===0&&s.st===1)toast(k==='b'?'Carne no ponto! Tire da chapa antes que queime.':'Pizza assada! Tire do forno antes que queime.',who);
      if(was===1&&s.st===2)toast(k==='b'?'Queimou a carne! Jogue no lixo.':'Queimou a pizza! Jogue no lixo.',who,true)});
    K.next-=dt;
    if(K.next<=0){if(K.ord.length<4){K.n++;K.ord.push({id:K.n,left:R.dl,dl:R.dl});K.next=ws.length>1?11:17}else K.next=3}
    K.ord.forEach(o=>o.left-=dt);
    const lost=K.ord.filter(o=>o.left<=0);
    if(lost.length){K.ord=K.ord.filter(o=>o.left>0);K.lost+=lost.length;ws.forEach(([p])=>p.turno.lost=(p.turno.lost||0)+lost.length);lost.forEach(o=>toast(`Pedido #${o.id} cancelado: o cliente cansou de esperar.`,who,true))}
    if(K.away>0)K.away-=dt;
  }
}
function faint(p,i){
  p.bus=null;
  const why=p.fome<=0?'fome':'sede';
  if(p.turno)endShift(p,i,'passou mal e saiu do turno');
  if(p.busy)finish(p,i,true);
  S.money-=120;p.fome=Math.max(p.fome,50);p.sede=Math.max(p.sede,50);p.warn={};addAnimo(-8);
  hospital(p,i,180);
  toast(`${esc(p.name)} desmaiou de ${why}! Conta do pronto-socorro: R$ 120.`,i,true);
}
function startWork(p,i,jid){
  const j=JOBS[jid],ds=Math.floor(S.t/1440);setBusy(p,'work',ds*1440+j.fim*60-S.t,{j:jid,ok:arrive(p,i,j)});p.wd=ds;treStart(p,i,jid);
  toast(`${esc(p.name)} começou o turno de ${j.nome}${p.trial?' (experiência)':''}.`,i);
  if(j.local==='mercado')UI.pan[i]={id:'mini',sel:0,r:0,ok:0,...miniNew()};  // mini-jogo do Mercado: arrumar a prateleira
}
/* ===== TREINO DO 1º DIA: janelinha no canto com um "fantasma" mostrando cada passo do emprego =====
   Aparece no primeiro turno de cada emprego, toca em loop até a pessoa fazer o passo e some no fim do turno.
   "Pular" encerra e não mostra mais naquele emprego (p.treino guarda quais já foram). */
const TRE_ST={b:[['🚪','Porta'],['🥩','Carnes'],['🔥','Chapa'],['🍞','Pão'],['🛵','Motoboy']],
  p:[['🚪','Porta'],['🫓','Massa'],['🧀','Molho'],['🔥','Forno'],['📦','Caixas'],['🛵','Motoboy']]};
const TRE={
  b:[{t:'Entre na cozinha pela portinha do balcão',a:-1,b:0,ev:'in0'},
     {t:'Pegue uma carne crua em <b>Carnes</b>',a:0,b:1,c1:'🥩',ev:'take'},
     {t:'Leve até a <b>Chapa</b> e coloque',a:1,b:2,c0:'🥩',ev:'in'},
     {t:'Espere ficar no ponto e tire <b>antes de queimar</b>',a:2,b:2,c1:'🍖',ev:'out',chapa:1},
     {t:'Monte no <b>Pão</b>',a:2,b:3,c0:'🍖',c1:'🍔',ev:'to'},
     {t:'Entregue ao <b>Motoboy</b>',a:3,b:4,c0:'🍔',ev:'moto'}],
  p:[{t:'Entre na cozinha pela portinha do balcão',a:-1,b:0,ev:'in0'},
     {t:'Pegue a massa aberta em <b>Massa</b>',a:0,b:1,c1:'🫓',ev:'take'},
     {t:'Coloque <b>molho e queijo</b>',a:1,b:2,c0:'🫓',c1:'🍕',ev:'to'},
     {t:'Leve ao <b>Forno</b>',a:2,b:3,c0:'🍕',ev:'in'},
     {t:'Tire a pizza assada <b>antes de queimar</b>',a:3,b:3,c1:'🍕',ev:'out',chapa:1},
     {t:'Coloque na <b>Caixa</b>',a:3,b:4,c0:'🍕',c1:'📦',ev:'to'},
     {t:'Entregue ao <b>Motoboy</b>',a:4,b:5,c0:'📦',ev:'moto'}],
  g:[{t:'Turno começou! Fique aqui: a barra mostra quanto falta e o salário cai no fim.',cena:'work',auto:7},
     {t:'Trabalhando, fome 🍔, sede 💧 e energia ⚡ caem mais rápido. Venha comido(a) e descansado(a).',cena:'need',auto:7},
     {t:'Precisa sair antes? Aperte <b>{Q}</b>: recebe só pelas horas feitas.',cena:'sair',auto:7}]
};
const TRE_LOC={mercado:'🛒',lanch:'🍟',escr:'💻',obra:'🧱',shop:'👕',pad:'🥖',acad:'🏋️'};
const treKey=jid=>{const j=JOBS[jid];return j?.kit?'k'+j.kit:'j'+jid};
const treList=t=>TRE[t.key[0]==='k'?t.key[1]:'g'];
function treStart(p,i,jid){const key=treKey(jid);p.treino||(p.treino={});if(p.treino[key]||p.tre)return;
  p.tre={key,s:0,v:0,loc:JOBS[jid].local}}
function treFim(p,i,pulou){const t=p.tre;if(!t)return;(p.treino||(p.treino={}))[t.key]=1;p.tre=null;
  toast(pulou?`Tutorial pulado: não aparece mais nesse emprego.`:`✅ ${esc(p.name)} terminou o treino! Agora é com você.`,i)}
function treSkip(i){const p=S.players?.[i];if(p?.tre)treFim(p,i,true)}
function treNext(p,i){const t=p.tre,L=treList(t);t.s++;t.v=0;fxTone(660,990,.14,.05);if(t.s>=L.length)treFim(p,i)}
function treEv(p,i,ev){const t=p.tre;if(!t)return;const st=treList(t)[t.s];if(st&&st.ev===ev)treNext(p,i)}
// a cada quadro (no PC que roda o jogo): entrar na cozinha, passos automáticos e fim do treino com o fim do turno
function treTick(p,i,dt){const t=p.tre;if(!t)return;
  if(!p.turno&&p.busy?.k!=='work'){treFim(p,i);return}
  const st=treList(t)[t.s];if(!st)return;
  if(st.ev==='in0'&&p.turno?.in)treNext(p,i);
  else if(st.auto&&!UI.pan[i]&&!S.ev&&S.speed){t.v+=dt;if(t.v>=st.auto)treNext(p,i)}}
// desenho da janelinha (cada aparelho desenha só o seu jogador)
function treDraw(){let any=false;
  for(let i=0;i<2;i++){const el=$('tre'+i),p=S.players?.[i],t=p?.tre;
    const on=!!(t&&S.screen==='game'&&meu(i)&&!UI.pan[i]&&!S.ev&&!(TOUCH&&!remoto()&&i!==0));
    el.hidden=!on;if(!on)continue;any=true;
    const L=treList(t),st=L[Math.min(t.s,L.length-1)],id=t.key+t.s;
    if(el._id!==id){el._id=id;el._t0=performance.now();
      el.querySelector('p').innerHTML=`${st.t.replace('{Q}',TOUCH?'Sair':i?'Shift direito':'Q')}<small>Treino do 1º dia · passo ${t.s+1} de ${L.length}</small>`}
    treCanvas(el.querySelector('canvas'),t,st,(performance.now()-el._t0)/1000,p)}
  document.body.classList.toggle('trev',any)}
function treGhost(c,x,y,ph,carry,up){
  c.save();c.globalAlpha=.8;c.shadowColor='#9fd0ff';c.shadowBlur=10;c.fillStyle='#eaf3ff';
  const sw=Math.sin(ph)*3;c.fillRect(x-5+sw*.3,y+6,3,8);c.fillRect(x+2-sw*.3,y+6,3,8);   // pernas
  c.beginPath();c.roundRect?c.roundRect(x-8,y-10,16,18,6):c.rect(x-8,y-10,16,18);c.fill();      // corpo
  c.beginPath();c.arc(x,y-17,7,0,7);c.fill();                                                  // cabeça
  c.fillRect(x-11,y-(up?14:6),4,up?9:9);c.fillRect(x+7,y-(up?14:6),4,up?9:9);                  // braços
  c.shadowBlur=0;c.fillStyle='#2a3550';c.fillRect(x-3,y-19,2,3);c.fillRect(x+2,y-19,2,3);c.restore();
  if(carry){c.font='15px "Segoe UI Emoji","Apple Color Emoji",sans-serif';c.textAlign='center';c.fillText(carry,x,y-(up?30:24))}}
function treCanvas(cv,t,st,tm,p){const c=cv.getContext('2d'),W2=240,H2=112;c.setTransform(cv.width/W2,0,0,cv.height/H2,0,0);
  c.clearRect(0,0,W2,H2);c.fillStyle='#3a3446';c.fillRect(0,0,W2,H2);
  c.fillStyle='rgba(255,255,255,.05)';for(let x=0;x<W2;x+=16)for(let y=52;y<H2;y+=16)if((x+y)/16%2<1)c.fillRect(x,y,16,16);
  const E='"Segoe UI Emoji","Apple Color Emoji",sans-serif',T=2.8,u=(tm%T)/T,ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
  c.textAlign='center';
  if(t.key[0]==='k'){const ST2=TRE_ST[t.key[1]],n=ST2.length,sx=k=>k<0?-14:16+k*(W2-32)/(n-1);
    ST2.forEach(([e,l],k)=>{const x=sx(k),alvo=k===st.b;
      c.fillStyle=k===0?'#6b4a32':alvo?`rgba(255,209,102,${.55+.35*Math.sin(tm*6)})`:'#5c5670';
      c.fillRect(x-17,12,34,30);c.font='15px '+E;c.fillStyle='#fff';c.fillText(e,x,32);
      c.font='bold 8px Nunito,sans-serif';c.fillStyle=alvo?'#ffd166':'#cfc8e0';c.fillText(l,x,51)});
    // seta piscando em cima do lugar certo
    const ax=sx(st.b),ay=6+Math.abs(Math.sin(tm*5))*3;c.fillStyle='#ffd166';c.beginPath();c.moveTo(ax-5,ay-4);c.lineTo(ax+5,ay-4);c.lineTo(ax,ay+2);c.fill();
    let x,carry,up=false;const xa=sx(st.a),xb=sx(st.b);
    if(st.chapa){// espera a carne/pizza ficar no ponto e tira na hora certa
      const cor=u<.55?'#c0485a':u<.75?'#8a4a26':'#8a4a26';c.fillStyle=cor;c.beginPath();c.arc(xb,26,5+(u<.75?0:0),0,7);c.fill();
      c.font='bold 8px Nunito,sans-serif';c.fillStyle=u>.5&&u<.75?'#7dff9a':'#fff';c.fillText(u<.5?'esperando...':u<.75?'NO PONTO!':'',xb,64);
      x=xb;up=u>.55&&u<.75;carry=u>=.75?st.c1:''}
    else{const k=Math.min(1,u/.45);x=xa+(xb-xa)*ease(k);carry=u<.55?st.c0:st.c1;up=u>=.45&&u<.62;
      if(st.ev==='moto'&&u>=.62){c.font='bold 9px Nunito,sans-serif';c.fillStyle='#7dff9a';c.fillText('+R$',xb,64-((u-.62)*30))}}
    treGhost(c,x,84,u<.45?tm*14:0,carry,up)}
  else{const em=TRE_LOC[t.loc]||'🏢';
    if(st.cena==='work'){c.font='30px '+E;c.fillText(em,150,50);treGhost(c,92,82,0,'',Math.sin(tm*8)>0);
      c.fillStyle='rgba(255,255,255,.2)';c.fillRect(40,100,160,7);c.fillStyle='#4aa35c';c.fillRect(40,100,160*u,7)}
    else if(st.cena==='need'){treGhost(c,40,82,0,'',false);[['🍔',0],['💧',1],['⚡',2]].forEach(([e,k])=>{const y=26+k*28;c.font='15px '+E;c.fillText(e,90,y+5);
      c.fillStyle='rgba(255,255,255,.2)';c.fillRect(104,y-4,110,8);c.fillStyle=k===1?'#4aa0e0':k===2?'#e8c23a':'#e0884a';c.fillRect(104,y-4,110*(1-u*.7),8)})}
    else{c.font='24px '+E;c.fillText(em,56,44);c.fillStyle='#6b4a32';c.fillRect(200,46,26,46);
      const k=Math.min(1,u/.7);treGhost(c,70+120*ease(k),84,u<.7?tm*14:0,'',false);
      c.fillStyle='rgba(232,87,63,'+(.6+.4*Math.sin(tm*8))+')';c.beginPath();c.arc(120,22,14,0,7);c.fill();
      c.fillStyle='#fff';c.font='bold 11px Nunito,sans-serif';c.fillText(TOUCH?'Sair':'Q',120,26)}}}
function treClick(i){if(NET.role==='guest'){netAct(['t',1]);return}treSkip(i)}
document.querySelectorAll('.tre button').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();treClick(+b.dataset.i)}));
function apply(p,i,jid){
  const j=JOBS[jid],miss=Object.entries(j.req).filter(([k,v])=>p.skills[k]<v);
  if(j.rep&&p.rep<j.rep){toast(`${esc(p.name)} ainda não tem reputação pra ${j.nome}: pede ${j.rep}, tem ${Math.round(p.rep)}. Trabalhe bem em qualquer emprego pra subir.`,i,true);return}
  if(miss.length){toast(`Currículo de ${esc(p.name)} recusado para ${j.nome}: falta ${miss.map(([k,v])=>`${SK[k]} ${v} (tem ${p.skills[k]})`).join(', ')}. Dá pra subir estudando no computador de casa ou na Escola de cursos. Sem estudo nenhum, o mercado aceita Repositor(a).`,i,true);return}
  if(j.cur&&!(p.cert||{})[j.cur]){toast(`${j.nome} pede o certificado do curso de ${CURSOS[j.cur].n}. Faça o curso na Escola de cursos (perto da praça).`,i,true);return}
  const dia=Math.floor(S.t/1440);if((p.entNeg||{})[jid]===dia){toast(`${BOSS[j.local]?.n||'O dono'}: <q>A gente já conversou hoje. Tenta de novo amanhã.</q>`,i,true);return}
  if(BOSS[j.local]&&!p.entOk?.[jid]){entrevista(p,i,jid);return}
  hire(p,i,jid)}
/* entrevista de emprego: 3 perguntas com o dono; respostas boas somam pontos (a aparência entra na Etapa 4) */
const ENTQ=[
  {q:'Por que você quer trabalhar aqui?',a:[['Quero crescer aqui dentro e aprender o serviço.',2],['Tô precisando de dinheiro, qualquer coisa serve.',1],['Sei lá, me mandaram vir.',0]]},
  {q:'Se um cliente chegar nervoso, o que você faz?',a:[['Escuto com calma e tento resolver.',2],['Chamo o gerente na hora.',1],['Falo que não é problema meu.',0]]},
  {q:'Você consegue chegar no horário todo dia?',a:[['Consigo: saio cedo e venho de ônibus se precisar.',2],['Quase sempre.',1],['Depende do dia...',0]]},
  {q:'Qual é o seu ponto forte?',a:[['Aprendo rápido e gosto de trabalhar em equipe.',2],['Sou esforçado(a).',1],['Não sei dizer.',0]]},
  {q:'Onde você se vê daqui a um ano?',a:[['Promovido(a) aqui mesmo.',2],['Trabalhando, de preferência.',1],['Bem longe daqui.',0]]},
  {q:'Topa trabalhar em fim de semana se precisar?',a:[['Topo, é só avisar antes.',2],['Às vezes dá.',1],['De jeito nenhum.',0]]},
  {q:'O que você faz quando não sabe uma tarefa?',a:[['Pergunto e anoto pra não esquecer.',2],['Tento sozinho(a) até dar certo.',1],['Deixo pra lá.',0]]}
];
// aparência e indicação: banho em dia +1, sujo -2, roupa social +1, vida melhor +1, indicação de vizinho +2
const entBonus=p=>((p.hig??80)>=70?1:(p.hig??80)<30?-2:0)+(veste(p)==='social'?1:0)+(vidaF()>=2?1:0)+(p.indic?2:0)+(p.corte>S.t?1:0);
const entAparencia=p=>{const h=p.hig??80;return [h>=70?'banho tomado (+1)':h<30?'<b class="no">cheirando mal (-2)</b>':'higiene ok (0)',veste(p)==='social'?'roupa social (+1)':p.roupas?.social?'tem roupa social, mas não vestiu (0)':'roupa simples (0)',p.indic?'indicação de vizinho (+2)':''].filter(Boolean).join(' · ')};
function entrevista(p,i,jid){
  const qs=[...ENTQ.keys()].sort(()=>Math.random()-.5).slice(0,3),ord=qs.map(()=>[0,1,2].sort(()=>Math.random()-.5));
  UI.pan[i]={id:'entrev',sel:0,jid,qs,ord,n:0,pts:0,res:null}}
function entrevistaPanel(p,i,o,info){
  const u=UI.pan[i],j=JOBS[u.jid],B=BOSS[j.local];
  if(u.n<3){const Q=ENTQ[u.qs[u.n]];if(!u.n)info.push(`Primeira impressão: ${entAparencia(p)}`);info.push(`${B.n} pergunta (${u.n+1} de 3):`,`<q>${Q.q}</q>`);
    u.ord[u.n].forEach(a=>o.push({l:Q.a[a][0],s:'',fn:()=>{u.pts+=Q.a[a][1];u.n++;if(u.n>=3)entFim(p,i,u)}}))}
  else{info.push(u.res);o.push({l:'Ok',s:'',fn:()=>{UI.pan[i]=null}})}
  return `Entrevista · ${j.nome}`}
function entFim(p,i,u){
  const j=JOBS[u.jid],B=BOSS[j.local],facil=!Object.keys(j.req).length&&!j.cur&&!j.rep,need=facil?2:j.rep?4:3,tot=u.pts+entBonus(p);
  if(tot>=need){u.res=`<q>Gostei de você. A vaga é sua!</q> (${tot} ponto${Math.abs(tot)===1?'':'s'}, precisava de ${need})`;(p.entOk||(p.entOk={}))[u.jid]=1;p.indic=false;hire(p,i,u.jid);delete p.entOk[u.jid]}
  else{u.res=`<q>Obrigado por vir, mas não foi dessa vez.</q> (${tot} ponto${Math.abs(tot)===1?'':'s'}, precisava de ${need}). Dá pra tentar de novo amanhã.`;(p.entNeg||(p.entNeg={}))[u.jid]=Math.floor(S.t/1440);addAnimo(-2)}}
function jobFalta(p,jid){const j=JOBS[jid];return [...Object.entries(j.req).filter(([k,v])=>p.skills[k]<v).map(([k,v])=>`${SK[k]} ${v}`),...(j.rep&&p.rep<j.rep?['reputação '+j.rep]:[]),...(j.cur&&!(p.cert||{})[j.cur]?['curso na Escola']:[])]}
function hire(p,i,jid){const j=JOBS[jid];
  p.job=jid;p.faltas=0;p.trial=null;p.chk=Math.floor(S.t/1440);
  toast(`${esc(p.name)} foi contratado(a) como ${j.nome}! Turno das ${j.ini}h às ${j.fim}h, ${payTxt(j)}.${j.kit?' Pode começar hoje mesmo, se estiver no horário.':' Começa amanhã.'}`,i);
}

function escolaPanel(p,i,o,info,open){
  const c=p.curso,h=hourOf(S.t),d=Math.floor(S.t/1440),nm=esc(p.name);
  info.push('Cursos pagos, com aula em horário marcado. No fim você ganha +1 na habilidade e um <b>certificado</b> que libera uma vaga melhor. Perdeu uma aula? Sem multa: é só vir no próximo dia.');
  if(c&&CURSOS[c.id]){const C=CURSOS[c.id],hoje=c.dia===d,pode=!hoje&&h>=C.ini-.5&&h<C.ini+1;
    info.push(`<div class="vaga"><b>Curso de ${nm}: ${C.n}</b> · aula ${Math.min(c.feitas+1,C.dias)} de ${C.dias} · das ${C.ini}h às ${C.fim}h${hoje?' · <span class="ok">aula de hoje feita</span>':''}</div>`);
    o.push({l:`Assistir à aula: ${C.n}`,s:hoje?'a aula de hoje já foi: volte amanhã':pode?`até as ${C.fim}h · a fome e a sede continuam caindo`:`a aula é das ${C.ini}h às ${C.fim}h (dá pra entrar até ${C.ini}h59)`,dis:!pode,
      fn:()=>setBusy(p,'aula',d*1440+C.fim*60-S.t,{cu:c.id})});
    o.push({l:'Trancar o curso',s:'larga o curso e não devolve o dinheiro',fn:()=>{p.curso=null;toast(`${nm} trancou o curso de ${C.n}.`,i)}});
    return}
  for(const [id,C] of Object.entries(CURSOS)){const J=JOBS[C.lib],ja=(p.cert||{})[id];
    o.push({l:`Matricular: ${C.n} · ${money(C.preco)}`,s:ja?'você já tem esse certificado':!open?'a escola está fechada agora':`${C.dias} dias, das ${C.ini}h às ${C.fim}h · +1 ${SK[C.sk]} · libera ${J.nome} (${payTxt(J)})`,
      dis:!!ja||!open||S.money<C.preco,fn:()=>{S.money-=C.preco;p.curso={id,feitas:0,dia:-1};
        toast(`${nm} se matriculou em ${C.n}! Aulas das ${C.ini}h às ${C.fim}h, ${C.dias} dias. Venha à escola no horário e escolha "Assistir à aula".`,i)}})}
}
function panelFor(id,p,i){
  const o=[],info=[];let t='';
  if(id.startsWith('chefe:')){t=bossPanel(p,i,id.slice(6),o,info);return {t,info,o}}
  if(id.startsWith('pr:')){const [,l,k]=id.split(':');t=pratPanel(p,i,o,info,l,k);o.push({l:'Sair',s:'',fn:()=>{UI.pan[i]=null}});return {t,info,o}}
  if(id.startsWith('viz:')){t=vizPanel(p,i,id.slice(4),o,info);return {t,info,o}}
  if(VIVA_SLOTS.includes(id)&&(!vivaOrig(id)||!vivaAb(id))){t=vivaPanel(p,i,id,o,info);return {t,info,o}}
  const buy=(l,price,fn,s,shut)=>o.push({l:`${l} · ${money(price)}`,s:shut?'fechado agora':s,dis:shut||S.money<price,fn:()=>{S.money-=price;fn()}});
  switch(id){
    case 'banca':t=bancaPanel(p,i,o,info);break;
    case 'neg':t=negPanel(p,i,o,info,false);break;
    case 'horta':t=hortaPanel(p,i,o,info);break;
    case 'roupa':t=roupaPanel(p,i,o,info);break;
    case 'par':t=parPanel(p,i,o,info);break;
    case 'hospital':t='🏥 Hospital';saudePage(p,i,o,info);break;
    case 'feira':t=feiraPanel(p,i,o,info,buy);break;
    case 'bola':t=bolaPanel(p,i,o,info);break;
    case 'radio':t='📻 Rádio';info.push(`Música em casa: com alguém em casa e o rádio ligado, o ânimo sobe devagar (+1 por hora).${S.corte?' <b class="no">Sem luz, o rádio não toca.</b>':''}`);
      o.push({l:S.radio?'Desligar o rádio':'Ligar o rádio',s:S.radio?'tocando agora':'gasta pouca luz',fn:()=>{S.radio=!S.radio;toast(S.radio?'Rádio ligado: 🎵 um sambinha na sala.':'Rádio desligado.',i)}});break;
    case 'gel':t='Geladeira';info.push(`Refeições prontas: <b>${S.casa.ref}</b> · Pacotes de ingredientes: <b>${S.casa.ingr}</b>`);
      o.push({l:'Comer uma refeição',s:'+45 de fome',dis:!S.casa.ref,fn:()=>{S.casa.ref--;eat(p,45);sujar(2);toast(`${esc(p.name)} comeu.`,i)}});break;
    case 'fog':t='Fogão';info.push(`Pacotes de ingredientes: <b>${S.casa.ingr}</b>. Com Cozinha ${p.skills.co}, um pacote rende <b>${2+p.skills.co}</b> refeições.`);
      if(S.corte)info.push('<b class="no">A luz foi cortada: paguem as contas no quadro.</b>');
      o.push({l:'Cozinhar',s:'1h · usa 1 pacote do mercado · suja a cozinha',dis:!S.casa.ingr||S.corte,fn:()=>{S.casa.ingr--;sujar(6);setBusy(p,'cook',60)}});break;
    case 'cama':{t='Cama';const en=Math.round(p.energia??90),falta=Math.max(60,Math.ceil((100-en)/RITMO.sonoPorHora*60/30)*30);
      info.push(`Energia de ${esc(p.name)}: <b>${en}</b>. Acordado(a), a energia cai; dormindo, sobe ${String(RITMO.sonoPorHora).replace('.',',')} por hora. Com menos de 20, anda mais devagar; zerada, cochila onde estiver.`);
      o.push({l:'Dormir até descansar',s:`${left(falta)} · acorda com energia 100 · fome e sede caem pela metade`,dis:en>=98,fn:()=>setBusy(p,'sono',falta)});
      o.push({l:'Cochilar 1 hora',s:`+${String(RITMO.sonoPorHora).replace('.',',')} de energia`,dis:en>=98,fn:()=>setBusy(p,'sono',60,{fixo:1})});break}
    case 'entrev':t=entrevistaPanel(p,i,o,info);break;
    case 'sofa':t=S.mode==='casal'?'Sofá: a vida a dois':'Sofá: a dupla';relPanel(p,i,o,info);break;
    case 'npc':t=npcPanel(p,i,o,info);return {t,info,o};
    case 'busdest':t=busPanel(p,i,o,info);break;
    case 'cel':t=celPanel(p,i,o,info);break;
    case 'mini':t=miniPanel(p,i,o,info);break;
    case 'pet':t=petPanel(p,i,o,info);break;
    case 'porta':t='Porta trancada';
      info.push(`Por fora, a porta só abre com a chave. A chave está <b>${keyWho()}</b>.`,S.chave==='casa'?'Ninguém em casa pra abrir por dentro.':`Chame ${esc(S.players[S.chave].name)} pra vir abrir.`);
      o.push({l:'Chamar o chaveiro · R$ 80',s:'1h esperando na porta · ele abre e vai embora',dis:S.money<80,fn:()=>{S.money-=80;setBusy(p,'chaveiro',60)}});break;
    case 'berco':t='Berço';info.push(`Cuidado com o bebê: <b>${Math.round(S.bebe.cuid)}%</b>. Bebê sem cuidado chora a noite toda e o ânimo da casa despenca.`);
      o.push({l:'Cuidar do bebê',s:'1h · deixa o cuidado em 100%',fn:()=>setBusy(p,'bebe',60)});break;
    case 'rodov':t=S.city>=2?'Imobiliária':'Rodoviária';rodovPanel(p,i,o,info);break;
    case 'limp':t='Vassoura e balde';info.push(`A casa está <b>${limpTxt(S.casa.suj)}</b> (sujeira ${Math.round(S.casa.suj)}%). Nota da casa: <b>${casaNota()}/100</b>. Visita repara nisso.`);
      o.push({l:'Faxina',s:'1h30 · tira 70% da sujeira',dis:S.casa.suj<3,fn:()=>setBusy(p,'clean',90)});break;
    case 'fil':t='Filtro e pia';if(S.corteA)info.push('<b class="no">Água cortada: paguem as contas no quadro. Dá pra comprar garrafa de água no mercado.</b>');
      o.push({l:'Beber água',s:'+40 de sede · grátis',dis:!!S.corteA,fn:()=>{drink(p,40);toast(`${esc(p.name)} bebeu água.`,i)}});
      o.push({l:'Lavar-se na pia',s:`10 min · +30 de higiene (agora ${Math.round(p.hig??80)})`,dis:!!S.corteA,fn:()=>setBusy(p,'pia',10)});break;
    case 'banho':t='Chuveiro';if(S.corteA)info.push('<b class="no">Água cortada: sem banho até pagarem as contas.</b>');
      info.push(`Higiene de ${esc(p.name)}: <b>${Math.round(p.hig??80)}</b>. Limpo(a), a entrevista vai melhor e os clientes não reclamam.`);
      o.push({l:'Tomar banho',s:'20 min · higiene volta a 100',dis:!!S.corteA,fn:()=>setBusy(p,'banho',20)});break;
    case 'pc':t='Computador';
      if(S.corte){info.push('<b class="no">Sem luz: o computador não liga até pagarem as contas.</b>');break}
      info.push('Cursos online grátis. Custam horas, e a fome e a sede continuam caindo.');
      for(const k in SK){const lv=p.skills[k],h=Math.round((2+lv*2)*(S.animo<30?1.5:1));o.push({l:`Estudar ${SK[k]} (${lv} → ${lv+1})`,s:`${h}h de curso${S.animo<30?' · ânimo baixo deixa mais lento':''}`,dis:lv>=5,fn:()=>setBusy(p,'study',h*60,{sk:k})})}
      info.push(`<div class="vaga"><b>Loja de móveis</b> · entrega na hora. Móveis sobem a nota da casa (agora <b>${casaNota()}/100</b>) e impressionam as visitas.</div>`);
      info.push(`<div class="vaga"><b>Concessionária</b> · carro na rua anda 2,4× mais rápido que a pé, sem ônibus e sem risco de atropelamento. Gasolina e manutenção: R$ 12 por dia.${vidaF()<1?' Só a partir da Classe média.':''}</div>`);
      if(!p.carro)buy('Carro popular (pra '+esc(p.name)+')',6000,()=>{p.carro=1;aviso(`${esc(p.name)} comprou um carro! 🚗`,'🚗')},vidaF()<1?'precisa ser Classe média':'na rua: 2,4× mais rápido',vidaF()<1);
      MOV.filter(m=>!S.casa.moveis.includes(m.id)).forEach(m=>buy(m.n,m.p,()=>{S.casa.moveis.push(m.id);toast(`Chegou: ${m.n}! Nota da casa agora ${casaNota()}/100.`,i)},`+${m.pts} pontos de casa`));
      break;
    case 'contas':t='Quadro de contas';const r=S.rent;
      info.push(`Aluguel: <b>${money(r.val)}</b>, vence no <b>dia ${r.due/1440}</b> às 23:59 (faltam ${left(r.due-S.t)}).`,`Na conta da casa: <b>${money(S.money)}</b>`);
      if(S.contas)info.push(`Contas: 💡 luz e internet <b>${S.contas.pago?'pagas':money(Math.round(S.contas.val*.6))}</b> · 🚿 água <b>${S.contas.pago?'paga':money(S.contas.val-Math.round(S.contas.val*.6))}</b>${S.contas.pago?'':`, vencem no dia ${S.contas.due/1440}`}${S.corte?' · <b class="no">luz e água cortadas</b>':''}`);
      else info.push('Primeiro mês: as contas de luz, água e internet só chegam depois do primeiro aluguel. A partir daí, aluguel e contas sobem um pouco todo mês.');
      o.push({l:`Pagar ${S.city===3?'condomínio':'aluguel'} · ${money(r.val)}`,s:S.money<r.val?`faltam ${money(r.val-S.money)}`:'o próximo vence 5 dias depois',dis:S.money<r.val,fn:()=>{S.money-=r.val;r.due+=CYCLE;r.paid++;addAnimo(8);cidAdd(4);saveNow(true);toast(`Aluguel pago! O próximo vence no dia ${r.due/1440}.`,i);newMonth();if(r.paid===1)openEv('aluguel',0)}});
      if(S.contas&&!S.contas.pago)o.push({l:`Pagar contas · ${money(S.contas.val)}`,s:S.corte?'religa a luz':'luz, água e internet',dis:S.money<S.contas.val,fn:()=>{S.money-=S.contas.val;if(!S.contas.late)S.stats.contas++;S.contas.pago=true;if(S.corte||S.corteA){S.corte=false;S.corteA=false;toast('Contas pagas. A luz e a água voltaram!',i)}else toast('Contas do mês pagas.',i)}});
      if(vidaF()===0){info.push(`Fase de vida: <b>${VIDA[0].ic} Pobre</b>. Próxima: <b>${VIDA[1].ic} Classe média</b> (${VIDA[1].txt}).`);
        const v=vidaProx();reqOpt(o,'Reformar o apê e virar Classe média',v.preco,v.reqs,'casa, móveis, roupas e rua novos · o aluguel sobe 15%',vidaMedia)}
      break;
    default:{
      const pl=PLACES[id],open=isOpen(id);t=pl.n;info.push(`Aberto das ${pl.open[0]}h às ${pl.open[1]}h${open?'':' · <b class="no">fechado agora</b>'}`);
      if(GOND[id])caixaPanel(p,i,o,info,id);
      if(id==='pad'){buy('Pão na chapa e café',9,()=>{eat(p,25);drink(p,15)},'+25 de fome e +15 de sede',!open);buy('Bolo pra levar pra casa',30,()=>{S.casa.ref++;addAnimo(2);toast('Bolo na geladeira: +1 refeição e +2 de ânimo.',i)},'+1 refeição em casa',!open)}
      if(id==='acad'){const d=Math.floor(S.t/1440);info.push('Treinar tira o estresse e levanta o ânimo, mas dá fome e sede. Uma vez por dia.');
        buy('Treinar 1h',20,()=>{p.treino=d;p.stress=0;addAnimo(veste(p)==='esporte'?9:5);p.fome=Math.max(0,p.fome-12);p.sede=Math.max(0,p.sede-18);toast(esc(p.name)+' treinou: estresse zerado e +5 de ânimo. Bate uma fome!',i)},p.treino===d?'já treinou hoje':'zera o estresse · +5 de ânimo',!open||p.treino===d)}
      if(id==='lanch'){buy('Lanche',18,()=>eat(p,45),'+45 de fome',!open);buy('Suco',8,()=>{drink(p,35);eat(p,5)},'+35 de sede',!open)}
      if(id==='hamb'){info.push('Comer aqui é sentado: depois de comprar, você senta numa mesa do salão.');buy('Hambúrguer',22,()=>sentar(p,i,()=>eat(p,55),'um hambúrguer'),'+55 de fome · senta na mesa',!open);buy('Combo: hambúrguer e refri',27,()=>sentar(p,i,()=>{eat(p,55);drink(p,35)},'o combo'),'+55 de fome e +35 de sede',!open);buy('Refrigerante',7,()=>drink(p,35),'+35 de sede',!open)}
      if(id==='pizz'){buy('Pedaço de pizza',14,()=>eat(p,40),'+40 de fome',!open);buy('Pizza pra levar pra casa',45,()=>{S.casa.ref+=3;toast('3 refeições de pizza na geladeira de casa.',i)},'+3 refeições em casa',!open);buy('Refrigerante',7,()=>drink(p,35),'+35 de sede',!open)}
      if(id==='escola')escolaPanel(p,i,o,info,open);
      if(id==='hamb'||id==='pizz')info.push('Aqui o trabalho é de verdade: na cozinha vocês preparam cada pedido e entregam pro motoboy antes do cliente desistir. Os dois podem trabalhar juntos.',
        'Primeiro emprego: não pede curso nem experiência. Começa de <b>atendente</b>, depois <b>'+(id==='hamb'?'chapeiro(a)':'pizzaiolo(a)')+'</b>, depois <b>gerente</b> (3 turnos perfeitos por promoção).',
        'Fica no fim da rua, longe de casa: <b>a pé</b> leva uns 70 min do jogo (grátis, mas é fácil atrasar); <b>de ônibus</b> uns 25 min mais a espera no ponto (R$ 5).');
      for(const [jid,j] of Object.entries(JOBS).filter(([k,j])=>j.local===id&&vagaViva(id)&&(!j.hidden||p.job===k)&&(!j.fase||cidF()>=j.fase||p.job===k))){
        if(p.job===jid){const h=hourOf(S.t),tarde=h>=j.ini+1&&h<j.fim,ok=h>=j.ini-1&&h<j.fim-.5&&!tarde,fora=tarde?'passou de 1 hora do início: hoje já contou como falta':`fora do horário (${j.ini}h às ${j.fim}h)`;
          if(j.kit){o.unshift({l:`Bater o ponto: ${j.nome}`,s:p.turno?'você já está no turno':ok?`turno até as ${j.fim}h · ${payTxt(j)}`:fora,dis:!ok||!!p.turno,fn:()=>startShift(p,i,jid)});continue}
          o.unshift({l:`Trabalhar: ${j.nome}`,s:ok?`turno até as ${j.fim}h · ${p.trial?`experiência ${p.trial.done}/3, sem salário`:money(j.pay)}`:fora,dis:!ok,fn:()=>startWork(p,i,jid)});continue}
        const other=S.players.find(q=>q!==p&&q.job===jid);
        const temCur=!j.cur||(p.cert||{})[j.cur];
        const req=(Object.entries(j.req).map(([k,v])=>`<span class="${p.skills[k]>=v?'ok':'no'}">${SK[k]} ${v}</span>`).join(' ')+(j.rep?` <span class="${p.rep>=j.rep?'ok':'no'}">Reputação ${j.rep}</span>`:'')+(j.cur?` <span class="${temCur?'ok':'no'}">Curso de ${CURSOS[j.cur].n} (Escola)</span>`:''))||'<span class="ok">nada, é só chegar</span>';
        info.push(`<div class="vaga"><b>Vaga: ${j.nome}</b> · ${payTxt(j)} · ${j.ini}h às ${j.fim}h<br>Pede: ${req}</div>`);
        const falta=[...Object.entries(j.req).filter(([k,v])=>p.skills[k]<v).map(([k,v])=>`${SK[k]} ${v}`),...(j.rep&&p.rep<j.rep?['reputação '+j.rep]:[]),...(temCur?[]:['curso na Escola'])];
        o.push({l:`Entregar currículo: ${j.nome}`,s:other?`vaga ocupada por ${esc(other.name)}`:falta.length?`ainda falta: ${falta.join(', ')}`:`✓ você tem tudo que a vaga pede${p.job?' · troca o seu emprego atual':''}`,dis:!!other,fn:()=>apply(p,i,jid)});
      }
    }
  }
  if(id!=='cel'||UI.pan[i]?.pg==='home')o.push({l:'Sair',s:'',fn:()=>{UI.pan[i]=null}});
  return {t,info,o};
}
function openPanel(i,id){(S.tutO||(S.tutO={}))[id]=1;UI.pan[i]={id,sel:0};if(id==='cel'&&performance.now()-(UI.celT?.[i]||-1e9)<20000)UI.pan[i].pg='home';const P=panelFor(id,S.players[i],i);UI.pan[i].sel=Math.max(0,P.o.findIndex(x=>!x.dis));renderPanels()}
function renderPanels(){
  [0,1].forEach(i=>{const el=$('pan'+i),u=UI.pan[i];if(celPaint(i,el,u))return;if(!u||S.screen!=='game'||S.ev||!meu(i)){el.hidden=true;el._h='';return}
    const p=S.players[i],P=panelFor(u.id,p,i),cx=!!GOND[u.id],vg=x=>cx&&x.startsWith('<div class="vaga"'),inf=a=>a.map(x=>x.startsWith('<div')?x:`<p>${x}</p>`).join('');u.sel=Math.min(u.sel,P.o.length-1);
    el.classList.toggle('prat',PRAT_RE.test(u.id));el.hidden=false;const html=`${TOUCH?'<button class="pclose" data-x="1" aria-label="Fechar">✕</button>':''}<span class="who">${esc(p.name)}</span><h3>${P.t}</h3>${inf(P.info.filter(x=>!vg(x)))}<div class="opts">${P.o.map((x,k)=>`<button data-i="${k}" class="${k===u.sel?'sel':''}" ${x.dis?'disabled':''}><span>${x.l}</span>${x.s?`<small>${x.s}</small>`:''}</button>`).join('')}</div>${inf(P.info.filter(vg))}${TOUCH?'':`<small class="khint">${i?'↑ ↓ escolhe · Enter confirma · Shift sai':'W S escolhe · E confirma · Q sai'}</small>`}`;
    if(el._h!==html){el._h=html;el.innerHTML=html}  // só redesenha quando algo muda: assim o clique não se perde
  });
}
function choose(i,k){if(NET.role==='guest'){netAct(['c',k]);return}const u=UI.pan[i];if(!u)return;const p=S.players[i],P=panelFor(u.id,p,i),x=P.o[k];if(!x||x.dis)return;if(u.id==='cel')(UI.celT||(UI.celT=[]))[i]=performance.now();x.fn();if((p.busy||S.ev)&&UI.pan[i]===u&&!['cel','mini'].includes(u.id))UI.pan[i]=null;renderPanels();hud(true)}
[0,1].forEach(i=>{const el=$('pan'+i);
  // no celular escolhe quando o dedo solta sem ter arrastado (assim dá pra rolar o painel sem escolher sem querer);
  // guarda o número da opção, não o botão, porque o painel pode ser redesenhado no meio do toque
  const pick=(xx,k)=>{if(xx){if(NET.role==='guest')netAct(['k','ShiftRight']);else{UI.pan[i]=null;renderPanels();hud(true)}return}choose(i,k)};
  let pd=null;
  el.addEventListener('pointerdown',e=>{const b=e.target.closest('button[data-i],button[data-x]');if(!b||b.disabled)return;
    if(!TOUCH){e.preventDefault();return}pd={x:e.clientX,y:e.clientY,xx:b.dataset.x,k:+b.dataset.i,sw:b.closest('.p-lock')?0:b.classList.contains('hbar')?+b.dataset.i:null}});
  el.addEventListener('pointerup',e=>{const q=pd;pd=null;if(q&&q.sw!=null&&e.clientY-q.y<-24){e.preventDefault();pick(null,q.sw);return}if(!q||Math.hypot(e.clientX-q.x,e.clientY-q.y)>12)return;e.preventDefault();pick(q.xx,q.k)});
  el.addEventListener('pointercancel',()=>{pd=null});
  el.addEventListener('pointerover',e=>{if(!TOUCH)return;const b=e.target.closest('button[data-i]');if(!b||b.disabled||!UI.pan[i]||NET.role==='guest')return;const k=+b.dataset.i;if(UI.pan[i].sel!==k){UI.pan[i].sel=k;el.querySelectorAll('button[data-i]').forEach(x=>x.classList.toggle('sel',+x.dataset.i===k))}})});

/* ---------- eventos de história ---------- */
function evCtx(v){const ps=S.players;return {v,o:1-v,nv:esc(ps[v].name),no:esc(ps[1-v].name),n0:esc(ps[0].name),n1:esc(ps[1].name),casal:S.mode==='casal',sx:ps[v].look.sex}}
const EVS={
  saude:{art:'saude',title:()=>'Imprevisto de saúde',
    text:c=>c.casal?[`${c.nv} acorda com febre alta e uma dor que não passa.`,`${c.no} encosta a mão na testa: <q>Você tá queimando. Isso não é normal.</q>`]
      :[`${c.nv} passou a noite inteira tossindo e mal consegue levantar.`,`${c.no}: <q>Cara, você tá com uma cara péssima. Bora resolver isso.</q>`],
    opts:c=>[
      {l:'Farmácia: comprar o remédio agora',s:'R$ 90 · melhora até a tarde',dis:S.money<90,fn:()=>{S.money-=90;return `${c.nv} toma o remédio e melhora até a tarde. Doeu no bolso, mas passou.`}},
      {l:'Ir ao posto de saúde',s:'grátis · passa 8h na fila e no atendimento',fn:()=>{const p=S.players[c.v];if(p.busy)finish(p,c.v,true);hospital(p,c.v,480);
        return `${c.nv} passa o dia no posto. Saiu sem gastar nada, mas o dia ficou pra trás${p.job?', e o turno de hoje pode contar como falta':''}.`}},
      {l:'Aguentar firme',s:'grátis · fome e sede caem mais rápido por 2 dias · pode piorar',fn:()=>{const p=S.players[c.v];p.doente=S.t+2880;p.piora=S.t+1440;addAnimo(-5);
        return `<q>Não é nada, já passa.</q> ${c.nv} segue o dia ${gx(c.sx,'fraco','fraca')}. ${c.no} fica de olho.`}}]},
  piora:{art:'saude',title:c=>`${c.nv} piorou`,
    text:c=>[`${c.nv} amanhece pior: a febre não baixou e respirar está difícil.`,`${c.no} chama um carro de aplicativo direto pro pronto-socorro.`],
    opts:c=>[{l:'Ir pro pronto-socorro',s:'R$ 200 · 6h fora · ânimo cai',fn:()=>{const p=S.players[c.v];if(p.busy)finish(p,c.v,true);S.money-=200;hospital(p,c.v,360);p.doente=0;addAnimo(-10);
      return `Soro, remédio na veia e uma conta de R$ 200. ${c.no} segura a mão de ${c.nv} a manhã inteira. Economizar na saúde saiu mais caro.`}}]},
  tensao:{art:'tensao',title:c=>c.casal?'O aniversário':'A festa que ninguém combinou',
    text:c=>c.casal?[`A mãe de ${c.nv} faz aniversário no domingo, em outra cidade. Passagem de ida e volta pros dois: R$ 80.`,`${c.no}: <q>A gente não tem esse dinheiro agora. O aluguel...</q>`,`${c.nv}: <q>É a minha mãe. É a primeira vez que eu não vou estar lá.</q>`]
      :[`${c.no} chega em casa e encontra ${c.nv} com quatro amigos no sofá. A comida da geladeira sumiu.`,`${c.no}: <q>Mano, isso era o nosso jantar até sexta!</q>`,`${c.nv}: <q>Relaxa, depois a gente repõe...</q>`],
    opts:c=>{
      if(c.casal)return[
        {l:'Ir os dois',s:'R$ 80 · ânimo sobe muito',dis:S.money<80,fn:()=>{S.money-=80;addAnimo(15);S.casa.ref+=3;return `Domingo na casa da mãe de ${c.nv}. Abraço demorado na porta, bolo, e três marmitas pra levar de volta.`}},
        {l:`Só ${c.nv} vai`,s:'R$ 40 · ânimo sobe um pouco',dis:S.money<40,fn:()=>{S.money-=40;addAnimo(5);return `${c.nv} vai ${gx(c.sx,'sozinho','sozinha')}. ${c.no} fica no apê vazio, comendo pão e olhando o celular a cada cinco minutos.`}},
        {l:'Ninguém vai: o aluguel vem primeiro',s:'grátis · ânimo cai muito',fn:()=>{addAnimo(-20);return `${c.nv} manda um áudio de parabéns com a voz embargada. A noite no apê fica muito silenciosa.`}}];
      const lost=()=>{const n=Math.min(3,S.casa.ref);S.casa.ref-=n;return n};
      return[
        {l:'Sentar e combinar as regras da casa',s:'ânimo sobe · a comida perdida não volta',fn:()=>{const n=lost();addAnimo(10);return `Depois que a galera vai embora, os dois conversam até tarde. ${n?`${n} refeições a menos, `:''}mas agora tem regra: visita, só avisando antes.`}},
        {l:'Brigar e cada um pro seu canto',s:'ânimo cai muito',fn:()=>{const n=lost();addAnimo(-20);return `Porta batendo. ${n?`${n} refeições a menos e `:''}ninguém fala com ninguém até o dia seguinte.`}},
        {l:'Entrar na festa também',s:'R$ 30 · ânimo sobe, mas os dois acordam acabados',dis:S.money<30,fn:()=>{const n=lost();S.money-=30;addAnimo(8);S.players.forEach(p=>{p.fome=Math.max(5,p.fome-20);p.sede=Math.max(5,p.sede-25)});
          return `A noite foi boa. A manhã, nem tanto: ${n?`${n} refeições a menos, `:''}R$ 30 de refrigerante e os dois morrendo de fome e sede.`}}];
    }},
  sonho:{art:'sonho',title:()=>'A vaga dos sonhos',
    text:c=>[`Toca o celular de ${c.nv}: uma agência viu o currículo e oferece uma vaga de <b>Assistente de projetos</b> no Escritório. <b>R$ 260 por turno</b>, bem mais que qualquer vaga do bairro.`,
      `O porém: são <b>3 dias de experiência sem salário</b>, e só parte dos novatos é efetivada.${S.players[c.v].job?` Pra aceitar, ${c.nv} precisa largar o emprego atual.`:''}`,
      c.casal?`${c.no}: <q>É o que você sempre quis... mas e o aluguel?</q>`:`${c.no}: <q>Se der certo, a gente sai do aperto. Se der errado...</q>`],
    opts:c=>[
      {l:'Arriscar',s:'3 dias sem salário · 60% de chance de ser efetivado(a) · faltar na experiência elimina',fn:()=>{const p=S.players[c.v];if(p.busy?.k==='work')finish(p,c.v,true);
        p.job='sonho';p.faltas=0;p.trial={done:0};p.chk=Math.floor(S.t/1440);
        return `${c.nv} aceita o desafio. Três dias de experiência no Escritório, das 9h às 17h, sem salário. Depois, a resposta.`}},
      {l:'Ficar na segurança',s:'nada muda · ânimo cai um pouco',fn:()=>{addAnimo(-5);return `${c.nv} agradece e recusa. Fica o certo... e a pergunta: <q>e se?</q>`}}]},
  sonhoOk:{art:'sonhoOk',title:()=>'A vaga é sua',
    text:c=>[`No fim do terceiro dia, a chefe chama ${c.nv} na sala: <q>A vaga é sua.</q> A partir de agora, R$ 260 por turno.`,c.casal?`${c.no} grita tão alto no telefone que o vizinho bate na parede.`:`${c.no}: <q>Hoje tem pizza. Uma só, mas tem.</q>`],
    opts:()=>[{l:'Continuar',fn:()=>null}]},
  sonhoNao:{art:'sonhoNao',title:()=>'Não foi dessa vez',
    text:c=>[`<q>Obrigado pela dedicação, mas seguimos com outra pessoa.</q>`,`${c.nv} volta pra casa sem emprego. ${c.no} abre a porta antes de ${c.nv} bater.`],
    opts:()=>[{l:'Continuar',fn:()=>null}]},
  noivado:{art:'aluguel',title:()=>'Noivos!',
    text:c=>[`${c.nv} esperou o jantar acabar, ajoelhou no chão da sala, ao lado da mesa${S.casa.moveis.includes('mesa')?' nova':' improvisada'}, e abriu a caixinha.`,`${c.no} riu e chorou ao mesmo tempo: <q>Sim. Mil vezes sim. De novo.</q>`,'Agora são noivos. Daqui a um mês, se o ânimo estiver bom, dá pra marcar o casamento.'],
    opts:()=>[{l:'Continuar',fn:()=>{addAnimo(15);return null}}]},
  casamento:{art:'aluguel',title:()=>'Casados!',
    text:c=>[`Festa simples no salão do prédio: bolo de padaria, música do celular e a família inteira.`,`A mãe de ${c.n1} chorou do começo ao fim. O pai de ${c.n0} fez um discurso de uma frase só: <q>Do zero, hein?</q>`,'Casados, a família vai cobrar mais nas visitas. E daqui a um mês dá pra pensar num bebê.'],
    opts:()=>[{l:'Continuar',fn:()=>{addAnimo(20);return null}}]},
  bebe:{art:'aluguel',title:()=>'Chegou o bebê',
    text:c=>[`Três quilos e duzentos. ${c.n0} e ${c.n1} não dormem direito há uma semana e nunca estiveram tão felizes.`,'O bebê custa R$ 20 por dia (fralda, leite) e precisa de cuidado no berço todo dia. Sem cuidado, chora e o ânimo despenca.'],
    opts:()=>[{l:'Continuar',fn:()=>{addAnimo(20);return null}}]},
  socios:{art:'aluguel',title:()=>'Sócios!',
    text:c=>[`Um food truck amarelo, usado, com o motor fazendo barulho de liquidificador. ${c.n0} e ${c.n1} pintam na lataria: <b>LANCHE DA DUPLA</b>.`,`${c.n1}: <q>Promessa é promessa, sócio.</q>`,'Todo dia o food truck dá lucro sozinho: quanto maior o ânimo da dupla, mais ele vende. Daqui a um mês dá pra comprar o segundo.'],
    opts:()=>[{l:'Continuar',fn:()=>{addAnimo(15);return null}}]},
  truck2:{art:'aluguel',title:()=>'Dois food trucks',
    text:c=>['O segundo food truck chegou. Agora a dupla tem uma pequena empresa, com funcionário e tudo.','O lucro diário dobrou. Talvez seja hora de pensar numa cidade maior.'],
    opts:()=>[{l:'Continuar',fn:()=>{addAnimo(10);return null}}]},
  visita:{art:'visita',title:()=>VIS[S.vis.cur.tipo].titulo,
    text:c=>{const cur=S.vis.cur,d=VIS[cur.tipo],ps=S.players,N=ps.map(p=>esc(p.name)),who=d.n(N),nh=cur.home.filter(Boolean).length;
      const Who=who[0].toUpperCase()+who.slice(1),a=cur.home.findIndex(Boolean);
      return [nh===2?`Campainha! ${Who} ${d.pl?'chegaram':'chegou'}, e ${N[0]} e ${N[1]} abrem a porta juntos.`
        :nh===1?`Campainha! ${Who} ${d.pl?'chegaram':'chegou'}. Só ${N[a]} está em casa: ${N[1-a]} está ${whereIs(ps[1-a])}.`
        :`${Who} ${d.pl?'tocam a campainha, ligam':'toca a campainha, liga'} duas vezes... e ninguém atende. ${N[0]} está ${whereIs(ps[0])} e ${N[1]} está ${whereIs(ps[1])}.`,
        nh?`A casa está ${limpTxt(S.casa.suj)} e ${movTxt()} (nota <b>${casaNota()}/100</b>). ${d.exig>=60?'Essa visita repara em tudo.':'Essa visita é tranquila.'}`:''].filter(Boolean)},
    opts:c=>{if(!S.vis.cur.home.some(Boolean))return[{l:'Continuar',fn:()=>visitResolve(0)}];return[
      {l:'Servir um almoço caprichado',s:'usa 2 refeições da geladeira · a visita adora',dis:S.casa.ref<2,fn:()=>{S.casa.ref-=2;return visitResolve(15)}},
      {l:'Pedir pizza pra todo mundo',s:'R$ 45',dis:S.money<45,fn:()=>{S.money-=45;return visitResolve(10)}},
      {l:'Só um cafezinho',s:'grátis',fn:()=>visitResolve(0)}]}},
  conserto:{art:'conserto',title:()=>'O chuveiro queimou!',
    text:c=>[`No meio do banho de ${c.nv}, um estalo e cheiro de queimado. Água gelada.`,`${c.no}: <q>E agora? Técnico é caro...</q>`],
    opts:c=>{const forte=S.players.find(p=>p.skills.fo>=2);return[
      {l:'Chamar o técnico',s:'R$ 120 · resolve na hora',dis:S.money<120,fn:()=>{S.money-=120;return 'O técnico troca a resistência em vinte minutos e cobra R$ 120. Banho quente de volta.'}},
      {l:'Consertar vocês mesmos',s:forte?`${esc(forte.name)} tem Força ${forte.skills.fo} · peça R$ 25 · pode dar errado`:'precisa de alguém com Força 2',dis:!forte||S.money<25,fn:()=>{S.money-=25;
        if(Math.random()<.7){addAnimo(5);return `${esc(forte.name)} desliga o disjuntor, troca a peça e... funciona! R$ 25 e um orgulho enorme.`}
        S.money-=120;addAnimo(-5);return 'Deu curto. No fim, chamaram o técnico do mesmo jeito: R$ 25 da peça + R$ 120 do conserto.'}},
      {l:'Tomar banho frio por enquanto',s:'grátis · ânimo cai',fn:()=>{addAnimo(-12);return 'Uma semana de banho gelado. Ninguém está de bom humor.'}}]}},
  demissao:{art:'sonhoNao',title:c=>`${c.nv} pode perder o emprego`,
    text:c=>[`A chefia de ${c.nv} (${JOBS[S.players[c.v].job]?.nome||'emprego'}) chama pra conversar: <q>Vamos cortar gente. Você pode sair agora com um acerto, ou ficar e torcer.</q>`],
    opts:c=>{const p=S.players[c.v];return[
      {l:'Pedir pra ficar',s:'50% de chance de manter a vaga · senão sai com acerto menor (R$ 60)',fn:()=>{if(Math.random()<.5){addAnimo(-3);return `${c.nv} fica, com mais tarefas e o mesmo salário. Pelo menos ficou.`}
        p.job=null;S.money+=60;addAnimo(-10);return `Não deu. ${c.nv} sai com R$ 60 de acerto e a caixa de papelão na mão.`}},
      {l:'Aceitar o acerto e procurar outro',s:'R$ 120 na hora · fica sem emprego',fn:()=>{p.job=null;S.money+=120;addAnimo(-6);return `${c.nv} pega os R$ 120 e sai de cabeça erguida. Amanhã é dia de entregar currículo.`}}]}},
  bico:{art:'sonho',title:()=>'Um bico arriscado',
    text:c=>[`Um conhecido chama ${c.nv}: <q>Preciso de ajuda numa mudança agora. Seis horas, R$ 200. Pago depois, palavra de honra.</q>`,'Às vezes o "pago depois" não vem.'],
    opts:c=>{const p=S.players[c.v];return[
      {l:'Topar o bico',s:'6h agora · 65% de chance de receber R$ 200',dis:!!p.busy||!!p.turno,fn:()=>{setBusy(p,'bico',360);return `${c.nv} pega a mochila e sai. Seis horas carregando sofá alheio.`}},
      {l:'Recusar',s:'nada muda',fn:()=>{return `${c.nv} agradece e fica de fora.`}}]}},
  aluguel:{art:'aluguel',title:()=>'Primeiro aluguel pago',
    text:c=>c.casal?[`${c.n0} e ${c.n1} pagam o primeiro aluguel. Sobra pouco, mas sobra.`,`${c.n1}: <q>A gente conseguiu. O primeiro de muitos.</q>`]
      :['Primeiro aluguel pago, dividido certinho.',`${c.n1}: <q>E aí, sócio? Promessa é promessa.</q>`,`${c.n0}: <q>Agora só falta a pizza todo dia.</q>`],
    opts:()=>[{l:'Continuar',fn:()=>null}]}
};
function openEv(id,v,timer){S.ev={id,v:v||0,step:'choice',sel:0,res:'',timer:timer||0};UI.pan=[null,null];chime(['piora','sonhoNao','tensao','conserto','demissao'].includes(id));renderPanels();renderEv()}
function evTick(dt){
  const e=S.ev;if(!e||!e.timer||e.step!=='choice')return;
  e.timer-=dt;const el=$('evtimer');
  if(e.timer<=0){e.timer=0;el.hidden=true;const o=evOpts();chooseEv(o.length-1,evDono()>=0?evDono():null);return}
  el.hidden=false;el.textContent=`Decidam rápido: ${Math.ceil(e.timer)}s. Se ninguém escolher, vale a última opção.`;
}
// eventos de um personagem só (saúde, vaga, demissão, bico...): só a tela de quem controla ele mostra as opções e só ele responde
const EV_SO=new Set(['saude','piora','sonho','sonhoOk','sonhoNao','demissao','bico']);
const evDono=()=>S.ev&&EV_SO.has(S.ev.id)?S.ev.v:-1;
function renderEv(){
  const box=$('ev'),e=S.ev;
  if(!e||S.screen!=='game'){box.hidden=true;box.className='';return}
  box.hidden=false;const d=EVS[e.id],c=evCtx(e.v),dono=evDono(),sp=document.body.classList.contains('split2');
  box.className=dono>=0&&sp&&!remoto()?'so'+dono:'';
  if(dono>=0&&!meu(dono)){$('evt').innerHTML=`⏳ ${c.nv} está decidindo uma coisa`;$('evtimer').hidden=true;
    $('evk').innerHTML='';$('evx').innerHTML=`<p>É uma escolha só de ${c.nv}. O jogo continua assim que ${gx(c.sx,'ele','ela')} responder.</p>`;$('evo').innerHTML='';evArt(d.art,e.v);return}
  $('evt').innerHTML=d.title(c);
  let opts;
  if(!e.timer||e.step!=='choice')$('evtimer').hidden=true;
  if(e.step==='result'){$('evx').innerHTML=`<p>${e.res}</p>`;opts=[{l:'Continuar'}]}
  else{$('evx').innerHTML=d.text(c).map(x=>`<p>${x}</p>`).join('');opts=d.opts(c)}
  e.sel=clamp(e.sel,0,opts.length-1);if(opts[e.sel]?.dis)e.sel=Math.max(0,opts.findIndex(x=>!x.dis));
  const K1='Jogador 1 <kbd>W</kbd>/<kbd>S</kbd> e <kbd>E</kbd>',K2='Jogador 2 <kbd>↑</kbd>/<kbd>↓</kbd> e <kbd>Enter</kbd>';
  $('evk').innerHTML=remoto()||TOUCH?(dono>=0?'Só você decide esta escolha · toque na opção':'Qualquer um decide · toque na opção'):dono>=0?`Só <b>${c.nv}</b> decide: ${dono?K2:K1}`:`Qualquer um decide: ${K1} · ${K2}`;
  $('evo').innerHTML=opts.map((x,k)=>`<button data-i="${k}" class="${k===e.sel?'sel':''}" ${x.dis?'disabled':''}><span>${x.l}</span>${x.s?`<small>${x.s}</small>`:''}</button>`).join('');
  evArt(d.art,e.v);
}
function evOpts(){const e=S.ev;if(e.step==='result')return[{l:'Continuar'}];return EVS[e.id].opts(evCtx(e.v))}
function chooseEv(k,quem){const dono=evDono();
  if(NET.role==='guest'){if(dono>=0&&dono!==NET.me)return;netAct(['e',k]);return}
  const e=S.ev;if(!e)return;if(dono>=0&&quem!=null&&quem!==dono)return;
  if(e.step==='result'){closeEv();return}
  const x=evOpts()[k];if(!x||x.dis)return;
  const r=x.fn();
  if(S.ev!==e){return}
  if(r){e.step='result';e.res=r;e.sel=0;renderEv()}else closeEv();
}
function closeEv(){S.ev=null;renderEv();hud(true)}
function evMove(d){const e=S.ev,o=evOpts(),n=o.length;let k=e.sel;for(let c=0;c<n;c++){k=(k+d+n)%n;if(!o[k].dis)break}e.sel=k;renderEv()}
$('evo').addEventListener('click',e=>{if(!TOUCH)return;const b=e.target.closest('button[data-i]');if(b)chooseEv(+b.dataset.i,remoto()?NET.me:(evDono()>=0?evDono():null))});
/* ---------- casa: móveis e limpeza ---------- */
const MOV=[
  {id:'vassoura',n:'Vassoura e balde (pra limpar a casa)',p:25,pts:4},
  {id:'tapete',n:'Tapete da sala',p:60,pts:6},
  {id:'chuveiro',n:'Chuveiro elétrico com box (banho completo)',p:180,pts:4},
  {id:'radio',n:'Rádio (música em casa: +ânimo)',p:90,pts:3},
  {id:'cadeado',n:'Cadeado reforçado na porta (segurança)',p:40,pts:1},
  {id:'grade',n:'Grades nas janelas (segurança)',p:250,pts:2},
  {id:'alarme',n:'Alarme com sirene (segurança)',p:400,pts:2},
  {id:'mesa',n:'Mesa de jantar com 4 cadeiras',p:160,pts:14},
  {id:'sofa',n:'Sofá',p:220,pts:14},
  {id:'tv',n:'TV e rack',p:320,pts:16},
  {id:'estante',n:'Estante com livros',p:140,pts:10},
  {id:'cort',n:'Cortinas',p:55,pts:6},
  {id:'lumi',n:'Luminária de chão',p:70,pts:6},
  {id:'plantas',n:'Vasos de plantas',p:45,pts:6},
  {id:'quadros',n:'Quadros na parede',p:40,pts:6}
];
const movPts=()=>Math.min(100,20+MOV.filter(m=>S.casa.moveis.includes(m.id)).reduce((a,m)=>a+m.pts,0));
const casaNota=()=>Math.round(movPts()*.7+(100-Math.max(S.casa.suj,(S.casa.po||0)*.8))*.3);
const sujar=v=>{S.casa.suj=clamp(S.casa.suj+v,0,100)};
const limpTxt=s=>s<25?'limpa':s<50?'meio bagunçada':s<75?'suja':'imunda';
const movTxt=()=>{const n=S.casa.moveis.length;return n===0?'só os móveis velhos da mudança':n<3?'poucos móveis':n<6?'bem mobiliada':'mobiliada com capricho'};

/* ---------- visitas ---------- */
const VIS={
  amigos:{titulo:'Visita dos amigos',n:()=>'os amigos do bairro',pl:1,exig:25,look:{shirt:'#f2b134',skin:'#c98d62',hair:'#222',sex:'m'},sx:'m'},
  sogra:{titulo:'A sogra veio ver o apê',n:N=>`a mãe de ${N[1]}`,exig:70,look:MAE,sx:'f'},
  tia:{titulo:'A tia veio conferir',n:N=>`a tia de ${N[0]}`,exig:65,look:TIA,sx:'f'},
  pai:{titulo:'Visita do pai',n:N=>`o pai de ${N[0]}`,exig:50,look:PAI,sx:'m'}
};
const visOrder=()=>S.mode==='casal'?['amigos','sogra','pai']:['amigos','tia','pai'];
const atHome=p=>inRect(p,[30,30,370,220])&&!p.turno&&(!p.busy||['study','cook','clean'].includes(p.busy.k));
function whereIs(p){return p.bus?'no ônibus':p.turno?`no turno da ${KIT[p.turno.k].nome}`:p.busy?.k==='work'?'no trabalho':p.busy?.k==='hosp'?'no posto de saúde':p.busy?.k==='bico'?'fazendo um bico':'na rua'}
function scheduleVisit(){
  const V=S.vis,tipo=visOrder()[V.n%3],day=Math.floor(S.t/1440)+RITMO.visitaDias,h=[11,15,19][Math.floor(Math.random()*3)];
  V.next={t:day*1440+h*60,tipo};V.told=false;
}
function visitResolve(hosp){
  const V=S.vis,cur=V.cur,d=VIS[cur.tipo],ps=S.players,N=ps.map(p=>esc(p.name)),who=d.n(N),nh=cur.home.filter(Boolean).length,nota=casaNota(),out=[];
  const Who=who[0].toUpperCase()+who.slice(1);
  V.n++;scheduleVisit();
  if(!nh&&S.porta.aberta){const n=casaNota(),ok=n>=d.exig;addAnimo(ok?-4:-12);sujar(4);
    return `A porta estava aberta e ninguém em casa. ${Who} ${d.pl?'entraram, esperaram':'entrou, esperou'} um pouco e ${d.pl?'deixaram':'deixou'} um bilhete: <q>${ok?'Passamos aqui, a casa está bonita! Mas fechem essa porta, hein.':'Entramos e a casa estava uma bagunça. E a porta aberta?! Que perigo.'}</q>`}
  if(!nh){addAnimo(-15);return `${Who} ${d.pl?'mandaram':'mandou'} mensagem mais tarde: <q>${d.pl?'Passamos aí e ninguém atendeu. Ficamos chateados.':'Passei aí e ninguém atendeu. Fiquei chatead'+(d.sx==='f'?'a.':'o.')}</q> A dupla sente o peso.`}
  sujar(8);V.ate=S.t+150;V.look=d.look;
  if(nh===1){const a=cur.home.findIndex(Boolean),b=1-a;ps[a].stress=S.t+1440;addAnimo(-8);
    out.push(`${N[a]} recebeu ${who} ${gx(ps[a].look.sex,'sozinho','sozinha')}, pedindo desculpas pela ausência de ${N[b]}, e ficou ${gx(ps[a].look.sex,'estressado','estressada')}.`)}
  const diff=nota+hosp+(nh===2?15:-15)-d.exig-(S.mode==='casal'&&S.rel?.stage>=2&&d.exig>=50?10:0);
  if(diff>=0)S.stats.visOk++;
  if(diff>=20){addAnimo(12);
    out.push(S.casa.moveis.length?`${Who} ${d.pl?'elogiaram':'elogiou'} a casa: <q>Que cantinho bonito vocês montaram!</q>`:`${Who} ${d.pl?'saíram sorrindo':'saiu sorrindo'}: <q>Simples, mas cheio de carinho.</q>`);
    if(Math.random()<.5){S.money+=80;out.push(`Na saída, ${d.pl?'deixaram':'deixou'} um envelope com <b>R$ 80</b> de presente.`)}
    else{const p=ps[Math.floor(Math.random()*2)],k=['at','ti','fo','co'][Math.floor(Math.random()*4)];if(p.skills[k]<5)p.skills[k]++;out.push(`E ainda ${d.pl?'indicaram':'indicou'} um curso pra ${esc(p.name)}: <b>${SK[k]} +1</b>.`)}}
  else if(diff>=0){addAnimo(5);out.push(`${Who} ${d.pl?'gostaram':'gostou'} da visita. Nada de mais, nada de menos.`)}
  else{addAnimo(d.exig>=60?-14:-8);
    const why=S.casa.suj>50?'passou o dedo na estante e fez careta pra poeira':movPts()<40?'perguntou se vocês vão comer sentados no chão pra sempre':'achou tudo meio largado';
    out.push(`${Who} ${why}. ${d.exig>=60?'Saiu falando que "no tempo dela, casa era outra coisa".':'Ficou um clima esquisito.'}`)}
  out.push(`Nota da casa: <b>${nota}/100</b> (${movTxt()}, ${limpTxt(S.casa.suj)}).`);
  return out.join(' ');
}

/* ---------- vizinhos: amizade, ajuda, favores e indicação de emprego ---------- */
const VIZ=[{k:'neusa',n:'Dona Neusa',x:110,y:262,look:{shirt:'#b27aa0',skin:'#e0b08a',hair:'#d8d8d8',sex:'f'}},
  {k:'ze',n:'Seu Zé',x:300,y:352,look:{shirt:'#4f8a3f',skin:'#8a5a3c',hair:'#8a8a8a',sex:'m'}}];
const VIZ_N=Object.fromEntries(VIZ.map(v=>[v.k,v.n]));
SPOTS.push(...VIZ.map(v=>({id:'viz:'+v.k,n:'Falar com '+v.n,x:v.x,y:v.y})));
function vizMeshes(){const T=THREE;VIZ.forEach(v=>{const top=v.y<305,z=wz(v.y+(top?-9:9)),c=makeChar(v.look);c.g.position.set(wx(v.x),.07,z);c.g.rotation.y=top?0:Math.PI;
  sign(v.n+' · vizinh'+(v.look.sex==='f'?'a':'o'),'#2f5d8a','#fff',(v.n.length+10)*.16,.3,wx(v.x),2.5,z)})}
function vizPanel(p,i,k,o,info){
  const V=S.viz[k],n=VIZ_N[k],d=Math.floor(S.t/1440),a=Math.round(V.a),nm=esc(p.name);
  info.push(`<q>${a>=60?`Ô ${nm}, que bom te ver! Precisando de alguma coisa, é só falar.`:a>=30?`Oi, ${nm}! Tudo bem por aí?`:'Oi... você é o(a) novo(a) vizinho(a), né?'}</q>`,
    `Amizade com ${n}: <b>${a}/100</b>${a>=60?' · já faz favores e indica emprego':a>=40?' · já faz favores (amizade 60 indica emprego)':' · com 40 faz favores, com 60 indica emprego'}.`);
  o.push({l:'Conversar',s:V.papo===d?'já conversaram hoje':'15 min · amizade +6 · ânimo +2',dis:V.papo===d,fn:()=>{V.papo=d;setBusy(p,'papo',15,{vz:k})}});
  o.push({l:k==='neusa'?'Ajudar com as compras':'Ajudar a consertar o portão',s:V.ajuda===d?'já ajudou hoje':'1h · amizade +12 · cansa um pouco',dis:V.ajuda===d,fn:()=>{V.ajuda=d;p.energia=Math.max(0,(p.energia??90)-8);setBusy(p,'ajuda',60,{vz:k})}});
  const fav=V.fav==null||d-V.fav>=3;
  if(k==='neusa')o.push({l:'Pedir um favor: marmitas',s:a<40?'precisa de amizade 40':!fav?'pediu faz pouco tempo (a cada 3 dias)':'ela manda 2 marmitas pra geladeira',dis:a<40||!fav,fn:()=>{V.fav=d;S.casa.ref+=2;toast(`${n}: <q>Fiz a mais, leva pra vocês!</q> +2 refeições na geladeira.`,i)}});
  else o.push({l:'Pedir um favor: carona até a Keko',s:a<40?'precisa de amizade 40':!fav?'pediu faz pouco tempo (a cada 3 dias)':'chega no fim da rua na hora, de graça',dis:a<40||!fav||!!p.busy,fn:()=>{V.fav=d;p.x=1790;p.y=262;UI.pan[i]=null;toast(`${n} deu uma carona de carro pra ${nm} até o ponto da Keko!`,i)}});
  o.push({l:'Pedir indicação de emprego',s:a<60?'precisa de amizade 60':p.indic?'você já tem uma indicação guardada':'+2 pontos na próxima entrevista',dis:a<60||!!p.indic,fn:()=>{p.indic=true;toast(`${n}: <q>Conheço o dono, vou falar bem de você!</q> +2 pontos na próxima entrevista.`,i)}});
  o.push({l:'Sair',s:'',fn:()=>{UI.pan[i]=null}});
  return n}
function vizDia(){for(const k in S.viz){const V=S.viz[k],d=Math.floor(S.t/1440);if(d-Math.max(V.papo??-9,V.ajuda??-9)>3)V.a=Math.max(0,V.a-1)}}

/* ---------- banco: poupança com rendimento pequeno e empréstimo com juros ---------- */
const POUP_DIA=.005,JURO_DIA=.02;  // poupança rende 0,5% ao dia; empréstimo cobra 2% ao dia
const limiteEmp=()=>[800,2000,5000,12000][vidaF()];
function bancoOps(p,i,o,info){const B=S.banco;
  info.push(`💰 Poupança: <b>${money(B.poup)}</b> (rende ${POUP_DIA*100}% ao dia) · 💳 Dívida: <b class="${B.div>0?'no':''}">${money(B.div)}</b> (juros de ${JURO_DIA*100}% ao dia, limite ${money(limiteEmp())})`);
  const mv=(l,s,dis,fn)=>o.push({l,s,dis,fn});
  mv('Guardar R$ 100 na poupança','rende um pouco todo dia',S.money<100,()=>{S.money-=100;B.poup+=100});
  mv('Guardar R$ 500 na poupança','',S.money<500,()=>{S.money-=500;B.poup+=500});
  mv('Sacar tudo da poupança',money(B.poup),B.poup<1,()=>{S.money+=Math.floor(B.poup);B.poup=0});
  mv('Pegar empréstimo de R$ 500','dinheiro na hora, mas a dívida cresce 2% por dia',B.div+500>limiteEmp(),()=>{S.money+=500;B.div+=500;toast('Empréstimo de R$ 500 na conta. Paguem logo: os juros correm todo dia.',i,true)});
  mv('Pagar R$ 100 da dívida','',B.div<1||S.money<Math.min(100,B.div),()=>{const v=Math.min(100,B.div);S.money-=v;B.div-=v});
  mv('Quitar a dívida inteira',money(B.div),B.div<1||S.money<B.div,()=>{S.money-=B.div;B.div=0;toast('Dívida quitada!',i)})}
function bancoDia(){const B=S.banco;if(B.poup>0)B.poup=Math.round(B.poup*(1+POUP_DIA)*100)/100;if(B.div>0){B.div=Math.round(B.div*(1+JURO_DIA));if(B.div>limiteEmp())aviso(`A dívida no banco passou do limite: ${money(B.div)}. Paguem no celular (📱 Banco).`,'💳',true)}}

/* ---------- bicicleta e carro: na rua andam mais rápido, sem ônibus ---------- */
const naRua=p=>!inRect(p,[30,30,370,220])&&!inRect(p,KEKO_B)&&!inRect(p,PIZZ_B)&&!LOJAS.some(l=>inRect(p,l.r))&&!Object.values(KIT).some(k=>inRect(p,k.rect));
const veic=p=>!p.bus&&naRua(p)?(p.carro?'carro':p.bike?'bike':null):null;
const VEL={bike:1.6,carro:2.4};

/* ---------- álbum: fotos da casa a cada fase de vida (guardadas só neste navegador) ---------- */
const ALB_KEY='cdz3d-album';
const albumLer=()=>{try{return JSON.parse(localStorage.getItem(ALB_KEY)||'[]')}catch(e){return []}};
function fotoCasa(rot){
  try{const T=THREE,cam=new T.PerspectiveCamera(42,16/9,.5,120);cam.position.set(wx(215),15,wz(140)+10.5);cam.lookAt(wx(215),0,wz(140));
    const R=G.R;R.setScissorTest(false);const sz=R.getSize(new T.Vector2());R.setViewport(0,0,sz.x,sz.y);R.render(G.sc,cam);
    const c=document.createElement('canvas');c.width=384;c.height=216;c.getContext('2d').drawImage(cv,0,0,384,216);
    const a=albumLer();a.push({r:rot,d:Math.floor(S.t/1440)+1,img:c.toDataURL('image/jpeg',.72)});while(a.length>8)a.splice(1,1);
    localStorage.setItem(ALB_KEY,JSON.stringify(a));aviso(`Foto nova no álbum: ${esc(rot)} (📱 Álbum)`,'📷')}catch(e){}}

/* ===================== Etapa 5: trabalho e dinheiro ===================== */
const hm=t=>{const m=Math.floor(((t%1440)+1440)%1440);return `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`};
// ponto eletrônico: anota a entrada e a saída; paga pelas horas trabalhadas e desconta atraso (e doente rende menos)
function pontoReg(p,i,jid,ent,sai,bruto){
  const j=JOBS[jid],ds=Math.floor(ent/1440)*1440,ini=ds+j.ini*60,atraso=Math.max(0,Math.round(ent-ini)),min=Math.max(0,Math.round(sai-Math.max(ent,ini)));
  const desc=atraso>10?Math.round(j.pay*payMult()*Math.min(.1,.02+atraso/750)):0,doente=p.doente>S.t?Math.round(bruto*.25):0,liq=Math.max(0,bruto-desc-doente);
  (S.ponto||(S.ponto=[])).unshift({i,j:jid,ent:Math.round(ent),sai:Math.round(sai),min,atraso,bruto,desc,doente,liq});if(S.ponto.length>16)S.ponto.length=16;
  return {liq,txt:`⏱️ Ponto: entrou ${hm(ent)}${atraso>10?` (${atraso} min de atraso)`:''}, saiu ${hm(sai)} · ${Math.floor(min/60)}h${String(min%60).padStart(2,'0')} trabalhadas${desc?` · desconto por atraso −${money(desc)}`:''}${doente?` · doente, rendeu menos −${money(doente)}`:''}`}}
function pontoPage(p,i,info){const L=(S.ponto||[]).filter(r=>r.i===i).slice(0,8);
  info.push('Cada turno fica anotado: hora de entrada, de saída e o que foi pago. Chegar mais de 10 min atrasado(a) é atraso: desconto pequeno (até 10%). Passou de 1 hora do início, conta como falta (3 faltas = demissão). Sair mais cedo paga só as horas feitas.');
  info.push('<div class="extr">'+(L.map(r=>`<div><span>D${Math.floor(r.ent/1440)+1}</span><b>${hm(r.ent)} → ${hm(r.sai)} · ${money(r.liq)}</b><small>${esc(JOBS[r.j]?.nome||'')} · ${Math.floor(r.min/60)}h${String(r.min%60).padStart(2,'0')}${r.atraso>10?` · <span class="no">${r.atraso} min de atraso −${money(r.desc)}</span>`:' · <span class="ok">no horário</span>'}${r.doente?` · doente −${money(r.doente)}`:''}</small></div>`).join('')||'<small>Nenhum turno ainda.</small>')+'</div>')}

// bicos por app: pegar o pedido num lugar aberto e levar até o cliente, a pé ou de bicicleta, nas folgas
const APP_DEST=[{n:'Residencial, apê 12',x:560,y:258},{n:'Edifício Aurora',x:1410,y:258},{n:'Casa da Dona Neusa',x:80,y:262},{n:'Casa do Seu Zé',x:270,y:348},{n:'Escritório',x:240,y:356},{n:'Rodoviária',x:2000,y:350},{n:'Banca da esquina',x:1340,y:262}];
function appColetas(){const r=[];['lanch','pad','mercado'].forEach(k=>{const l=LOJA[k];if(l.on()&&lojaAberta(l))r.push({n:PLACES[k].n,x:l.X0,y:l.S_?l.r[1]+l.r[3]+16:l.r[1]-16})});if(isOpen('hamb'))r.push({n:'Keko Burguer',x:1865,y:258});return r}
function appOfertas(p){const C=appColetas();if(!C.length)return [];let s=Math.floor(S.t/60)*7+(S.players.indexOf(p)+1)*13;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280};
  return [0,1,2].map(()=>{const c=C[Math.floor(rnd()*C.length)],d=APP_DEST[Math.floor(rnd()*APP_DEST.length)],dist=Math.hypot(c.x-p.x,c.y-p.y)+Math.hypot(d.x-c.x,d.y-c.y);
    return {c,d,pay:Math.round(8+dist/45),prazo:Math.round(25+dist/14)}})}
const emTurno=p=>{if(p.turno||p.busy?.k==='work')return true;const j=JOBS[p.job];if(!j||p.trial)return false;const h=hourOf(S.t);return h>=j.ini-1&&h<j.fim};
function appPage(p,i,o,info){const E=p.entrega;
  info.push('Pegue o pedido no lugar marcado (a seta mostra onde) e leve até o cliente antes do prazo. De bicicleta é bem mais rápido. Só nas folgas: fora do horário do seu emprego.',
    `Nota no app: <b>${(p.appNota??5).toFixed(1)} ⭐</b> · entregas feitas: <b>${p.appN||0}</b>`);
  if(E){info.push(`<div class="vaga"><b>Entrega em andamento</b> · ${E.f?'levar até':'pegar em'} <b>${esc(E.f?E.d.n:E.c.n)}</b> · prazo até ${hm(E.ate)} · ${money(E.pay)}</div>`);
    o.push({l:'Cancelar a entrega',s:'a nota no app cai',fn:()=>{p.entrega=null;p.appNota=Math.max(1,(p.appNota??5)-.5);toast('Entrega cancelada. A nota no app caiu.',i,true)}});return}
  const bloq=emTurno(p)?'é o horário do seu emprego':p.busy?'você está ocupado(a)':'',of=appOfertas(p);
  if(!of.length)info.push('Nenhum lugar aberto pra coletar agora. Tente de dia.');
  of.forEach(f=>o.push({l:`${f.c.n} → ${f.d.n} · ${money(f.pay)}`,s:bloq||`prazo de ${f.prazo} min do jogo · ${p.bike||p.carro?'de bicicleta ou carro chega rápido':'a pé'}`,dis:!!bloq,
    fn:()=>{p.entrega={c:f.c,d:f.d,pay:f.pay,ate:S.t+f.prazo,f:0};UI.pan[i]=null;toast(`Entrega aceita! Pegue o pedido em <b>${esc(f.c.n)}</b> (siga a seta).`,i)}}))}
function appTick(p,i){const E=p.entrega;if(!E||p.bus)return;const T=E.f?E.d:E.c;
  if(Math.hypot(p.x-T.x,p.y-T.y)<28){
    if(!E.f){E.f=1;toast(`${esc(p.name)} pegou o pedido. Agora leve até <b>${esc(E.d.n)}</b>.`,i);return}
    const late=S.t>E.ate,v=late?Math.round(E.pay/2):E.pay;S.money+=v;S.earned+=v;p.appN=(p.appN||0)+1;p.appNota=Math.max(1,Math.min(5,(p.appNota??5)+(late?-.3:.1)));p.entrega=null;
    aviso(`Entrega feita! ${esc(p.name)} ganhou <b>${money(v)}</b> no app${late?' (atrasou: metade do valor)':''}.`,'🛵')}
  else if(S.t>E.ate+120){p.entrega=null;p.appNota=Math.max(1,(p.appNota??5)-.6);toast(`O cliente cancelou a entrega de ${esc(p.name)}: demorou demais.`,i,true)}}

// negócio próprio: depois de gerente na Keko, abrir a lanchonete da dupla no térreo do Residencial
const NEG_PRECO=2500,NEG_NOMES=['Bia','Rafa','Jéssica','Toninho'],NEG_XY={x:605,y:258};
const negPode=()=>S.players.some(q=>(q.nivel?.b||0)>=2||(q.nivel?.p||0)>=2);
function negPanel(p,i,o,info,remoto){const N=S.neg,d=Math.floor(S.t/1440),perto=Math.hypot(p.x-NEG_XY.x,p.y-NEG_XY.y)<70;
  if(!N){info.push('Ponto comercial pra alugar no térreo do Residencial, de frente pra avenida. Aqui dá pra abrir a <b>Lanchonete da Dupla</b>: contratar funcionários e receber o lucro todo dia.','Pede: alguém que já chegou a <b>gerente na Keko</b> (sabe tocar uma cozinha).');
    o.push({l:`Abrir a Lanchonete da Dupla · ${money(NEG_PRECO)}`,s:!negPode()?'falta: alguém chegar a gerente na Keko Burguer ou na Keko Pizzas':S.money<NEG_PRECO?`faltam ${money(NEG_PRECO-S.money)}`:'reforma, chapa e balcão · o lucro cai na conta todo dia',
      dis:!negPode()||S.money<NEG_PRECO,fn:()=>{S.money-=NEG_PRECO;S.neg={func:0,niv:1,ontem:null,ajuda:-1,d0:d};chime();aviso('A <b>Lanchonete da Dupla</b> abriu! Contratem funcionários pra ela vender sozinha.','🍔')}});return 'Ponto comercial'}
  const O=N.ontem;
  info.push(`Funcionários: <b>${N.func}</b> de 4 (R$ 60 por dia cada)${N.niv>=2?' · cozinha reformada (+50% de clientes)':''}.`,
    O?`Ontem: ${O.cli} clientes · vendeu ${money(O.rec)} · custos ${money(O.cus)} · <b class="${O.l>=0?'ok':'no'}">${O.l>=0?'lucro':'prejuízo'} de ${money(Math.abs(O.l))}</b>`:'Ainda não fechou o primeiro dia: o lucro cai na conta quando o dia vira.');
  if(!N.func)info.push('<b class="no">Sem funcionário, ela só abre no dia em que um de vocês trabalhar no balcão.</b>');
  o.push({l:'Trabalhar no balcão (2h)',s:N.ajuda===d?'alguém já ajudou hoje':remoto&&!perto?'precisa estar na lanchonete':'abre hoje mesmo sem funcionário · +20% de clientes',dis:N.ajuda===d||(remoto&&!perto)||!!p.busy,fn:()=>{N.ajuda=d;setBusy(p,'balcao',120)}});
  o.push({l:N.func>=4?'Equipe completa':`Contratar ${NEG_NOMES[N.func]}`,s:N.func>=4?'4 funcionários é o máximo':'R$ 60 por dia · +16 clientes por dia',dis:N.func>=4,fn:()=>{N.func++;toast(`${NEG_NOMES[N.func-1]} começou a trabalhar na Lanchonete da Dupla!`,i)}});
  o.push({l:'Dispensar um funcionário',s:'economiza R$ 60 por dia',dis:!N.func,fn:()=>{N.func--;toast(`${NEG_NOMES[N.func]} foi dispensado(a).`,i,true)}});
  if(N.niv<2)o.push({l:'Reformar a cozinha · R$ 1.500',s:'+50% de clientes todo dia',dis:S.money<1500,fn:()=>{S.money-=1500;N.niv=2;toast('Cozinha reformada: mais clientes todo dia!',i)}});
  return '🍔 Lanchonete da Dupla'}
function negDia(){const N=S.neg;if(!N)return;const ont=Math.floor(S.t/1440)-1,aj=N.ajuda===ont;
  if(!N.func&&!aj){N.ontem={cli:0,rec:0,cus:50,l:-50};S.money-=50;aviso('A Lanchonete da Dupla ficou fechada ontem (sem funcionário): −R$ 50 do aluguel do ponto.','🍔',true);return}
  const cli=Math.round((18+16*N.func)*(N.niv>=2?1.5:1)*(aj?1.2:1)*(S.animo>=50?1:.8)*(.85+Math.random()*.3)),rec=cli*14,cus=Math.round(rec*.4)+N.func*60+50,l=rec-cus;
  S.money+=l;if(l>0)S.earned+=l;N.ontem={cli,rec,cus,l};aviso(`Lanchonete da Dupla: ${cli} clientes ontem, ${l>=0?'lucro':'prejuízo'} de <b>${money(Math.abs(l))}</b>.`,'🍔',l<0)}

// raspadinha na banca: prêmio raro; na média perde dinheiro (é diversão, não investimento)
function bancaPanel(p,i,o,info){const d=Math.floor(S.t/1440),R=S.rasp&&S.rasp.d===d?S.rasp:(S.rasp={d,n:0}),h=hourOf(S.t),open=h>=6&&h<22;
  info.push(`Banca do Seu Lalo · das 6h às 22h${open?'':' · <b class="no">fechada agora</b>'}`,'Raspadinha: <b>1 em 6</b> ganha R$ 8 · <b>1 em 30</b> ganha R$ 40 · <b>1 em 250</b> ganha R$ 300. Na média, perde mais do que ganha: é diversão, não investimento. No máximo 5 por dia.');
  o.push({l:'Raspadinha · R$ 5',s:R.n>=5?'já raspou 5 hoje: volte amanhã':`hoje: ${R.n} de 5`,dis:!open||R.n>=5||S.money<5,fn:()=>{S.money-=5;R.n++;S.stats.rasp=(S.stats.rasp||0)+1;
    const r=Math.random(),pr=r<1/250?300:r<1/250+1/30?40:r<1/250+1/30+1/6?8:0;
    if(pr){S.money+=pr;S.earned+=pr;if(pr>=300){chime();addAnimo(8)}aviso(`${pr>=300?'💎 💎 💎':pr>=40?'🍀 🍀 🍀':'⭐ ⭐ ⭐'} ${esc(p.name)} raspou e ganhou <b>${money(pr)}</b>!`,'🎟️')}
    else toast(`🎟️ ${['🍋 🍒 ⭐','🍀 🍋 💎','⭐ 🍒 🍋','💎 ⭐ 🍀','🍒 🍀 🍋'][R.n%5]} · não foi dessa vez (−R$ 5).`,i,true)}});
  o.push({l:'Revista de palavras cruzadas · R$ 6',s:'+3 de ânimo',dis:!open||S.money<6,fn:()=>{S.money-=6;addAnimo(3);toast(`${esc(p.name)} comprou uma revista de cruzadinha. +3 de ânimo.`,i)}});
  return '📰 Banca de jornal'}
SPOTS.push({id:'banca',n:'Banca de jornal',x:1310,y:258},{id:'neg',get n(){return S.neg?'Lanchonete da Dupla':'Ponto comercial (aluga-se)'},x:NEG_XY.x,y:NEG_XY.y});
SOLID.push([1296,232,28,16]);
// peças 3D da Etapa 5: banca, lanchonete da dupla (com funcionários) e a seta da entrega
function etapa5Meshes(){const T=THREE,E=G.ex||(G.ex={});
  bx(1296,232,28,16,0,1.5,'#2f7a3e');bx(1292,228,36,24,1.5,.1,'#f2b134');bx(1298,246,24,2,.4,.7,'#f4efe6');
  sign('BANCA','#2f7a3e','#ffd166',1.2,.3,wx(1310),1.85,wz(248)+.02);
  const g=E.neg=new T.Group();G.sc.add(g);const prev=G.sc;G.sc=g;
  try{bx(562,236,86,10,0,.9,'#c94f2c');bx(560,234,90,14,.9,.06,'#f4efe6');bx(556,246,98,9,2.1,.08,'#e8573f');
    [[558,250],[646,250]].forEach(([x,y])=>bx(x,y,3,3,0,2.1,'#dddddd'));
    [575,605,635].forEach(x=>{const s=new T.Mesh(new T.CylinderGeometry(.16,.12,.55,10),mat('#2a2d33'));s.position.set(wx(x),.3,wz(252));g.add(s)})}finally{G.sc=prev}
  const sg=sign('LANCHONETE DA DUPLA','#c94f2c','#fff',3.4,.42,wx(605),2.45,wz(255)+.03);G.sc.remove(sg);g.add(sg);
  E.staff=[0,1,2,3].map(k=>{const c=makeChar(STAFF_LOOK[k],g);c.g.position.set(wx(572+k*20),.07,wz(232));return c});
  E.aluga=sign('ALUGA-SE · PONTO COMERCIAL','#fff','#c0392b',3,.4,wx(605),1.2,wz(230)+.05);
  E.mk=[0,1].map(k=>{const m=new T.Mesh(new T.ConeGeometry(.35,.8,4),new T.MeshBasicMaterial({color:LOOK[k].shirt}));m.rotation.x=Math.PI;m.visible=false;G.sc.add(m);return m})}
function etapa5Draw(now){const E=G.ex;if(!E||!E.neg)return;const N=S.neg;
  E.neg.visible=!!N;E.aluga.visible=!N;E.staff.forEach((c,k)=>{c.g.visible=!!N&&k<N.func;if(c.g.visible){c.armR.rotation.x=-.7+Math.sin(now/260+k*1.7)*.45;c.g.rotation.y=Math.sin(now/1400+k)*.4}});
  S.players.forEach((p,i)=>{const m=E.mk[i],e=p.entrega;m.visible=!!e&&!p.bus;if(!m.visible)return;const T=e.f?e.d:e.c;m.material.color.set(p.look.shirt);m.position.set(wx(T.x),3+Math.sin(now/250)*.25,wz(T.y));m.rotation.y=now/600})}

/* ===================== Etapa 6: casa e vida ===================== */
// horta no quintal, colada na casa (lado esquerdo): plantar, regar todo dia (chuva rega), colher; sem cerca, roubam de noite
const HORTA_P={alface:{n:'Alface',dias:2,r:1,p:4,ic:'🥬',c:'#6fbf4a'},tomate:{n:'Tomate',dias:3,r:2,p:6,ic:'🍅',c:'#e0402a'},mandioca:{n:'Mandioca',dias:4,r:3,p:5,ic:'🌿',c:'#c9a46b'}};
const HORTA_XY=[[-66,192],[-38,192],[-10,192]];
function hortaPanel(p,i,o,info){const H=S.horta,d=Math.floor(S.t/1440);
  info.push(`Canteiros no quintal, do lado da casa. Plantem, reguem <b>todo dia</b> (chuva já rega) e colham: vai tudo pra geladeira.${H.cerca?' Com cerca: ninguém rouba.':' <b class="no">Sem cerca, de noite alguém pode levar o que estiver pronto.</b>'}`);
  info.push('<div class="extr">'+H.c.map((c,k)=>{if(!c)return `<div><span>${k+1}</span><b>vazio</b><small>dá pra plantar</small></div>`;const P=HORTA_P[c.k],pr=c.g>=P.dias;
    return `<div><span>${k+1}</span><b>${P.ic} ${P.n}</b><small>${pr?'<span class="ok">pronto pra colher</span>':`crescendo: ${c.g} de ${P.dias} dias`}${c.seca?` · <span class="no">sem água ${c.seca} dia</span>`:''}${pr?'':c.reg===d||S.clima.hoje?' · regado hoje':' · <span class="no">precisa regar</span>'}</small></div>`}).join('')+'</div>');
  const vazio=H.c.findIndex(c=>!c);
  Object.entries(HORTA_P).forEach(([k,P])=>o.push({l:`Plantar ${P.n.toLowerCase()} · ${money(P.p)}`,s:vazio<0?'todos os canteiros ocupados':`fica pronto em ${P.dias} dias · rende ${P.r} refeiç${P.r>1?'ões':'ão'}`,dis:vazio<0||S.money<P.p||!!p.busy,
    fn:()=>{S.money-=P.p;H.c[vazio]={k,g:0,seca:0,reg:d};setBusy(p,'horta',15)}}));
  const precisa=H.c.some(c=>c&&c.g<HORTA_P[c.k].dias&&c.reg!==d);
  o.push({l:'Regar os canteiros (10 min)',s:!H.c.some(Boolean)?'nada plantado':!precisa?'já está tudo regado hoje':'água da torneira do quintal',dis:!precisa||!!p.busy,fn:()=>{H.c.forEach(c=>{if(c)c.reg=d});setBusy(p,'horta',10)}});
  const pr=H.c.filter(c=>c&&c.g>=HORTA_P[c.k].dias),n=pr.reduce((a,c)=>a+HORTA_P[c.k].r,0);
  o.push({l:'Colher o que está pronto',s:n?`+${n} refeiç${n>1?'ões':'ão'} na geladeira`:'nada pronto ainda',dis:!n||!!p.busy,fn:()=>{H.c=H.c.map(c=>{if(c&&c.g>=HORTA_P[c.k].dias){S.stats.colheita=(S.stats.colheita||0)+1;return null}return c});S.casa.ref+=n;setBusy(p,'horta',15);
    toast(`${esc(p.name)} colheu a horta: +${n} refeiç${n>1?'ões':'ão'} na geladeira!`,i)}});
  if(!H.cerca)o.push({l:'Construir uma cerca · R$ 90',s:'acaba com os roubos da horta',dis:S.money<90,fn:()=>{S.money-=90;H.cerca=true;toast('Cerca pronta em volta da horta: agora ninguém leva nada.',i)}});
  return '🥬 Horta'}
function hortaDia(){const H=S.horta,ont=Math.floor(S.t/1440)-1,chuva=!!S.clima.hoje;  // roda antes de trocar o clima: S.clima.hoje ainda é o de ontem
  H.c.forEach((c,k)=>{if(!c)return;const P=HORTA_P[c.k];if(c.g>=P.dias)return;
    if(c.reg===ont||chuva){c.g++;c.seca=0}else if(++c.seca>=2){H.c[k]=null;toast(`${P.ic} O canteiro de ${P.n.toLowerCase()} secou: ficou 2 dias sem água.`,-1,true)}});
  if(!H.cerca){const lev=H.c.map((c,k)=>c&&c.g>=HORTA_P[c.k].dias&&Math.random()<.25?k:-1).filter(k=>k>=0);
    if(lev.length){lev.forEach(k=>H.c[k]=null);aviso(`Levaram ${lev.length} canteiro${lev.length>1?'s':''} pronto${lev.length>1?'s':''} da horta durante a noite. Uma cerca resolve.`,'🥷',true)}}}

// festa em casa: anima e faz amizade, mas suja
function festaOps(p,i,o,info){const d=Math.floor(S.t/1440),h=hourOf(S.t),F=S.festa,cd=F&&d-F.d<3,em=inHouse(p);
  info.push('Festa em casa: chamem os vizinhos e os amigos. Sobe muito o ânimo e a amizade, mas a casa vira uma bagunça. Das 18h às 23h, no máximo a cada 3 dias.');
  o.push({l:'Dar uma festa agora · R$ 80',s:cd?`a última foi há pouco: de novo no dia ${F.d+4}`:!em?'precisa estar em casa':h<18||h>=23?'só das 18h às 23h':'2h · ânimo +12 (+6 se os dois estiverem em casa) · amizade +10 · suja a casa',
    dis:cd||!em||h<18||h>=23||S.money<80||!!p.busy,fn:()=>festaFaz(p,i)})}
function festaFaz(p,i){const d=Math.floor(S.t/1440);S.money-=80;S.festa={d,ate:S.t+120};S.stats.festa=(S.stats.festa||0)+1;
  const em=S.players.filter(q=>inHouse(q)&&!q.busy&&!q.turno&&!q.bus),bonus=12+(em.length>1?6:0);em.forEach(q=>setBusy(q,'festa',120));
  addAnimo(bonus);for(const k in S.viz)S.viz[k].a=Math.min(100,S.viz[k].a+10);sujar(35);UI.pan=[null,null];chime();
  aviso(`Festa em casa! Vizinhos e amigos chegaram. Ânimo +${bonus} e amizade +10. Amanhã tem faxina...`,'🎉')}

// rádio: com alguém em casa e o rádio ligado, o ânimo sobe devagar
function radioTick(dm){if(S.radio&&!S.corte&&S.casa.moveis.includes('radio')&&S.players.some(inHouse))addAnimo(dm/60*1.2)}

// guarda-roupa: cada roupa tem visual e bônus
const ROUPAS={casual:{n:'Roupa do dia a dia',b:'sem bônus'},social:{n:'Roupa social',b:'+1 ponto em entrevista',c:'#f4f4f4'},esporte:{n:'Roupa esportiva',b:'academia e futebol dão mais ânimo',c:'#e8d33a'},casaco:{n:'Casaco',b:'protege do frio da noite e da chuva: menos chance de ficar doente',c:'#7a5236'}};
const veste=p=>p.veste&&ROUPAS[p.veste]?p.veste:'casual';
function roupaPanel(p,i,o,info){const R=p.roupas||(p.roupas={});
  info.push(`${esc(p.name)} está com: <b>${ROUPAS[veste(p)].n}</b>. Roupas novas se compram no shopping.`);
  Object.entries(ROUPAS).forEach(([k,r])=>{const tem=k==='casual'||R[k];o.push({l:`Vestir: ${r.n}`,s:!tem?'ainda não tem (shopping)':veste(p)===k?'vestindo agora':r.b,dis:!tem||veste(p)===k,fn:()=>{p.veste=k;toast(`${esc(p.name)} vestiu: ${r.n}.`,i)}})});
  return '👕 Guarda-roupa'}

// saúde: fome, sono, chuva e frio sobem o risco; à noite o risco pode virar gripe
function saudeTick(p,i,dm){const h=hourOf(S.t),fora=naRua(p)&&!p.bus&&veic(p)!=='carro'&&!p.busy,noite=h>=21||h<6,frio=fora&&noite&&veste(p)!=='casaco',chuva=fora&&S.clima.hoje&&!p.guarda&&veste(p)!=='casaco';
  let r=0;if(p.fome<25||p.sede<25)r+=2;if((p.energia??90)<20)r+=2;if(p.molhado>S.t)r+=3;if(frio)r+=3;if(chuva)r+=2;
  p.risco=clamp((p.risco||0)+(r||-1.5)*dm/60,0,100);
  if(frio&&!p.warn.frio){p.warn.frio=1;toast(`${esc(p.name)} está passando frio na rua à noite: assim fica doente. Um casaco (shopping) resolve.`,i,true)}
  if(!noite)p.warn.frio=0}
function saudeDia(){S.players.forEach((p,i)=>{if(p.doente>S.t||(p.risco||0)<40)return;
  if(Math.random()<p.risco/110){p.doente=S.t+2*1440;p.alergia=false;p.risco=15;addAnimo(-4);aviso(`${esc(p.name)} ficou gripado(a): rende 25% menos no trabalho e anda mais devagar. Remédio na farmácia do mercado ou posto de saúde (📱 Saúde).`,'🤒',true)}})}
function saudePage(p,i,o,info){const d=p.doente>S.t;
  info.push(`${esc(p.name)}: ${d?`<b class="no">${p.alergia?'com alergia':'doente'}</b> até ${clock(p.doente)}`:'<b class="ok">com saúde</b>'} · risco de ficar doente: <b>${Math.round(p.risco||0)}%</b>`,
    'O que deixa doente: passar fome ou sede, dormir pouco, chegar molhado(a) da chuva e ficar na rua à noite sem casaco. Doente rende 25% menos no trabalho e anda mais devagar.');
  o.push({l:'Ir ao posto de saúde',s:d?'grátis · 4h de fila e consulta · sai curado(a)':'você está bem',dis:!d||!!p.busy,fn:()=>{if(p.turno)endShift(p,i,'saiu pro posto de saúde');p.doente=0;p.alergia=false;p.risco=0;hospital(p,i,240);toast(`${esc(p.name)} foi pro posto de saúde. Em 4h sai curado(a).`,i)}})}

// segurança: assalto em rua escura à noite; arrombamento de madrugada (cadeado, grade e alarme reduzem)
function segNoite(){const d=Math.floor(S.t/1440),h=hourOf(S.t);if(S.roubo===d||h<2||h>=4)return;S.roubo=d;
  const M=S.casa.moveis,vazia=!S.players.some(inHouse);let r=.05+(S.porta.aberta?.12:0)+(vazia?.04:0);
  if(M.includes('cadeado'))r*=.6;if(M.includes('grade'))r*=.5;if(M.includes('alarme'))r*=.35;if(vidaF()>=2)r*=1.3;
  if(Math.random()>=r)return;addAnimo(-8);
  if(M.includes('tv')&&Math.random()<.4){S.casa.moveis=M.filter(x=>x!=='tv');aviso('Arrombaram a casa de madrugada e levaram a <b>TV</b>! Cadeado, grades e alarme (loja do computador) diminuem o risco.','🚨',true);return}
  const v=Math.min(80,Math.max(0,Math.round(S.money*.1))),n=Math.min(2,S.casa.ref);S.money-=v;S.casa.ref-=n;
  aviso(`Entraram na casa de madrugada: levaram ${money(v)}${n?` e ${n} refeiç${n>1?'ões':'ão'}`:''}. Cadeado, grades e alarme diminuem o risco.`,'🚨',true)}
// assalto na rua: só de noite (mais à noitinha e de madrugada), maior em rua vazia e escura,
// menor com o parceiro junto, com gente passando, perto de lugar aberto e muito menor perto de segurança (mercado aberto e hospital)
const SEGS=()=>[...(isOpen('mercado')?[[LOJA.mercado.X0,LOJA.mercado.wy+16]]:[]),[HOSP.porta.x,HOSP.porta.y]];
function roubRisco(p,i){const h=hourOf(S.t),noite=h>=22||h<5;let v=noite?.07:.025;const f=[];
  const q=S.players[1-i],junto=!!q&&!q.bus&&Math.hypot(q.x-p.x,q.y-p.y)<70;if(junto){v*=.4;f.push('acompanhado(a)')}
  const gente=NPCS.filter(n=>Math.hypot(n.x-p.x,n.y-p.y)<160).length,vazia=!gente&&!junto;
  if(vazia){v*=1.7;f.push('rua vazia')}else if(gente>=2){v*=.6;f.push('rua movimentada')}
  if(Object.keys(PLACES).some(k=>{const P=PLACES[k];return (!P.need||P.need())&&isOpen(k)&&Math.hypot(P.x-p.x,P.y-p.y)<150})){v*=.5;f.push('perto de lugar aberto')}
  if(SEGS().some(([x,y])=>Math.hypot(x-p.x,y-p.y)<150)){v*=.15;f.push('perto de segurança')}
  v*=Math.max(.35,1-.15*cidF());if(veic(p)==='bike'){v*=.6;f.push('de bicicleta')}
  return {v,vazia,f}}
function assaltoTick(p,i){const h=hourOf(S.t),H=Math.floor(S.t/60),noite=h>=22||h<5,cedo=(h>=19&&h<22)||(h>=5&&h<6);
  if(!(noite||cedo)||p.bus||p.busy||!naRua(p)||veic(p)==='carro'||p.assH===H)return;p.assH=H;
  const r=roubRisco(p,i);p.rr=Math.round(r.v*1000)/10;
  if(r.v>=.05&&!p.warn.escuro){p.warn.escuro=1;toast(`${esc(p.name)}: rua ${r.vazia?'vazia e ':''}escura, risco de assalto. Andem juntos, perto de lugar aberto ou de segurança.`,i,true)}
  if(Math.random()>=r.v/diaK())return;const v=Math.min(80,Math.max(0,Math.round(S.money*.1)));S.money-=v;addAnimo(-6);S.stats.roubos=(S.stats.roubos||0)+1;
  aviso(`${esc(p.name)} foi assaltado(a) numa rua ${r.vazia?'vazia e ':''}escura: levaram ${money(v)}. À noite é melhor andar acompanhado(a), perto de lugar aberto ou de carro.`,'🥷',true)}
SPOTS.push({id:'horta',n:'Horta',x:-26,y:238},{id:'roupa',n:'Guarda-roupa',x:370,y:130},{id:'radio',get n(){return S.radio?'Rádio (tocando)':'Rádio'},x:168,y:214,need:()=>S.casa.moveis.includes('radio')});
// peças 3D: canteiros com plantas que crescem, cerca, convidados da festa e o LED do rádio
function etapa6Meshes(){const T=THREE,E=G.ex||(G.ex={});
  bx(-72,186,92,48,0,.03,'#8a6a4a',false);
  E.plantas=HORTA_XY.map(([x,y])=>{bx(x,y,24,36,0,.16,'#5a3a22');const g=new T.Group();g.position.set(wx(x+12),.16,wz(y+18));G.sc.add(g);
    for(let k=0;k<3;k++){const f=new T.Mesh(new T.ConeGeometry(.22,.6,6),mat('#4f9a3a',{flatShading:true}));f.position.set(0,.3,(k-1)*.55);g.add(f)}
    const fr=[];for(let k=0;k<3;k++){const m=new T.Mesh(new T.SphereGeometry(.12,8,6),mat('#e0402a'));m.position.set(.12,.45,(k-1)*.55);g.add(m);fr.push(m)}return {g,fr}});
  const cg=E.cerca=new T.Group();G.sc.add(cg);const prev=G.sc;G.sc=cg;
  try{const ma='#a07a4a';for(let x=-72;x<=20;x+=10){bx(x,184,2,2,0,.8,ma);if(x<-40||x>-14)bx(x,234,2,2,0,.8,ma)}for(let y=184;y<=234;y+=10){bx(-72,y,2,2,0,.8,ma);bx(20,y,2,2,0,.8,ma)}
    [.6,.3].forEach(a=>{bx(-72,184,94,2,a,.06,ma);bx(-72,234,32,2,a,.06,ma);bx(-12,234,34,2,a,.06,ma);[-72,20].forEach(x=>bx(x,184,2,52,a,.06,ma))})}finally{G.sc=prev}
  sign('HORTA','#4f8a3f','#fff',1.1,.3,wx(-26),1.1,wz(186)-.05);
  const fg=E.festa=new T.Group();G.sc.add(fg);E.conv=[[150,150,VIZ[0].look],[195,178,VIZ[1].look],[245,150,{shirt:'#f2b134',skin:'#c98d62',hair:'#222',sex:'m'}],[120,120,{shirt:'#b04ad0',skin:'#f1c7a0',hair:'#6b3b1e',sex:'f'}]].map(([x,y,L],k)=>{const c=makeChar(L,fg);c.g.position.set(wx(x),.1,wz(y));c.g.rotation.y=k*1.6;return c});
  for(let k=0;k<14;k++){const b=new T.Mesh(new T.SphereGeometry(.16,8,6),mat(['#e8573f','#ffd166','#22988a','#b04ad0'][k%4]));b.position.set(wx(60+k*24),2.1+Math.sin(k)*.15,wz(36));fg.add(b)}
  fg.visible=false}
function etapa6Draw(now){const E=G.ex;if(!E||!E.plantas)return;const H=S.horta;
  E.plantas.forEach((pl,k)=>{const c=H&&H.c[k];pl.g.visible=!!c;if(!c)return;const P=HORTA_P[c.k],pr=c.g>=P.dias;pl.g.scale.setScalar(.35+.65*Math.min(1,(c.g+.5)/P.dias));
    pl.fr.forEach(m=>{m.visible=pr;m.material=mat(P.c)})});
  E.cerca.visible=!!H?.cerca;
  const fOn=!!(S.festa&&S.t<S.festa.ate);E.festa.visible=fOn;if(fOn)E.conv.forEach((c,k)=>{c.g.position.y=.1+Math.abs(Math.sin(now/220+k))*.18;c.armL.rotation.x=-2.4+Math.sin(now/180+k)*.4;c.armR.rotation.x=-2.4+Math.cos(now/200+k)*.4});
  if(G.radioLed)G.radioLed.visible=!!S.radio&&!S.corte}

/* ===================== Etapa 7: cidade e social ===================== */
// calendário: o dia 1 do jogo é 15 de dezembro (o Natal e o Ano Novo chegam logo nos primeiros dias)
const CAL0=Date.UTC(2026,11,15),DSEM=['dom','seg','ter','qua','qui','sex','sáb'];
const dataDe=t=>new Date(CAL0+Math.floor(t/1440)*864e5);
const dataTxt=t=>{const d=dataDe(t);return `${DSEM[d.getUTCDay()]} ${d.getUTCDate()}/${String(d.getUTCMonth()+1).padStart(2,'0')}`};
const diaSem=t=>dataDe(t).getUTCDay();
const ehData=(t,dd,mm)=>{const d=dataDe(t);return d.getUTCDate()===dd&&d.getUTCMonth()===mm-1};
const natalTempo=t=>{const d=dataDe(t),m=d.getUTCMonth();return m===11||(m===0&&d.getUTCDate()<=6)};
const ehAniv=(i,t=S.t)=>{const a=(S.aniv||[])[i];return !!a&&ehData(t,a.d,a.m)};
const fogosAgora=()=>{const h=hourOf(S.t);return (ehData(S.t,31,12)&&h>=23.5)||(ehData(S.t,1,1)&&h<1.5)};
function datasDia(){const t=S.t,N=S.players.map(p=>esc(p.name));
  if(ehData(t,24,12))aviso('Véspera de Natal! Um presente do shopping hoje e amanhã vale muito mais.','🎄');
  if(ehData(t,25,12)){S.money+=100;S.casa.ref+=3;addAnimo(15);chime();aviso('Feliz Natal! A família mandou R$ 100 e uma ceia (+3 refeições). Ânimo +15.','🎄')}
  if(ehData(t,31,12))aviso('Último dia do ano! À meia-noite tem fogos no céu.','🎆');
  if(ehData(t,1,1)){S.money+=50;addAnimo(10);aviso('Feliz Ano Novo! Ânimo +10 e R$ 50 de presente da vizinhança.','🎆')}
  S.players.forEach((p,i)=>{if(ehAniv(i,t)){S.casa.ref+=2;addAnimo(10);chime();aviso(`Hoje é aniversário de <b>${N[i]}</b>! Bolo na geladeira (+2 refeições) e ânimo +10. Um presente de ${N[1-i]} hoje vale o triplo.`,'🎂')}})}
function presenteDa(p,i){const q=S.players[1-i],esp=ehAniv(1-i)||ehData(S.t,24,12)||ehData(S.t,25,12),v=esp?15:5;p.presente=Math.floor(S.t/1440);addAnimo(v);
  aviso(`${esc(p.name)} deu um presente pro(a) ${esc(q.name)}${ehAniv(1-i)?' no aniversário':esp?' de Natal':''}! Ânimo +${v}.`,'🎁')}

// feira de domingo: frutas baratas, pastel e caldo de cana
const feiraAberta=()=>diaSem(S.t)===0&&hourOf(S.t)>=7&&hourOf(S.t)<13;
// campinho: pelada com os vizinhos no fim de semana
const bolaAberta=()=>{const w=diaSem(S.t),h=hourOf(S.t);return (w===0||w===6)&&((h>=8&&h<11)||(h>=15&&h<18))};
SPOTS.push({id:'feira',n:'Feira de domingo',x:1470,y:346,need:()=>feiraAberta()},{id:'bola',n:'Campinho',x:369,y:432});
function feiraPanel(p,i,o,info,buy){const ab=feiraAberta();
  info.push(`Todo domingo, das 7h às 13h. Fruta fresca e barata, pastel e caldo de cana.${ab?'':` <b class="no">Fechada agora</b> · próxima: ${proxFeira()}.`}`);
  buy('Fruta na hora (banana e laranja)',4,()=>{eat(p,15);drink(p,10)},'+15 de fome e +10 de sede',!ab);
  buy('Sacola de frutas pra casa',12,()=>{S.casa.ref+=2;toast('Frutas na geladeira: +2 refeições.',i)},'+2 refeições (sai mais barato que marmita)',!ab);
  buy('Pastel de feira',7,()=>eat(p,30),'+30 de fome',!ab);
  buy('Caldo de cana',5,()=>{drink(p,35);addAnimo(2)},'+35 de sede e +2 de ânimo',!ab);
  return '🍉 Feira de domingo'}
function bolaPanel(p,i,o,info){const d=Math.floor(S.t/1440),ab=bolaAberta();
  info.push(`Pelada com os vizinhos no fim de semana: sábado e domingo, das 8h às 11h e das 15h às 18h. Cansa, mas anima e faz amizade.${veste(p)==='esporte'?' Com roupa esportiva, rende mais ânimo.':''}`);
  o.push({l:'Jogar bola (1h)',s:!ab?'a turma só joga no fim de semana (8h-11h e 15h-18h)':p.bola===d?'já jogou hoje':(p.energia??90)<25?'cansado(a) demais pra jogar':`ânimo +${veste(p)==='esporte'?12:8} · amizade +8 · cansa e dá fome e sede`,
    dis:!ab||p.bola===d||(p.energia??90)<25||!!p.busy,fn:()=>{p.x=368;p.y=470;setBusy(p,'bola',60)}});
  return '⚽ Campinho'}
function bolaFim(p,i){const d=Math.floor(S.t/1440),esp=veste(p)==='esporte',an=8+(esp?4:0);
  p.energia=Math.max(0,(p.energia??90)-15);p.fome=Math.max(0,p.fome-10);p.sede=Math.max(0,p.sede-15);addAnimo(an);for(const k in S.viz)S.viz[k].a=Math.min(100,S.viz[k].a+8);p.bola=d;
  let extra='';if(Math.random()<.12&&p.skills.fo<5){p.skills.fo++;extra=` E ainda ganhou fôlego: Força ${p.skills.fo}!`}
  if(S.players.every(q=>q.bola===d)&&S.stats.bolaD!==d){S.stats.bolaD=d;S.stats.bolaJ=(S.stats.bolaJ||0)+1}
  toast(`${esc(p.name)} jogou bola com os vizinhos! Ânimo +${an}, amizade +8. Bateu fome e sede.${extra}`,i)}
function proxFeira(){for(let k=0;k<8;k++){const t=S.t+k*1440;if(diaSem(t)===0)return k===0?'hoje':k===1?'amanhã':`dia ${dayOf(t)} (${dataTxt(t)})`}return ''}

// ranking online: quem chegou mais rápido ao Luxo (só entra quem escolher enviar)
const RANK={lista:null,err:'',busy:false,t:0,envio:''};
const rankTempo=ms=>new Promise((_,r)=>setTimeout(()=>r(new Error('tempo')),ms));
async function rankDb(){try{return SV.db||(window.claude&&window.claude.use&&await window.claude.use('db'))||null}catch(e){return null}}
async function rankLoad(){if(RANK.busy)return;RANK.busy=true;RANK.err='';RANK.t=performance.now();
  try{if(window.CDZ_RANK)RANK.lista=await Promise.race([window.CDZ_RANK.lista(),rankTempo(15000)]);
    else{const db=await rankDb();if(!db)throw new Error('sem conta');const q=await Promise.race([db.collection('ranking').orderBy('dias').limit(10).get(),rankTempo(10000)]);RANK.lista=q.docs.map(d=>d.data())}
    if(!Array.isArray(RANK.lista))RANK.lista=[]}
  catch(e){RANK.err='O ranking não respondeu agora. Tente de novo daqui a pouco.'}
  RANK.busy=false;renderPanels()}
async function rankSend(i){if(!S.luxoDia||RANK.envio)return;const e={nomes:S.players.map(p=>p.name).join(' e ').slice(0,40),dias:S.luxoDia,modo:S.mode==='amigos'?'amigos':'casal',at:Date.now()};RANK.envio='enviando…';renderPanels();
  try{if(window.CDZ_RANK){let id=null;try{id=localStorage.getItem('cdz3d-rankid');if(!id){id=Math.random().toString(36).slice(2,12);localStorage.setItem('cdz3d-rankid',id)}}catch(x){id=Math.random().toString(36).slice(2,12)}
      await Promise.race([window.CDZ_RANK.envia({...e,id}),rankTempo(15000)])}
    else{const db=await rankDb();let uid=SV.uid;if(!uid&&window.claude){const u=await window.claude.use('user');uid=u&&await u.id()}if(!db||!uid)throw new Error('sem conta');
      const ref=db.doc('ranking/'+uid),old=await Promise.race([ref.get(),rankTempo(10000)]);if(!old.exists||!(old.data().dias<=e.dias))await Promise.race([ref.set(e),rankTempo(10000)])}
    S.rankOk=S.luxoDia;RANK.envio='';RANK.lista=null;RANK.t=0;rankLoad();toast('Marca enviada pro ranking!',i)}
  catch(x){RANK.envio='';RANK.err='Não deu pra enviar agora. Tente de novo daqui a pouco.';renderPanels()}}
function rankPage(p,i,o,info){
  if(!RANK.lista&&!RANK.busy&&(!RANK.t||performance.now()-RANK.t>20000))rankLoad();
  info.push('🏆 Quem chegou mais rápido ao 💎 <b>Luxo</b> (menos dias de jogo).');
  if(RANK.lista)info.push('<div class="extr">'+(RANK.lista.map((r,k)=>`<div><span>${k+1}º</span><b>${esc(String(r.nomes||'?').slice(0,40))}</b><small>${Math.round(+r.dias)||'?'} dias · ${r.modo==='amigos'?'amigos':'casal'}</small></div>`).join('')||'<small>Ninguém entrou no ranking ainda. Sejam os primeiros!</small>')+'</div>');
  else if(RANK.busy)info.push('<small>Carregando o ranking…</small>');
  if(RANK.err)info.push(`<b class="no">${RANK.err}</b>`);
  if(S.luxoDia&&NET.role!=='guest'){info.push(`Vocês chegaram ao Luxo no <b>dia ${S.luxoDia}</b>. Se enviarem, os nomes <b>${esc(S.players.map(q=>q.name).join(' e '))}</b> e os dias aparecem pra todo mundo que abrir o ranking.`);
    o.push({l:S.rankOk?'Marca já enviada':'Enviar a nossa marca pro ranking',s:RANK.envio||(S.rankOk?`dia ${S.rankOk}`:'mostra os nomes da dupla e os dias pra todo mundo'),dis:!!S.rankOk||!!RANK.envio,fn:()=>rankSend(i)})}
  else if(!S.luxoDia)info.push('<small>Cheguem ao Luxo pra poder entrar no ranking.</small>');
  o.push({l:'Atualizar',s:'',dis:RANK.busy,fn:()=>{RANK.lista=null;RANK.t=0;rankLoad()}})}

// peças 3D: barracas da feira, campinho com a turma, decoração de Natal e fogos de Ano Novo
function etapa7Meshes(){const T=THREE,E=G.ex||(G.ex={});
  const fg=E.feira=new T.Group();G.sc.add(fg);const prev=G.sc;G.sc=fg;
  try{[[1420,'#e8573f',['#f2b134','#e0402a','#6fbf4a']],[1470,'#22988a',['#e8d33a','#f2a65a','#c94f2c']],[1520,'#b04ad0',['#f4efe6','#6fbf4a','#e8d33a']]].forEach(([x,c,fr])=>{
      bx(x-20,346,40,12,0,.6,'#8a5a3c');[[-22,344],[18,344],[-22,358],[18,358]].forEach(([a,y])=>bx(x+a,y,3,3,0,1.2,'#dddddd'));bx(x-25,340,50,22,1.2,.08,c);
      fr.forEach((f,k)=>{for(let j=0;j<3;j++){const m=new T.Mesh(new T.SphereGeometry(.12,8,6),mat(f));m.position.set(wx(x-14+k*12+j*3),.7,wz(349+j*2));fg.add(m)}})})}finally{G.sc=prev}
  const sf=sign('FEIRA DE DOMINGO','#2f7a3e','#ffd166',2.6,.36,wx(1470),1.75,wz(362)+.05);G.sc.remove(sf);fg.add(sf);
  E.feiraV=[1420,1470,1520].map((x,k)=>{const c=makeChar(STAFF_LOOK[k+2],fg);c.g.position.set(wx(x),.07,wz(340));c.g.rotation.y=0;return c});fg.visible=false;
  // campinho
  bx(322,440,92,112,0,.035,'#5fae4a',false);[[322,440,92,2],[322,550,92,2],[322,440,2,112],[412,440,2,112],[322,495,92,1.5]].forEach(r=>bx(...r,.04,.01,'#f4f4f4',false));
  [[352,440],[352,548]].forEach(([x,y])=>{bx(x,y,2,4,0,.9,'#f4f4f4');bx(x+30,y,2,4,0,.9,'#f4f4f4');bx(x,y,32,4,.9,.08,'#f4f4f4')});
  sign('CAMPINHO','#2f7a3e','#fff',1.6,.3,wx(368),1.1,wz(438));
  const bg=E.bola=new T.Group();G.sc.add(bg);E.bolaP=[0,1,2,3].map(k=>{const c=makeChar(k<2?VIZ[k].look:STAFF_LOOK[k],bg);return c});
  E.ball=new T.Mesh(new T.SphereGeometry(.14,10,8),mat('#f4f4f4'));bg.add(E.ball);bg.visible=false;
  // Natal: árvore em casa, árvore grande na praça e luzinhas na frente da casa
  const ng=E.natal=new T.Group();G.sc.add(ng);E.luzes=[];
  const arvore=(x,y,s)=>{const t=new T.Mesh(new T.CylinderGeometry(.08*s,.1*s,.4*s,8),mat('#7a5236'));t.position.set(wx(x),.2*s,wz(y));ng.add(t);
    for(let k=0;k<3;k++){const c=new T.Mesh(new T.ConeGeometry((.75-k*.2)*s,.8*s,10),mat('#2f7a3e',{flatShading:true}));c.position.set(wx(x),(.6+k*.45)*s,wz(y));ng.add(c)}
    const st=new T.Mesh(new T.OctahedronGeometry(.15*s,0),new T.MeshStandardMaterial({color:'#ffd166',emissive:'#ffd166',emissiveIntensity:.8}));st.position.set(wx(x),1.75*s,wz(y));ng.add(st);
    for(let k=0;k<8;k++){const a=k*2.3,r=(.6-k*.05)*s,m=new T.MeshStandardMaterial({color:['#ff4040','#ffd166','#40a0ff','#ffffff'][k%4],emissive:['#ff4040','#ffd166','#40a0ff','#ffffff'][k%4],emissiveIntensity:1});
      const b=new T.Mesh(new T.SphereGeometry(.06*s,6,5),m);b.position.set(wx(x)+Math.cos(a)*r,(.55+k*.13)*s,wz(y)+Math.sin(a)*r);ng.add(b);E.luzes.push(m)}};
  arvore(44,226,1);arvore(1605,470,2.2);
  for(let x=40;x<396;x+=12){if(x>196&&x<254)continue;const m=new T.MeshStandardMaterial({color:['#ff4040','#ffd166','#40ff80','#40a0ff'][(x/12|0)%4],emissive:['#ff4040','#ffd166','#40ff80','#40a0ff'][(x/12|0)%4],emissiveIntensity:1});
    const b=new T.Mesh(new T.SphereGeometry(.07,6,5),m);b.position.set(wx(x),1.95,wz(251));ng.add(b);E.luzes.push(m)}
  ng.visible=false;
  // fogos: explosões de pontinhos coloridos no céu
  E.fogos=[0,1,2,3,4].map(k=>{const n=40,pos=new Float32Array(n*3),dir=[];for(let j=0;j<n;j++){const a=Math.random()*Math.PI*2,b=Math.random()*Math.PI-Math.PI/2;dir.push([Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)])}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));const m=new T.Points(g,new T.PointsMaterial({color:['#ff5a5a','#ffd166','#5ad1ff','#b96bff','#7dff8a'][k],size:.75,transparent:true,depthWrite:false}));
    m.visible=false;G.sc.add(m);return {m,dir,t:k*.37}})}
function etapa7Draw(dt,now){const E=G.ex;if(!E||!E.feira)return;
  E.feira.visible=feiraAberta();if(E.feira.visible)E.feiraV.forEach((c,k)=>{c.armR.rotation.x=-.6+Math.sin(now/300+k)*.5});
  const bo=bolaAberta();E.bola.visible=bo;
  if(bo){const t=now/1000;E.bolaP.forEach((c,k)=>{const a=t*(.7+k*.13)+k*1.6,x=368+Math.cos(a)*30,y=496+Math.sin(a*1.3)*40;c.g.position.set(wx(x),.07,wz(y));c.g.rotation.y=a+Math.PI/2;
      const sw=Math.sin(t*12+k)*.7;c.legL.rotation.x=sw;c.legR.rotation.x=-sw;c.armL.rotation.x=-sw*.6;c.armR.rotation.x=sw*.6});
    const b=E.bolaP[Math.floor(now/1500)%4].g.position;E.ball.position.set(b.x+.4,.14+Math.abs(Math.sin(now/180))*.3,b.z+.3)}
  const nt=natalTempo(S.t);E.natal.visible=nt;if(nt){const on=Math.floor(now/450)%2;E.luzes.forEach((m,k)=>m.emissiveIntensity=(k%2===on)?1.4:.2)}
  const fo=fogosAgora();E.fogos.forEach((f,k)=>{f.m.visible=fo;if(!fo)return;f.t+=dt;if(f.t>1.8||!f.c){f.t=f.c?0:f.t;const P=S.players[k%2];f.c=[wx(P.x)+(Math.random()-.5)*12,4.5+Math.random()*2.5,wz(P.y)-2-Math.random()*5]}const a=f.m.geometry.attributes.position,r=f.t*3.2;f.dir.forEach((d,j)=>{a.array[j*3]=f.c[0]+d[0]*r;a.array[j*3+1]=f.c[1]+d[1]*r-f.t*f.t*.8;a.array[j*3+2]=f.c[2]+d[2]*r});a.needsUpdate=true;f.m.material.opacity=Math.max(0,1-f.t/1.8)})}

/* ---------- interação entre os dois: abraço, beijo, conversa, dança ---------- */
function parPanel(p,i,o,info){const q=S.players[1-i],nq=esc(q.name),casal=S.mode==='casal',cd=S.parCd||(S.parCd={}),livre=!q.busy||LEVANTA.has(q.busy.k);
  const gesto=(k,seg)=>{const ate=Date.now()+seg*1000;p.gesto={k,ate};q.gesto={k,ate}};
  const op=(k,l,an,seg,msg,extra)=>{const pronto=!(cd[k]>S.t);o.push({l,s:!livre?`${nq} está ocupado(a) agora`:pronto?`ânimo +${an}${extra?' · '+extra:''}`:'agora só pelo carinho (ânimo de novo daqui a pouco)',dis:!livre,
    fn:()=>{if(q.busy&&LEVANTA.has(q.busy.k))finish(q,1-i,true);gesto(k,seg);if(pronto){cd[k]=S.t+180;addAnimo(an);if(casal)S.rel.carinho=Math.floor(S.t/1440)}UI.pan[i]=null;UI.pan[1-i]=null;toast(msg,-1)}})};
  info.push(casal?`Um momento com ${nq}. Cada carinho dá ânimo (uma vez a cada 3 horas do jogo).`:`Um momento com ${nq}. Cada um dá ânimo (uma vez a cada 3 horas do jogo).`);
  if(casal){op('abraco','🤗 Abraçar',3,2.5,`${esc(p.name)} deu um abraço apertado em ${nq}.`);
    op('beijo','💋 Dar um beijo',4,2,`${esc(p.name)} deu um beijo em ${nq}. 💕`);
    op('danca','💃 Dançar juntos',6,8,`${esc(p.name)} e ${nq} dançaram juntinhos${S.radio&&inHouse(p)?' ao som do rádio':''}.`,'mais com o rádio ligado');
    op('elogio','🌹 Fazer um elogio',2,1.5,`${esc(p.name)} elogiou ${nq}: <q>Você tá lindo(a) hoje!</q>`)}
  else{op('toca','✋ Toca aqui!',2,1.5,`${esc(p.name)} e ${nq} bateram as mãos: toca aqui!`);
    op('abraco','🤗 Abraço de amigo',3,2.5,`${esc(p.name)} deu um abraço em ${nq}.`);
    op('danca','🕺 Dancinha da vitória',5,6,`${esc(p.name)} e ${nq} fizeram a dancinha da vitória.`)}
  {const pronto=!(cd.papo>S.t);o.push({l:'💬 Conversar um pouco (20 min)',s:!livre||q.busy?`${nq} está ocupado(a) agora`:pronto?'ânimo +5 · os dois param 20 min':'conversaram há pouco',dis:!livre||!!q.busy||!pronto,
    fn:()=>{cd.papo=S.t+240;addAnimo(5);setBusy(p,'casal',20);setBusy(q,'casal',20);gesto('papo',4);UI.pan[i]=null;UI.pan[1-i]=null;toast(`${esc(p.name)} e ${nq} pararam pra conversar.`,-1)}})}
  return casal?`💕 ${nq}`:`🤝 ${nq}`}

/* ---------- Keko Burguer viva: funcionários andando, clientes sentados e comer na mesa ---------- */
const KEKO_NPC_SEATS=[0,3,6];  // bancos que os clientes da casa ocupam; os outros ficam pra vocês
function sentar(p,i,fn,oque){const ocup=new Set(S.players.filter(q=>q!==p&&q.busy?.k==='comer').map(q=>q.busy.seat));
  const seats=kekoSeats(),livre=seats.map((s,k)=>k).filter(k=>!KEKO_NPC_SEATS.includes(k)&&!ocup.has(k));
  fn();if(!livre.length){toast(`Todas as mesas cheias: ${esc(p.name)} comeu em pé mesmo.`,i);return}
  const k=livre.sort((a,b)=>Math.hypot(seats[a][0]-p.x,seats[a][1]-p.y)-Math.hypot(seats[b][0]-p.x,seats[b][1]-p.y))[0];
  p.x=seats[k][0];p.y=seats[k][1];UI.pan[i]=null;setBusy(p,'comer',20,{seat:k});toast(`${esc(p.name)} sentou pra comer ${oque}. (Andar levanta.)`,i)}
function kekoMeshes(){const E=G.ex||(G.ex={}),g=E.keko=new THREE.Group();G.sc.add(g);
  E.kekoCooks=[STAFF_LOOK[1],STAFF_LOOK[3]].map(l=>makeChar({...l,shirt:'#c0392b'},g));
  E.kekoCaixa=makeChar({...STAFF_LOOK[0],shirt:'#c0392b'},g);E.kekoCaixa.g.position.set(wx(SX(1160)),.07,wz(120));
  E.kekoGarcom=makeChar({...STAFF_LOOK[4],shirt:'#111114'},g);
  const seats=kekoSeats();E.kekoCli=KEKO_NPC_SEATS.map((k,j)=>{const c=makeChar(STAFF_LOOK[(j+2)%6],g),[x,y]=seats[k],tx=k%2?x-26:x+26;
    c.g.position.set(wx(x),.38,wz(y));c.g.rotation.y=Math.atan2(wx(tx)-wx(x),0);c.legL.rotation.x=c.legR.rotation.x=-1.45;return c});
  // chapéu de cozinheiro
  E.kekoCooks.forEach(c=>{const h=new THREE.Mesh(new THREE.CylinderGeometry(.26,.22,.34,12),mat('#ffffff'));h.position.y=1.72;c.g.add(h)});
  // Keko Pizzas: pizzaiolo no forno, garçom no salão e clientes nas mesas
  const gp=E.pizz=new THREE.Group();G.sc.add(gp);
  E.pizzaiolo=makeChar({...STAFF_LOOK[5],shirt:'#ffffff'},gp);E.pizzaiolo.g.position.set(wx(SX(1302)),.07,wz(506));E.pizzaiolo.g.rotation.y=0;
  {const h=new THREE.Mesh(new THREE.CylinderGeometry(.26,.22,.34,12),mat('#ffffff'));h.position.y=1.72;E.pizzaiolo.g.add(h)}
  E.pizzGarcom=makeChar({...STAFF_LOOK[2],shirt:'#2f7a3e'},gp);
  const ps=pizzSeats();E.pizzCli=PIZZ_NPC_SEATS.map((k,j)=>{const c=makeChar(STAFF_LOOK[(j+1)%6],gp),[x,y]=ps[k],tx=k%2?x-26:x+26;
    c.g.position.set(wx(x),.38,wz(y));c.g.rotation.y=Math.atan2(wx(tx)-wx(x),0);c.legL.rotation.x=c.legR.rotation.x=-1.45;return c})}
function pizzDraw(now){const E=G.ex;if(!E||!E.pizz)return;const ab=isOpen('pizz');E.pizz.visible=ab;if(G.kv?.p?.boca)G.kv.p.boca.material.emissiveIntensity=ab?.6+Math.sin(now/90)*.25:.1;if(!ab)return;const t=now/1000;
  {const c=E.pizzaiolo;c.armR.rotation.x=-1.1+Math.sin(t*6)*.35;c.armL.rotation.x=-1+Math.cos(t*5)*.2}
  {const P=[[1030,440],[1070,388],[1128,440],[1200,388],[1262,440],[1165,438]].map(([x,y])=>[SX(x),y]),n=P.length,u=(t*.1)%1*n,k=Math.floor(u),f=u-k,a=P[k],b=P[(k+1)%n];
   const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,c=E.pizzGarcom;c.g.position.set(wx(x),.07,wz(y));c.g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);
   const sw=Math.sin(t*10)*.55;c.legL.rotation.x=sw;c.legR.rotation.x=-sw;c.armL.rotation.x=-1.3;c.armR.rotation.x=-sw*.6}
  E.pizzCli.forEach((c,k)=>{c.armR.rotation.x=-1+Math.sin(t*3+k*2)*.45})}
function hospMeshes(){const T=THREE,[x,y,w,d]=HOSP.r;
  bx(x,y,w,d,0,.08,'#eef3f6',false);bx(825,362,40,30,0,.06,'#d9dde3',false);
  [[790,392,35,8],[865,392,35,8],[790,392,8,160],[892,392,8,160],[790,544,110,8]].forEach(([a,b,c,e])=>{bx(a,b,c,e,0,1.3,'#f7f9fb');bx(a,b,c,e,1.05,.14,'#e2574c')});
  bx(858,414,34,12,.08,.9,'#9fc4d8');bx(856,412,38,16,.98,.05,'#f4f4f4');
  // cruz vermelha e placa
  sign('HOSPITAL','#f7f9fb','#c0392b',2.4,.5,wx(845),2.05,wz(392)-.05);
  {const g=new T.Group();[[.5,.16],[.16,.5]].forEach(([a,b])=>{const m=new T.Mesh(new T.BoxGeometry(a,b,.06),new T.MeshStandardMaterial({color:'#e8413a',emissive:'#e8413a',emissiveIntensity:.5}));g.add(m)});g.position.set(wx(845),2.7,wz(392)-.06);G.sc.add(g)}
  // leitos
  HOSP.leitos.forEach(([a,b])=>{bx(a-11,b-26,22,46,.08,.5,'#c7ced6');bx(a-10,b-25,20,44,.58,.1,'#ffffff');bx(a-9,b-25,18,9,.68,.12,'#e8eef2');bx(a+11,b-24,3,3,.08,1.4,'#9aa3ad')});
  // enfermeira e médico
  const nf=makeChar({shirt:'#7fc7b0',skin:'#c98d62',hair:'#1c1410',sex:'f'});nf.g.position.set(wx(875),.07,wz(430));nf.g.rotation.y=0;
  const md=makeChar({shirt:'#f4f4f4',skin:'#f1c7a0',hair:'#6b4a2a',sex:'m'});md.g.position.set(wx(830),.07,wz(480));G.hospNpc=[nf,md]}
function kekoDraw(now){
  if(G.hospNpc){const t=now/1000,m=G.hospNpc[1];m.g.position.x=wx(815+(Math.sin(t*.4)*.5+.5)*60);m.g.rotation.y=Math.cos(t*.4)>0?Math.PI/2:-Math.PI/2;const sw=Math.sin(t*8)*.5;m.legL.rotation.x=sw;m.legR.rotation.x=-sw;G.hospNpc[0].armR.rotation.x=-.5+Math.sin(t*2)*.3}const E=G.ex;if(!E||!E.keko)return;const ab=isOpen('hamb');E.keko.visible=ab;
  if(G.kekoGate)G.kekoGate.visible=true;if(!ab)return;const t=now/1000;
  E.kekoCooks.forEach((c,k)=>{const a=t*.35+k*2.1,x=SX(1050)+(Math.sin(a)*.5+.5)*240,y=104+k*14,dx=Math.cos(a);
    c.g.position.set(wx(x),.07,wz(y));c.g.rotation.y=dx>0?Math.PI/2:-Math.PI/2;const sw=Math.sin(t*9+k)*.55*Math.min(1,Math.abs(dx)*3);c.legL.rotation.x=sw;c.legR.rotation.x=-sw;c.armR.rotation.x=-.6+Math.sin(t*5+k)*.3});
  {const c=E.kekoCaixa;c.armR.rotation.x=-.6+Math.sin(t*2.4)*.35;c.g.rotation.y=Math.sin(t*.5)*.3}
  {const P=[[1060,160],[1210,165],[1290,220],[1170,222],[1050,224],[1000,170]].map(([x,y])=>[SX(x),y]),n=P.length,u=(t*.12)%1*n,k=Math.floor(u),f=u-k,a=P[k],b=P[(k+1)%n];
   const x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,c=E.kekoGarcom;c.g.position.set(wx(x),.07,wz(y));c.g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);
   const sw=Math.sin(t*10)*.55;c.legL.rotation.x=sw;c.legR.rotation.x=-sw;c.armL.rotation.x=-1.3;c.armR.rotation.x=-sw*.6}
  E.kekoCli.forEach((c,k)=>{c.armR.rotation.x=-1+Math.sin(t*3+k*2)*.45})}

/* ---------- dificuldade: contas, aluguel e surpresas ---------- */
function newMonth(){
  const r=S.rent,m=r.paid,old=r.val;
  r.val=S.city>=2?Math.round(r.val*1.08/10)*10:Math.round(700*Math.pow(1.08,m)/10)*10;
  const nova=Math.round(150*Math.pow(1.1,m-1)*(S.city>=2?1.5:1));
  S.contas=S.contas&&!S.contas.pago?{val:S.contas.val+nova,due:r.due,pago:false}:{val:nova,due:r.due,pago:false};
  toast(`Novo mês: o aluguel subiu de ${money(old)} para ${money(r.val)}, e chegaram as contas de luz, água e internet: ${money(S.contas.val)}. Tudo vence no dia ${r.due/1440}.`,-1,true);
}
function payTimer(){return 20}
function pickSurprise(){
  const ps=S.players,emp=ps.map((p,i)=>i).filter(i=>ps[i].job&&!ps[i].trial&&!ps[i].turno);
  const pool=['conserto','bico'];if(emp.length)pool.push('demissao');
  const id=pool[Math.floor(Math.random()*pool.length)];
  const v=id==='demissao'?emp[Math.floor(Math.random()*emp.length)]:id==='bico'?(ps[0].busy?1:ps[1].busy?0:Math.floor(Math.random()*2)):0;
  return [id,v];
}
function checkLife(){
  const V=S.vis;
  if(!V.next)scheduleVisit();
  if(!V.told&&S.t>=V.next.t-1440){V.told=true;const d=VIS[V.next.tipo],N=S.players.map(p=>esc(p.name));
    toast(`Mensagem: ${d.n(N)} vem visitar no dia ${dayOf(V.next.t)} às ${hourOf(V.next.t)}h. Estejam os dois em casa e caprichem na casa!`,-1)}
  if(S.t>=V.next.t){V.cur={tipo:V.next.tipo,home:S.players.map(atHome)};openEv('visita',0);return true}
  if(S.rent.paid>=1){
    if(!S.surp)S.surp={next:S.t+1440*RITMO.surpresaDias*(1+Math.random()*.8)};
    if(S.t>=S.surp.next){S.surp.next=S.t+1440*RITMO.surpresaDias*(1.2+Math.random());const [id,v]=pickSurprise();openEv(id,v,payTimer());return true}
  }
  return false;
}
/* ---------- metas ---------- */
const GOALS=[
  {id:'aluguel1',n:'Primeiro mês pago',d:'Paguem o primeiro aluguel.',max:1,v:()=>S.rent.paid,rw:'R$ 100',give:()=>{S.money+=100}},
  {id:'pedido1',n:'Primeiro pedido',d:'Entreguem um pedido ao motoboy na Keko Burguer - Hamburgueria ou na Keko Pizzas.',max:1,v:()=>S.stats.ped,rw:'R$ 30',give:()=>{S.money+=30}},
  {id:'empregados',n:'Os dois empregados',d:'Cada um com um emprego ao mesmo tempo.',max:2,v:()=>S.players.filter(p=>p.job&&!p.trial).length,rw:'R$ 50 e +10 de ânimo',give:()=>{S.money+=50;addAnimo(10)}},
  {id:'geladeira',n:'Geladeira cheia',d:'Tenham 8 refeições prontas ao mesmo tempo.',max:8,v:()=>S.casa.ref,rw:'2 pacotes de ingredientes',give:()=>{S.casa.ingr+=2}},
  {id:'cursos',n:'De volta aos estudos',d:'Terminem 3 cursos no computador.',max:3,v:()=>S.stats.cursos,rw:'R$ 60',give:()=>{S.money+=60}},
  {id:'visitaOk',n:'Visita sem crítica',d:'Recebam uma visita que vá embora sem reclamar.',max:1,v:()=>S.stats.visOk,rw:'vasos de plantas de presente',give:()=>{if(!S.casa.moveis.includes('plantas'))S.casa.moveis.push('plantas');else S.money+=45}},
  {id:'contas',n:'Contas em dia',d:'Paguem luz, água e internet antes de vencer.',max:1,v:()=>S.stats.contas,rw:'R$ 50',give:()=>{S.money+=50}},
  {id:'casa80',n:'Casa nota 80+',d:'Móveis bons e casa limpa.',max:80,v:()=>casaNota(),rw:'R$ 150',give:()=>{S.money+=150}},
  {id:'pedido20',n:'Máquina de lanches',d:'Entreguem 20 pedidos no total.',max:20,v:()=>S.stats.ped,rw:'Cozinha +1 pros dois',give:()=>S.players.forEach(p=>p.skills.co=Math.min(5,p.skills.co+1))},
  {id:'junta3k',n:'Meta da dupla: R$ 3.000 juntos',d:'Juntem R$ 3.000 somando a conta da casa e a poupança.',max:3000,v:()=>S.money+(S.banco?.poup||0),rw:'R$ 150 e +10 de ânimo pros dois',give:()=>{S.money+=150;addAnimo(10)}},
  {id:'festa1',n:'Meta da dupla: casa cheia',d:'Deem uma festa em casa.',max:1,v:()=>S.stats.festa||0,rw:'+1 de Atendimento pros dois',give:()=>S.players.forEach(p=>p.skills.at=Math.min(5,p.skills.at+1))},
  {id:'bola2',n:'Meta da dupla: time do bairro',d:'Joguem bola os dois no mesmo dia, 2 vezes.',max:2,v:()=>S.stats.bolaJ||0,rw:'+1 de Força pros dois',give:()=>S.players.forEach(p=>p.skills.fo=Math.min(5,p.skills.fo+1))},
  {id:'colheita5',n:'Meta da dupla: horta caprichada',d:'Colham 5 canteiros na horta.',max:5,v:()=>S.stats.colheita||0,rw:'3 pacotes de ingredientes',give:()=>{S.casa.ingr+=3}},
  {id:'negocio',n:'Meta da dupla: os patrões',d:'Abram a Lanchonete da Dupla.',max:1,v:()=>S.neg?1:0,rw:'R$ 300',give:()=>{S.money+=300}},
  {id:'promo',n:'Primeira promoção',d:'Ganhem uma promoção na Keko (de atendente pra chapeiro ou pizzaiolo).',max:1,v:()=>S.players.some(p=>p.nivel.b+p.nivel.p>0)?1:0,rw:'R$ 200',give:()=>{S.money+=200}}
];
function checkGoals(){
  if(S.screen!=='game'||!S.goals||S.ev)return;
  for(const g of GOALS){if(S.goals[g.id]||g.v()<g.max)continue;
    S.goals[g.id]=1;g.give();chime();toast(`Meta concluída: <b>${g.n}</b>! Recompensa: ${g.rw}.`,-1);return}
}
let goalsKey='';
function renderGoals(){
  if(!S.goals)return;const done=GOALS.filter(g=>S.goals[g.id]).length;
  const html=GOALS.map(g=>{const ok=!!S.goals[g.id],v=Math.min(g.max,Math.max(0,g.v()));
    return `<div class="goal ${ok?'done':''}"><b>${g.n}</b><span>${g.d}</span><i><u style="width:${ok?100:v/g.max*100}%"></u></i><small>${ok?g.max:Math.floor(v)} de ${g.max} · Recompensa: ${g.rw}</small></div>`}).join('');
  if(html!==goalsKey){goalsKey=html;$('goalList').innerHTML=html;$('goalSum').textContent=`Metas: ${done} de ${GOALS.length} concluídas`}
}

/* ---------- sequência de dias e presente por voltar (salvo só neste navegador) ---------- */
const DAILY={streak:1,best:1,pending:null,saved:false,s:{}};
const dayStr=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dailyReward=n=>{const k=Math.min(n,7);return {money:15+15*k,ref:1+Math.floor(k/3),ingr:k>=7?1:0}};
const rewardTxt=r=>`${money(r.money)} + ${r.ref} refeiç${r.ref>1?'ões':'ão'}${r.ingr?' + 1 pacote de ingredientes':''}`;
function saveDaily(){try{localStorage.setItem('cdz3d-streak',JSON.stringify(DAILY.s));DAILY.saved=true}catch(e){DAILY.saved=false}}
function loadDaily(){
  let s={};try{s=JSON.parse(localStorage.getItem('cdz3d-streak')||'{}')||{}}catch(e){s={}}
  const now=new Date(),t=dayStr(now),y=new Date(now);y.setDate(y.getDate()-1);
  if(s.last!==t){s.streak=s.last===dayStr(y)?(s.streak||0)+1:1;s.last=t}
  s.best=Math.max(s.best||0,s.streak);DAILY.s=s;DAILY.streak=s.streak;DAILY.best=s.best;
  DAILY.pending=s.claimed!==t?dailyReward(s.streak):null;
  saveDaily();renderDaily();
}
function claimDaily(){
  if(!DAILY.pending||S.screen!=='game'||!S.players||S.ev)return;
  const r=DAILY.pending;S.money+=r.money;S.casa.ref+=r.ref;S.casa.ingr+=r.ingr;
  DAILY.pending=null;DAILY.s.claimed=dayStr(new Date());saveDaily();renderDaily();chime();
  toast(`Presente por voltar hoje (${DAILY.streak} ${DAILY.streak>1?'dias seguidos':'dia'}): <b>${rewardTxt(r)}</b>!`,-1);hud(true);
}
function renderDaily(){
  const n=DAILY.streak,next=dailyReward(n+1);
  $('streak').textContent=`Sequência: ${n} ${n>1?'dias seguidos':'dia'}`;
  $('daily').innerHTML=`<b class="big2">Sequência: ${n} ${n>1?'dias seguidos':'dia'}</b>`+
    (DAILY.pending?`<span>Presente de hoje: <b>${rewardTxt(DAILY.pending)}</b>. Entra na casa assim que a partida começar.</span>`
      :`<span>O presente de hoje já foi pego. Volte amanhã pra manter a sequência e ganhar <b>${rewardTxt(next)}</b>.</span>`)+
    `<small>Quanto mais dias seguidos, maior o presente (até o 7º dia). Recorde: ${DAILY.best} ${DAILY.best>1?'dias':'dia'}. ${DAILY.saved?'A sequência fica salva só neste navegador: em outro navegador ou aparelho ela começa do zero.':'Este navegador não deixou salvar, então a sequência não vai ser lembrada.'}</small>`;
}

/* ---------- relacionamento que evolui ---------- */
const REL={casal:['Namorando','Noivos','Casados','Casados, com bebê'],amigos:['Amigos','Sócios: 1 food truck','Sócios: 2 food trucks']};
const relTxt=()=>REL[S.mode][Math.min(S.rel.stage,REL[S.mode].length-1)];
function reqOpt(o,l,price,reqs,ok,fn){
  const miss=reqs.filter(([c])=>!c).map(([,t])=>t);if(S.money<price)miss.unshift(`faltam ${money(price-S.money)}`);
  o.push({l:`${l} · ${money(price)}`,s:miss.length?'Falta: '+miss.join(' · '):ok,dis:miss.length>0,fn:()=>{S.money-=price;fn()}});
}
function relPanel(p,i,o,info){
  const r=S.rel,casal=S.mode==='casal',m=S.rent.paid,dia=Math.floor(S.t/1440),q=S.players[1-i],nq=esc(q.name);
  info.push(`Relação: <b>${relTxt()}</b>.${dia-Math.max(0,r.juntos)>=2?' Faz tempo que vocês não param um pouco juntos: isso esfria a relação.':''}`);
  const livre=atHome(q)&&!q.busy;
  o.push({l:casal?'Passar um tempo juntos':'Resenha em casa (videogame e conversa)',s:r.juntos===dia?'já fizeram hoje':livre?'1h pros dois · +10 de ânimo':`${nq} precisa estar em casa e livre`,
    dis:r.juntos===dia||!livre,fn:()=>{r.juntos=dia;setBusy(p,'juntos',60);setBusy(q,'juntos',60);UI.pan[1-i]=null;addAnimo(10);toast(casal?'Uma hora só dos dois. O dia ficou mais leve.':'Uma partida, umas risadas. A amizade agradece.',i)}});
  if(casal){
    if(r.stage===0)reqOpt(o,'Pedir em casamento (alianças)',400,[[m>=1,'pagar o 1º aluguel'],[S.animo>=60,'ânimo 60+']],'vira noivado',()=>{r.stage=1;r.since=m;openEv('noivado',i)});
    if(r.stage===1)reqOpt(o,'Casar (festa simples)',1200,[[m>=r.since+1,'um mês de noivado'],[S.animo>=65,'ânimo 65+']],'casamento · visitas da família ficam mais exigentes',()=>{r.stage=2;r.since=m;openEv('casamento',i)});
    if(r.stage===2)reqOpt(o,'Ter um bebê (enxoval)',800,[[m>=r.since+1,'um mês de casados'],[casaNota()>=60,'casa nota 60+']],'novo membro: custa R$ 20 por dia e precisa de cuidado',()=>{r.stage=3;S.bebe={cuid:100};openEv('bebe',i)});
  }else{
    if(r.stage===0)reqOpt(o,'Abrir um food truck juntos',1500,[[S.stats.ped>=10,`entregar 10 pedidos (${S.stats.ped}/10)`],[S.animo>=55,'ânimo 55+']],'viram sócios · lucro todo dia, maior com ânimo alto',()=>{r.stage=1;r.since=m;openEv('socios',i)});
    if(r.stage===1)reqOpt(o,'Comprar o segundo food truck',3000,[[m>=r.since+1,'um mês de sociedade']],'dobra o lucro diário',()=>{r.stage=2;openEv('truck2',i)});
  }
}
function newDay(){
  const r=S.rel,dia=Math.floor(S.t/1440);
  hortaDia();S.players.forEach(p=>{p.warn.escuro=0});
  cidAdd(S.animo>=70?2:1);setTimeout(()=>saveNow(true),0);
  dayResumo();
  if(S.pet){const P=S.pet;if(P.fome<=0){addAnimo(-5);toast(`${PETS[P.k].ic} ${esc(P.nome)} passou fome e está tristinho (-5 de ânimo). Deem ração no pote de casa.`,-1,true)}
    else if(P.feliz>=50){addAnimo(3);toast(`${PETS[P.k].ic} ${esc(P.nome)} acordou feliz e animou a casa (+3 de ânimo).`,-1)}}
  S.clima.hoje=S.clima.amanha;S.clima.amanha=Math.random()<.35;
  if(S.clima.hoje){const sem=S.players.filter(p=>!p.guarda).map(p=>esc(p.name));
    toast(`Amanheceu chovendo! As ruas ficam mais lentas e quem for trabalhar sem guarda-chuva chega molhado. ${sem.length?sem.join(' e ')+(sem.length>1?' estão sem.':' está sem.'):'Os dois têm guarda-chuva.'}`,-1,true)}
  else if(S.clima.amanha)toast('Previsão: chuva amanhã. Bom momento pra comprar guarda-chuva no mercado ou no shopping.',-1);
  if(S.bebe){S.money-=20;toast('Fraldas, leite e pomada do bebê: -R$ 20 hoje.',-1)}
  vizDia();bancoDia();negDia();saudeDia();datasDia();if(dia>0&&dia%7===0)vivaSemana();vivaDia();
  {const nc=S.players.filter(p=>p.carro).length;if(nc){S.money-=12*nc;toast(`Gasolina e manutenção do carro: -${money(12*nc)} hoje.`,-1)}}
  if(S.mode==='amigos'&&r.stage>=1){const v=Math.round(r.stage*(S.animo*.9+20)*(S.city>=2?1.5:1))-30*r.stage;S.money+=v;S.earned+=Math.max(0,v);
    toast(`Food truck${r.stage>1?'s':''} da dupla: ${v>=0?'lucro':'prejuízo'} de ${money(Math.abs(v))} ontem${S.animo<40?' (sócios brigados vendem menos)':''}.`,-1,v<0)}
  if(dia-Math.max(0,r.juntos)>=3){addAnimo(-8);toast(S.mode==='casal'?'Três dias sem um tempo a dois. A relação está esfriando (-8 de ânimo). Usem o sofá de casa.':'Três dias sem resenha. Os dois andam se estranhando (-8 de ânimo). Usem o sofá de casa.',-1,true)}
}

/* ---------- fases de vida: pobre → classe média → rico → luxo ----------
   cada fase muda a casa, os móveis, a roupa e o bairro; rico e luxo são em outra cidade */
const VIDA=[
  {n:'Pobre',ic:'🏚️',txt:'apê alugado com os móveis da mudança, no bairro do começo'},
  {n:'Classe média',ic:'🏠',txt:'apê reformado, móveis novos, roupa melhor e rua arrumada'},
  {n:'Rico',ic:'🏙️',txt:'apê moderno na cidade grande, de blazer, salários 50% maiores'},
  {n:'Luxo',ic:'💎',txt:'casa própria de luxo na capital à beira-mar, terno claro e óculos escuros'}
];
const MEDIA_CUSTO=1500;
const vidaF=()=>S.vida||0;
// a próxima fase: quanto custa, o que falta e onde subir
function vidaProx(){
  const f=vidaF();
  if(f===0)return {f:1,preco:MEDIA_CUSTO,onde:'no Quadro de contas de casa',reqs:[[S.rent.paid>=1,'pagar o 1º aluguel'],[S.players.some(q=>q.job),'alguém com emprego']]};
  if(f===1)return {f:2,preco:moveCost().total,onde:'na Rodoviária, no fim da rua (muda pra cidade grande)',reqs:[[S.animo>=50,'ânimo 50+']]};
  if(f===2)return {f:3,preco:6000,onde:'na Imobiliária, no fim da rua (muda pra capital)',reqs:[[S.animo>=60,'ânimo 60+']]};
  return null}
const MOVF=[[],['vassoura','tapete','mesa','cort','plantas','lumi'],['sofa','tv','estante'],['quadros']];
function vidaSobe(f){
  S.vida=f;if(f>=3&&!S.luxoDia)S.luxoDia=Math.floor(S.t/1440)+1;MOVF.slice(1,f+1).flat().forEach(id=>{if(!S.casa.moveis.includes(id))S.casa.moveis.push(id)});
  addAnimo(10);G.cidKey=null;setTimeout(()=>saveNow(true),0);aviso('Nova fase de vida: '+VIDA[f].ic+' <b>'+VIDA[f].n+'</b>!','🎉');
  G.fotoPend=`${VIDA[f].ic} ${VIDA[f].n}: a casa depois`;
}
function vidaMedia(){
  vidaSobe(1);S.rent.val=Math.round(S.rent.val*1.15/10)*10;S.casa.suj=5;
  toast(`Agora vocês são <b>Classe média</b>! Apê reformado, móveis novos, roupas novas e a rua mais bonita. O aluguel subiu pra ${money(S.rent.val)}. Próximo passo: Rico, na cidade grande.`,-1);
}

/* ---------- mudança de cidade e finais ---------- */
const cityK=()=>S.city>=2?1.6:1;
const moveCost=()=>{const nr=Math.round(S.rent.val*1.6/10)*10;return {pass:300,dep:2*nr,nr,total:300+2*nr}};
const FINAIS={
  despejo:'Despejados',falencia:'Faliram',separados:'Cada um pro seu lado',
  mudanca:'Recomeço numa cidade maior',casados:'Recém-casados de mudança',familia:'Família na cidade grande',socios:'Sócios de malas prontas',
  casa:'Casa própria'
};
function endGame(id,txt,cont){
  S.screen='over';S.ev=null;S.final={id,txt,cont:!!cont};UI.pan=[null,null];setTimeout(()=>saveNow(true),0);
  try{const f=JSON.parse(localStorage.getItem('cdz3d-finais')||'[]');if(!f.includes(id)){f.push(id);localStorage.setItem('cdz3d-finais',JSON.stringify(f))}}catch(e){}
  musicStart(S.mode);show();
}
function doMove(){
  const c=moveCost(),N=S.players.map(p=>esc(p.name)),r=S.rel;S.money-=c.total;
  const id=S.mode==='casal'?(r.stage>=3?'familia':r.stage===2?'casados':'mudanca'):(r.stage>=1?'socios':'mudanca');
  const txt={familia:`${N[0]} e ${N[1]} sobem no ônibus com o bebê no colo e três malas. A cidade pequena fica pequena na janela.`,
    casados:`Aliança no dedo, passagem na mão. ${N[0]} e ${N[1]} começam a vida de casados numa cidade onde ninguém conhece ninguém.`,
    socios:`Os food trucks vão de reboque. ${N[0]} e ${N[1]} riem no banco de trás: <q>Promessa é promessa. Agora é empresa.</q>`,
    mudanca:`Duas mochilas, uma caixa de panela e muita coragem. ${N[0]} e ${N[1]} trocam o bairro do começo por uma cidade maior.`}[id];
  endGame(id,txt+` Pagaram ${money(c.pass)} de passagens e ${money(c.dep)} de depósito.`,true);
}
function continueLuxo(){
  S.city=3;S.screen='game';S.final=null;vidaSobe(3);setTimeout(()=>{cidAdd(0);saveNow(true)},0);
  const r=S.rent;r.val=500;r.due=(Math.floor(S.t/1440)+5)*1440;r.warned=0;S.contas=null;S.corte=false;S.corteA=false;S.casa.suj=5;
  S.players.forEach((p,i)=>{p.x=180+i*60;p.y=160;p.turno=null;p.hold=null;p.busy=null});
  musicStop();toast('Capítulo 3: vida de <b>Luxo</b> na capital à beira-mar! A casa é de vocês: no lugar do aluguel, só o condomínio. Salários 50% maiores continuam.',-1);show();
}
function continueCity(){
  const c=moveCost();S.city=2;S.screen='game';S.final=null;vidaSobe(Math.max(2,vidaF()));setTimeout(()=>{cidAdd(0);saveNow(true)},0);
  const r=S.rent;r.val=c.nr;r.due=(Math.floor(S.t/1440)+5)*1440;r.warned=0;S.contas=null;S.corte=false;S.corteA=false;S.casa.suj=10;
  S.players.forEach((p,i)=>{p.x=180+i*60;p.y=160;p.turno=null;p.hold=null;p.busy=null});
  musicStop();toast('Capítulo 2: agora vocês são <b>Rico</b>s, na cidade grande! Salários 50% maiores, aluguel e contas mais caros. Próxima fase: <b>Luxo</b>, comprando a casa na Imobiliária do fim da rua.',-1);show();
}
function rodovPanel(p,i,o,info){
  if(S.city===1){
    const c=moveCost();
    info.push(`Ônibus pra <b>cidade grande</b>: lá vocês viram <b>Rico</b>. Os salários são <b>50% maiores</b>, mas aluguel e contas custam mais.`,
      `Passagens dos dois: <b>${money(c.pass)}</b> · depósito do novo aluguel (2 meses de ${money(c.nr)}): <b>${money(c.dep)}</b> · total <b>${money(c.total)}</b>.`);
    reqOpt(o,'Comprar as passagens e mudar',c.total,[[vidaF()>=1,'ser Classe média primeiro (Quadro de contas de casa)'],[S.rent.paid>=1,'pagar o 1º aluguel'],[S.animo>=50,'ânimo 50+']],'fecha este capítulo com um final e abre o próximo',doMove);
  }else if(S.city===2){
    info.push('Imobiliária do fim da rua. Aqui dá pra comprar uma <b>casa de luxo na capital à beira-mar</b> e nunca mais depender de dono de aluguel. Vocês viram <b>Luxo</b>.');
    reqOpt(o,'Comprar a casa de luxo e mudar pra capital',6000,[[S.animo>=60,'ânimo 60+']],'final da história: casa própria (e dá pra continuar jogando)',()=>{const N=S.players.map(q=>esc(q.name));
      endGame('casa',`${N[0]} e ${N[1]} assinam o contrato com a mão tremendo. A casa tem vista pro mar e é deles. Do zero até aqui.`,true)});
  }else{
    info.push('Corretor de imóveis da capital. Vocês chegaram ao topo: <b>Luxo</b>. Agora é aproveitar, cuidar da casa e um do outro.');
  }
}

function checkEvents(){
  if(S.ev||S.screen!=='game')return;
  if(checkLife())return;
  const at=S.fast?{saude:600,tensao:1080,sonho:1440+540}:{saude:2*1440+600,tensao:4*1440+1200,sonho:7*1440+540};
  const ps=S.players,rnd=()=>Math.random()<.5?0:1;
  for(const id of ['saude','tensao','sonho']){
    if(S.evDone[id]||S.t<at[id])continue;
    S.evDone[id]=1;
    let v=rnd();
    if(id==='tensao')v=S.mode==='casal'?1:0;
    if(id==='sonho'&&!!ps[0].job!==!!ps[1].job)v=ps[0].job?0:1;
    if(id==='sonho'&&ps[v].job==='sonho')v=1-v;
    openEv(id,v);return;
  }
  for(let i=0;i<2;i++){const p=ps[i];if(p.piora&&S.t>=p.piora){p.piora=0;
    if(Math.random()<.5){openEv('piora',i);return}
    toast(`${esc(p.name)} melhorou sozinho(a). Dessa vez deu sorte.`,i)}}
}
function evArt(kind,v){
  const c=$('evc').getContext('2d'),L=S.players.map(p=>p.look),w=520,h=190,t=performance.now()/1000;
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
  if(kind==='saude'){
    fill(c,'#2b2433',0,0,w,140);fill(c,'#3a2f3c',0,140,w,50);glow(c,120,60,200,'rgba(255,190,110,.25)');
    fill(c,'#d9d2c3',90,118,220,32);fill(c,'#efe9dc',96,110,50,14);
    c.save();c.translate(140,116);c.rotate(-Math.PI/2);drawChar(c,0,0,L[v],'d',0,2.2);c.restore();fill(c,L[v].shirt,150,108,150,24);
    drawChar(c,380,138,L[1-v],'l',0,2.4);
    fill(c,'#fff',440,30,12,54);fill(c,'#d63b2f',443,50,6,32);c.fillStyle='#d63b2f';c.beginPath();c.arc(446,88,9,0,7);c.fill();
  }else if(kind==='tensao'){
    fill(c,'#4a2f3a',0,0,w/2,h);fill(c,'#2f3a4a',w/2,0,w/2,h);fill(c,'rgba(0,0,0,.25)',0,150,w,40);
    c.fillStyle='#55555f';[[230,40,40],[270,32,46],[310,42,38]].forEach(([x,y,r])=>{c.beginPath();c.ellipse(x,y,r,r*.6,0,0,7);c.fill()});
    c.strokeStyle='#f2b134';c.lineWidth=4;c.beginPath();c.moveTo(270,62);c.lineTo(258,86);c.lineTo(274,86);c.lineTo(262,112);c.stroke();
    drawChar(c,215,150,L[0],'l',0,2.6);drawChar(c,305,150,L[1],'r',0,2.6);
  }else if(kind==='visita'){
    const cur=S.vis.cur,d=VIS[cur.tipo];
    fill(c,'#f0dcc0',0,0,w,140);fill(c,'#b98a5a',0,140,w,50);glow(c,260,40,240,'rgba(255,220,160,.35)');
    fill(c,'#7a4e36',40,40,70,110);fill(c,'#f2b134',96,92,6,6);
    drawChar(c,80,150,{...d.look},'r',0,2.6);
    cur.home.forEach((hm,i)=>{if(hm)drawChar(c,250+i*90,150,L[i],'l',0,2.6)});
    if(!cur.home.some(Boolean)){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(120,0,w-120,h)}
  }else if(kind==='conserto'){
    fill(c,'#cfe3ea',0,0,w,h);for(let x=0;x<w;x+=26)fill(c,'#b7cfd8',x,0,2,h);
    fill(c,'#8a9aa3',230,20,60,26);fill(c,'#5c6a72',256,46,8,30);
    c.strokeStyle='#f2b134';c.lineWidth=4;c.beginPath();c.moveTo(300,30);c.lineTo(320,48);c.lineTo(306,52);c.lineTo(328,74);c.stroke();
    for(let i=0;i<14;i++)fill(c,'rgba(120,170,220,.7)',238+(i*13)%46,84+(i*29)%60,3,10);
    drawChar(c,262,170,L[v],'d',0,2.4);
  }else if(kind==='aluguel'){
    fill(c,'#4a3424',0,0,w,h);glow(c,260,60,260,'rgba(255,200,120,.4)');fill(c,'#6b4b3a',210,30,100,130);fill(c,'#f2b134',290,92,8,8);
    drawChar(c,150,150,L[0],'r',0,2.6);drawChar(c,370,150,L[1],'l',0,2.6);
    ['#e8573f','#22988a','#f2b134','#fff'].forEach((col,k)=>{for(let i=0;i<8;i++)fill(c,col,(i*67+k*29)%w,(i*41+k*53)%120+6,6,10)});
  }else{
    const ok=kind==='sonhoOk',no=kind==='sonhoNao';
    sky(c,no?['#1f2738','#3a4458']:['#2b3c6b','#e59a8a','#f6d1a0'],w,h);
    fill(c,'#243049',300,10,130,180);for(let y=24;y<180;y+=22)for(let x=312;x<420;x+=24)fill(c,`rgba(255,214,120,${(x+y)%3?.8:.3})`,x,y,14,12);
    fill(c,'rgba(0,0,0,.3)',0,160,w,30);
    drawChar(c,170,150,L[v],'r',0,2.8);
    if(kind==='sonho')phoneGlow(c,188,118);
    if(ok){c.fillStyle='#f2b134';c.font='800 50px sans-serif';c.textAlign='center';c.fillText('★',110,70)}
    if(no)rain(c,t,80,.45,w,h);
  }
}

function nearSpot(p){let best=null,bd=32;for(const s of SPOTS){if(s.kit&&p.turno?.k!==s.kit)continue;if(s.need&&!s.need())continue;const d=Math.hypot(s.x-p.x,s.y-p.y);if(d<bd){bd=d;best=s}}
  // o(a) parceiro(a) do lado: dá pra interagir (abraço, beijo, conversa, dança)
  const q=S.players&&S.players.find(o=>o!==p);if(q&&!q.bus&&!p.bus&&q.busy?.k!=='hosp'&&q.busy?.k!=='sono'){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<30&&(!best||d<bd-8))return {id:'par',n:(S.mode==='casal'?'Carinho com ':'Interagir com ')+esc(q.name),x:q.x,y:q.y}}
  return best}
const DOOR=[200,242,50,8],SOLID_C=[...SOLID,DOOR];
const hitR=(x,y,r,[a,b,w,h])=>{const cx=Math.max(a,Math.min(x,a+w)),cy=Math.max(b,Math.min(y,b+h));return (x-cx)**2+(y-cy)**2<r*r};
function collide(x,y,r,p){if(x<XMIN+r||y<r||x>W-r||y>H-r)return true;
  // portinhas das cozinhas: fora do turno ninguém entra, mas quem está lá dentro (ou em cima dela) sempre consegue sair
  if(p&&p.turno?.k!=='b'&&y<p.y&&p.y>KEKO_GATE[1]+KEKO_GATE[3]-2&&hitR(x,y,r,KEKO_GATE))return true;if(p&&p.turno?.k!=='p'&&y>p.y&&p.y<PIZZ_GATE[1]+2&&hitR(x,y,r,PIZZ_GATE))return true;for(const q of (S.porta&&!S.porta.aberta?SOLID_C:SOLID))if(hitR(x,y,r,q))return true;
  // lojas: paredes com porta; fora do horário a porta fica trancada pra quem está do lado de fora
  for(const l of LOJAS){const [a,b,w,h]=l.r;if(x<a-r||x>a+w+r||y<b-r||y>b+h+r)continue;
    const L=!l.on()?[l.r]:(lojaAberta(l)||(x>a&&x<a+w&&y>b&&y<b+h))?l.walls:l.wallsD;for(const q of L)if(hitR(x,y,r,q))return true}
  return false}

addEventListener('keydown',e=>{
  // Esc ou Tab abre e fecha o menu ☰ (aluguel, emprego, metas, som, online)
  if(S.screen==='game'&&(e.code==='Escape'||e.code==='Tab')&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName||'')){e.preventDefault();if(!e.repeat)mmenu($('mmenu').hidden);return}
  if(NET.role==='guest'&&S.screen==='cut'){if(/^(Enter|Space|KeyE|NumpadEnter)$/.test(e.code)){e.preventDefault();if(!e.repeat)cutNext()}else if(e.code==='Escape'&&!e.repeat)cutSkip();return}
  if(NET.role==='guest'){if(S.screen!=='game'||/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName||''))return;const c=netMap(e.code);
    if(/^(Arrow|Space|Enter|NumpadEnter|Backspace)/.test(e.code))e.preventDefault();
    if(!NET.held.has(c)){NET.held.add(c);netPres()}if(!e.repeat)netAct(['k',c]);return}
  if(S.screen==='cut'){
    if(e.code==='Enter'||e.code==='Space'||e.code==='KeyE'||e.code==='NumpadEnter'){e.preventDefault();if(!e.repeat)cutAdvance()}
    else if(e.code==='Escape'&&!e.repeat)cutSkip();
    return}
  if(S.screen!=='game')return;
  if(/^(Arrow|Space|Enter|NumpadEnter|Backspace)/.test(e.code))e.preventDefault();
  const code=netMap(e.code);UI.keys.add(code);if(e.repeat)return;
  if(!S.ev&&e.code==='KeyP'){setSpeed(S.speed?0:S.lastSpeed||1);return}
  if(!S.ev&&e.code==='KeyV'){toggleSplit();return}
  if(!S.ev){if(e.code==='Digit1')setSpeed(1);if(e.code==='Digit2')setSpeed(2);if(e.code==='Digit3')setSpeed(4)}
  keyPress(code);
});
function keyPress(code){const e={code};
  if(S.ev){const dono=evDono();KEYS.forEach((K,i)=>{if(dono>=0&&i!==dono)return;if(K.u.includes(e.code))evMove(-1);else if(K.d.includes(e.code))evMove(1);else if(K.a.includes(e.code))chooseEv(S.ev.sel,i)});return}
  KEYS.forEach((K,i)=>{
    const p=S.players[i],u=UI.pan[i];
    // celular do jogo: C (Jogador 1) ou ponto (Jogador 2) abre e fecha
    if(K.c.includes(e.code)){if(u&&u.id==='cel')UI.pan[i]=null;else if(!u)openPanel(i,'cel');renderPanels();return}
    if(u){const P=panelFor(u.id,p,i),n=P.o.length;
      const step=d=>{let k=u.sel;for(let c=0;c<n;c++){k=(k+d+n)%n;if(!P.o[k].dis)break}u.sel=k;renderPanels()};
      const dir=u.id==='cel'&&u.pg==='home'&&['u','d','l','r'].find(d=>K[d].includes(e.code));if(dir){u.sel=celMove(u.sel,dir);renderPanels();return}
      if(K.u.includes(e.code))step(-1);else if(K.d.includes(e.code))step(1);
      else if(K.a.includes(e.code))choose(i,u.sel);else if(K.b.includes(e.code)){UI.pan[i]=null;renderPanels()}
      return}
    if(K.b.includes(e.code)&&p.busy&&p.busy.k!=='hosp'){finish(p,i,true);hud(true);return}
    // deitado/descansando: andar (setas, WASD) já levanta na hora
    if(p.busy&&LEVANTA.has(p.busy.k)&&['u','d','l','r'].some(d=>K[d].includes(e.code))){finish(p,i,true);hud(true);return}
    if(K.a.includes(e.code)&&!p.busy&&S.speed){const s=nearSpot(p);if(s){if(s.kit)kitAct(p,i,s);else if(s.id==='porta')doorAct(p,i);else if(s.id.startsWith('bus'))busAct(p,i,+s.id.slice(3));else if(s.id==='chave')keyAct(p,i);else openPanel(i,s.id)}}
  });
}
addEventListener('keyup',e=>{if(NET.role==='guest'){if(NET.held.delete(netMap(e.code)))netPres();return}UI.keys.delete(netMap(e.code));UI.keys.delete(e.code)});
addEventListener('blur',()=>{UI.keys.clear();if(NET.held.size){NET.held.clear();netPres()}});
function setSpeed(v){if(S.screen!=='game')return;if(v)S.lastSpeed=v;S.speed=v;hud(true)}
$('spd').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setSpeed(+b.dataset.s)});
// zoom com pinça (dois dedos) no celular: afasta ou aproxima a câmera; fica guardado neste aparelho
try{VIEW.zoom=clamp(+localStorage.getItem('cdz3d-zoom')||1,.55,2.2)}catch(e){VIEW.zoom=1}
{let d0=0,z0=1;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 addEventListener('touchstart',e=>{if(e.touches.length===2&&S.screen==='game'){d0=dist(e.touches);z0=VIEW.zoom||1;joyReset()}},{passive:true});
 addEventListener('touchmove',e=>{if(e.touches.length===2&&d0&&S.screen==='game'){VIEW.zoom=clamp(z0*d0/Math.max(20,dist(e.touches)),.55,2.2);if(e.cancelable)e.preventDefault()}},{passive:false});
 addEventListener('touchend',e=>{if(d0&&e.touches.length<2){d0=0;try{localStorage.setItem('cdz3d-zoom',String(VIEW.zoom.toFixed(2)))}catch(x){}}},{passive:true})}
// botão do mapa (🗺️ ou segurar Z): só enquanto estiver apertado
function setMapa(on){on=!!on&&S.screen==='game';if(VIEW.mapa===on)return;VIEW.mapa=on;document.body.classList.toggle('mapa',on);$('mapbtn').classList.toggle('on',on);
  if(G.sc&&G.sc.fog){G.sc.fog.near=on?170:70;G.sc.fog.far=on?320:140}}
addEventListener('keydown',e=>{if(e.code==='KeyZ'&&!(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName)))setMapa(true)});
addEventListener('keyup',e=>{if(e.code==='KeyZ')setMapa(false)});addEventListener('blur',()=>setMapa(false));
$('mapbtn').addEventListener('pointerdown',e=>{e.preventDefault();try{$('mapbtn').setPointerCapture(e.pointerId)}catch(x){}setMapa(true)});
['pointerup','pointercancel','lostpointercapture'].forEach(t=>$('mapbtn').addEventListener(t,()=>setMapa(false)));
$('mapbtn').addEventListener('contextmenu',e=>e.preventDefault());
function toggleSplit(){VIEW.split=!VIEW.split;try{localStorage.setItem('cdz3d-split',VIEW.split?'1':'0')}catch(e){}hud(true)}
try{VIEW.split=localStorage.getItem('cdz3d-split')!=='0'}catch(e){}
$('split').addEventListener('click',toggleSplit);

// um passo de caminhada (teclas = 1; joystick = de 0 a 1, anda mais devagar com o polegar perto do centro)
function stepMove(p,dx,dy,mag,dt){
  const len=Math.hypot(dx,dy);if(!len)return;const sp=112*dt*Math.min(1,mag)*(S.clima?.hoje&&!onFloor(p.x,p.y)?.72:1)*(p.energia!=null&&p.energia<20?.7:1)*(p.doente>S.t?.85:1)*(VEL[veic(p)]||1);dx=dx/len*sp;dy=dy/len*sp/RUAK(p.y);
  if(!collide(p.x+dx,p.y,11,p))p.x+=dx;if(!collide(p.x,p.y+dy,11,p))p.y+=dy;
  p.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'up');const st0=Math.floor(p.ph/Math.PI);p.ph+=dt*14*Math.max(.6,Math.min(1,mag));if(Math.floor(p.ph/Math.PI)!==st0)fxStep(S.clima?.hoje&&!onFloor(p.x,p.y));
}
function update(dt){
  if(S.screen!=='game'||!S.speed||S.ev)return;
  S.players.forEach((p,i)=>{
    if(i===1&&NET.role==='host'){const fr=!(p.busy||UI.pan[1]||p.bus);if(fr&&!NET.gfr)NET.gep=(NET.gep||0)+1;NET.gfr=fr}  // "época": o PC mexeu no J2 (ônibus, trabalho...)
    if(i===(remoto()?NET.me:0)&&p.busy&&LEVANTA.has(p.busy.k)&&!UI.pan[i]&&Math.hypot(JOY.x,JOY.y)>.5){finish(p,i,true);hud(true)}
    cestaTick(p,i);if(i===(remoto()?NET.me:0)&&andaFecha(i)){UI.pan[i]=null;renderPanels()}
    if(p.busy||UI.pan[i]||p.bus)return;
    // online: o Jogador 2 manda a própria posição; o PC só aceita (e suaviza) em vez de esperar as teclas
    if(i===1&&NET.role==='host'&&NET.on&&NET.gpos&&performance.now()-NET.gpos.t<2000){if(NET.gpos.e!==(NET.gep||0))return;const g=NET.gpos,d=Math.hypot(g.x-p.x,g.y-p.y);
      if(d>.3&&d<260){const kk=d>40?1:1-Math.exp(-dt*22),mx=(g.x-p.x)*kk,my=(g.y-p.y)*kk;p.x+=mx;p.y+=my;p.dir=Math.abs(mx)>Math.abs(my)?(mx>0?'r':'l'):(my>0?'d':'up');p.ph+=dt*14}
      return}
    const K=KEYS[i],k=c=>K[c].some(isHeld);
    let dx=(k('r')?1:0)-(k('l')?1:0),dy=(k('d')?1:0)-(k('u')?1:0),mag=1;
    if(i===0&&(JOY.x||JOY.y)){dx=JOY.x;dy=JOY.y;mag=Math.hypot(dx,dy)}
    if(dx||dy)stepMove(p,dx,dy,mag,dt);
  });
  // dm = minutos no ritmo antigo (gasta fome, sono, sujeira...); o relógio anda dm + extra. O que tem duração é empurrado pelo extra, pra durar o mesmo tempo real
  const dm=dt*MPS*S.speed*clockB(),extra=dm*(diaK()-1);S.t+=dm+extra;
  if(extra){S.players.forEach(p=>{const b=p.busy;if(b&&b.k!=='work'&&b.k!=='aula'){b.t0+=extra;b.t1+=extra}if(p.entrega)p.entrega.ate+=extra});
    [S.festa,S.vis,S.resumo].forEach(o=>{if(o&&o.ate>S.t-extra)o.ate+=extra})}
  kitTick(dt);poTick(dm);npcTick(dt);busTick(dt);carSim(dt);petLife(dm);moneyLog();
  S.players.forEach((p,i)=>{
    if(p.turno){const R=KIT[p.turno.k],j=JOBS[p.turno.j],inside=inRect(p,R.rect);
      if(inside)p.turno.in=true;
      if(p.busy)endShift(p,i,'precisou sair do turno');
      else if(hourOf(S.t)>=j.fim||hourOf(S.t)<j.ini-1)endShift(p,i,'terminou o turno');
      else if(p.turno.in&&!inside){if(p.turno.fora==null){p.turno.fora=S.t;toast(`${esc(p.name)} saiu da cozinha: volte em até 25 minutos (do relógio do jogo) ou o turno acaba.`,i,true)}
        else if(S.t-p.turno.fora>25)endShift(p,i,'ficou fora da cozinha e encerrou o turno')}
      else if(inside)p.turno.fora=null}
    treTick(p,i,dt);
    const dorme=p.busy?.k==='sono',trab=p.busy?.k==='work'||p.turno?.in,k=(trab?1.25:dorme?.5:1)*(p.doente>S.t?2.2:1)*(p.stress>S.t?1.5:1);
    p.fome-=RITMO.fomePorHora/60*dm*k;p.sede-=RITMO.sedePorHora/60*dm*k;
    // energia: cai acordado (mais rápido trabalhando), sobe dormindo na cama
    if(p.energia==null)p.energia=90;
    if(dorme){p.energia=Math.min(100,p.energia+RITMO.sonoPorHora/60*dm);if(p.energia>=100)finish(p,i)}
    else p.energia=Math.max(0,p.energia-RITMO.energiaPorHora/60*dm*(trab?1.25:1));
    if(p.energia>=35)p.warn.e=0;
    if(!dorme&&p.energia<20&&!p.warn.e){p.warn.e=1;toast(`${esc(p.name)} está morrendo de sono: anda mais devagar. Durma na cama de casa.`,i,true)}
    if(p.energia<=0&&!p.busy&&!p.bus){if(p.turno)endShift(p,i,'caiu de sono e encerrou o turno');setBusy(p,'sono',180,{fixo:1});addAnimo(-3);toast(`${esc(p.name)} não aguentou e cochilou ali mesmo, 3 horas. Durma na cama!`,i,true)}
    // higiene: cai com o tempo (mais rápido trabalhando); sujo, os clientes reclamam e a entrevista vai mal
    p.hig=Math.max(0,(p.hig??80)-RITMO.higienePorHora/60*dm*(trab?1.6:1));
    if(p.hig<25&&!p.warn.h){p.warn.h=1;toast(`${esc(p.name)} está precisando de um banho: no trabalho os clientes reclamam e entrevista com cheiro ruim não passa.`,i,true)}
    if(p.fome<20||p.sede<20)addAnimo(-dm/180);
    if(p.fome<25&&!p.warn.f){p.warn.f=1;toast(`${esc(p.name)} está com fome.`,i,true)}
    if(p.sede<25&&!p.warn.s){p.warn.s=1;toast(`${esc(p.name)} está com sede.`,i,true)}
    if(p.fome<=0||p.sede<=0){faint(p,i);return}
    saudeTick(p,i,dm);assaltoTick(p,i);appTick(p,i);
    if(p.busy&&S.t>=p.busy.t1)finish(p,i);
    if(p.job){const j=JOBS[p.job],di=Math.floor(S.t/1440);
      // lembrete antes do turno: 1h antes e 20 min antes (se ainda não estiver trabalhando)
      {const h=hourOf(S.t),tr=p.turno||p.busy?.k==='work'||p.wd===di;if(!tr&&h>=j.ini-1&&h<j.ini&&p.lemb!==di*10+1&&p.lemb!==di*10+2&&h<j.ini-.34){p.lemb=di*10+1;toast(`⏰ ${esc(p.name)}: seu turno de ${j.nome} começa às ${j.ini}h (falta 1 hora). Já vai saindo!`,i)}
       if(!tr&&h>=j.ini-.34&&h<j.ini&&p.lemb!==di*10+2){p.lemb=di*10+2;toast(`⏰ ${esc(p.name)}: faltam 20 minutos pro seu turno de ${j.nome}! Até 1 hora depois é só atraso; passou de 1 hora, vira falta.`,i,true)}}
      if(hourOf(S.t)>=j.ini+1&&p.chk!==di){p.chk=di;if(p.wd!==di){
        if(p.trial){p.job=null;p.trial=null;addAnimo(-10);toast(`${esc(p.name)} faltou na experiência e foi dispensado(a) da vaga dos sonhos.`,i,true)}
        else{p.faltas++;addRep(p,i,-6,'faltou no trabalho');
          if(p.faltas>=3){toast(`${esc(p.name)} faltou 3 vezes e foi demitido(a) de ${j.nome}.`,i,true);p.job=null}
          else toast(`${esc(p.name)} faltou no trabalho (${p.faltas}/3). Com 3 faltas, rua.`,i,true)}}}}
  });
  sujar(dm/60*.5);radioTick(dm);segNoite();
  const C=S.contas;if(C&&!C.pago&&!C.late&&S.t>=C.due){C.late=true;C.val=Math.round(C.val*1.2);S.corte=true;S.corteA=true;addAnimo(-10);toast(`As contas venceram sem pagar: cortaram a luz e a água, e veio multa. Agora são ${money(C.val)}. Sem luz: nada de fogão nem computador. Sem água: nada de banho, pia nem filtro (comprem água no mercado).`,-1,true)}
  if(C&&!C.pago&&!C.late&&S.t>=C.due-1440&&C.w1!==C.due){C.w1=C.due;aviso(`Luz e água vencem amanhã: ${money(C.val)}. Atrasou, corta!`,'💡',S.money<C.val)}
  if(S.t>=S.rent.due-2880&&S.t<S.rent.due-1440&&S.rent.w1!==S.rent.due){S.rent.w1=S.rent.due;aviso(`${S.city===3?'Condomínio':'Aluguel'} vence amanhã: ${money(S.rent.val)}${S.money<S.rent.val?` (faltam ${money(S.rent.val-S.money)})`:''}`,'🏠',S.money<S.rent.val)}
  if(S.t>=S.rent.due-1440&&!S.rent.warned){S.rent.warned=S.rent.due;aviso(`${S.city===3?'Condomínio':'Aluguel'} vence hoje às 23:59! Paguem no Quadro de contas de casa.`,'⏰',true)}
  if(S.rent.warned&&S.rent.warned!==S.rent.due)S.rent.warned=0;
  const day=Math.floor(S.t/1440);if(day!==S.lastDay){S.lastDay=day;newDay()}
  if(S.bebe){S.bebe.cuid=Math.max(0,S.bebe.cuid-dm/60*3.5);
    if(S.bebe.cuid<30){addAnimo(-dm/240);if(!S.bebe.warn){S.bebe.warn=1;toast('O bebê está chorando sem parar. Alguém precisa cuidar dele no berço!',-1,true)}}}
  const n=S.players.map(p=>esc(p.name));
  if(S.t>=S.rent.due){const d=S.rent.due/1440;
    endGame('despejo',S.mode==='casal'?`O dia ${d} acabou e o aluguel de ${money(S.rent.val)} não foi pago. O dono trocou a fechadura. ${n[0]} e ${n[1]} sentam na calçada, ao lado das mesmas caixas da mudança.`
      :`O dia ${d} acabou e o aluguel de ${money(S.rent.val)} não foi pago. ${n[0]} e ${n[1]} enrolam os sacos de dormir e descem a escada em silêncio. A promessa vai ter que esperar.`);return}
  if(S.money<=-500){endGame('falencia',`As dívidas passaram de R$ 500. Cartão estourado, nome sujo, e nenhum banco empresta mais. ${n[0]} e ${n[1]} voltam pra casa dos pais, cada um pra sua.`);return}
  if(S.animo<=0){if(!S.zero)toast('O ânimo da dupla zerou! Se ficar assim por um dia inteiro, a relação acaba.',-1,true);S.zero+=dm;
    if(S.zero>=1440){endGame('separados',S.mode==='casal'?`Ninguém gritou. Só pararam de conversar. Um dia, ${n[1]} fez as malas e ${n[0]} não pediu pra ficar.`:`A amizade de anos acabou numa discussão sobre a conta de luz. ${n[0]} e ${n[1]} dividem o último aluguel sem se olhar.`);return}}
  else S.zero=0;
  checkEvents();
}

/* ---------- mundo 3D (Three.js) ---------- */
let OLDC=false;const NEWC=f=>{const o=OLDC;OLDC=false;f();OLDC=o};
/* rua larga: no desenho 3D a faixa da avenida (y 280-330 no mapa) e as calçadas ficam esticadas;
   quem anda nessa faixa no sentido "atravessar" anda proporcionalmente mais devagar no mapa, então parece natural */
const RUAY=[[250,250],[280,296],[330,416],[362,466]];  // [y no mapa, y no desenho]
const VY=y=>{if(y<=RUAY[0][0])return y;for(let k=1;k<RUAY.length;k++){const [a,va]=RUAY[k-1],[b,vb]=RUAY[k];if(y<=b)return va+(y-a)*(vb-va)/(b-a)}return y+RUAY[3][1]-RUAY[3][0]};
const RUAK=y=>{for(let k=1;k<RUAY.length;k++){const [a,va]=RUAY[k-1],[b,vb]=RUAY[k];if(y>a&&y<b)return (vb-va)/(b-a)}return 1};
const MY=v=>{if(v<=RUAY[0][1])return v;for(let k=1;k<RUAY.length;k++){const [a,va]=RUAY[k-1],[b,vb]=RUAY[k];if(v<=vb)return a+(v-va)*(b-a)/(vb-va)}return v-(RUAY[3][1]-RUAY[3][0])};  // desenho → mapa
/* logo da Keko (placa redonda na fachada) */
const KEKO_LOGO='data:image/jpeg;base64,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';
const cv=$('cv'),U=20,wx=x=>(OLDC?SX(x):x)/U-24,wz=y=>VY(y)/U-15;
const G={ok:false,fail:false,signs:[],lamps:[],ch:[null,null],chKey:['',''],lab:[],fade:[],fadeA:1,camT:null,camD:30};
const MC={};
function mat(c,o){const k=c+(o?JSON.stringify(o):'');return MC[k]||(MC[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85,metalness:0},o||{})))}
function add(m,cast=true){m.castShadow=cast;m.receiveShadow=true;G.sc.add(m);return m}
function bx(x,y,w,d,y0,h,m,cast=true){const z0=VY(y),z1=VY(y+d),me=new THREE.Mesh(new THREE.BoxGeometry(w/U,h,Math.max(.001,(z1-z0)/U)),typeof m==='string'?mat(m):m);me.position.set(wx(x+w/2),y0+h/2,(z0+z1)/2/U-15);return add(me,cast)}
// guarda tudo o que fn desenhar como a "casca" de fora da loja k (some quando alguém entra)
function shellOf(k,fn){const c=G.sc,n=c.children.length;fn();(G.shell[k]||(G.shell[k]=[])).push(...c.children.slice(n))}
/* interior das lojas: chão, paredes baixas (casa de bonecas), balcão, móveis do tipo da loja, funcionários e o dono */
const LCOR={mercado:{piso:'#e9e4da',par:'#f2efe8',balc:'#e2574c'},lanch:{piso:'#f3e3c0',par:'#f6c344',balc:'#c94f2c'},pad:{piso:'#efe1c8',par:'#f0b98a',balc:'#a0663a'},
  acad:{piso:'#3a3f48',par:'#5a6270',balc:'#e8573f'},shop:{piso:'#f4eef8',par:'#efe4f5',balc:'#8e63b0'},escola:{piso:'#e6dcc6',par:'#b8d39a',balc:'#7a4e36'},escr:{piso:'#d9dde3',par:'#7fa7c9',balc:'#3c5a7a'}};
const STAFF_LOOK=[{shirt:'#2f6ea8',skin:'#e0b08a',hair:'#3a2a1a',sex:'f'},{shirt:'#22988a',skin:'#8a5a3c',hair:'#111',sex:'m'},{shirt:'#e8573f',skin:'#f1c7a0',hair:'#b0412a',sex:'f'},
  {shirt:'#f2b134',skin:'#c98d62',hair:'#222',sex:'m'},{shirt:'#b04ad0',skin:'#b98058',hair:'#1c1410',sex:'f'},{shirt:'#4f6d8f',skin:'#e0b08a',hair:'#6b4a2a',sex:'m'}];
// desenha as prateleiras de GOND: móvel, produtos coloridos e a placa de cada parte
function pratMeshes(l,BS,B){const T=THREE,ball=(x,v,h,r,c,sx=1)=>{const m=new T.Mesh(new T.SphereGeometry(r,10,8),mat(c));m.scale.x=sx;m.position.set(wx(x),h,wz(l.yv(v)));G.sc.add(m)};
  GOND[l.k].forEach(s=>{const x0=s.x-s.w/2,q=(dx,w,a=0,b=s.d)=>l.rv(x0+dx,s.v+a,w,s.v+b),fila=(n,h0,h,cs,a=-1,b=s.d+1)=>{const w=(s.w-4)/n;for(let k=0;k<n;k++)B(q(2+k*w,w-2,a,b),h0,h,cs[k%cs.length],false)};
    if(s.k==='roupa'){B(q(0,s.w),0,.08,'#7a6a86');BS(q(0,s.w),1.25,.05,'#9aa3ad');fila(9,.4,.8,['#e8573f','#22988a','#f2b134','#b04ad0','#4f6d8f'],1,s.d-1)}
    else if(s.k==='bike'){BS(q(0,s.w),0,.12,'#d8d2c8');[-13,13].forEach((dx,k)=>{const g=new T.Group(),c=mat(k?'#2f6ea8':'#e8573f');[-.33,.33].forEach(a=>{const r=new T.Mesh(new T.TorusGeometry(.24,.035,6,18),mat('#1b1c1f'));r.position.set(a,.24,0);g.add(r)});
      [[.5,.05,0,.42,0],[.05,.3,-.12,.4,.3],[.05,.36,.27,.42,-.3]].forEach(([w,h,x,y,rz])=>{const m=new T.Mesh(new T.BoxGeometry(w,h,.05),c);m.position.set(x,y,0);m.rotation.z=rz;g.add(m)});g.position.set(wx(s.x+dx),.12,wz(l.yv(s.v+s.d/2)));G.sc.add(g)})}
    else if(s.k==='horti'){BS(q(0,s.w),0,.55,'#8a5a3c');['#e0402a','#6fbf4a','#f2b134','#e8893a','#7cc36a','#b04a6a'].forEach((c,k)=>{for(let j=0;j<2;j++)ball(x0+7+k*(s.w-14)/5,s.v+3+j*5,.62,.17,c)})}
    else if(s.k==='pao'){BS(q(0,s.w),0,.75,'#a0663a');for(let k=0;k<5;k++)ball(x0+7+k*(s.w-14)/4,s.v+5,.83,.13,'#d9a05a',1.5)}
    else if(s.k==='cong'||s.k==='beb'){BS(q(0,s.w),0,1.25,'#cfe6f7');fila(6,.2,.35,s.k==='cong'?['#ffffff','#3f8fc4','#e8573f']:['#22988a','#bfe6ff','#f2b134']);fila(6,.75,.35,s.k==='cong'?['#e8573f','#ffffff']:['#bfe6ff','#e8573f','#7cc36a'])}
    else{BS(q(0,s.w),0,1.05,'#d8d2c8');const cs=s.k==='farm'?['#ffffff','#2f9a6a','#e8573f']:s.k==='util'?['#4f6d8f','#ffd166','#1b1c1f']:s.k==='pres'?['#e8573f','#ffd166','#b04ad0','#22988a']:['#d9a05a','#f4b6c8','#fff3e0'];fila(5,.3,.25,cs);fila(5,1.05,.22,cs,2,s.d-2)}
    sign(s.n.toUpperCase(),s.cor,'#fff',Math.min(s.w/U-.1,2.5),.36,wx(s.x),1.72,wz(l.yv(s.v+s.d/2)))})}
function lojaBuild(l){
  if(!l.on())return;const T=THREE,real=G.sc,inner=new T.Group(),people=new T.Group();inner.visible=false;inner.add(people);
  const V={inner,people,doorA:0,anim:[],seeIn:undefined};(G.loja||(G.loja={}))[l.k]=V;
  const [x0,y0,w,d]=l.r,{yv,rv,X0,xl,xr,D}=l,C=LCOR[l.tipo]||VT[l.tipo].cor,B=(q,b0,h,c,cast)=>bx(q[0],q[1],q[2],q[3],b0,h,c,cast);
  const sol=q=>{if(!l._sol){l.walls.push(q);l.wallsD.push(q)}return q},BS=(q,b0,h,c)=>B(sol(q),b0,h,c);
  const pessoa=(look,x,v,anim,face=l.ry)=>{const c=makeChar(look,people);const y=yv(v);c.g.position.set(wx(x),.07,wz(y));c.g.rotation.y=face;
    V.anim.push(t=>anim(c,t,x,y,face));return c};
  // animações simples: atendente, mexendo panela/forno, andando entre dois pontos, correndo, digitando
  const balc=(c,t,x,y,f)=>{c.armR.rotation.x=-.5+Math.sin(t*2.6+x)*.35;c.armL.rotation.x=-.2;c.g.rotation.y=f+Math.sin(t*.6+x)*.35};
  const mexe=(c,t)=>{c.armR.rotation.x=-1.1+Math.sin(t*7)*.3;c.armL.rotation.x=-.9+Math.cos(t*5)*.15};
  const anda=(xa,va,xb,vb)=>(c,t,x,y,f)=>{const P=16,u=((t+x*.01)%P)/P,ida=u<.5,k=ida?u*2:2-u*2,s=Math.min(1,Math.max(0,(k-.12)/.76)),mov=k>.12&&k<.88;
    const X=xa+(xb-xa)*s,Y=yv(va+(vb-va)*s);c.g.position.set(wx(X),.07,wz(Y));
    c.g.rotation.y=mov?Math.atan2((xb-xa)*(ida?1:-1),(VY(yv(vb))-VY(yv(va)))*(ida?1:-1)):f;
    const sw=mov?Math.sin(t*9)*.6:0;c.legL.rotation.x=sw;c.legR.rotation.x=-sw;
    if(mov){c.armL.rotation.x=-sw*.7;c.armR.rotation.x=sw*.7}else{c.armL.rotation.x=c.armR.rotation.x=-2.2+Math.sin(t*4)*.2}};
  const corre=(c,t)=>{const sw=Math.sin(t*13)*.8;c.legL.rotation.x=sw;c.legR.rotation.x=-sw;c.armL.rotation.x=-sw*.8;c.armR.rotation.x=sw*.8;c.g.position.y=.3+Math.abs(Math.sin(t*13))*.05};
  const digita=(c,t)=>{c.armL.rotation.x=-1.1+Math.sin(t*14)*.08;c.armR.rotation.x=-1.1+Math.cos(t*15)*.08};
  const senta=(c,t)=>{c.g.position.y=.38;c.legL.rotation.x=c.legR.rotation.x=-1.45;c.armR.rotation.x=-.7+Math.sin(t*2)*.2};
  G.sc=inner;
  try{
    bx(x0+2,y0+2,w-4,d-4,0,.035,C.piso,false);
    // paredes baixas por dentro; a do fundo um pouco mais alta
    const back=l.S_?[x0+2,y0+2,w-4,6]:[x0+2,y0+d-8,w-4,6];B(back,0,1.5,C.par);
    B([x0+2,y0+2,6,d-4],0,.6,C.par);B([x0+w-8,y0+2,6,d-4],0,.6,C.par);
    const fy=l.wy+(l.S_?0:2);B([x0+2,fy,X0-25-x0-2,6],0,.6,C.par);B([X0+25,fy,x0+w-X0-27,6],0,.6,C.par);
    B([X0-28,fy,3,6],0,1.6,'#3a2c24');B([X0+25,fy,3,6],0,1.6,'#3a2c24');B([X0-28,fy,56,6],1.6,.1,'#3a2c24');
    // porta de vidro que gira pra dentro
    {const pv=new T.Group();pv.position.set(wx(X0-25),.04,wz(l.wy+4));inner.add(pv);
     const dm=new T.Mesh(new T.BoxGeometry(50/U,1.5,.08),new T.MeshStandardMaterial({color:'#bfe6ff',transparent:true,opacity:.55,roughness:.1}));dm.position.set(25/U,.75,0);pv.add(dm);
     const fr=new T.Mesh(new T.BoxGeometry(50/U,.1,.1),mat('#3a2c24'));fr.position.set(25/U,1.5,0);pv.add(fr);
     const hd=new T.Mesh(new T.BoxGeometry(.06,.3,.14),mat('#d4af37',{metalness:.6,roughness:.3}));hd.position.set(44/U,.8,0);pv.add(hd);V.door=pv}
    // balcão
    B(l.counter,0,.9,C.balc);B([l.counter[0]-2,l.counter[1]-1,l.counter[2]+4,l.counter[3]+2],.9,.06,'#efe9df');
    // balcão de ponta a ponta: atrás dele é área de funcionário
    (l.sep||[]).forEach(q=>{B(q,0,.9,C.balc);B([q[0]-1,q[1]-1,q[2]+2,q[3]+2],.9,.06,'#efe9df')});
    {const r=new T.Mesh(new T.BoxGeometry(.4,.28,.3),mat('#2a2d33'));r.position.set(wx(l.cx+l.cw/2-14),1.1,wz(l.att.y)+(l.S_?.55:-.55));inner.add(r)}
    const L=STAFF_LOOK,ki=LOJAS.indexOf(l);
    pessoa(VT[l.tipo]?.staff?{...L[ki%6],shirt:VT[l.tipo].staff}:L[ki%6],l.att.x,l.cv+28,balc);
    switch(l.tipo){
      case 'mercado':{pratMeshes(l,BS,B);pessoa(L[(ki+1)%6],xl+30,148,anda(xl+30,148,xr-40,148));
        // segundo caixa com operadora, cliente com carrinho e segurança na porta
        BS(rv(xl+34,54,46,66),0,.9,C.balc);B(rv(xl+32,53,50,67),.9,.06,'#efe9df');pessoa(L[(ki+4)%6],xl+57,82,balc);
        pessoa(L[(ki+5)%6],xl+84,90,anda(xl+84,90,xr-40,90));
        {const sg=pessoa({shirt:'#1b1c1f',skin:'#8a5a3c',hair:'#111',sex:'m'},X0+38,14,(c,t,x,y,f)=>{c.g.rotation.y=f+Math.sin(t*.45)*.7;c.armL.rotation.x=c.armR.rotation.x=-.25});
         const cap=new T.Mesh(new T.CylinderGeometry(.27,.27,.12,12),mat('#1b1c1f'));cap.position.y=1.62;sg.g.add(cap);
         const s2=sign('SEGURANÇA','#1b1c1f','#ffd166',1.3,.26,wx(X0+38),2.35,wz(yv(14)));inner.remove(s2);people.add(s2)}
        break}
      case 'lanch':{BS(rv(X0-44,158,88,D-2),0,.9,'#2a2d33');B(rv(X0-44,170,88,D-2),1.6,.15,'#9aa3ad');
          [[-30,0],[0,0],[30,0]].forEach(([dx])=>{const b=new T.Mesh(new T.CylinderGeometry(.22,.22,.06,14),mat('#1b1c1f'));b.position.set(wx(X0+dx),.95,wz(yv(166)));inner.add(b)});
          [[xr-30,40],[xr-30,80]].forEach(([x,v])=>{const t=new T.Mesh(new T.CylinderGeometry(.5,.5,.06,18),mat('#fff3e0'));t.position.set(wx(x),.75,wz(yv(v)));inner.add(t);
            const p=new T.Mesh(new T.CylinderGeometry(.06,.06,.7,8),mat('#555'));p.position.set(wx(x),.38,wz(yv(v)));inner.add(p)});
          pessoa(L[(ki+2)%6],X0+10,146,mexe,l.ry+Math.PI);pessoa(L[(ki+3)%6],xr-50,40,senta,l.ry+Math.PI/2);pessoa(L[(ki+5)%6],l.cx-20,l.cv-14,(c,t)=>{c.armR.rotation.x=-.3+Math.sin(t*1.5)*.2},l.ry+Math.PI);break}
      case 'pad':{BS(rv(xl+6,D-22,xr-xl-12,D-2),0,1.3,'#b5523b');B(rv(xl+6,D-22,xr-xl-12,D-2),1.3,.1,'#8a3a2a');
          B(rv(l.counter[0]+4,l.cv+1,l.cw-8,l.cv+11),.96,.35,'#bfe6ff');
          for(let k=0;k<5;k++){const b=new T.Mesh(new T.SphereGeometry(.13,10,8),mat('#d9a05a'));b.scale.set(1.5,.8,1);b.position.set(wx(l.counter[0]+14+k*(l.cw-28)/4),1.05,wz(yv(l.cv+6)));inner.add(b)}
          pessoa(L[(ki+2)%6],Math.min(xr-16,X0+38),D-32,mexe,l.ry+Math.PI);pessoa(L[(ki+4)%6],l.cx-12,l.cv-14,(c,t)=>{c.armR.rotation.x=-.3+Math.sin(t*1.5)*.2},l.ry+Math.PI);break}
      case 'acad':{[[xl+30],[xl+80]].forEach(([x])=>{BS(rv(x-14,D-50,28,D-10),0,.25,'#1b1c1f');B(rv(x-14,D-14,28,D-10),0,1.2,'#3a3f48')});
          BS(rv(xr-24,60,16,D-20),0,1.0,'#2a2d33');for(let k=0;k<4;k++)B(rv(xr-30,70+k*14,28,74+k*14),.5,.12,'#9aa3ad');
          pessoa(L[(ki+3)%6],xl+30,D-30,corre,l.ry+Math.PI);pessoa(L[(ki+1)%6],xr-44,96,anda(xr-44,96,xr-44,D-12));break}
      case 'shop':{pratMeshes(l,BS,B);
          B(rv(xl+10,40,16,56),0,.12,'#d9d2c3');{const m=new T.Mesh(new T.CylinderGeometry(.14,.2,1.4,10),mat('#f4e3c1'));m.position.set(wx(xl+18),.8,wz(yv(48)));inner.add(m)}
          pessoa(L[(ki+1)%6],xl+24,100,anda(xl+24,100,xr-30,100));pessoa(L[(ki+3)%6],xr-22,96,anda(xr-22,96,xr-22,62));break}
      case 'escola':{B(rv(xl+20,D-4,xr-xl-40,D-1),.6,1.1,'#24533a');B(rv(xl+20,D-4,xr-xl-40,D-1),.6,.06,'#8a5a3c');
          for(const x of [xl+16,xl+44,xr-60,xr-32])BS(rv(x,98,20,110),0,.55,'#c9a06b');
          pessoa(L[(ki+1)%6],xl+40,D-20,anda(xl+40,D-20,xr-40,D-20));pessoa(L[(ki+3)%6],xl+26,92,senta,l.ry+Math.PI);pessoa(L[(ki+5)%6],xr-50,92,senta,l.ry+Math.PI);break}
      case 'farm':case 'sorv':case 'barb':case 'flor':case 'pet':case 'cafe':{const v=VT[l.tipo],st={...L[(ki+1)%6],shirt:v.staff},cl=L[(ki+3)%6],cl2=L[(ki+5)%6];
        const W2=xr-xl,back=(c,h)=>{BS(rv(xl+6,D-14,W2-12,D-2),0,h,c)};
        const mesa=(x,vv,who)=>{const tb=new T.Mesh(new T.CylinderGeometry(.42,.42,.06,16),mat('#fff3e0'));tb.position.set(wx(x),.75,wz(yv(vv)));inner.add(tb);
          const pe=new T.Mesh(new T.CylinderGeometry(.05,.05,.7,8),mat('#555'));pe.position.set(wx(x),.38,wz(yv(vv)));inner.add(pe);sol(rv(x-9,vv-9,18,vv+9));
          if(who)pessoa(who,x+18,vv,senta,l.ry+Math.PI/2)};
        if(l.tipo==='farm'){back('#f4f4f4',1.45);for(let k=0;k<8;k++)for(const h of [.35,.75,1.1])B(rv(xl+10+k*((W2-20)/8),D-13,(W2-20)/8-3,D-4),h,.2,['#e8573f','#2f9a6a','#4f6d8f','#f2b134','#ffffff'][(k+Math.round(h*10))%5],false);
          {const g=new T.Group();[[.55,.18],[.18,.55]].forEach(([a,b])=>g.add(new T.Mesh(new T.BoxGeometry(a,b,.06),new T.MeshStandardMaterial({color:'#2fd07a',emissive:'#2fd07a',emissiveIntensity:.6}))));g.position.set(wx(X0),1.95,wz(yv(D-1)));inner.add(g)}
          BS(rv(xr-22,16,14,l.cv-10),0,1.05,'#f4f4f4');for(const h of [.3,.65])B(rv(xr-21,18,12,l.cv-12),h,.18,h<.5?'#bfe6ff':'#ffd166',false);
          pessoa(st,xl+30,D-24,anda(xl+30,D-24,xr-30,D-24));pessoa(cl,xr-40,24,anda(xr-40,22,xr-40,l.cv-18))}
        if(l.tipo==='sorv'){back('#fbe3ec',1.2);for(let k=0;k<6;k++)B([l.counter[0]+4+k*(l.counter[2]-8)/6,l.counter[1]+2,(l.counter[2]-8)/6-2,l.counter[3]-4],.97,.12,['#ffd1e3','#7b4a2a','#fff3c4','#9ad37a','#e8573f','#bfe6ff'][k],false);
          B(rv(xl+6,D-14,W2-12,D-2),1.2,.25,'#ffffff');pessoa(st,l.cx-14,l.cv+24,mexe,l.ry+Math.PI);mesa(xr-30,30,cl);if(l.cv>70)mesa(xr-30,62,cl2)}
        if(l.tipo==='barb'){for(let k=0;k<2;k++){const x=xl+30+k*(W2-60);B(rv(x-14,D-6,28,D-2),.8,.9,'#bfe6ff');BS(rv(x-8,D-26,16,D-14),0,.5,'#c0392b');B(rv(x-8,D-16,16,D-12),.5,.6,'#c0392b');
            pessoa(cl,x,D-20,senta,l.ry+Math.PI);pessoa(st,x+16,D-30,(c,t)=>{c.armR.rotation.x=-1.4+Math.sin(t*8)*.25;c.armL.rotation.x=-1.1})}
          BS(rv(xr-26,14,18,l.cv-12),0,.45,'#8a5a3c');pessoa(cl2,xr-18,26,senta,l.ry-Math.PI/2);
          {const pl=new T.Mesh(new T.CylinderGeometry(.12,.12,1.4,12),mat('#ffffff'));pl.position.set(wx(X0+34),.9,wz(l.wy+(l.S_?-6:6)));inner.add(pl);
           const st2=new T.Mesh(new T.CylinderGeometry(.125,.125,.25,12),mat('#c0392b'));st2.position.set(wx(X0+34),1.1,wz(l.wy+(l.S_?-6:6)));inner.add(st2)}}
        if(l.tipo==='flor'){back('#8a6a4a',.5);for(let k=0;k<7;k++){const x=xl+14+k*((W2-28)/6),c=['#e8573f','#ffd166','#b04ad0','#ff8fb1','#ffffff','#e86fa1','#f2b134'][k];
            const fl=new T.Mesh(new T.IcosahedronGeometry(.32,0),mat(c,{flatShading:true}));fl.position.set(wx(x),.9,wz(yv(D-8)));inner.add(fl)}
          for(let k=0;k<3;k++){const v2=18+k*((l.cv-30)/2),bk=new T.Mesh(new T.CylinderGeometry(.22,.18,.45,10),mat('#9aa3ad'));bk.position.set(wx(xr-18),.25,wz(yv(v2)));inner.add(bk);
            const fl=new T.Mesh(new T.IcosahedronGeometry(.3,0),mat(['#ff8fb1','#ffd166','#e8573f'][k],{flatShading:true}));fl.position.set(wx(xr-18),.65,wz(yv(v2)));inner.add(fl)}sol(rv(xr-26,10,16,l.cv-8));
          pessoa(st,l.cx+10,l.cv+26,mexe,l.ry+Math.PI);pessoa(cl,xr-44,30,anda(xr-44,24,xr-44,l.cv-20))}
        if(l.tipo==='pet'){back('#e9e2d6',1.2);for(let k=0;k<6;k++)for(const h of [.3,.75])B(rv(xl+10+k*((W2-20)/6),D-13,(W2-20)/6-4,D-5),h,.3,h<.5?'#b5823b':'#3d6fd1',false);
          {const aq=new T.Mesh(new T.BoxGeometry(.9,.6,.5),new T.MeshStandardMaterial({color:'#5ab0f0',transparent:true,opacity:.55}));aq.position.set(wx(xr-18),.95,wz(yv(30)));inner.add(aq);BS(rv(xr-26,20,16,40),0,.65,'#5a6270')}
          {const dog=new T.Group(),c=mat('#c9934a');const b=new T.Mesh(new T.BoxGeometry(.5,.25,.25),c);b.position.y=.3;dog.add(b);const h=new T.Mesh(new T.BoxGeometry(.22,.22,.22),c);h.position.set(.3,.42,0);dog.add(h);
           const tl=new T.Mesh(new T.BoxGeometry(.18,.05,.05),c);tl.position.set(-.3,.38,0);dog.add(tl);inner.add(dog);
           V.anim.push(t=>{const u=Math.sin(t*.7);dog.position.set(wx(xl+30+(u*.5+.5)*(W2-80)),.07,wz(yv(l.cv-22)));dog.rotation.y=Math.cos(t*.7)>0?0:Math.PI;tl.rotation.y=Math.sin(t*14)*.6})}
          pessoa(st,xl+30,D-24,anda(xl+30,D-24,xr-36,D-24));pessoa(cl,xl+44,34,(c,t)=>{c.armR.rotation.x=-.4+Math.sin(t*3)*.3})}
        if(l.tipo==='cafe'){back('#5a3a2a',.95);B(rv(xl+6,D-14,W2-12,D-2),.95,.05,'#efe9df');
          {const m=new T.Mesh(new T.BoxGeometry(.6,.5,.4),mat('#2a2d33',{metalness:.5,roughness:.3}));m.position.set(wx(l.cx),1.25,wz(yv(D-8)));inner.add(m)}
          B(rv(xl+6,D-4,W2-12,D-2),1.5,.6,'#2a1d17');
          pessoa(st,l.cx,D-24,mexe,l.ry);mesa(xr-30,30,cl);if(l.cv>70)mesa(xr-30,62,cl2)}
        break}
      case 'escr':{for(const x of [xl+24,xl+84,xr-110,xr-50]){BS(rv(x,D-46,40,D-26),0,.75,'#c9a06b');B(rv(x+10,D-30,20,D-27),.75,.4,'#1b1c1f')}
          pessoa(L[(ki+2)%6],xl+44,D-14,digita);pessoa(L[(ki+4)%6],xr-30,D-14,digita);break}
    }
    // o dono, perto da porta: é com ele que se pede emprego, aumento ou se faz a entrevista
    const own=l.own,B0=BOSS[l.k];if(B0){pessoa(B0.look,own.x,30,(c,t,x,y,f)=>{c.armR.rotation.x=-.15+Math.sin(t*1.3)*.12;c.g.rotation.y=f+Math.sin(t*.4)*.25});
      const sg=sign(B0.n+(B0.look.sex==='f'?' · dona':' · dono'),'#2a1d17','#ffd166',(B0.n.length+7)*.17+.3,.32,wx(own.x),2.55,wz(own.y));inner.remove(sg);people.add(sg)}
  }finally{G.sc=real}
  l._sol=true;real.add(inner);
  // à noite: placa FECHADO na porta e luminária acesa sobre a entrada
  {const z=l.S_?wz(y0+d)+.04:wz(y0)-.04;V.fech=sign('FECHADO','#c0392b','#fff',1.3,.36,wx(X0),1.15,z,l.S_?null:{side:THREE.DoubleSide});if(!l.S_)V.fech.rotation.y=Math.PI;V.fech.visible=false;
   const b=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),G.bulb);b.position.set(wx(X0),1.95,z+(l.S_?.12:-.12));real.add(b);V.fx=[V.fech,b]}
}
function lojaDraw(dt){
  if(!G.loja)return;const t=performance.now()/1000;
  for(const l of LOJAS){const V=G.loja[l.k];if(!V)continue;const [a,b,w,d]=l.r,open=lojaAberta(l);
    const perto=p=>!p.bus&&((p.x>a&&p.x<a+w&&p.y>b&&p.y<b+d)||(Math.abs(p.x-l.X0)<34&&(l.S_?p.y>b+d-8&&p.y<b+d+30:p.y>b-30&&p.y<b+8)));
    const seeIn=S.players.some(perto);
    if(V.seeIn!==seeIn){V.seeIn=seeIn;(G.shell[l.k]||[]).forEach(m=>m.visible=!seeIn);V.inner.visible=seeIn}
    V.people.visible=open;if(V.fech)V.fech.visible=!open&&!seeIn;
    const near=open&&S.players.some(p=>!p.bus&&Math.abs(p.x-l.X0)<40&&Math.abs(p.y-(l.wy+4))<44);
    V.doorA+=((near?1.5:0)-V.doorA)*Math.min(1,dt*6);V.door.rotation.y=V.doorA*(l.S_?1:-1);
    if(seeIn&&open)V.anim.forEach(f=>f(t))}}
// caixa medida no desenho (y do desenho, não do mapa): pra pintar a rua larga com precisão
function bxv(x,v,w,dv,y0,h,m,cast=false){const me=new THREE.Mesh(new THREE.BoxGeometry(w/U,h,dv/U),typeof m==='string'?mat(m):m);me.position.set(wx(x+w/2),y0+h/2,(v+dv/2)/U-15);return add(me,cast)}
function pane(x0,x1,y0,y1,z,m,ry=0){const me=new THREE.Mesh(new THREE.PlaneGeometry((x1-x0)/U,y1-y0),m);me.position.set(wx((x0+x1)/2),(y0+y1)/2,z);me.rotation.y=ry;G.sc.add(me);return me}
function signTex(txt,bg,fg,pw,ph){
  const c=document.createElement('canvas');c.width=pw;c.height=ph;const tex=new THREE.CanvasTexture(c);
  const draw=()=>{const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,pw,ph);g.fillStyle=fg;let fs=ph*.66;
    g.font=`800 ${fs}px "Baloo 2",Nunito,sans-serif`;const mw=g.measureText(txt).width;if(mw>pw*.9){fs*=pw*.9/mw;g.font=`800 ${fs}px "Baloo 2",Nunito,sans-serif`}
    g.textAlign='center';g.textBaseline='middle';g.fillText(txt,pw/2,ph/2+ph*.06);tex.needsUpdate=true};
  draw();G.signs.push(draw);return tex}
function sign(txt,bg,fg,w,h,x,y,z,o){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial(Object.assign({map:signTex(txt,bg,fg,Math.round(w*90),Math.round(h*90))},o||{})));m.position.set(x,y,z);G.sc.add(m);return m}

function decorB(d){const [x,y,w,dd]=d.r,top=y<250,fz=top?wz(y+dd)+.01:wz(y)-.01,ry=top?0:Math.PI;
  bx(x,y,w,dd,0,d.h,d.c);bx(x-4,y-4,w+8,dd+8,d.h,.15,'#7a6a62');
  for(let fy=.5;fy<d.h-.4;fy+=.9)for(let fx=x+14;fx<x+w-24;fx+=34)pane(fx,fx+20,fy,fy+.5,fz,G.winMat,ry);
  pane(x+w/2-16,x+w/2+16,0,1.2,fz,mat('#6b4b3a'),ry);
  sign(d.t.toUpperCase(),'#3a2f3c','#fff',Math.min(w/U-.4,d.t.length*.32+.6),.45,wx(x+w/2),d.h+.45,top?wz(y+dd)+.02:wz(y+dd/2))}

/* a cidade que cresce: tudo que muda com a fase fica num grupo que é refeito quando ela sobe */
// cores da casa em cada fase de vida: piso, linhas do piso, paredes, acabamento
const CASA_COR=[['#e3bf8f','#cfa673','#f6ead8','#8a5a44'],['#c9935f','#b07e4e','#e6f0f2','#4f6d7a'],['#9aa0a8','#8a9098','#ffffff','#2c3e50'],['#f1ece2','#dcd3c2','#fbf6ea','#c9a24a']];
function buildCity(){
  if(!S.players)return;const f=cidF(),vf=vidaF(),key=f+':'+S.city+':'+vf;if(G.cidKey===key)return;G.cidKey=key;
  if(G.casaM){const c=CASA_COR[vf];G.casaM.floor.color.set(c[0]);G.casaM.line.color.set(c[1]);G.casaM.wall.color.set(c[2]);G.casaM.trim.color.set(c[3])}
  if(G.cid)G.sc.remove(G.cid);
  const grp=new THREE.Group(),real=G.sc;G.sc=grp;
  try{NEWC(()=>cityMeshes(f))}finally{G.sc=real}
  real.add(grp);G.cid=grp;
}
function cityMeshes(f){
  const T=THREE;
  const tree=(x,y,s=1)=>{const t=new T.Mesh(new T.CylinderGeometry(.12,.17,1,8),mat('#7a5236'));t.position.set(wx(x),.5,wz(y));add(t);
    const l=new T.Mesh(new T.IcosahedronGeometry(.8*s,0),mat('#4f8a3f',{flatShading:true}));l.position.set(wx(x),.4+1.1*s,wz(y));add(l)};
  const post=(x,y)=>{const p=new T.Mesh(new T.CylinderGeometry(.06,.09,3.1,8),mat('#2b2b33'));p.position.set(wx(x),1.55,wz(y));add(p);
    const b=new T.Mesh(new T.SphereGeometry(.2,12,8),G.bulb);b.position.set(wx(x),3.15,wz(y));G.sc.add(b)};
  const bench=(x,y)=>{bx(x,y,60,12,.25,.08,'#8a5a3c');bx(x,y+10,60,4,.33,.35,'#8a5a3c')};
  const fence=(x,y,w,d)=>{const n=Math.round(w/20),m=Math.round(d/20);for(let k=0;k<n;k++){bx(x+k*w/n,y,w/n,4,0,.9,k%2?'#2a1d17':'#f2b134');bx(x+k*w/n,y+d-4,w/n,4,0,.9,k%2?'#2a1d17':'#f2b134')}
    for(let k=0;k<m;k++){bx(x,y+k*d/m,4,d/m,0,.9,k%2?'#2a1d17':'#f2b134');bx(x+w-4,y+k*d/m,4,d/m,0,.9,k%2?'#2a1d17':'#f2b134')}};

  // rua: buracos no começo, remendos depois, asfalto novo no fim
  // asfalto de verdade desde o começo; no bairro esquecido ainda tem buracos e remendos, que somem quando a cidade melhora
  if(f<2)[[560,334],[900,372],[1180,318],[1420,392],[1560,346],[1900,404],[260,380]].forEach(([x,v])=>bxv(x,v-8,f?36:26,f?18:14,.05,.009,f?'#5d6168':'#2c2e33'));
  const vR=vidaF();
  // setas pintadas nas faixas de carro (ida e volta)
  for(let x=640;x<2050;x+=380){bxv(x,370,24,3,.05,.008,'#f4f1ea');bxv(x+18,366,6,11,.05,.008,'#f4f1ea');
    bxv(x+180,340,24,3,.05,.008,'#f4f1ea');bxv(x+180,336,6,11,.05,.008,'#f4f1ea')}
  // cada fase de vida traz mais árvores e barraquinhas na calçada (e mais gente e carros: npcWant e carTick)
  {const livre=x=>!STOPS.some(s=>Math.abs(s.x-x)<50)&&!(x>390&&x<520);
   if(vR>=1)for(let x=560;x<2060;x+=vR>=2?160:320)if(livre(x))tree(x,358,.55);
   if(vR>=2)for(let x=640;x<2060;x+=240)if(livre(x))tree(x,252,.5);
   const stall=(x,y,c)=>{bx(x-20,y-7,40,14,0,.55,'#8a5a3c');bx(x-18,y-5,36,10,.55,.12,'#f4e3c1');
     [[-22,-9],[18,-9],[-22,5],[18,5]].forEach(([a,b2])=>bx(x+a,y+b2,3,3,0,1.1,'#dddddd'));bx(x-25,y-12,50,24,1.1,.08,c)};
   const BAR=[[1400,256,'#e8573f'],[850,354,'#22988a']];if(vR>=2)BAR.push([700,256,'#f2b134'],[1290,354,'#3d6fd1'],[1700,256,'#b04ad0']);if(vR>=3)BAR.push([1960,256,'#e86fa1'],[1720,354,'#2f7a3e']);
   if(vR>=1)BAR.forEach(([x,y,c])=>stall(x,y,c))}

  // Edifício Aurora: obra que termina
  {const A=[1330,60,160,170];
   if(f>=2)decorB(DECOR.find(d=>d.t==='Edifício Aurora'));
   else{const hh=f?2.8:1.3;bx(A[0],A[1],A[2],A[3],0,.15,'#9a9a9a');
     for(let x=A[0];x<A[0]+A[2];x+=50)for(const y of [A[1],A[1]+A[3]-10])bx(x,y,10,10,0,hh,'#b8b2a8');
     for(let fy=1.3;fy<=hh+.01;fy+=1.4)bx(A[0],A[1],A[2],A[3],fy-.12,.12,'#a8a29a');
     for(let x=A[0];x<A[0]+A[2];x+=20)bx(x,A[1]+A[3]+2,3,3,0,hh+.6,'#f2b134');
     bx(A[0],A[1]+A[3]+2,A[2],3,hh*.5,.06,'#f2b134');bx(A[0],A[1]+A[3]+2,A[2],3,hh+.5,.06,'#f2b134');
     bx(A[0]+130,A[1]+20,12,12,0,6.2,'#f2b134');bx(A[0]-30,A[1]+22,210,8,6.1,.25,'#f2b134');
     sign(f?'EDIFÍCIO AURORA · 60%':'EM OBRAS','#2a1d17','#f2b134',f?3.6:2.2,.42,wx(1410),hh+1.1,wz(A[1]+A[3])+.25)}}

  // padaria: fechada, depois reaberta
  {const P=DECOR.find(d=>d.t==='Padaria'),[x,y,w,d]=P.r;
   G.shell.pad=[];G.loja&&delete G.loja.pad;
   if(f>=1){vivaPrep(LOJA.pad);shellOf('pad',()=>{if(vivaOrig('pad')){decorB(P);bx(x,y+d,w,14,1.35,.08,'#e8573f')}else vivaShell(LOJA.pad);vivaPlaca(LOJA.pad)});lojaBuild(LOJA.pad);(G.vivaBuilt||(G.vivaBuilt={})).pad=vt('pad')+':'+(vivaAb('pad')?'a':'f')}
   else{bx(x,y,w,d,0,P.h,'#cdc4b8');bx(x-4,y-4,w+8,d+8,P.h,.15,'#7a6a62');
     for(let k=0;k<3;k++)bx(x+12+k*40,y+d,28,2,.6,.6,'#8a6a4a');
     sign('ALUGA-SE','#fff','#c0392b',2.2,.5,wx(x+w/2),P.h+.45,wz(y+d)+.02)}}

  // terreno da academia
  {const [x,y,w,d]=ACAD;G.shell.acad=[];G.loja&&delete G.loja.acad;
   if(f===0){bx(x,y,w,d,0,.04,'#b59a6a',false);[[x+30,y+40],[x+100,y+90],[x+60,y+120]].forEach(([a,b])=>bx(a,b,14,10,0,.25,'#8a8580'));
     for(let k=0;k<=6;k++)bx(x+k*(w-4)/6,y+d-4,4,4,0,.7,'#8a6a4a');bx(x,y+d-3,w,2,.5,.06,'#8a6a4a');
     sign('TERRENO À VENDA','#fff','#2a1d17',2.8,.45,wx(x+w/2),1.1,wz(y+d)+.1)}
   else if(f===1){bx(x,y,w,d,0,.05,'#c9a46b',false);fence(x,y,w,d);bx(x+30,y+30,90,80,0,1.2,'#b8b2a8');
     sign('EM BREVE: ACADEMIA','#e8573f','#fff',3.4,.5,wx(x+w/2),1.6,wz(y+d)+.05)}
   else{shellOf('acad',()=>{bx(x,y,w,d,0,2.6,'#5a6270');bx(x-4,y-4,w+8,d+8,2.6,.15,'#e8573f');
     pane(x+14,x+w-14,.4,2.1,wz(y+d)+.01,G.winMat);pane(x+w/2-14,x+w/2+14,0,1.4,wz(y+d)+.02,mat('#2a2d33'));
     sign('ACADEMIA','#e8573f','#fff',3.2,.6,wx(x+w/2),3.05,wz(y+d)+.02)});lojaBuild(LOJA.acad)}}

  // a praça: terreno baldio que vira praça
  {const [x,y,w,d]=PRACA;
   if(f===0){bx(x,y,w,d,0,.03,'#b8a27a',false);[[x+30,y+30],[x+120,y+60],[x+70,y+110]].forEach(([a,b])=>bx(a,b,16,12,0,.18,'#7a8a5a'));bx(x+130,y+110,18,14,0,.3,'#3a3a40')}
   else{bx(x,y,w,d,0,.03,'#9ad37a',false);bench(x+w/2-30,y+d/2+30);
     tree(x+22,y+24,f>=2?1:.6);tree(x+w-24,y+d-24,f>=2?1:.6);
     if(f>=2){tree(x+w-22,y+26,.9);tree(x+24,y+d-24,1.05);
       [[x+50,y+14],[x+100,y+14],[x+50,y+d-20],[x+100,y+d-20]].forEach(([a,b],k)=>bx(a,b,26,8,0,.14,['#e8573f','#ffd166','#b04ad0','#ff8fb1'][k]))}
     if(f>=3){const c=new T.Mesh(new T.CylinderGeometry(.9,1,.35,20),mat('#cfc8bd'));c.position.set(wx(x+w/2),.18,wz(y+d/2-14));add(c);
       const wa=new T.Mesh(new T.CylinderGeometry(.78,.78,.05,20),mat('#6fb6e8',{emissive:'#2a6a9a',emissiveIntensity:.3}));wa.position.set(wx(x+w/2),.34,wz(y+d/2-14));G.sc.add(wa);
       const j=new T.Mesh(new T.CylinderGeometry(.06,.12,.9,8),mat('#bfe6ff',{transparent:true,opacity:.8}));j.position.set(wx(x+w/2),.75,wz(y+d/2-14));G.sc.add(j);
       bench(x+16,y+d/2-20)}}}

  // postes novos
  const L=[];if(f>=1)L.push([1500,266],[1700,344]);if(f>=2)L.push([620,266],[1000,344],[1250,266],[1900,344]);if(f>=3)L.push([2040,266],[760,344]);
  L.forEach(([x,y])=>post(x,y));
  // bandeirinhas e floreiras no bairro próspero
  if(f>=3)for(let x=545;x<2040;x+=95){if(STOPS.some(s=>Math.abs(s.x-x)<40))continue;bx(x,254,22,8,0,.22,'#8a5a3c');bx(x+2,255,18,6,.22,.12,['#e8573f','#ffd166','#ff8fb1','#b04ad0'][(x/95|0)%4],false)}

  // ===== fases de vida: casa, móveis e bairro =====
  {const vf=vidaF(),gold=mat('#d4af37',{metalness:.7,roughness:.3});
   bx(300,144,84,6,.1,vf>=2?1.25:.95,['#8a5a44','#4f6d7a','#2c3e50','#c9a24a'][vf]);  // cabeceira da cama
   if(vf>=1){
     bx(150,112,120,96,.125,.004,['#c76b4f','#7fa3c9','#3a4a5a','#e9dfc8'][vf],false);  // tapete novo
     for(let x=40;x<400;x+=40){if(x>180&&x<260)continue;bx(x,252,26,8,0,.22,'#8a5a3c');bx(x+2,253,22,6,.22,.12,['#e8573f','#ffd166','#ff8fb1','#b04ad0'][(x/40|0)%4],false)}  // floreiras na calçada
     post(20,266);post(415,266)}
   if(vf>=2){[185,210,235].forEach(x=>{const c=new T.Mesh(new T.CylinderGeometry(.01,.01,.6,4),mat('#222'));c.position.set(wx(x),2.05,wz(160));G.sc.add(c);
       const l=new T.Mesh(new T.ConeGeometry(.16,.18,12,1,true),new T.MeshStandardMaterial({color:'#2c3e50',emissive:'#ffcf7a',emissiveIntensity:.5,side:T.DoubleSide}));l.position.set(wx(x),1.7,wz(160));G.sc.add(l)})}  // luminárias pendentes
   if(vf>=3){
     // lustre de cristal, piano de cauda e espelho dourado
     const lu=new T.Group();for(let k=0;k<10;k++){const a=k/10*Math.PI*2,c=new T.Mesh(new T.OctahedronGeometry(.09,0),new T.MeshStandardMaterial({color:'#fff',emissive:'#ffe8a8',emissiveIntensity:.8,roughness:.1}));c.position.set(Math.cos(a)*.45,0,Math.sin(a)*.45);lu.add(c)}
     const ar=new T.Mesh(new T.TorusGeometry(.45,.03,6,24),gold);ar.rotation.x=Math.PI/2;lu.add(ar);lu.position.set(wx(215),2.15,wz(140));G.sc.add(lu);
     bx(186,52,56,34,.1,.75,mat('#111',{roughness:.2,metalness:.3}));bx(186,52,56,6,.85,.5,mat('#111',{roughness:.2,metalness:.3}));bx(190,82,48,4,.62,.05,'#f4f4f4');
     bx(39,60,2,34,.7,.8,gold);bx(40,63,2,28,.74,.72,mat('#cfe6f7',{metalness:.6,roughness:.05}))}}

  // capítulo 3 (Luxo): capital à beira-mar, com praia, palmeiras e prédios de frente pro mar
  if(S.city===3){
    const palm=(x,y,s=1)=>{const t=new T.Mesh(new T.CylinderGeometry(.08,.14,2.4*s,7),mat('#9a7a52'));t.position.set(wx(x),1.2*s,wz(y));t.rotation.z=.08;add(t);
      for(let k=0;k<6;k++){const f=new T.Mesh(new T.ConeGeometry(.16,1.3*s,4),mat('#3f8f4a',{flatShading:true}));const a=k/6*Math.PI*2;f.position.set(wx(x)+Math.cos(a)*.5*s,2.35*s,wz(y)+Math.sin(a)*.5*s);f.rotation.set(Math.sin(a)*1.2,0,-Math.cos(a)*1.2);G.sc.add(f)}};
    const sea=new T.Mesh(new T.PlaneGeometry(300,90),mat('#2f9fd0',{emissive:'#155a80',emissiveIntensity:.3,roughness:.2,metalness:.2}));sea.rotation.x=-Math.PI/2;sea.position.set(wx(1050),.03,wz(-80)-45);G.sc.add(sea);
    bx(-1200,-90,4800,90,0,.04,'#f0dca0',false);
    for(let x=60;x<2100;x+=170)palm(x,-30,1.1);
    for(let x=520;x<2080;x+=210){if(STOPS.some(s=>Math.abs(s.x-x)<50))continue;palm(x,258,.8);palm(x+100,356,.8)}
    [[150,'#cfe6f7'],[700,'#e8d9b0'],[1250,'#d8e8f0'],[1800,'#f0e0c8']].forEach(([x,c],k)=>{const hh=9+k%2*3;bx(x,-75,90,40,0,hh,c);bx(x-3,-78,96,46,hh,.2,'#d4af37');
      for(let fy=1;fy<hh-.5;fy+=1.1)pane(x+8,x+82,fy,fy+.55,wz(-35)+.01,G.winMat)});
    for(let k=0;k<3;k++){const b=new T.Mesh(new T.ConeGeometry(.5,1.4,3),mat('#ffffff'));b.position.set(wx(400+k*600),.8,wz(-200-k*40));G.sc.add(b)}}

  // capítulo 2: arranha-céus no horizonte
  if(S.city===2){const n=f>=4?18:8;for(let k=0;k<n;k++){const x=40+k*(2000/n),hh=6+((k*37)%7)+(f>=4?3:0),w=70+(k%3)*20;
    bx(x,-160,w,80,0,hh,['#8aa0b8','#b0a8c8','#9fb8a8','#c8b0a0'][k%4]);
    for(let fy=1;fy<hh-.5;fy+=1.2)pane(x+10,x+w-10,fy,fy+.5,wz(-80)+.01,G.winMat)}}

  // patrões dos lugares que já abriram
  for(const k in BOSS){if(LOJA[k]||!PLACES[k].need||!PLACES[k].need())continue;const P=bossPos(k),z=wz(P.y-8),c=makeChar(BOSS[k].look);c.g.position.set(wx(P.x),.07,z);
    sign(BOSS[k].n,'#2a1d17','#ffd166',BOSS[k].n.length*.2+.5,.36,wx(P.x),2.55,z)}
}

function build(){
  OLDC=true;try{build0()}finally{OLDC=false}
}
function build0(){
  const T=THREE;
  // chão e ruas
  const gr=new T.Mesh(new T.PlaneGeometry(240,240),mat('#8cc56f'));gr.rotation.x=-Math.PI/2;gr.position.y=-.01;add(gr,false);
  NEWC(()=>{ruaDesenho()});
  [[420,-1200,90,3000],[200,250,50,30],[620,240,50,40],[840,240,50,40],[160,330,50,40],[705,330,50,40]].forEach(r=>{if(r[1]===250||r[1]===330||r[0]===420)return;bx(...r,0,.06,'#d9d2c3',false)});

  // janelas que acendem à noite
  G.winMat=new T.MeshStandardMaterial({color:'#9fc9e3',emissive:'#ffcf7a',emissiveIntensity:0,roughness:.3});
  G.bulb=new T.MeshStandardMaterial({color:'#fff3d0',emissive:'#ffd27a',emissiveIntensity:0});

  // casa (sem teto, estilo casa de bonecas)
  // piso, linhas do piso, paredes e acabamento da casa: materiais próprios, que mudam de cor com a fase de vida
  const CM=G.casaM={floor:new T.MeshStandardMaterial({color:'#e3bf8f',roughness:.85}),line:new T.MeshStandardMaterial({color:'#cfa673',roughness:.85}),
    wall:new T.MeshStandardMaterial({color:'#f6ead8',roughness:.85}),trim:new T.MeshStandardMaterial({color:'#8a5a44',roughness:.6})};
  bx(30,30,370,220,0,.1,CM.floor);
  for(let y=48;y<250;y+=18)bx(38,y,354,1.5,.1,.004,CM.line,false);
  const trim='#8a5a44';
  [[30,30,370,8,1.7],[30,30,8,220,1.7],[392,30,8,220,1.7],[30,242,170,8,.55],[250,242,150,8,.55]].forEach(([x,y,w,d,h])=>{bx(x,y,w,d,0,h,CM.wall);bx(x,y,w,d,h,.07,CM.trim)});
  pane(200,280,.75,1.4,wz(38)+.01,G.winMat);
  sign('CASA',trim,'#fff',2,.55,wx(215),2.05,wz(34));
  bx(48,40,38,44,.1,1.5,'#f4f6f8');bx(80,60,3,14,.9,.35,'#9aa3ad');
  bx(95,40,38,38,.1,.85,'#3d3f45');
  [[105,50],[123,50],[105,68],[123,68]].forEach(([x,y])=>{const b=new T.Mesh(new T.CylinderGeometry(.18,.18,.03,16),mat('#1b1c1f'));b.position.set(wx(x),.97,wz(y));G.sc.add(b)});
  bx(142,40,40,32,.1,.85,'#b9dcef');
  {const g=new T.Mesh(new T.CylinderGeometry(.22,.22,.55,16),new T.MeshStandardMaterial({color:'#4aa0d0',transparent:true,opacity:.75,roughness:.2}));g.position.set(wx(162),1.23,wz(54));add(g)}
  bx(318,40,64,30,.1,.7,trim);bx(334,44,32,4,.8,.48,'#2a2d33');
  pane(337,363,.86,1.24,wz(48)+.01,new T.MeshBasicMaterial({color:'#6fd0ff'}));
  bx(300,150,84,86,.1,.35,trim);bx(304,154,76,78,.45,.15,'#ffffff');bx(302,182,80,52,.58,.06,'#e8573f');
  bx(308,157,30,18,.6,.12,'#f3ebe0');bx(346,157,30,18,.6,.12,'#f3ebe0');
  bx(38,166,4,52,.65,.8,'#b98a52');bx(42,174,1,12,1.05,.28,'#ffffff');bx(42,192,1,12,.8,.28,'#ffd36b');bx(42,204,1,8,1.1,.22,'#f6a5a5');
  G.home=new T.PointLight('#ffcf8a',0,14,1.5);G.home.position.set(wx(215),2.4,wz(140));G.sc.add(G.home);
  // móveis compráveis (aparecem ao comprar)
  const M={},grp=id=>{const g=[];M[id]=g;return m=>{g.push(m);m.visible=false;return m}};
  // a casa começa vazia: vassoura, tapete e sofá também são comprados no computador
  {const a=grp('vassoura');const v=a(new T.Mesh(new T.CylinderGeometry(.035,.035,1.5,6),mat('#b98a52')));v.position.set(wx(42),.85,wz(128));v.rotation.z=-.18;add(v);
   a(bx(36,120,8,14,.1,.25,'#e2574c'));const b=a(new T.Mesh(new T.CylinderGeometry(.2,.16,.34,12),mat('#4aa0d0')));b.position.set(wx(48),.27,wz(150));add(b)}
  {const a=grp('chuveiro');a(bx(212,40,40,40,.1,.05,'#dfe7ee'));
   const gl=new T.MeshStandardMaterial({color:'#bfe6ff',transparent:true,opacity:.4,roughness:.1});
   a(bx(212,78,40,2,.1,1.5,gl));a(bx(250,40,2,40,.1,1.5,gl));a(bx(212,40,2,40,.1,1.5,gl));
   a(bx(229,40,4,3,.1,1.9,'#9aa3ad'));a(bx(225,42,12,8,1.9,.06,'#9aa3ad'))}
  // rádio (com luzinha quando toca), segurança da casa e guarda-roupa
  {const a=grp('radio');a(bx(158,222,22,12,0,.5,'#8a5a3c'));a(bx(160,224,18,8,.5,.32,'#2a2d33'));a(bx(162,228,6,2,.58,.14,'#bbbbbb'));a(bx(171,228,6,2,.58,.14,'#bbbbbb'));
   const L=new T.Mesh(new T.SphereGeometry(.05,8,6),new T.MeshBasicMaterial({color:'#3dff7a'}));L.position.set(wx(169),.88,wz(226));G.sc.add(L);G.radioLed=L;L.visible=false}
  {const a=grp('cadeado');a(bx(252,250,6,4,.85,.2,'#d4af37'))}
  {const a=grp('grade');[[50,120],[290,360]].forEach(([x0,x1])=>{for(let x=x0;x<=x1;x+=10)a(bx(x,250,2,2,.5,1.4,'#3a3a40'));a(bx(x0,250,x1-x0+2,2,.5,.06,'#3a3a40'));a(bx(x0,250,x1-x0+2,2,1.85,.06,'#3a3a40'))})}
  {const a=grp('alarme');a(bx(186,250,10,3,2.1,.24,'#f4f4f4'));a(bx(189,251,4,3,2.2,.08,'#e8573f'))}
  bx(378,104,14,46,0,1.9,'#8a5a44');bx(377,126,1,2,.9,.1,'#d4af37');
  {const a=grp('tapete');a(bx(150,120,120,80,.1,.02,'#c76b4f',false));a(bx(160,130,100,60,.12,.005,'#e09a6a',false))}
  {const a=grp('sofa');a(bx(60,214,90,26,.1,.4,'#d08a3a'));a(bx(60,232,90,8,.1,.9,'#a8692a'));a(bx(60,214,8,26,.1,.62,'#a8692a'));a(bx(142,214,8,26,.1,.62,'#a8692a'))}
  {const a=grp('mesa');const t=a(new T.Mesh(new T.CylinderGeometry(.85,.85,.08,24),mat('#a0663a')));t.position.set(wx(210),.85,wz(160));add(t);
   const l=a(new T.Mesh(new T.CylinderGeometry(.1,.14,.75,8),mat('#7a4e36')));l.position.set(wx(210),.47,wz(160));add(l);
   [[-1,0],[1,0],[0,-1],[0,1]].forEach(([dx,dz])=>{a(bx(210+dx*30-8,160+dz*30-8,16,16,.1,.45,'#7a4e36'))});}
  {const a=grp('tv');a(bx(70,176,70,10,.1,.45,'#3a2c24'));a(bx(80,180,50,4,.55,.6,'#1b1c1f'));
   const s=a(new T.Mesh(new T.PlaneGeometry(2.3,.5),new T.MeshBasicMaterial({color:'#5fa8e8'})));s.position.set(wx(105),.85,wz(184)+.012);G.sc.add(s)}
  {const a=grp('estante');a(bx(376,80,16,56,.1,1.5,'#7a4e36'));
   ['#e8573f','#22988a','#f2b134','#4f6d8f','#b27aa0'].forEach((c,k)=>{a(bx(372,84+k*10,4,8,.55,.35,c));a(bx(372,86+k*9,4,7,1.05,.32,c))})}
  {const a=grp('cort');a(bx(186,38,12,4,.6,1.0,'#c0392b'));a(bx(282,38,12,4,.6,1.0,'#c0392b'));a(bx(186,38,108,3,1.55,.08,'#7a4e36'))}
  {const a=grp('lumi');const p=a(new T.Mesh(new T.CylinderGeometry(.04,.04,1.4,6),mat('#2b2b33')));p.position.set(wx(282),.8,wz(222));add(p);
   const s=a(new T.Mesh(new T.ConeGeometry(.28,.35,14,1,true),new T.MeshStandardMaterial({color:'#f6e2b0',emissive:'#ffcf7a',emissiveIntensity:.6,side:T.DoubleSide})));s.position.set(wx(282),1.55,wz(222));add(s)}
  {const a=grp('plantas');[[290,52],[196,228],[380,222]].forEach(([x,y])=>{a(bx(x-8,y-8,16,16,.1,.35,'#c76b4f'));const f=a(new T.Mesh(new T.IcosahedronGeometry(.38,0),mat('#4f8a3f',{flatShading:true})));f.position.set(wx(x),.8,wz(y));add(f)})}
  {const a=grp('quadros');[[322,'#f2b134'],[360,'#22988a']].forEach(([x,c])=>{a(bx(x-12,38,24,2,1.1,.45,'#3a2c24'));const p=a(new T.Mesh(new T.PlaneGeometry(.95,.35),new T.MeshBasicMaterial({color:c})));p.position.set(wx(x),1.32,wz(40.2));G.sc.add(p)})}
  G.mov=M;
  // sujeira no chão
  G.dirt=[];for(let k=0;k<14;k++){const d=new T.Mesh(new T.CircleGeometry(.18+(k%3)*.08,10),new T.MeshBasicMaterial({color:'#6b5a40',transparent:true,opacity:.55,depthWrite:false}));
    d.rotation.x=-Math.PI/2;d.position.set(wx(50+(k*97)%330),.105+k*.0005,wz(60+(k*53)%170));d.visible=false;G.sc.add(d);G.dirt.push(d)}
  // porta da frente (gira pra dentro) e chaveiro
  {const pv=new T.Group();pv.position.set(wx(201),.1,wz(246));G.sc.add(pv);
   const d=new T.Mesh(new T.BoxGeometry(48/U,1.5,.12),mat('#9a5f3a'));d.position.set(24/U,.75,0);d.castShadow=true;pv.add(d);
   const k=new T.Mesh(new T.SphereGeometry(.07,10,8),mat('#f2b134',{metalness:.6,roughness:.3}));k.position.set(42/U,.75,.1);pv.add(k);
   const k2=k.clone();k2.position.z=-.1;pv.add(k2);G.door=pv;G.doorA=0;
   [[197,1.6],[250,1.6]].forEach(([x,h])=>bx(x,242,4,8,0,h,trim));bx(197,242,57,8,1.6,.12,trim);
   bx(272,240,14,3,.35,.3,'#8a5a44');
   const key=new T.Group(),km=mat('#f2b134',{metalness:.6,roughness:.3});
   const ring=new T.Mesh(new T.TorusGeometry(.07,.025,6,12),km);ring.position.y=.2;key.add(ring);
   const sh=new T.Mesh(new T.BoxGeometry(.04,.2,.03),km);sh.position.y=.05;key.add(sh);
   key.position.set(wx(279),.42,wz(239)-.05);G.sc.add(key);G.keyHook=key}
  // pessoas na rua
  G.npc=[];
  // berço (aparece com o bebê)
  {const g=new T.Group(),wood=mat('#f1e3c8');
   const p=(w,h,d,x,y,z,m=wood)=>{const me=new T.Mesh(new T.BoxGeometry(w,h,d),m);me.position.set(x,y,z);me.castShadow=true;g.add(me)};
   p(1.3,.08,.8,0,.5,0);p(1.2,.1,.7,0,.58,0,mat('#bfe3f5'));[[-.62,-.37],[.62,-.37],[-.62,.37],[.62,.37]].forEach(([x,z])=>p(.07,1,.07,x,.5,z));
   for(let k=-5;k<=5;k++){p(.035,.45,.035,k*.11,.85,-.37);p(.035,.45,.035,k*.11,.85,.37)}p(1.3,.06,.06,0,1.08,-.37);p(1.3,.06,.06,0,1.08,.37);
   const b=new T.Mesh(new T.SphereGeometry(.13,12,10),mat('#f0c9a8'));b.position.set(-.3,.72,0);g.add(b);p(.5,.12,.4,.1,.7,0,mat('#ffd36b'));
   g.position.set(wx(270),.1,wz(85));g.visible=false;G.sc.add(g);G.berco=g}
  // ponto de ônibus / rodoviária no fim da rua
  {const g=new T.Group(),m=mat('#2f5d8a'),gl=new T.MeshStandardMaterial({color:'#bfe6ff',transparent:true,opacity:.45});
   const p=(w,h,d,x,y,z,mm=m)=>{const me=new T.Mesh(new T.BoxGeometry(w,h,d),mm);me.position.set(x,y,z);me.castShadow=true;g.add(me)};
   p(.12,2.4,.12,-.9,1.2,-.6);p(.12,2.4,.12,.9,1.2,-.6);p(.12,2.4,.12,-.9,1.2,.6);p(.12,2.4,.12,.9,1.2,.6);p(2.1,.12,1.5,0,2.45,0,mat('#e8573f'));
   p(.05,1.6,1.3,.92,1.3,0,gl);p(.3,.08,1.1,.6,.55,0,mat('#8a6a4a'));p(.1,.5,.1,.6,.3,0);
   p(.1,3,.1,-1.3,1.5,.9,mat('#9aa3ad'));p(.7,.5,.06,-1.3,2.9,.9,mat('#ffd36b'));
   g.position.set(wx(1372),.1,wz(354));G.sc.add(g)}

  // mercado (a casca de fora some quando alguém entra: dá pra ver o interior)
  G.shell={};
  shellOf('mercado',()=>{
  bx(530,40,230,200,0,2.6,'#f2efe8');bx(526,36,238,208,2.6,.15,'#d9d4ca');
  bx(530,236,230,7,2.05,.65,'#e2574c');sign('MERCADO','#e2574c','#fff',5.4,.55,wx(645),2.37,wz(243)+.01);
  pane(545,615,.45,1.75,wz(240)+.01,G.winMat);pane(675,745,.45,1.75,wz(240)+.01,G.winMat);
  pane(625,665,0,1.5,wz(240)+.01,mat('#6b4b3a'));
  for(let x=530,k=0;x<760;x+=23,k++){const a=new T.Mesh(new T.BoxGeometry(23/U,.05,.9),mat(k%2?'#e2574c':'#ffffff'));a.position.set(wx(x+11.5),1.92,wz(240)+.4);a.rotation.x=.32;add(a)}
  });

  // lanchonete
  G.vivaBuilt=Object.assign(G.vivaBuilt||{},{lanch:'lanch:a'});
  shellLanch=()=>{
  bx(790,40,150,200,0,2.2,'#f6c344');bx(786,36,158,208,2.2,.15,'#d9a83a');
  bx(790,236,150,7,1.65,.55,'#c94f2c');sign('LANCHONETE','#c94f2c','#fff',6.6,.48,wx(865),1.92,wz(243)+.01);
  pane(800,840,.5,1.45,wz(240)+.01,G.winMat);pane(890,930,.5,1.45,wz(240)+.01,G.winMat);
  pane(845,885,0,1.4,wz(240)+.01,mat('#6b4b3a'));
  {const s=new T.Mesh(new T.CylinderGeometry(.45,.45,.12,24),mat('#c94f2c'));s.position.set(wx(865),2.55,wz(140));s.rotation.x=Math.PI/2.6;add(s);
   const t=new T.Mesh(new T.CylinderGeometry(.5,.5,.12,24),mat('#f2b134'));t.position.set(wx(865),2.45,wz(140)+.02);t.rotation.x=Math.PI/2.6;add(t)}
  };
  shellOf('lanch',()=>shellLanch());

  // escritório (fica transparente quando alguém passa atrás)
  const oM=new T.MeshStandardMaterial({color:'#7fa7c9',roughness:.5,transparent:true}),oW=new T.MeshStandardMaterial({color:'#cfe6f7',emissive:'#ffcf7a',emissiveIntensity:0,roughness:.2,transparent:true}),
        oC=new T.MeshStandardMaterial({color:'#3c5a7a',transparent:true}),oD=new T.MeshStandardMaterial({color:'#2a3a4a',transparent:true});
  G.offWin=oW;
  shellOf('escr',()=>{
  bx(60,370,250,190,0,3.6,oM);bx(56,366,258,198,3.6,.15,oC);
  for(let x=76;x<300;x+=44)for(const y of [.45,1.45,2.45]){pane(x,x+32,y,y+.7,wz(560)+.01,oW);pane(x,x+32,y,y+.7,wz(370)-.01,oW,Math.PI)}
  pane(165,205,0,1.5,wz(370)-.02,oD,Math.PI);
  const os=sign('ESCRITÓRIO','#3c5a7a','#fff',5.4,.8,wx(185),4.35,wz(470),{transparent:true});
  G.fade={rect:[60,370,250,190],mats:[oM,oW,oC,oD,os.material]};
  });

  NEWC(()=>{
  // shopping
  shellOf('shop',()=>{
  bx(560,395,190,150,0,2.1,'#efe4f5');bx(556,391,198,158,2.1,.15,'#8e63b0');
  pane(630,680,0,1.6,wz(395)-.02,mat('#bfe6ff'),Math.PI);pane(572,618,.5,1.7,wz(395)-.02,G.winMat,Math.PI);pane(692,738,.5,1.7,wz(395)-.02,G.winMat,Math.PI);
  pane(572,640,.5,1.7,wz(545)+.01,G.winMat);pane(670,738,.5,1.7,wz(545)+.01,G.winMat);
  sign('SHOPPING','#8e63b0','#fff',4.4,.6,wx(655),2.75,wz(545)+.02);
  });
  // prédios do caminho
  DECOR.filter(d=>!d.shop&&!d.evo).forEach(d=>d.t==='Escola de cursos'?shellOf('escola',()=>decorB(d)):decorB(d));
  // interior das lojas (padaria e academia são montadas junto com a cidade, porque mudam com as fases)
  LOJAS.forEach(l=>{if(l.k!=='pad'&&l.k!=='acad')lojaBuild(l)});
  // praças com banco e árvores
  PARKS.forEach(([x,y,w,d],k)=>{bx(x,y,w,d,0,.03,'#9ad37a',false);bx(x+w/2-30,y+d/2-6,60,12,.25,.08,'#8a5a3c');bx(x+w/2-30,y+d/2+4,60,4,.33,.35,'#8a5a3c');
    [[x+20,y+22],[x+w-22,y+26],[x+24,y+d-24],[x+w-20,y+d-20]].forEach(([tx,ty],j)=>{const s=.85+((k+j)%3)*.15;
      const t=new T.Mesh(new T.CylinderGeometry(.12,.17,1,8),mat('#7a5236'));t.position.set(wx(tx),.5,wz(ty));add(t);
      const f=new T.Mesh(new T.IcosahedronGeometry(.8*s,0),mat(j%2?'#5b9a46':'#4f8a3f',{flatShading:true}));f.position.set(wx(tx),1.5*s,wz(ty));add(f)})});
  // pontos de ônibus
  STOPS.forEach(s=>{const top=s.y<305,z=wz(top?s.y-2:s.y+3),X=wx(s.x),g=new T.Group();
    const p=(w,hh,d,x,y,zz,m)=>{const me=new T.Mesh(new T.BoxGeometry(w,hh,d),m);me.position.set(x,y,zz);me.castShadow=true;g.add(me)};
    const m=mat('#2f5d8a');p(.1,2.2,.1,-1,1.1,0,m);p(.1,2.2,.1,1,1.1,0,m);p(2.3,.1,1,0,2.25,0,mat('#f2b134'));p(1.8,.08,.4,0,.5,top?-.2:.2,mat('#8a6a4a'));
    g.position.set(X,.07,z);G.sc.add(g);sign('ÔNIBUS · '+s.n.toUpperCase(),'#2f5d8a','#fff',2.3,.32,X,2.55,z+(top?.52:-.52),top?null:{side:T.DoubleSide})});
  // patrões na porta de cada trabalho
  for(const k in BOSS){if(LOJA[k]||PLACES[k].need)continue;const P=bossPos(k),c=makeChar(BOSS[k].look);c.g.position.set(wx(P.x),.07,wz(P.y+(P.y<305?-8:8)));c.g.rotation.y=P.y<305?0:Math.PI;
    const s=sign(BOSS[k].n,'#2a1d17','#ffd166',BOSS[k].n.length*.2+.5,.36,wx(P.x),2.55,wz(P.y+(P.y<305?-8:8)));s.rotation.y=0}
  vizMeshes();etapa5Meshes();etapa6Meshes();etapa7Meshes();kekoMeshes();hospMeshes();
  // o ônibus
  {const g=new T.Group(),body=mat('#f2b134'),dk=mat('#2a2d33'),gl=mat('#bfe6ff',{emissive:'#ffcf7a',emissiveIntensity:0});
   const p=(w,hh,d,x,y,z,m)=>{const me=new T.Mesh(new T.BoxGeometry(w,hh,d),m);me.position.set(x,y,z);me.castShadow=true;g.add(me);return me};
   p(4.6,1.5,1.5,0,1.05,0,body);p(4.62,.5,1.52,0,1.35,0,gl);p(4.7,.12,1.6,0,1.84,0,mat('#e8573f'));p(.06,.7,1.2,2.31,1.15,0,gl);
   [[-1.5,.75],[1.5,.75],[-1.5,-.75],[1.5,-.75]].forEach(([x,z])=>{const w=new T.Mesh(new T.CylinderGeometry(.32,.32,.2,14),dk);w.rotation.x=Math.PI/2;w.position.set(x,.32,z);g.add(w)});
   G.sc.add(g);G.bus=g;G.busGlass=gl}
  });
  // chuva
  {const N=3800,pos=new Float32Array(N*3);for(let k=0;k<N;k++){pos[k*3]=-32+Math.random()*(W/U+11);pos[k*3+1]=Math.random()*14;pos[k*3+2]=-18+Math.random()*42}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));
   G.rain=new T.Points(geo,new T.PointsMaterial({color:'#d6e6ff',size:.09,transparent:true,opacity:.75,depthWrite:false}));G.rain.visible=false;
   // a placa de vídeo é quem faz os pingos caírem: antes as 3800 posições eram refeitas e reenviadas a cada quadro
   G.rainY={value:0};G.rain.frustumCulled=false;G.rain.material.onBeforeCompile=sh=>{sh.uniforms.cai=G.rainY;
    sh.vertexShader='uniform float cai;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.y=mod(transformed.y-cai,14.);')};G.sc.add(G.rain)}
  G.skyRain=new T.Color('#7d8a96');

  // obra
  bx(560,370,340,200,0,.05,'#c9a46b',false);
  const fence=(x,y,w,d,n,horiz)=>{for(let k=0;k<n;k++)bx(horiz?x+k*w/n:x,horiz?y:y+k*d/n,horiz?w/n:w,horiz?d:d/n,0,.9,k%2?'#2a1d17':'#f2b134')};
  fence(560,370,340,4,17,true);fence(560,566,340,4,17,true);fence(560,370,4,200,10,false);fence(896,370,4,200,10,false);
  bx(600,420,160,100,.05,.12,'#9a9a9a');bx(600,420,160,12,.17,1.4,'#b5523b');bx(600,420,12,100,.17,1.4,'#b5523b');bx(748,420,12,60,.17,.9,'#b5523b');
  bx(640,500,60,8,.17,.6,'#b5523b');
  bx(818,470,14,14,0,6.6,'#f2b134');bx(640,472,250,10,6.5,.25,'#f2b134');bx(872,466,26,22,6.1,.55,'#555a60');bx(812,464,26,26,5.7,.7,'#e2574c');
  bx(689,476,2,2,3.3,3.2,'#222');bx(674,462,32,28,2.8,.5,'#b5523b');
  {const c=new T.Mesh(new T.ConeGeometry(1.1,.9,10),mat('#e0c08a',{flatShading:true}));c.position.set(wx(845),.5,wz(530));add(c)}
  [[600,535],[630,540],[612,548]].forEach(([x,y])=>bx(x,y,22,12,.05,.22,'#e8e2d6'));
  bx(678,372,4,4,0,1.9,'#2a1d17');bx(778,372,4,4,0,1.9,'#2a1d17');
  sign('OBRA','#2a1d17','#f2b134',2.8,.65,wx(730),1.55,wz(376));

  // hamburgueria (cozinha aberta, sem teto)
  G.kv={b:{slots:[]},p:{slots:[]}};
  const slotMesh=(geo,X,Y,Z)=>{const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#e07a7a',roughness:.7}));m.position.set(X,Y,Z);m.visible=false;add(m);return m};
  // salão maior: cozinha no fundo (só quem está no turno passa pela portinha) e salão com mesas na frente
  bx(980,40,410,200,0,.1,'#efe6d8');
  bx(988,48,394,92,.1,.006,'#c9d1d6',false);
  for(let x=988;x<1382;x+=28)for(let y=148;y<232;y+=28)if(((x-988)/28+(y-148)/28)%2<1)bx(x,y,Math.min(28,1382-x),28,.1,.004,'#d9cdb8',false);
  // balcão que separa o salão da cozinha, com caixa registradora e a portinha dos funcionários
  bx(988,130,342,12,.1,.95,'#c0392b');bx(986,128,346,16,1.05,.06,'#f4efe6');
  bx(1150,131,22,10,1.11,.3,'#2a2d33');bx(1153,132,16,4,1.41,.1,'#3dff7a');
  {const g=G.kekoGate=bx(1332,134,48,4,.1,.75,'#8a5a3c');g.material=g.material.clone();g.material.transparent=true;g.material.opacity=.85}
  sign('SÓ FUNCIONÁRIOS','#111114','#ffd166',1.3,.22,wx(1356),1.15,wz(140));
  // fachada preta e vermelha da Keko, com o logo na placa redonda
  [[980,40,410,8,1.6],[980,40,8,200,1.6],[1382,40,8,200,1.6],[980,232,160,8,.55],[1190,232,200,8,.55]].forEach(([x,y,w,d,h])=>{bx(x,y,w,d,0,h,'#1d1d21');bx(x,y,w,d,h-.22,.16,'#c0392b');bx(x,y,w,d,h,.07,'#111114')});
  G.kekoLogo=new T.TextureLoader().load(KEKO_LOGO);
  const logo=(X,Y,Z,r,ry=0)=>{const g=new T.Group();const ring=new T.Mesh(new T.CylinderGeometry(r*1.06,r*1.06,.08,40),mat('#c0392b'));ring.rotation.x=Math.PI/2;g.add(ring);
    const disc=new T.Mesh(new T.CircleGeometry(r,40),new T.MeshBasicMaterial({map:G.kekoLogo}));disc.position.z=.045;g.add(disc);g.position.set(X,Y,Z);g.rotation.y=ry;G.sc.add(g);return g};
  bx(1088,36,154,6,1.6,.9,'#111114');logo(wx(1165),2.45,wz(40)+.06,.95);
  // totem na calçada: a placa redonda vista de longe
  {const p=new T.Mesh(new T.CylinderGeometry(.08,.1,3.2,8),mat('#111114'));p.position.set(wx(1290),1.6,wz(246));add(p);logo(wx(1290),3.55,wz(246)+.06,.7)}
  sign('KEKO · BURGUER & PIZZAS','#111114','#e8413a',5.2,.42,wx(1165),.9,wz(240)+.01);
  bx(1008,48,314,30,.1,.85,'#9aa3ad');bx(1008,48,314,30,.95,.04,'#c7ced6');
  bx(1012,48,56,30,.99,.9,'#e8eef2');sign('CARNES','#e8eef2','#2a1d17',1.2,.3,wx(1040),1.55,wz(78)+.01);
  bx(1080,50,62,26,.99,.06,'#2b2b2f');
  G.kv.b.slots=[1097,1125].map(x=>slotMesh(new T.CylinderGeometry(.24,.24,.08,16),wx(x),1.1,wz(63)));
  G.kv.b.glow=bx(1082,52,58,22,1.0,.05,new T.MeshStandardMaterial({color:'#3a2a24',emissive:'#ff6a2a',emissiveIntensity:0}),false);
  bx(1150,52,60,22,.99,.06,'#c9a06b');
  [1160,1180,1200].forEach(x=>{const b=new T.Mesh(new T.SphereGeometry(.18,12,8,0,Math.PI*2,0,Math.PI/2),mat('#e0a85a'));b.position.set(wx(x),1.05,wz(63));add(b)});
  {const b=new T.Mesh(new T.CylinderGeometry(.26,.22,.7,14),mat('#4a5560'));b.position.set(wx(1312),.45,wz(94));add(b)}
  // mesas do salão com bancos (é aqui que se senta pra comer)
  KEKO_MESAS.forEach(([x,y])=>{const t=new T.Mesh(new T.CylinderGeometry(.75,.75,.08,20),mat('#fff3e0'));t.position.set(wx(x),.85,wz(y));add(t);
    const l=new T.Mesh(new T.CylinderGeometry(.08,.08,.75,8),mat('#555'));l.position.set(wx(x),.45,wz(y));add(l);
    [-1,1].forEach(s=>{const b=new T.Mesh(new T.CylinderGeometry(.28,.28,.1,14),mat('#c0392b'));b.position.set(wx(x+s*26),.5,wz(y));add(b);
      const lb=new T.Mesh(new T.CylinderGeometry(.05,.05,.45,6),mat('#555'));lb.position.set(wx(x+s*26),.25,wz(y));add(lb)})});
  // janela do motoboy na cozinha
  bx(1382,80,8,40,.9,.7,'#bfe6ff');
  // pizzaria
  bx(1000,370,330,190,0,.1,'#efe2cc');
  [[1000,370,140,8,1.4],[1190,370,140,8,1.4],[1000,370,8,190,1.4],[1322,370,8,190,1.4],[1000,552,330,8,.55]].forEach(([x,y,w,d,h])=>{bx(x,y,w,d,0,h,'#1d1d21');bx(x,y,w,d,h-.22,.16,'#c0392b');bx(x,y,w,d,h,.07,'#111114')});
  sign('KEKO PIZZAS','#111114','#e8413a',5.2,.7,wx(1165),1.85,wz(372));logo(wx(1040),2.4,wz(366),.6,Math.PI);
  bx(1008,520,314,32,.1,.85,'#b98a5a');bx(1008,520,314,32,.95,.04,'#d8c3a0');
  {const f=new T.Mesh(new T.CylinderGeometry(.35,.28,.25,16),mat('#f3eadb'));f.position.set(wx(1040),1.1,wz(536));add(f)}
  {const a=new T.Mesh(new T.CylinderGeometry(.22,.2,.2,14),mat('#c0392b'));a.position.set(wx(1098),1.08,wz(536));add(a);
   const c=new T.Mesh(new T.CylinderGeometry(.22,.2,.2,14),mat('#f2d06b'));c.position.set(wx(1124),1.08,wz(536));add(c)}
  bx(1155,530,70,24,.99,.85,'#b5523b');
  {const d=new T.Mesh(new T.SphereGeometry(.85,16,10,0,Math.PI*2,0,Math.PI/2),new T.MeshStandardMaterial({color:'#a5452f',emissive:'#ff7a2a',emissiveIntensity:0,roughness:.9}));d.position.set(wx(1190),1.84,wz(542));add(d);G.kv.p.glow=d}
  G.kv.p.slots=[1172,1208].map(x=>slotMesh(new T.CylinderGeometry(.3,.3,.05,18),wx(x),1.0,wz(524)));
  bx(1240,526,40,24,.99,.32,'#c9a06b');bx(1243,529,34,18,1.31,.2,'#d7b07a');
  {const b=new T.Mesh(new T.CylinderGeometry(.26,.22,.7,14),mat('#4a5560'));b.position.set(wx(1016),.45,wz(474));add(b)}
  // salão com piso xadrez, mesas e o balcão que separa da cozinha (portinha só pra quem está no turno)
  for(let x=1008;x<1322;x+=28)for(let y=378;y<455;y+=28)if(((x-1008)/28+(y-378)/28)%2<1)bx(x,y,Math.min(28,1322-x),Math.min(28,455-y),.1,.004,'#e6d2b5',false);
  [[1008,132],[1190,132]].forEach(([x,w])=>{bx(x,455,w,12,.1,.95,'#2f7a3e');bx(x-2,453,w+4,16,1.05,.06,'#f4efe6')});
  {const g=G.pizzGate=bx(1140,459,50,4,.1,.75,'#8a5a3c');g.material=g.material.clone();g.material.transparent=true;g.material.opacity=.85}
  sign('SÓ FUNCIONÁRIOS','#111114','#ffd166',1.3,.22,wx(1165),1.15,wz(455));
  bx(1272,455,40,12,1.11,.08,'#2f7a3e');bx(1272,455,4,12,1.11,.6,'#2f7a3e');bx(1308,455,4,12,1.11,.6,'#2f7a3e');bx(1272,455,40,12,1.7,.08,'#2f7a3e');
  sign('RETIRADA','#2f7a3e','#fff',.95,.24,wx(1292),1.98,wz(455));
  PIZZ_MESAS.forEach(([x,y])=>{const t=new T.Mesh(new T.CylinderGeometry(.75,.75,.08,20),mat('#f4efe6'));t.position.set(wx(x),.85,wz(y));add(t);
    const tc=new T.Mesh(new T.CylinderGeometry(.5,.5,.09,4),mat('#c0392b'));tc.position.set(wx(x),.86,wz(y));tc.rotation.y=Math.PI/4;add(tc);
    const l=new T.Mesh(new T.CylinderGeometry(.08,.08,.75,8),mat('#555'));l.position.set(wx(x),.45,wz(y));add(l);
    [-1,1].forEach(s=>{const b=new T.Mesh(new T.CylinderGeometry(.28,.28,.1,14),mat('#2f7a3e'));b.position.set(wx(x+s*26),.5,wz(y));add(b);
      const lb=new T.Mesh(new T.CylinderGeometry(.05,.05,.45,6),mat('#555'));lb.position.set(wx(x+s*26),.25,wz(y));add(lb)})});
  // forno a lenha: cúpula de tijolo, boca acesa, chaminé e lenha do lado
  {const m=new T.Mesh(new T.CircleGeometry(.42,18,0,Math.PI),new T.MeshStandardMaterial({color:'#2a1208',emissive:'#ff6a1a',emissiveIntensity:.8}));m.position.set(wx(1190),1.0,wz(542)-.84);m.rotation.y=Math.PI;add(m);G.kv.p.boca=m}
  bx(1184,538,12,10,2.45,1.1,'#7a3a2a');bx(1182,536,16,14,3.5,.12,'#5a2a1a');
  for(let k=0;k<4;k++){const lg=new T.Mesh(new T.CylinderGeometry(.09,.09,.6,8),mat(k%2?'#8a5a3c':'#6b4a2a'));lg.rotation.z=Math.PI/2;lg.position.set(wx(1140),1.05+(k>1?.17:0),wz(530+(k%2)*10+(k>1?5:0)));add(lg)}
  sign('FORNO A LENHA','#2a1d17','#ffd166',1.6,.3,wx(1190),3.0,wz(542));
  // motoboys e motos
  const moto=(x,y,col)=>{const g=new T.Group();
    const p=(geo,m,X,Y,Z)=>{const me=new T.Mesh(geo,m);me.position.set(X,Y,Z);me.castShadow=true;g.add(me);return me};
    [-.55,.55].forEach(X=>{const w=p(new T.CylinderGeometry(.3,.3,.14,16),mat('#1b1c1f'),X,.3,0);w.rotation.x=Math.PI/2});
    p(new T.BoxGeometry(1.1,.28,.3),mat(col),0,.55,0);p(new T.BoxGeometry(.5,.1,.28),mat('#1b1c1f'),-.15,.74,0);
    p(new T.BoxGeometry(.5,.5,.5),mat(col),-.6,.95,0);p(new T.BoxGeometry(.08,.5,.08),mat('#888'),.5,.9,0);
    g.position.set(wx(x),.07,wz(y));G.sc.add(g);return g};
  const rider=(x,y,col,ang)=>{const c=makeChar({shirt:col,skin:'#b98058',hair:'#222',sex:'m'});
    const h=new T.Mesh(new T.SphereGeometry(.3,14,10,0,Math.PI*2,0,Math.PI*.6),mat('#f2b134'));h.position.y=1.47;c.g.add(h);
    c.g.position.set(wx(x),.1,wz(y));c.g.rotation.y=ang;return c.g};
  G.kv.b.npc=[rider(1366,112,'#c0392b',-Math.PI/2),moto(1340,256,'#c0392b')];
  G.kv.p.npc=[rider(1290,438,'#2f7a3e',0),moto(1290,352,'#2f7a3e')];

  // árvores
  TREES.forEach(([x,y],k)=>{const X=wx(x),Z=wz(y),s=.9+(k%3)*.15;
    const t=new T.Mesh(new T.CylinderGeometry(.12,.17,1,8),mat('#7a5236'));t.position.set(X,.5,Z);add(t);
    const f=new T.Mesh(new T.IcosahedronGeometry(.8*s,0),mat('#4f8a3f',{flatShading:true}));f.position.set(X,1.5*s,Z);add(f);
    const f2=new T.Mesh(new T.IcosahedronGeometry(.5*s,0),mat('#6aa851',{flatShading:true}));f2.position.set(X-.2,1.95*s,Z+.2);add(f2)});

  // postes
  [[150,266],[420,266],[520,344],[860,344],[1080,266],[1330,344]].forEach(([x,y])=>{const X=wx(x),Z=wz(y);
    const p=new T.Mesh(new T.CylinderGeometry(.06,.09,3.1,8),mat('#2b2b33'));p.position.set(X,1.55,Z);add(p);
    const b=new T.Mesh(new T.SphereGeometry(.17,12,8),G.bulb);b.position.set(X,3.15,Z);G.sc.add(b);
    const l=new T.PointLight('#ffc27a',0,11,1.6);l.position.set(X,2.9,Z);G.sc.add(l);G.lamps.push(l)});

  // marcadores de interação
  const dot=new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.7});
  G.needDots=[];NEWC(()=>SPOTS.forEach(s=>{const m=new T.Mesh(new T.CylinderGeometry(.2,.2,.03,20),dot);const inH=s.x<400&&s.y<250;m.position.set(wx(s.x),inH?.13:.1,wz(s.y));G.sc.add(m);if(s.need)G.needDots.push([m,s])}));
  G.rings=[0,1].map(i=>{const m=new T.Mesh(new T.RingGeometry(.62,.85,40),new T.MeshBasicMaterial({color:LOOK[i].shirt,transparent:true,opacity:.95,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.visible=false;G.sc.add(m);return m});

  // luz
  G.hemi=new T.HemisphereLight('#dceeff','#6b8f4e',.5);G.sc.add(G.hemi);
  const sun=new T.DirectionalLight('#fff1d6',.95);sun.position.set(-14,30,16);sun.castShadow=true;
  sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:90});sun.shadow.bias=-.0006;
  G.sc.add(sun);G.sc.add(sun.target);G.sun=sun;
  G.skyDay=new T.Color('#a8d8f0');G.skyDusk=new T.Color('#f0a070');G.skyNight=new T.Color('#141a3a');G.skyC=new T.Color();
  G.sc.background=G.skyC;G.sc.fog=new T.Fog(G.skyC,70,140);
  document.fonts?.ready.then(()=>G.signs.forEach(d=>d()));
}

// roupa de cada fase de vida: 0 camiseta e calça surrada · 1 jeans, cinto e gola · 2 blazer escuro · 3 terno claro, corrente de ouro e óculos escuros
function makeChar(L,SC,vf=0){
  const T=THREE,g=new T.Group(),sk=mat(L.skin),hr=mat(L.hair),pa=mat(['#3a3340','#3d5a80','#22252b','#e9e0cc'][vf]||'#3a3340'),dk=mat('#2a1d17'),
    sh=vf>=2?mat(vf===3?'#efe6d2':'#2c3e50'):mat(L.shirt);
  const part=(geo,m,x,y,z,par=g)=>{const me=new T.Mesh(geo,m);me.position.set(x,y,z);me.castShadow=true;par.add(me);return me};
  const limb=(x,y,m,len,wd,hand)=>{const pv=new T.Group();pv.position.set(x,y,0);g.add(pv);part(new T.BoxGeometry(wd,len,wd*1.1),m,0,-len/2,0,pv);if(hand)part(new T.SphereGeometry(.075,8,6),sk,0,-len-.02,0,pv);return pv};
  const legL=limb(-.11,.56,pa,.56,.17),legR=limb(.11,.56,pa,.56,.17);
  part(new T.BoxGeometry(.2,.08,.28),dk,-.11,.04,.04);part(new T.BoxGeometry(.2,.08,.28),dk,.11,.04,.04);
  part(new T.CylinderGeometry(.22,.26,.62,12),sh,0,.86,0);
  const armL=limb(-.31,1.12,sh,.46,.13,1),armR=limb(.31,1.12,sh,.46,.13,1);
  part(new T.CylinderGeometry(.08,.09,.1,8),sk,0,1.2,0);
  part(new T.SphereGeometry(.25,18,14),sk,0,1.42,0);
  const hair=part(new T.SphereGeometry(.27,18,10,0,Math.PI*2,0,Math.PI*.42),hr,0,1.43,-.01);hair.rotation.x=-.45;
  if(L.sex==='f')part(new T.BoxGeometry(.46,.55,.14),hr,0,1.27,-.17);
  [-.09,.09].forEach(x=>part(new T.BoxGeometry(.05,.08,.03),dk,x,1.42,.24));
  if(vf>=1){part(new T.CylinderGeometry(.265,.265,.06,14),dk,0,.58,0);part(new T.TorusGeometry(.1,.025,6,14),mat(vf>=2?L.shirt:'#ffffff'),0,1.16,0).rotation.x=Math.PI/2}
  if(vf>=2){part(new T.BoxGeometry(.14,.5,.04),mat(L.shirt),0,.92,.215);if(vf===2)part(new T.BoxGeometry(.05,.34,.03),mat('#a0303a'),0,.9,.24)}
  if(vf>=3){const au=mat('#d4af37',{metalness:.8,roughness:.25});part(new T.TorusGeometry(.13,.018,6,16),au,0,1.1,.06).rotation.x=1.25;
    part(new T.BoxGeometry(.4,.08,.04),mat('#111',{metalness:.4,roughness:.1}),0,1.44,.245)}
  const hc=part(new T.CylinderGeometry(.2,.2,.08,16),new T.MeshStandardMaterial({color:'#fff'}),0,.92,.42),hb=part(new T.BoxGeometry(.46,.1,.46),new T.MeshStandardMaterial({color:'#c9a06b'}),0,.92,.42);
  hc.visible=hb.visible=false;
  const um=new T.Group();um.position.set(.3,0,0);g.add(um);
  part(new T.CylinderGeometry(.025,.025,1.3,6),dk,0,1.55,0,um);
  const can=part(new T.ConeGeometry(.85,.35,10,1,true),new T.MeshStandardMaterial({color:L.shirt,side:T.DoubleSide,roughness:.6}),0,2.25,0,um);can.castShadow=false;um.visible=false;
  g.scale.setScalar(1.15);(SC||G.sc).add(g);
  return {g,legL,legR,armL,armR,hc,hb,um,ang:0,px:null,pz:null,mv:0,lph:0};
}

function init3d(){
  if(G.ok||G.fail)return G.ok;
  try{
    if(!window.THREE)throw new Error('sem three');
    const R=new THREE.WebGLRenderer({canvas:cv,antialias:true});
    R.setPixelRatio(Math.min(2,devicePixelRatio||1));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
    G.R=R;G.sc=new THREE.Scene();
    build();
    G.views=[0,1].map(v=>({cam:new THREE.PerspectiveCamera(40,1.6,.5,300),t:null,d:20,box:$('lv'+v),
      lab:[0,1].map(()=>{const el=document.createElement('div');el.className='lb';$('lv'+v).appendChild(el);return {el,h:''}})}));
    G.ok=true;
  }catch(e){G.fail=true;$('nogl').hidden=false;console.error(e)}
  return G.ok;
}
function resize(){
  if(!init3d())return;
  const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
  G.R.setSize(w,h,false);
}
const cvRO=new ResizeObserver(()=>{if(!$('game').hidden)resize()});cvRO.observe(cv);

function syncChars(){
  const vf=vidaF();S.players.forEach((p,i)=>{const v=veste(p),k=p.look.shirt+p.look.sex+vf+v;if(G.chKey[i]===k&&G.ch[i])return;
    if(G.ch[i])G.sc.remove(G.ch[i].g);G.ch[i]=makeChar(ROUPAS[v].c?{...p.look,shirt:ROUPAS[v].c}:p.look,null,vf);G.chKey[i]=k});
}
const HOLDV={raw:['c','#e07a7a'],cooked:['c','#7a4a2a'],burnt:['c','#1d1d1d'],burger:['c','#d9a35b',3],massa:['c','#f3e3c0',.6,1.4],crua:['c','#e8573f',.6,1.4],assada:['c','#e0a040',.6,1.4],burntp:['c','#2a2a2a',.6,1.4],caixa:['b','#c9a06b']};
const SLOTC=[['#e07a7a','#7a4a2a','#1d1d1d'],['#e8573f','#e0a040','#2a2a2a']];
function camFor(V,focus,vw,vh,dt){
  // segurando o botão do mapa: a câmera sobe e mostra a cidade toda; soltou, volta pro personagem
  if(VIEW.mapa){const asp=vw/vh;V.cam.aspect=asp;V.cam.updateProjectionMatrix();
    const tx=wx(W/2),tz=(wz(0)+wz(H))/2+2,want=Math.max((W/U+12)/(.728*asp),(VY(H)/U+4)*1.3);
    if(!V.t){V.t=new THREE.Vector3(tx,0,tz);V.d=want}const k=1-Math.exp(-dt*5);V.t.x+=(tx-V.t.x)*k;V.t.z+=(tz-V.t.z)*k;V.d+=(want-V.d)*k;
    const A=.98;V.cam.position.set(V.t.x,Math.sin(A)*V.d,V.t.z+Math.cos(A)*V.d);V.cam.lookAt(V.t);return}
  const xs=focus.map(p=>p.x),ys=focus.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),asp=vw/vh;
  V.cam.aspect=asp;V.cam.updateProjectionMatrix();
  // celular com um boneco só: câmera bem mais perto
  const near=TOUCH&&focus.length===1,want=near?clamp(Math.max(5.8/(.728*asp),6*1.3,23)*(VIEW.zoom||1),9,48):clamp(Math.max(((x1-x0)/U+9)/(.728*asp),((VY(y1)-VY(y0))/U+6)*1.3),focus.length>1?14:19,56);
  const tx=clamp(wx((x0+x1)/2),-26,W/U-27),tz=clamp((wz(y0)+wz(y1))/2,-12,17)+.6;
  if(!V.t){V.t=new THREE.Vector3(tx,0,tz);V.d=want}
  const k=1-Math.exp(-dt*(near?6:3.5));V.t.x+=(tx-V.t.x)*k;V.t.z+=(tz-V.t.z)*k;V.d+=(want-V.d)*k;
  const A=.98;V.cam.position.set(V.t.x,Math.sin(A)*V.d,V.t.z+Math.cos(A)*V.d);V.cam.lookAt(V.t);
}
let lastDraw=performance.now();
function draw(){
  if(!G.ok||!S.players)return;
  const now=performance.now(),dt=Math.min(.1,(now-lastDraw)/1000);lastDraw=now;
  syncChars();
  const h=hourOf(S.t),night=h>=20||h<5?1:h>=18?(h-18)/2:h<7?(7-h)/2:0,dusk=h>=16.5&&h<20?Math.sin((h-16.5)/3.5*Math.PI):h>=5&&h<7.5?Math.sin((h-5)/2.5*Math.PI)*.6:0;
  const rn=S.clima?.hoje?1:0;
  G.skyC.copy(G.skyDay).lerp(G.skyDusk,dusk*.6*(1-rn)).lerp(G.skyRain,rn*.75).lerp(G.skyNight,night);
  G.sun.intensity=(.62*(1-night)+.06)*(1-rn*.5);G.sun.color.setRGB(1,1-dusk*.25,1-dusk*.45);
  G.hemi.intensity=.36*(1-night)+.2;
  if(G.flash>0){G.hemi.intensity+=G.flash*1.4;G.flash-=dt*2.5}
  G.rain.visible=!!rn;if(rn)G.rainY.value=(G.rainY.value+Math.min(dt,.05)*(S.speed?16:4))%14;
  G.winMat.emissiveIntensity=night*.9;G.offWin.emissiveIntensity=night*.9;G.bulb.emissiveIntensity=night*1.2;
  G.lamps.forEach(l=>l.intensity=night*1.5);G.home.intensity=S.corte?0:night*1.1;
  // casa: móveis comprados, sofá novo, sujeira e visita
  for(const id in G.mov){const on=S.casa.moveis.includes(id);G.mov[id].forEach(m=>m.visible=on)}

  const nd=Math.round(Math.max(S.casa.suj,S.casa.po*.8)/7);G.dirt.forEach((d,k)=>d.visible=k<nd);
  {const want=S.porta.aberta?Math.PI/2:0;G.doorA+=(want-G.doorA)*Math.min(1,dt*8);G.door.rotation.y=G.doorA;G.keyHook.visible=S.chave==='casa'}
  NPCS.forEach((n,k)=>{let c=G.npc[k];if(!c){c=G.npc[k]=makeChar(n.look);
      const q=new THREE.Mesh(new THREE.PlaneGeometry(.55,.55),new THREE.MeshBasicMaterial({map:signTex('!','#f2b134','#3a2a10',64,64),transparent:true}));q.position.y=2.15;c.g.add(q);c.q=q}
    c.g.position.set(wx(n.x),.07,wz(n.y));c.g.rotation.y=n.stop?0:n.dir>0?Math.PI/2:-Math.PI/2;
    const sw=n.stop?0:Math.sin(n.ph)*.6;c.legL.rotation.x=sw;c.legR.rotation.x=-sw;c.armL.rotation.x=-sw*.7;c.armR.rotation.x=sw*.7;
    c.q.visible=!!n.kind;c.q.rotation.y=-c.g.rotation.y;c.q.position.y=2.15+Math.sin(now/250+k)*.06;
    c.um.visible=!!(S.clima?.hoje&&k%2)});
  const vOn=S.vis.ate>S.t&&S.vis.look;
  if(vOn&&(!G.visitor||G.visitorKey!==S.vis.look.shirt)){if(G.visitor)G.sc.remove(G.visitor.g);G.visitor=makeChar(S.vis.look);G.visitorKey=S.vis.look.shirt;G.visitor.g.position.set(wx(105),.1,wz(205))}
  if(G.visitor)G.visitor.g.visible=!!vOn;
  if(G.berco)G.berco.visible=!!S.bebe;
  buildCity();G.needDots.forEach(([m,s])=>m.visible=!!s.need());for(let k=NPCS.length;k<G.npc.length;k++)if(G.npc[k])G.npc[k].g.visible=false;for(let k=0;k<NPCS.length;k++)if(G.npc[k])G.npc[k].g.visible=true;
  if(!G.buses){G.buses=BUSES.map((b,k)=>{const m=k?G.bus.clone():G.bus;G.sc.add(m);return m})}
  G.buses.forEach((m,k)=>{const b=BUSES[k],z=wz(laneY(b));m._z=m._z==null?z:m._z+(z-m._z)*Math.min(1,dt*3);m.position.set(wx(b.x),.07,m._z);m.rotation.y=b.dir>0?0:Math.PI});G.busGlass.emissiveIntensity=night*.8;
  carTick(dt);petTick(dt,now);semDraw();vivaDraw();lojaDraw(dt);etapa5Draw(now);etapa6Draw(now);etapa7Draw(dt,now);kekoDraw(now);pizzDraw(now);

  const ps=S.players;
  ps.forEach((p,i)=>{
    const c=G.ch[i],X=wx(p.x),Z=wz(p.y),fl=onFloor(p.x,p.y);
    if(c.px!==null){const dx=X-c.px,dz=Z-c.pz,d=Math.hypot(dx,dz);
      if(d>.002){const ta=Math.atan2(dx,dz);let df=ta-c.ang;df=Math.atan2(Math.sin(df),Math.cos(df));c.ang+=df*Math.min(1,dt*14);c.mv=1}
      else c.mv=Math.max(0,c.mv-dt*6)}
    c.px=X;c.pz=Z;
    const hosp=p.busy?.k==='hosp',hpL=hosp&&p.busy.hp,bed=hosp&&(hpL||Math.hypot(p.x-330,p.y-190)<40);
    c.g.visible=(!hosp||bed)&&!p.bus;
    if(hpL){c.g.position.set(X,.62,Z-.5);c.g.rotation.set(-Math.PI/2,0,0)}
    else if(bed){c.g.position.set(wx(342),.72,wz(226));c.g.rotation.set(-Math.PI/2,0,0)}
    else{c.g.position.set(X,fl?.1:.07,Z);c.g.rotation.set(0,c.ang,0)}
    const sw=Math.sin(p.ph)*.65*c.mv,hv=p.hold&&HOLDV[p.hold];
    c.legL.rotation.x=sw;c.legR.rotation.x=-sw;
    if(hv){c.armL.rotation.x=c.armR.rotation.x=-1.25;c.armR.rotation.z=0}
    else{c.armL.rotation.x=-sw*.8;c.armR.rotation.x=sw*.8;const busyAnim=p.busy&&!hosp;c.armR.rotation.z=busyAnim?Math.sin(now/180)*.25:0}
    // sentado na mesa da Keko, comendo
    if(p.busy?.k==='comer'){c.g.position.y=.38;c.legL.rotation.x=c.legR.rotation.x=-1.45;const s=p.busy.seat;c.ang=s%2?-Math.PI/2:Math.PI/2;c.g.rotation.set(0,c.ang,0);c.armR.rotation.x=-1+Math.sin(now/260)*.45;c.armL.rotation.x=-.4}
    // casal: abraço, dança
    if(p.gesto&&p.gesto.ate>Date.now()){const q=S.players[1-i],a=Math.atan2(wx(q.x)-X,wz(q.y)-Z);c.ang=a;c.g.rotation.set(0,a,0);
      if(p.gesto.k==='abraco'||p.gesto.k==='beijo'){c.armL.rotation.x=c.armR.rotation.x=-1.4;c.armL.rotation.z=.5;c.armR.rotation.z=-.5}
      else if(p.gesto.k==='danca'){c.g.position.y+=Math.abs(Math.sin(now/200))*.15;c.armL.rotation.x=-2.4+Math.sin(now/180)*.5;c.armR.rotation.x=-2.4-Math.sin(now/180)*.5;c.g.rotation.y=a+Math.sin(now/300)*.6}
      else if(p.gesto.k==='toca'){c.armR.rotation.x=-2.6}}
    else{c.armL.rotation.z=0}
    c.hc.visible=!!hv&&hv[0]==='c';c.hb.visible=!!hv&&hv[0]==='b';
    c.um.visible=!!(rn&&p.guarda&&!fl&&!bed&&!hv);if(c.um.visible){c.armR.rotation.x=-.5;c.armR.rotation.z=.15}
    if(hv){const m=hv[0]==='c'?c.hc:c.hb;m.material.color.set(hv[1]);if(hv[0]==='c')c.hc.scale.set(hv[3]||1,hv[2]||1,hv[3]||1)}
    // bicicleta e carro: aparecem quando a pessoa está na rua
    {const v=c.g.visible&&!bed?veic(p):null,V=G.veh||(G.veh=[0,1].map(k=>{const b=bikeMesh(),cm=carMesh(['#2f6ea8','#c0392b'][k]);G.sc.add(b);G.sc.add(cm);return {b,c:cm}})),m=V[i];
     m.b.visible=v==='bike';m.c.visible=v==='carro';
     if(v==='carro'){c.g.visible=false;m.c.position.set(X,.07,Z);m.c.rotation.y=c.ang-Math.PI/2}
     if(v==='bike'){m.b.position.set(X,.07,Z);m.b.rotation.y=c.ang-Math.PI/2;c.g.position.y+=.3;const pd=Math.sin(now/110)*.55*c.mv;c.legL.rotation.x=pd;c.legR.rotation.x=-pd;c.armL.rotation.x=c.armR.rotation.x=-.9}}
    const s=!p.busy&&nearSpot(p),r=G.rings[i];r.visible=!!s;if(s)r.material.color.set(p.look.shirt);
    if(s){r.position.set(wx(s.x),(onFloor(s.x,s.y)?.13:.1)+.02+i*.005,wz(s.y));r.scale.setScalar(1+Math.sin(now/220)*.08)}
  });
  // cozinhas: chapa, forno e motoboy
  ['b','p'].forEach((k,ki)=>{const K=S.kit?.[k],V=G.kv[k];if(!K)return;
    V.slots.forEach((m,j)=>{const s=K.slots[j];m.visible=!!s;if(s)m.material.color.set(SLOTC[ki][s.st])});
    V.glow.material.emissiveIntensity=K.slots.length?.6+.25*Math.sin(now/120):0;
    V.npc.forEach(n=>n.visible=!(K.away>0))});
  // escritório transparente quando alguém passa atrás dele
  const [fx,fy,fw]=G.fade.rect,behind=ps.some(p=>p.x>fx-30&&p.x<fx+fw+30&&p.y>fy-90&&p.y<fy);
  G.fadeA+=((behind?.28:1)-G.fadeA)*Math.min(1,dt*6);
  G.fade.mats.forEach(m=>{m.opacity=G.fadeA;m.depthWrite=G.fadeA>.95});
  // sombra cobre a área dos dois
  const ax=(ps[0].x+ps[1].x)/2,ay=(ps[0].y+ps[1].y)/2,ext=Math.round(clamp(Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y)/U/2+24,26,56)/4)*4;
  G.sun.position.set(wx(ax)-14,30,wz(ay)+16);G.sun.target.position.set(wx(ax),0,wz(ay));G.sun.target.updateMatrixWorld();
  const sc=G.sun.shadow.camera;if(sc.right!==ext){Object.assign(sc,{left:-ext,right:ext,top:ext,bottom:-ext});sc.updateProjectionMatrix()}
  // uma câmera por jogador (tela dividida) ou uma só para os dois
  const w=cv.clientWidth,hh=cv.clientHeight,split=VIEW.split&&!NET.on&&!TOUCH,R=G.R;
  $('divider').hidden=!split;if(document.body.classList.contains('split2')!==split){document.body.classList.toggle('split2',split);renderToasts()}
  R.setScissorTest(true);
  // prepara a chuva e os guarda-chuvas logo que o jogo abre (num cantinho, coberto pelo desenho de verdade): sem isso o jogo congelava na primeira chuva
  if(!G.chuvaOk&&G.views[0].t){G.chuvaOk=1;const um=[...G.ch,...G.npc].filter(Boolean).map(c=>c.um),era=[G.rain.visible,...um.map(u=>u.visible)],ms=[];
    G.rain.visible=true;um.forEach(u=>{u.visible=true;u.traverse(m=>{if(m.isMesh){m.frustumCulled=false;ms.push(m)}})});
    R.setViewport(0,0,2,2);R.setScissor(0,0,2,2);R.render(G.sc,G.views[0].cam);
    G.rain.visible=era[0];um.forEach((u,k)=>u.visible=era[k+1]);ms.forEach(m=>m.frustumCulled=true)}
  const vs=split?[[0,w/2],[w/2,w-w/2]]:[[0,w]];
  G.views.forEach((V,v)=>{
    const on=v<vs.length;V.box.hidden=!on;if(!on){V.t=null;return}
    const [x0,vw]=vs[v];V.box.style.left=x0+'px';V.box.style.width=vw+'px';
    camFor(V,remoto()?[ps[NET.me]]:TOUCH?[ps[0]]:split?[ps[v]]:ps,vw,hh,dt);G.sun.position.set(V.t.x-14,30,V.t.z+16);G.sun.target.position.set(V.t.x,0,V.t.z);G.sun.target.updateMatrixWorld();
    R.setViewport(x0,0,vw,hh);R.setScissor(x0,0,vw,hh);R.render(G.sc,V.cam);
    labels(V,vw,hh);
  });
  // álbum: a primeira foto é a casa do começo; depois, uma a cada fase de vida (só quem roda o jogo tira)
  if(NET.role!=='guest'&&S.screen==='game'){
    if(!G.fotoPend&&!G.albOk){G.albOk=1;if(!albumLer().length)G.fotoPend=S.t<1440*2?'🏚️ O começo: a casa vazia':'📷 Primeira foto do álbum'}
    if(G.fotoPend&&G.cidKey){const r=G.fotoPend;G.fotoPend=null;fotoCasa(r)}}
}
let _v=null;
function labelHtml(p,i){
  let html='',s=null;
  if(p.bus)html=`<small>No ônibus${p.bus.dest!=null?' → '+STOPS[p.bus.dest].n:''}</small>`;
  else if(p.busy)html=`<small>${esc(busyLabel(p.busy))}</small><span class="bz"><i style="background:${p.look.shirt}"></i></span>`;
  else if((s=nearSpot(p))&&!UI.pan[i])html=`<em style="border-color:${p.look.shirt}">${TOUCH?'Usar':KEYS[i].ka} · ${s.n}</em>`;
  if(p.hold)html=`<small>${ITEM[p.hold]}</small>`+html;
  return html+`<b style="background:${p.look.shirt}">${S.chave===i?'🔑 ':''}${esc(p.name)}</b>`;
}
function labels(V,w,h){
  _v=_v||new THREE.Vector3();
  S.players.forEach((p,i)=>{
    const L=V.lab[i],c=G.ch[i];
    const hosp=p.busy?.k==='hosp',bed=hosp&&(p.busy.hp||Math.hypot(p.x-330,p.y-190)<40);
    if(bed)_v.set(wx(342),1.4,wz(215));else _v.set(wx(p.x),(c?c.g.position.y:0)+2.15,wz(p.y));
    _v.project(V.cam);
    const x=(_v.x+1)/2*w,y=(1-_v.y)/2*h,off=x<-80||x>w+80||y<-20||y>h+80;
    L.el.style.display=off?'none':'';
    L.el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translateY(-100%)`;
    const html=labelHtml(p,i);
    if(html!==L.h){L.h=html;L.el.innerHTML=html}
    if(p.busy){const bar=L.el.querySelector('.bz i');if(bar)bar.style.width=Math.min(100,(S.t-p.busy.t0)/(p.busy.t1-p.busy.t0)*100)+'%'}
  });
}

/* ===================== HUD de anéis, dicas, celular, resumo do dia, conquistas, pet e mini-jogo ===================== */
const anel=v=>`hsl(${Math.round(Math.max(0,Math.min(100,v))*1.2)},78%,52%)`;  // 100 verde → 50 amarelo → 0 vermelho
function avatar(L){return `<svg class="av" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="${L.shirt}" opacity=".3"/><path d="M5 32c1-7 6-10 11-10s10 3 11 10z" fill="${L.shirt}"/><circle cx="16" cy="14" r="7" fill="${L.skin}"/><path d="M8.6 13.5c0-5 3.2-7.6 7.4-7.6s7.4 2.6 7.4 7.6c-1.8-2.4-4.2-3.4-7.4-3.4s-5.6 1-7.4 3.4z" fill="${L.hair}"/><circle cx="13.4" cy="15" r="1" fill="#2a1d17"/><circle cx="18.6" cy="15" r="1" fill="#2a1d17"/></svg>`}
function ring(ic,t,v,lo){v=Math.round(Math.max(0,Math.min(100,v)));return `<span class="rg${v<lo?' low':''}" style="--v:${v};--c:${anel(v)}" title="${t}: ${v}" aria-label="${t}: ${v}"><span>${ic}</span></span>`}
const animoIc=a=>a>=75?'😄':a>=50?'🙂':a>=30?'😐':'😟';
const ceu=h=>h>=6.5&&h<17.5?'☀️':(h>=5&&h<6.5)||(h>=17.5&&h<19)?'🌅':'🌙';

// dinheiro: +R$ verde / −R$ vermelho subindo ao lado do valor
function moneyFx(){const m=Math.round(S.money);if(UI.mPrev==null||UI.mScr!==S.screen){UI.mPrev=m;UI.mScr=S.screen;return}
  const d=m-UI.mPrev;if(!d)return;UI.mPrev=m;
  const el=document.createElement('span');el.className='mfx '+(d>0?'up':'dn');el.textContent=(d>0?'+':'−')+money(Math.abs(d));$('hcR').appendChild(el);setTimeout(()=>el.remove(),1600);
  const mb=$('mMoney');mb.classList.remove('pulse');void mb.offsetWidth;mb.classList.add('pulse')}
// extrato do banco e ganhos/gastos do dia (quem roda o jogo anota; o motivo vem do aviso que acabou de aparecer)
function moneyLog(){if(S._m==null){S._m=S.money;return}const d=Math.round(S.money-S._m);if(!d)return;S._m=S.money;
  const r=S.diaRes||(S.diaRes={g:0,s:0});if(d>0)r.g+=d;else r.s-=d;
  const now=performance.now(),last=UI.toasts.filter(t=>t.until-(t.av?6500:5500)>now-800).pop(),why=last?last.txt.replace(/<[^>]+>/g,'').slice(0,64):'';
  (S.extrato||(S.extrato=[])).unshift([Math.round(S.t),d,why]);if(S.extrato.length>12)S.extrato.length=12}

/* conquistas com medalhas */
const MEDALS=[
  {id:'sal',n:'Primeiro salário',d:'receber o primeiro pagamento',m:'🥉',ok:()=>S.earned>0},
  {id:'semana',n:'Uma semana de pé',d:'chegar ao dia 8',m:'🥉',ok:()=>S.t>=7*1440},
  {id:'mil',n:'Mil na conta',d:'juntar R$ 1.000',m:'🥉',ok:()=>S.money>=1000},
  {id:'pet',n:'Melhor amigo',d:'adotar um pet',m:'🥉',ok:()=>!!S.pet},
  {id:'media',n:'Classe média',d:'chegar à fase Classe média',m:'🥈',ok:()=>vidaF()>=1},
  {id:'alug3',n:'Inquilinos exemplares',d:'pagar 3 aluguéis',m:'🥈',ok:()=>S.rent.paid>=3},
  {id:'ped10',n:'Mão na massa',d:'entregar 10 pedidos na cozinha',m:'🥈',ok:()=>(S.stats?.ped||0)>=10},
  {id:'prat',n:'Prateleira perfeita',d:'acertar 5 de 5 no mini-jogo do Mercado',m:'🥈',ok:()=>!!S.stats?.prat},
  {id:'tresmil',n:'Cofrinho cheio',d:'juntar R$ 3.000',m:'🥈',ok:()=>S.money>=3000},
  {id:'rico',n:'Cidade grande',d:'chegar à fase Rico',m:'🥇',ok:()=>vidaF()>=2},
  {id:'luxo',n:'Vista pro mar',d:'chegar à fase Luxo',m:'🥇',ok:()=>vidaF()>=3},
  {id:'mes',n:'Um mês juntos',d:'chegar ao dia 31',m:'🥇',ok:()=>S.t>=30*1440}
];
function checkMedals(){const M=S.medals||(S.medals={});MEDALS.forEach(m=>{if(!M[m.id]&&m.ok()){M[m.id]=dayOf(S.t);aviso(`Conquista: <b>${m.n}</b> (${m.d})`,m.m);try{chime()}catch(e){}}})}

/* tutorial dos primeiros dias + dica de cada objeto ao chegar perto (dá pra desligar no ☰; vale só pra este aparelho) */
const dicasOn=()=>{try{return localStorage.getItem('cdz3d-dicas')!=='0'}catch(e){return true}};
const TUT=[
  {t:'Andem pela casa e abram a <b>Geladeira</b> (Usar, E ou Enter) pra comer.',ok:()=>S.tutO?.gel},
  {t:'Bebam água no <b>Filtro</b>: a sede 💧 cai mais rápido que a fome 🍔.',ok:()=>S.tutO?.fil},
  {t:'Arrumem emprego: saiam pela <b>porta</b>, vão ao <b>Mercado</b> e entreguem currículo.',ok:()=>S.players.some(p=>p.job)},
  {t:'Abram o <b>📱 celular</b> (C ou ponto): banco, vagas e mensagens pro parceiro.',ok:()=>S.tutO?.cel},
  {t:'Paguem o aluguel no <b>Quadro de contas</b> antes de vencer. Aluguel, metas e o resto ficam no <b>☰</b> (Esc).',ok:()=>S.rent.paid>=1||S.tutO?.contas},
  {t:'Quando a energia ⚡ baixar, durmam na <b>Cama</b>.',ok:()=>S.tutO?.cama}
];
const TIPS={gel:'Geladeira: guarda as refeições prontas. Comer em casa é o jeito mais barato de matar a fome.',fog:'Fogão: transforma 1 pacote de ingredientes (do Mercado) em várias refeições. Quem tem mais Cozinha rende mais.',
  fil:'Filtro: água de graça. Bebam sempre que passarem por aqui.',pc:'Computador: cursos grátis que sobem as habilidades e loja de móveis com entrega na hora.',
  cama:'Cama: dormir recupera a energia ⚡. Dormindo, fome e sede caem pela metade.',contas:'Quadro de contas: paguem o aluguel até o vencimento, senão é despejo. Aqui também dá pra subir de fase de vida.',
  limp:'Vassoura: casa limpa agrada as visitas e evita alergia de pó.',sofa:'Sofá: um tempo juntos mantém o ânimo e a relação.',porta:'Porta: por fora só abre com a chave. Peguem a chave no chaveiro antes de sair.',
  chave:'Chaveiro: quem leva a chave consegue entrar sozinho em casa.',pet:'Pote do pet: deem ração e brinquem todo dia. Pet feliz deixa a casa mais feliz.',berco:'Berço: bebê precisa de cuidado todo dia.',
  mercado:'Mercado: peguem os produtos nas prateleiras e paguem aqui no caixa. Aqui também tem as primeiras vagas. Quem trabalha aqui joga o mini-jogo da prateleira.',shop:'Shopping: roupas, bicicleta, presentes e lanches nas prateleiras; pague aqui no caixa. Abre às 10h.',
  escola:'Escola de cursos: cursos pagos com certificado, que liberam vagas melhores.',rodov:'Fim da rua: aqui vocês mudam de cidade quando chegarem à próxima fase de vida.',
  bus:'Ponto de ônibus: espere o ônibus parar e entre (R$ 5). Lá dentro, escolha onde descer em poucos segundos, senão ele vai embora sem você.',
  chefe:'Patrão: fale com ele pra pegar a tarefa do dia, pedir aumento ou promoção.',hamb:'Keko Burguer: aqui o trabalho é na cozinha de verdade. Preparem os pedidos e entreguem pro motoboy.',pizz:'Keko Pizzas: cozinha de verdade, das 15h às 23h.',banca:'Banca de jornal: raspadinha (prêmio raro, na média perde dinheiro) e revistas.',feira:'Feira de domingo: das 7h às 13h, fruta barata, pastel e caldo de cana.',bola:'Campinho: pelada com os vizinhos no sábado e no domingo. Anima e faz amizade.',hospital:'Hospital: quem se machuca ou passa mal vem pra cá. Doente? A consulta é grátis.',horta:'Horta: plantem, reguem todo dia e colham refeições de graça. Sem cerca, de noite podem roubar.',roupa:'Guarda-roupa: troque de roupa. Social ajuda na entrevista, esportiva anima mais, casaco protege do frio.',radio:'Rádio: ligado, com alguém em casa, o ânimo sobe devagar.',neg:'Ponto comercial: depois de alguém ser gerente na Keko, dá pra abrir a Lanchonete da Dupla aqui e receber lucro todo dia.'};
function dicaTick(){syncDicas();const el=$('dica');if(S.screen!=='game'||!dicasOn()||S.ev){el.hidden=true;return}
  const now=performance.now(),quem=remoto()?[NET.me]:TOUCH?[0]:[0,1];
  if(!UI.vistas){try{UI.vistas=new Set(JSON.parse(localStorage.getItem('cdz3d-vistas')||'[]'))}catch(e){UI.vistas=new Set()}}
  quem.forEach(i=>{const p=S.players[i];if(!p||p.busy||p.bus)return;const s=nearSpot(p);if(!s)return;const k=s.id.startsWith('bus')?'bus':s.id.startsWith('chefe:')?'chefe':s.id;
    if(TIPS[k]&&!UI.vistas.has(k)){UI.vistas.add(k);try{localStorage.setItem('cdz3d-vistas',JSON.stringify([...UI.vistas]))}catch(e){}UI.tip={txt:TIPS[k],until:now+9000}}});
  let h='';if(UI.tip&&UI.tip.until>now)h=`💡 ${UI.tip.txt}`;
  else if(S.tut!=null&&S.tut<TUT.length&&!UI.tutHide)h=`<b>Primeiros passos ${S.tut+1}/${TUT.length}</b> · ${TUT[S.tut].t}`;
  el.hidden=!h;if(h&&h!==UI.dicaH){UI.dicaH=h;$('dicaT').innerHTML=h}}
function syncDicas(){const b=$('dicasB'),t=dicasOn()?'Dicas: ligadas':'Dicas: desligadas';if(b&&b.textContent!==t){b.textContent=t;b.setAttribute('aria-pressed',dicasOn())}}

/* ===== zFone: o celular do jogo (tela de bloqueio → tela inicial → apps) =====
   As opções continuam sendo a lista P.o do painel (assim teclado, toque e online usam o mesmo caminho); aqui só se desenha.
   Páginas em UI.pan[i].pg: 'lock', 'home' ou o nome de um app de CEL_APPS. */
const CEL_APPS={
  news:['Notícias','#ff6b6b','#c9304a','<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM18.2 9H20v8a1.8 1.8 0 0 1-1.8 1.8z" fill="#fff"/><path d="M6.5 8h8M6.5 11.5h8M6.5 14.5h5" stroke="#c9304a" stroke-width="1.5"/>'],
  saude:['Saúde','#ffffff','#e9edf5','<path d="M12 20S3.5 15 3.5 9.2A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8.5 2.2C20.5 15 12 20 12 20z" fill="#f0385a"/><path d="M12 9.5v5M9.5 12h5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'],
  ponto:['Ponto','#3a3d4a','#15161c','<circle cx="12" cy="12" r="8.5" fill="#fff"/><path d="M12 7v5l3.5 2" stroke="#e8573f" stroke-width="1.8" fill="none" stroke-linecap="round"/>'],
  alb:['Fotos','#7fd0ff','#2b7de0','<rect x="3.5" y="5" width="17" height="14" rx="2.5" fill="#fff"/><path d="M5 17l4.5-6 3.5 4 2-2 4 4z" fill="#2b9b6a"/><circle cx="15.5" cy="9" r="1.7" fill="#ffb02e"/>'],
  med:['Conquistas','#ffd65c','#f09a1a','<path d="M8 3h3l1 4 1-4h3l-2.5 6h-3z" fill="#e8473a"/><circle cx="12" cy="14.5" r="6" fill="#fff"/><path d="M12 11l1.1 2.3 2.5.300-1.8 1.7.500 2.5-2.3-1.2-2.3 1.2.500-2.5-1.8-1.7 2.5-.300z" fill="#f09a1a"/>'],
  rank:['Ranking','#9a7bff','#5a35c9','<path d="M7 4h10v5a5 5 0 0 1-10 0zM10.8 14h2.4v3h-2.4zM8 17.5h8V20H8z" fill="#fff"/><path d="M7 5.5H4c0 3 1.2 5 3.5 5M17 5.5h3c0 3-1.2 5-3.5 5" stroke="#fff" stroke-width="1.5" fill="none"/>'],
  neg:['Negócio','#ff9d5c','#e0562a','<path d="M5 11h14v9H5z" fill="#fff"/><path d="M4 4h16l1.5 5a2.4 2.4 0 0 1-4.75 0 2.4 2.4 0 0 1-4.75 0 2.4 2.4 0 0 1-4.75 0A2.4 2.4 0 0 1 2.5 9z" fill="#ffe6d2"/><path d="M13 13.5h4V20h-4zM7 13.5h4v3.5H7z" fill="#e0562a"/>'],
  festa:['Festa','#ff7ac0','#c22f8d','<ellipse cx="9" cy="9" rx="4.5" ry="5.5" fill="#fff"/><ellipse cx="16" cy="10.5" rx="3.7" ry="4.7" fill="#ffd9ee"/><path d="M9 14.5c0 3 3 3 3 6M16 15.2c0 2.5-4 2.5-4 5.3" stroke="#fff" stroke-width="1.2" fill="none"/>'],
  pet:['Pet','#c89a6b','#8a5a36','<ellipse cx="12" cy="15.5" rx="4.7" ry="3.9" fill="#fff"/><g fill="#fff"><ellipse cx="6" cy="11" rx="1.8" ry="2.4"/><ellipse cx="9.8" cy="7.2" rx="1.8" ry="2.5"/><ellipse cx="14.2" cy="7.2" rx="1.8" ry="2.5"/><ellipse cx="18" cy="11" rx="1.8" ry="2.4"/></g>'],
  msg:['Mensagens','#5aa8ff','#1768e5','<path d="M12 4c5 0 9 3.1 9 7s-4 7-9 7c-1 0-2-.100-3-.400L4.5 20l1.2-3.6C4 15.1 3 13.2 3 11c0-3.9 4-7 9-7z" fill="#fff"/><g fill="#1768e5"><circle cx="8" cy="11" r="1.2"/><circle cx="12" cy="11" r="1.2"/><circle cx="16" cy="11" r="1.2"/></g>'],
  banco:['Banco','#2fc194','#0b6a63','<rect x="3" y="6" width="18" height="12.5" rx="2.5" fill="#fff"/><path d="M3 9h18v2.8H3z" fill="#0b6a63"/><path d="M6 15.5h5" stroke="#0b6a63" stroke-width="1.5"/>'],
  vagas:['Vagas','#6c7bff','#3440b8','<rect x="3.5" y="8" width="17" height="11" rx="2.2" fill="#fff"/><path d="M9 8V6.2A1.2 1.2 0 0 1 10.2 5h3.6A1.2 1.2 0 0 1 15 6.2V8" stroke="#fff" stroke-width="1.7" fill="none"/><path d="M3.5 12.5h17M12 11.5v2.5" stroke="#3440b8" stroke-width="1.5"/>'],
  app:['Bicos','#ffb13d','#f0662a','<path d="M12 3a6.5 6.5 0 0 1 6.5 6.5C18.5 14.5 12 21 12 21S5.5 14.5 5.5 9.5A6.5 6.5 0 0 1 12 3z" fill="#fff"/><circle cx="12" cy="9.5" r="2.6" fill="#f0662a"/>']
};
const CEL_ORD=Object.keys(CEL_APPS),CEL_DOCK=9;  // os 9 primeiros na grade, os 4 últimos na barra de baixo
const celIc=k=>{const A=CEL_APPS[k];return `<span class="aic" style="--a:${A[1]};--b:${A[2]}"><svg viewBox="0 0 24 24" aria-hidden="true">${A[3]}</svg></span>`};
const CEL_CURTO={med:'Medalhas',msg:'Recados'};  // nomes que não cabem embaixo do ícone
const CEL_MARCA='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7" fill="none" stroke="#fff" stroke-width="3"/><path d="M12 6c0-3 2-4.5 5-4.5C17 4.5 15 6 12 6z" fill="#fff"/></svg>';
// avisos da tela de bloqueio: só os do dono do aparelho
function celAvisos(p,i){const L=[],q=S.players[1-i],n=(S.msgN||[0,0])[i],j=JOBS[p.job],h=hourOf(S.t),E=p.entrega;
  if(n){const m=(S.msgs||[]).filter(m=>m.de!==i).pop();L.push({k:'msg',t:esc(q.name),s:(n>1?`${n} mensagens novas · `:'')+(m?esc(m.txt):'Mensagem nova')})}
  if(E)L.push({k:'app',t:'Entrega em andamento',s:`${E.f?'Levar até':'Pegar em'} ${esc(E.f?E.d.n:E.c.n)} · até ${hm(E.ate)}`});
  if(j&&!p.turno&&!p.busy&&h>=j.ini-1&&h<j.ini+1)L.push({k:'ponto',t:h<j.ini?'Seu turno já vai começar':'Seu turno já começou',s:`${j.nome} · ${j.ini}h às ${j.fim}h`});
  if(p.doente>S.t)L.push({k:'saude',t:p.alergia?'Você está com alergia':'Você está doente',s:'Veja como melhorar'});
  if(S.rent.due-S.t<1440)L.push({k:'banco',t:'Aluguel vencendo',s:`${money(S.rent.val)} · paguem no Quadro de contas de casa`});
  if(ehAniv(i))L.push({k:'festa',t:'Feliz aniversário!',s:'Hoje é o seu dia. Que tal uma festa?'});
  if(ehAniv(1-i))L.push({k:'festa',t:`Aniversário de ${esc(q.name)}`,s:'É hoje! Que tal uma festa?'});
  const nv=S.viva?.nv?.[i];if(nv&&S.viva.news[0])L.push({k:'news',t:nv>1?`${nv} notícias do bairro`:'Notícia do bairro',s:esc(S.viva.news[0].t)});
  return L}
const celBadge=(p,i,k)=>k==='msg'?(S.msgN||[0,0])[i]||0:k==='news'?S.viva?.nv?.[i]||0:k==='app'?(p.entrega?1:0):k==='saude'?(p.doente>S.t?1:0):0;
// na tela inicial as setas andam em grade: ícones (4 por linha), barra de baixo e, por último, guardar o celular
function celMove(s,d){const L=[];for(let a=0;a<CEL_DOCK;a+=4)L.push([a,Math.min(CEL_DOCK,a+4)-1]);L.push([CEL_DOCK,CEL_ORD.length-1],[CEL_ORD.length,CEL_ORD.length]);
  if(d==='l'||d==='r')return clamp(s+(d==='r'?1:-1),0,CEL_ORD.length);
  const r=L.findIndex(([a,b])=>s>=a&&s<=b),t=(r+(d==='d'?1:-1)+L.length)%L.length,c=s-L[r][0];return Math.min(L[t][1],L[t][0]+c)}
const celTipo=pg=>pg==='lock'||pg==='home'?pg:'app';
function celHtml(p,i,u,P){const pg=u.pg,s=k=>k===u.sel?' sel':'';
  if(pg==='lock')return `<button class="lkbg" data-i="0" aria-label="Desbloquear o celular"></button><div class="lkd">${dataTxt(S.t)}</div><div class="lkc">${hm(S.t)}</div><div class="lkn">${P.o.slice(1).map((x,k)=>`<button class="ntf${s(k+1)}" data-i="${k+1}" data-app="${x.k}">${celIc(x.k)}<b>${x.l}</b><small>${x.s}</small></button>`).join('')}</div>
    <div class="lkm">${CEL_MARCA}zFone</div><div class="lkh${s(0)}">${TOUCH?'Deslize pra cima ou toque':`${KEYS[i].ka} desbloqueia`}</div>`;
  if(pg==='home'){const ic=(x,k)=>`<button class="app${s(k)}" data-i="${k}" data-app="${x.k}" title="${x.s}" aria-label="${x.l}">${celIc(x.k)}<em>${CEL_CURTO[x.k]||x.l}</em>${x.n?`<u>${x.n}</u>`:''}</button>`;
    return P.info.join('')+`<div class="apps">${P.o.slice(0,CEL_DOCK).map(ic).join('')}</div><div class="dock">${P.o.slice(CEL_DOCK,CEL_ORD.length).map((x,k)=>ic(x,k+CEL_DOCK)).join('')}</div>`}
  const ops=P.o.map((x,k)=>k?`<button data-i="${k}" class="${s(k).trim()}" ${x.dis?'disabled':''}><span>${x.l}</span>${x.s?`<small>${x.s}</small>`:''}</button>`:'').join('');
  return `<div class="inav"><button data-i="0" class="${s(0).trim()}">‹ Início</button></div><div class="apt">${celIc(pg)}${CEL_APPS[pg][0]}</div>${P.info.map(x=>x.startsWith('<div')?x:`<p>${x}</p>`).join('')}${ops?`<div class="ls${pg==='msg'?' pil':''}">${ops}</div>`:''}`}
function celCorpo(){document.body.classList.toggle('celon',[0,1].some(k=>$('pan'+k)._cel&&!$('pan'+k)._fim))}
function celTira(el){clearTimeout(el._fim);el._fim=0;el._cel=null;el._h='';el.className='panel';el.innerHTML='';el.hidden=true;celCorpo()}
// desenha o aparelho; devolve true quando o painel é o celular (ou ele ainda está descendo)
function celPaint(i,el,u){const vis=S.screen==='game'&&!S.ev&&meu(i);
  if(!(vis&&u&&u.id==='cel')){if(!el._cel)return false;
    if(vis&&!u){if(!el._fim){el.classList.add('fecha');el._fim=setTimeout(()=>celTira(el),230);celCorpo()}return true}
    celTira(el);return false}
  const p=S.players[i],P=panelFor('cel',p,i),pg=u.pg,tp=celTipo(pg);u.sel=Math.min(u.sel,P.o.length-1);
  if(el._fim){clearTimeout(el._fim);el._fim=0;el.classList.remove('fecha');celCorpo()}
  if(!el._cel){el._cel={};el._h='';el.className='panel cel';el.hidden=false;
    el.innerHTML=`<button class="pclose" data-x="1" aria-label="Guardar o celular">✕</button><div class="iph"><div class="itl"><div class="isb"></div><div class="itela"></div><button class="hbar"></button></div></div>${TOUCH?'':`<small class="khint">${i?'Setas · Enter abre · Shift guarda':'WASD · E abre · Q guarda'}</small>`}`;celCorpo()}
  const C=el._cel,q=s=>el.querySelector(s),itl=q('.itl'),tela=q('.itela:not(.fant)'),h=hourOf(S.t),muda=C.pg!==pg,velho=C.pg,html=celHtml(p,i,u,P);
  let fant=null;const mira=(b,...els)=>{if(!b)return;const a=b.getBoundingClientRect(),c=itl.getBoundingClientRect();if(!c.width)return;
    els.forEach(e=>{e.style.setProperty('--ox',(a.left+a.width/2-c.left)/c.width*100+'%');e.style.setProperty('--oy',(a.top+a.height/2-c.top)/c.height*100+'%')})};
  if(muda){itl.querySelectorAll('.fant').forEach(x=>x.remove());
    if(velho){const y=tela.scrollTop;fant=tela.cloneNode(true);fant.classList.remove('abre','volta','desb');fant.classList.add('fant',tp==='app'?'fica':velho==='lock'?'solta':'some');fant.setAttribute('aria-hidden','true');itl.appendChild(fant);fant.scrollTop=y;setTimeout(()=>fant.remove(),340);
      if(tp==='app')mira(tela.querySelector(`[data-app="${pg}"]`),tela);fxTone(tp==='app'?620:520,tp==='app'?860:420,.07,.03)}
    tela.className=`itela p-${tp}${velho?' '+(tp==='app'?'abre':velho==='lock'?'desb':'volta'):''}`;C.pg=pg;C.h=''}
  if(C.h!==html){C.h=html;tela.innerHTML=html}
  if(muda){tela.scrollTop=0;if(fant&&tp==='home'&&velho!=='lock')mira(tela.querySelector(`[data-app="${velho}"] .aic`),fant)}
  const bat=Math.round(h<7?100:100-(h-7)*4.6),sb=`<span>${tp==='lock'?'zFone':hm(S.t)}</span><span><svg viewBox="0 0 17 11"><g fill="currentColor"><rect y="7" width="3" height="4" rx="1"/><rect x="4.6" y="5" width="3" height="6" rx="1"/><rect x="9.2" y="2.5" width="3" height="8.5" rx="1"/><rect x="13.8" width="3" height="11" rx="1"/></g></svg><svg viewBox="0 0 25 11"><rect x=".5" y=".5" width="21" height="10" rx="3" fill="none" stroke="currentColor" opacity=".5"/><rect x="2" y="2" width="${(18*bat/100).toFixed(1)}" height="7" rx="1.7" fill="${bat<=25?'#ff453a':'currentColor'}"/><path d="M23 3.5v4c1.3-.500 1.3-3.5 0-4z" fill="currentColor"/></svg></span>`;
  if(C.sb!==sb){C.sb=sb;q('.isb').innerHTML=sb}
  q('.isb').classList.toggle('esc',tp==='app');itl.classList.toggle('noite',h<5.5||h>=19);itl.classList.toggle('tarde',(h>=5.5&&h<7)||(h>=17&&h<19));
  // a barrinha de baixo: na tela inicial guarda o celular; no resto, desbloqueia ou volta pro início
  const hb=q('.hbar'),alvo=tp==='home'?P.o.length-1:0;hb.dataset.i=alvo;hb.classList.toggle('esc',tp==='app');hb.classList.toggle('sel',tp==='home'&&u.sel===alvo);hb.setAttribute('aria-label',tp==='home'?'Guardar o celular':tp==='app'?'Voltar pro início':'Desbloquear');
  if(!TOUCH&&(muda||C.sel!==u.sel)){C.sel=u.sel;if(tp==='app'){if(!u.sel)tela.scrollTop=0;else{const b=tela.querySelector('.ls .sel');if(b){const a=b.getBoundingClientRect(),c=tela.getBoundingClientRect();if(a.bottom>c.bottom-28)tela.scrollTop+=a.bottom-c.bottom+28;else if(a.top<c.top+72)tela.scrollTop-=c.top+72-a.top}}}
    else if(tp==='lock')tela.querySelector('.ntf.sel')?.scrollIntoView({block:'nearest'})}
  return true}
// app só de leitura (vagas, notícias...): no teclado, cima e baixo rolam a página
addEventListener('keydown',e=>{if(S.screen!=='game'||S.ev)return;const c=netMap(e.code);[0,1].forEach(i=>{const u=UI.pan[i],el=$('pan'+i);if(!u||u.id!=='cel'||!el._cel||!meu(i)||celTipo(u.pg)!=='app')return;
  const d=KEYS[i].d.includes(c)?1:KEYS[i].u.includes(c)?-1:0,t=el.querySelector('.itela:not(.fant)');if(d&&t&&!t.querySelector('.ls button:not(:disabled)'))t.scrollTop+=d*90})});

/* conteúdo dos apps do celular do jogo */
const MSGS={casal:['Tô indo pra casa 🏠','Compra comida no mercado? 🛒','Paga o aluguel hoje! 💸','Tô no trabalho, depois te ligo 💼','Saudade de você ❤️','Bora jantar juntos? 🍝'],
  amigos:['Tô indo pra casa 🏠','Compra comida no mercado? 🛒','Paga o aluguel hoje! 💸','Tô no trabalho, depois falo 💼','Bora uma resenha no sofá? 🎮','Valeu, parceiro! 🤝']};
function celPanel(p,i,o,info){const u=UI.pan[i],pg=u.pg||(u.pg='lock'),q=S.players[1-i],nq=esc(q.name),go=k=>()=>{u.sel=k==='home'?Math.max(0,CEL_ORD.indexOf(u.pg)):0;u.pg=k;if(k==='msg')S.msgN[i]=0};
  const back=()=>o.push({l:'← Voltar',s:'',fn:go('home')});
  if(pg==='lock'){o.push({l:'Desbloquear',s:'',fn:go('home')});celAvisos(p,i).forEach(a=>o.push({k:a.k,l:a.t,s:a.s,fn:go(a.k)}));return 'Celular'}
  if(pg==='home'){
    const ev=[];if(natalTempo(S.t))ev.push('🎄 tempo de Natal');if(ehAniv(i))ev.push('🎂 hoje é seu aniversário');if(ehAniv(1-i))ev.push(`🎂 hoje é aniversário de ${nq}`);ev.push(`🍉 feira: ${proxFeira()}`);
    if(diaSem(S.t)===0||diaSem(S.t)===6)ev.push('⚽ pelada no campinho hoje');
    const r=S.diaRes||{g:0,s:0};
    info.push(`<div class="wds"><div class="wd"><b>${ceu(hourOf(S.t))} ${dataTxt(S.t)}</b><small>${ev.join(' · ')}</small></div><div class="wd sal"><small>Saldo da casa</small><b>${money(S.money)}</b><small>hoje +${money(r.g)} · −${money(r.s)}</small></div></div>`);
    const s={banco:'saldo, extrato, poupança e empréstimo',vagas:'todas as vagas da cidade e o que cada uma pede',msg:`mandar recado pro(a) ${nq}`,med:`${Object.keys(S.medals||{}).length} de ${MEDALS.length} medalhas`,alb:'fotos da casa a cada fase de vida',news:'o que abriu, fechou e quem se mudou',
      ponto:'horas trabalhadas, atrasos e descontos',app:'entregas a pé ou de bicicleta nas folgas',neg:S.neg?'Lanchonete da Dupla':'abrir uma lanchonete depois de ser gerente na Keko',saude:`risco de ficar doente: ${Math.round(p.risco||0)}%`,festa:'chamar os vizinhos e os amigos',rank:'quem chegou mais rápido ao Luxo',pet:S.pet?'como está o pet':'cachorro ou gato do abrigo'};
    CEL_ORD.forEach(k=>o.push({k,l:CEL_APPS[k][0],s:s[k],n:celBadge(p,i,k),fn:go(k)}));
    return 'Celular'}
  if(pg==='banco'){back();const r=S.diaRes||{g:0,s:0};
    info.push(`<div class="hero"><small>Saldo da casa</small><b>${money(S.money)}</b><small>Hoje entrou +${money(r.g)} · saiu −${money(r.s)}</small></div>`);
    info.push('<div class="extr">'+((S.extrato||[]).slice(0,8).map(([t,d,w])=>`<div><span>${clock(t).replace('Dia ','D')}</span><b class="${d>0?'ok':'no'}">${d>0?'+':'−'}${money(Math.abs(d))}</b><small>${esc(w)}</small></div>`).join('')||'<small>Nada ainda.</small>')+'</div>');
    bancoOps(p,i,o,info);
    return '🏦 Banco'}
  if(pg==='vagas'){back();
    const L=Object.entries(JOBS).filter(([k,j])=>!j.hidden&&vagaViva(j.local)&&(!j.fase||cidF()>=j.fase)&&(!PLACES[j.local].need||PLACES[j.local].need()));
    info.push('<div class="extr">'+L.map(([k,j])=>{const falta=[...Object.entries(j.req).filter(([s,v])=>p.skills[s]<v).map(([s,v])=>`${SK[s]} ${v}`),...(j.rep&&p.rep<j.rep?['reputação '+j.rep]:[]),...(j.cur&&!(p.cert||{})[j.cur]?['curso na Escola']:[])];
      const dono=S.players.findIndex(x=>x.job===k);
      return `<div><span>${esc(PLACES[j.local].n)}</span><b>${j.nome}</b><small>${payTxt(j)} · ${j.ini}h às ${j.fim}h · ${dono>=0?`<span class="ok">emprego de ${esc(S.players[dono].name)}</span>`:falta.length?`<span class="no">falta: ${falta.join(', ')}</span>`:'<span class="ok">✓ você pode pegar</span>'}</small></div>`}).join('')+'</div>',
      'Pra pegar a vaga, entregue o currículo no lugar.');
    return '💼 Vagas'}
  if(pg==='msg'){back();S.msgN[i]=0;info.push(`<div class="ctt">${avatar(q.look)}${nq}</div>`);
    const ms=(S.msgs||[]).slice(-6);info.push('<div class="chat">'+(ms.map(m=>`<p class="${m.de===i?'eu':'ele'}"><b>${esc(S.players[m.de].name)}</b> ${esc(m.txt)}<small>${clock(m.t).split(', ')[1]}</small></p>`).join('')||'<small>Nenhuma mensagem ainda.</small>')+'</div>');
    (MSGS[S.mode]||MSGS.casal).forEach(txt=>o.push({l:txt,s:`mandar pro(a) ${nq}`,fn:()=>{S.msgs.push({de:i,txt,t:Math.round(S.t)});if(S.msgs.length>30)S.msgs.shift();S.msgN[1-i]=(S.msgN[1-i]||0)+1;
      toast(`📱 <b>${esc(p.name)}</b>: ${esc(txt)}`,1-i);toast(`📱 Mensagem enviada pro(a) ${nq}.`,i)}}));
    return '💬 Mensagens'}
  if(pg==='alb'){back();const a=albumLer();
    info.push('As fotos ficam guardadas <b>só neste navegador</b> (se limpar os dados do navegador, elas somem). Uma foto nova a cada fase de vida.');
    info.push('<div class="alb">'+(a.map(f=>`<figure><img src="${f.img}" alt=""><figcaption>${esc(f.r)} · dia ${f.d}</figcaption></figure>`).join('')||'<small>Nenhuma foto ainda.</small>')+'</div>');
    if(NET.role!=='guest')o.push({l:'Tirar foto da casa agora',s:'guarda como está hoje',fn:()=>{G.fotoPend='Foto do dia '+(Math.floor(S.t/1440)+1)}});
    return '📷 Álbum'}
  if(pg==='ponto'){back();pontoPage(p,i,info);return '⏱️ Ponto eletrônico'}
  if(pg==='news'){back();vivaPage(p,i,info);return '📰 Notícias do bairro'}
  if(pg==='app'){back();appPage(p,i,o,info);return '🛵 App de entregas'}
  if(pg==='neg'){back();return negPanel(p,i,o,info,true)}
  if(pg==='saude'){back();saudePage(p,i,o,info);return '🩺 Saúde'}
  if(pg==='festa'){back();festaOps(p,i,o,info);return '🎉 Festa em casa'}
  if(pg==='rank'){back();rankPage(p,i,o,info);return '🏆 Ranking'}
  if(pg==='med'){back();const M=S.medals||{};
    info.push('<div class="meds">'+MEDALS.map(m=>`<div class="${M[m.id]?'got':''}"><i>${M[m.id]?m.m:'🔒'}</i><b>${m.n}</b><small>${M[m.id]?`conquistada no dia ${M[m.id]}`:m.d}</small></div>`).join('')+'</div>');
    return '🏅 Conquistas'}
  if(pg==='pet'){back();
    if(S.pet){const P=S.pet;info.push(`${PETS[P.k].ic} <b>${esc(P.nome)}</b> mora com vocês. Fome ${Math.round(P.fome)} · alegria ${Math.round(P.feliz)}. O pote fica em casa, perto da cama.`)}
    else{info.push('Abrigo de animais do bairro. A taxa paga vacina e castração. Pet bem cuidado dá <b>+3 de ânimo por dia</b>; esquecido, tira ânimo.');
      Object.entries(PETS).forEach(([k,P])=>o.push({l:`Adotar ${P.a} · ${money(P.preco)}`,s:`${P.ic} ${P.nome0} · ração R$ 6 por dia`,dis:S.money<P.preco,fn:()=>petAdopt(p,i,k)}))}
    return '🐾 Pet'}
  return '📱 Celular'}

/* pet adotável: cachorro ou gato que mora em casa e segue quem está lá */
const PETS={dog:{a:'um cachorro',nome0:'Pipoca',ic:'🐶',preco:80,cor:'#b07a45',esc:'#5a3a22'},cat:{a:'um gato',nome0:'Mimi',ic:'🐱',preco:60,cor:'#e3a04f',esc:'#8a5a2a'}};
function petAdopt(p,i,k){const P=PETS[k];S.money-=P.preco;S.pet={k,nome:P.nome0,fome:100,feliz:90,brinc:-1};addAnimo(6);UI.pan[i]=null;
  aviso(`Vocês adotaram ${P.a}: <b>${P.nome0}</b>! O pote fica em casa, perto da cama.`,P.ic)}
function petLife(dm){const P=S.pet;if(!P)return;P.fome=Math.max(0,P.fome-dm/1440*60);P.feliz=Math.max(0,P.feliz-dm/1440*45)}
function petPanel(p,i,o,info){const P=S.pet,d=Math.floor(S.t/1440);if(!P){UI.pan[i]=null;return 'Pet'}
  info.push(`Fome: <b>${Math.round(P.fome)}</b> · Alegria: <b>${Math.round(P.feliz)}</b>. Alimentado e feliz, ${esc(P.nome)} dá +3 de ânimo por dia; com fome, tira ânimo.`);
  o.push({l:'Dar ração · R$ 6',s:'a fome do pet vai a 100',dis:S.money<6||P.fome>95,fn:()=>{S.money-=6;P.fome=100;toast(`${esc(p.name)} deu ração pro(a) ${esc(P.nome)}.`,i)}});
  o.push({l:'Brincar 20 min',s:P.brinc===d?'já brincaram hoje: a alegria sobe, sem bônus de ânimo':'+4 de ânimo · a alegria do pet vai a 100',fn:()=>{setBusy(p,'pet',20);P.feliz=100;if(P.brinc!==d){P.brinc=d;addAnimo(4)}}});
  return `${PETS[P.k].ic} ${esc(P.nome)}`}
function petMesh(k){const T=THREE,P=PETS[k],m=mat(P.cor),dk=mat(P.esc),g=new T.Group(),legs=[];
  const bod=new T.Mesh(new T.BoxGeometry(.62,.3,.3),m);bod.position.y=.36;bod.castShadow=true;g.add(bod);
  const head=new T.Mesh(new T.BoxGeometry(.3,.28,.28),m);head.position.set(.38,.55,0);g.add(head);
  if(k==='dog'){const sn=new T.Mesh(new T.BoxGeometry(.14,.12,.16),mat('#f1d9b5'));sn.position.set(.56,.5,0);g.add(sn);
    [-1,1].forEach(s=>{const e=new T.Mesh(new T.BoxGeometry(.08,.2,.08),dk);e.position.set(.33,.6,.16*s);g.add(e)})}
  else[-1,1].forEach(s=>{const e=new T.Mesh(new T.ConeGeometry(.07,.16,4),m);e.position.set(.36,.76,.09*s);g.add(e)});
  [-1,1].forEach(s=>{const e=new T.Mesh(new T.BoxGeometry(.02,.05,.05),mat('#1d1d22'));e.position.set(.535,.6,.07*s);g.add(e)});
  [[.2,.1],[.2,-.1],[-.2,.1],[-.2,-.1]].forEach(([x,z])=>{const l=new T.Mesh(new T.BoxGeometry(.08,.26,.08),k==='dog'?m:dk);l.position.set(x,.13,z);g.add(l);legs.push(l)});
  const tail=new T.Group(),tm=new T.Mesh(new T.BoxGeometry(k==='dog'?.22:.36,.06,.06),k==='dog'?m:dk);tm.position.x=-(k==='dog'?.11:.18);tail.add(tm);tail.position.set(-.31,.45,0);tail.rotation.z=k==='dog'?-.6:-.9;g.add(tail);
  return {g,legs,tail}}
function petTick(dt,now){const P=S.pet;
  if(!G.bowl){G.bowl=new THREE.Mesh(new THREE.CylinderGeometry(.22,.17,.1,14),mat('#e8573f'));G.bowl.position.set(wx(280),.15,wz(140));G.sc.add(G.bowl)}
  G.bowl.visible=!!P;
  if(!P){if(G.pet){G.sc.remove(G.pet.g);G.pet=null}return}
  if(!G.pet||G.pet.k!==P.k){if(G.pet)G.sc.remove(G.pet.g);G.pet=petMesh(P.k);Object.assign(G.pet,{k:P.k,x:260,y:160,ang:0,ph:0});G.sc.add(G.pet.g)}
  const g=G.pet,dono=S.players.find(q=>inHouse(q)&&!q.bus&&q.busy?.k!=='hosp');let tx,ty;
  if(g.k==='dog'&&dono){tx=dono.x-22;ty=dono.y+14}else{const a=now/5200;tx=215+Math.cos(a)*60;ty=165+Math.sin(a*1.3)*32}
  tx=clamp(tx,50,385);ty=clamp(ty,50,232);
  const dx=tx-g.x,dy=ty-g.y,d=Math.hypot(dx,dy),mv=d>8;if(mv){const s=Math.min(d,(dono&&g.k==='dog'?100:32)*dt);g.x+=dx/d*s;g.y+=dy/d*s;g.ang=Math.atan2(dx,dy)}
  g.g.position.set(wx(g.x),.1,wz(g.y));g.g.rotation.y=g.ang-Math.PI/2;
  g.ph+=dt*(mv?14:0);g.legs.forEach((l,k)=>l.rotation.z=mv?Math.sin(g.ph+(k%2?Math.PI:0))*.5:0);g.tail.rotation.y=Math.sin(now/(g.k==='dog'?110:400))*.6}

/* mini-jogo do Mercado: arrumar a prateleira (5 rodadas; cada acerto vale um bônus na hora) */
const PRAT=[['Arroz','Grãos'],['Feijão','Grãos'],['Macarrão','Grãos'],['Detergente','Limpeza'],['Sabão em pó','Limpeza'],['Água sanitária','Limpeza'],
  ['Refrigerante','Bebidas'],['Suco de caixinha','Bebidas'],['Leite','Laticínios'],['Iogurte','Laticínios'],['Biscoito','Doces'],['Chocolate','Doces']];
const PCAT=['Grãos','Limpeza','Bebidas','Laticínios','Doces'],MINI_RS=6;
function miniNew(){const it=Math.floor(Math.random()*PRAT.length),c=PRAT[it][1],outras=PCAT.filter(x=>x!==c).sort(()=>Math.random()-.5).slice(0,2);return {it,ord:[c,...outras].sort(()=>Math.random()-.5)}}
function miniPanel(p,i,o,info){const u=UI.pan[i];
  if(u.r>=5){info.push(`Fim! Acertou <b>${u.ok} de 5</b>${u.ok?` e ganhou ${money(u.ok*MINI_RS)} de bônus`:''}. ${u.ok===5?'Prateleira perfeita: +2 de reputação!':''}`);o.push({l:'Voltar ao trabalho',s:'',fn:()=>{UI.pan[i]=null}});return '🛒 Prateleira arrumada'}
  info.push(`Rodada ${u.r+1} de 5 · acertos: ${u.ok}. Cada acerto vale <b>${money(MINI_RS)}</b>.`,`Em qual corredor vai <b class="big">${PRAT[u.it][0]}</b>?`);
  u.ord.forEach(c=>o.push({l:`Corredor de ${c}`,s:'',fn:()=>{const it=PRAT[u.it],ok=c===it[1];
    if(ok){u.ok++;S.money+=MINI_RS;S.earned+=MINI_RS;fxCoin()}else fxTone(220,140,.25,.08,'square');
    toast(ok?`Certo! ${it[0]} vai em ${c}. +${money(MINI_RS)}`:`Ops: ${it[0]} vai em ${it[1]}.`,i,!ok);u.r++;
    if(u.r>=5){if(u.ok===5){S.stats.prat=1;addRep(p,i,2,'arrumou a prateleira sem errar')}}else Object.assign(u,miniNew())}}));
  return '🛒 Mini-jogo: arrumar a prateleira'}

/* resumo no fim do dia (aparece por um tempo no canto; o ✕ fecha) */
function dayResumo(){const dia=Math.floor(S.t/1440),r=S.diaRes||{g:0,s:0},nx=vidaProx();
  S.resumo={dia,g:r.g,s:r.s,m:Math.round(S.money),vida:vidaF(),prox:nx?VIDA[nx.f].n:'',falta:nx?Math.max(0,nx.preco-S.money):0,metas:GOALS.filter(g=>S.goals[g.id]).length,med:Object.keys(S.medals||{}).length,ate:S.t+150};
  S.diaRes={g:0,s:0};aviso(`Dia ${dia+1} começou. Ontem: <b>+${money(r.g)}</b> / <b>−${money(r.s)}</b>`,'🌅')}
function resumoTick(){const R=S.resumo,el=$('resumo'),on=!!(R&&S.screen==='game'&&S.t<R.ate&&UI.resX!==R.dia);el.hidden=!on;if(!on)return;
  const sd=R.g-R.s,h=`<button id="resX" aria-label="Fechar resumo">✕</button><small>Fim do dia ${R.dia}</small><b>Resumo do dia</b>
    <p><span>Ganhos</span><em class="up">+${money(R.g)}</em></p><p><span>Gastos</span><em class="dn">−${money(R.s)}</em></p>
    <p><span>Saldo do dia</span><em class="${sd>=0?'up':'dn'}">${sd>=0?'+':'−'}${money(Math.abs(sd))}</em></p><p><span>Na conta</span><em>${money(R.m)}</em></p>
    <p><span>Fase</span><em>${VIDA[R.vida].ic} ${VIDA[R.vida].n}</em></p>${R.prox?`<p><span>→ ${R.prox}</span><em>${R.falta>0?'faltam '+money(R.falta):'dinheiro ok!'}</em></p>`:''}
    <p><span>Metas · medalhas</span><em>${R.metas}/${GOALS.length} · ${R.med}/${MEDALS.length}</em></p>`;
  if(h!==UI.resH){UI.resH=h;el.innerHTML=h}}

function hud(force){
  const now=performance.now();if(!force&&now-UI.hudT<150)return;UI.hudT=now;
  if(S.screen!=='game'&&S.screen!=='over')return;
  $('hClock').textContent=clock(S.t)+' · '+dataTxt(S.t);
  $('hMoney').textContent=money(S.money);$('hMoney').style.color=S.money<0?'var(--bad)':'';
  const rl=S.rent.due-S.t;$('hRent').textContent=`${money(S.rent.val)}${S.contas&&!S.contas.pago?' + contas '+money(S.contas.val):''} · vence no dia ${S.rent.due/1440} · faltam ${left(rl)}`;
  $('hRentBar').style.width=Math.max(0,Math.min(100,rl/CYCLE*100))+'%';$('hRentBox').classList.toggle('warn',rl<1440);
  const pm=payMult();$('hAnimo').textContent=`${Math.round(S.animo)} · ${animoTxt(S.animo)}${pm!==1?` · salário x${String(Math.round(pm*100)/100).replace('.',',')}`:''}`;
  $('hAnimoBox').classList.toggle('low',S.animo<30);$('hAnimoBox').classList.toggle('high',S.animo>=75);
  {const n=casaNota();$('hCasa').textContent=`nota ${n} · ${limpTxt(S.casa.suj)} · ${S.casa.po>=75?'muito empoeirada':S.casa.po>=50?'empoeirada':'pó'} ${Math.round(S.casa.po)}%${S.corte?' · sem luz':''}`;$('hCasaBox').classList.toggle('low',n<35||S.corte||S.casa.po>=75);
   $('hKey').textContent=(S.chave==='casa'?'no chaveiro':'com '+S.players[S.chave].name)+' · porta '+(S.porta.aberta?'aberta':'fechada');$('hKeyBox').classList.toggle('low',S.porta.aberta&&!S.players.some(inHouse));
   const V=S.vis.next,nm={amigos:'amigos',sogra:'sogra',tia:'tia',pai:'pai'};$('hVis').textContent=V&&S.vis.told?`${nm[V.tipo]} · dia ${dayOf(V.t)}, ${hourOf(V.t)}h`:'nenhuma marcada'}
  $('hClima').textContent=(S.clima.hoje?'Chuva hoje':'Sol hoje')+' · amanhã: '+(S.clima.amanha?'chuva':'sol');$('hClimaBox').classList.toggle('rain',!!S.clima.hoje);
  {const c=S.cid||{pts:0,fase:0},nx=CFASES[c.fase+1];$('hCid').textContent=CFASES[c.fase].n+(nx&&c.fase<cidMax()?` · ${Math.min(99,Math.floor((c.pts-CFASES[c.fase].min)/(nx.min-CFASES[c.fase].min)*100))}%`:' · completa')}
  $('hRel').textContent=relTxt()+(S.bebe?` · bebê ${Math.round(S.bebe.cuid)}%`:'');
  $('hFridge').textContent=`${S.casa.ref} refeições · ${S.casa.ingr} pacotes`;
  document.querySelectorAll('#spd button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===S.speed));
  $('pause').hidden=!(S.speed===0&&S.screen==='game'&&!S.ev&&!FORA.p&&!NET.fo);
  $('split').setAttribute('aria-pressed',VIEW.split);$('split').textContent=VIEW.split?'Tela dividida':'Tela única';
  S.players.forEach((p,i)=>{const el=$('kit'+i),t=p.turno;el.hidden=!t||S.screen!=='game'||!!UI.pan[i]||!meu(i);if(!t)return;
    const K=S.kit[t.k],R=KIT[t.k],j=JOBS[t.j],cs=t.k==='b'?'Chapa':'Forno';
    const sl=K.slots.map(s=>`<span class="sl k${s.st}">${s.st===2?'queimou':s.st===1?'pronto!':Math.ceil(R.cook-s.t)+'s'}</span>`).join('')||'vazio';
    const od=K.ord.map(o=>`<div class="od ${o.left<o.dl/3?'late':''}"><span>#${o.id}</span><i><u style="width:${o.left/o.dl*100}%"></u></i><span>${Math.ceil(o.left)}s</span></div>`).join('')||'<p>Sem pedidos agora</p>';
    el.innerHTML=`<h4>${TOUCH?R.nome.split(' - ')[0]:R.nome} · até ${j.fim}h</h4>${t.in?'':`<p class="hand">Entre na ${R.nome} pela porta</p>`}<p>Na mão: <span class="hand">${p.hold?ITEM[p.hold]:'nada'}</span></p><p>${cs}: ${sl}</p>
      <p>${TOUCH?'Pedidos:':`Pedidos (${R.it}):`}</p>${od}<p>${K.away>0?'Motoboy saiu pra entregar · ':''}Ganho no turno: <b>${money(t.ganho)}</b></p>
      <p>${t.k==='b'?'Carnes → Chapa → Pão e montagem → Motoboy':'Massa → Molho e queijo → Forno → Caixas → Motoboy'}</p>`});
  S.players.forEach((p,i)=>{const b=p.busy,j=JOBS[p.job];
    const bar=(n,v)=>`<div class="bar ${v<25?'low':''}"><span>${n}</span><i><u style="width:${Math.max(0,v)}%"></u></i><span>${Math.round(v)}</span></div>`;
    $('card'+i).innerHTML=`<header><b>${esc(p.name)}</b>${S.chave===i?'<span class="tag key">🔑 Com a chave</span>':''}${p.doente>S.t?`<span class="tag">${p.alergia?'Alergia de pó':'Doente'}</span>`:''}${p.stress>S.t?'<span class="tag">Estressado(a)</span>':''}${p.molhado>S.t?'<span class="tag">Molhado(a)</span>':''}${TOUCH?'':`<small>${i?'Setas · Enter · Shift direito':'WASD · E · Q'}</small>`}</header>${bar('Fome',p.fome)}${bar('Sede',p.sede)}${bar('Energia',p.energia??90)}${bar('Reputação',p.rep)}
      <p><b>Guarda-chuva:</b> ${p.guarda?(p.guarda==='r'?'reforçado':'simples'):'não tem'} · <b>Reputação:</b> ${repTxt(p.rep)}</p>
      <p><b>Emprego:</b> ${j?`${j.nome}, ${j.ini}h às ${j.fim}h, ${p.trial?`experiência ${p.trial.done}/3, sem salário`:`${payTxt(j)} · faltas ${p.faltas}/3`}`:'nenhum, entregue currículos'}</p>${p.curso&&CURSOS[p.curso.id]?`<p><b>Curso:</b> ${CURSOS[p.curso.id].n} · aula ${p.curso.feitas}/${CURSOS[p.curso.id].dias} feitas · na Escola das ${CURSOS[p.curso.id].ini}h às ${CURSOS[p.curso.id].fim}h</p>`:''}
      <p><b>Agora:</b> ${p.turno?`No turno da ${KIT[p.turno.k].nome} · sair da cozinha encerra o turno`:b?`${busyLabel(b)} · termina em ${left(b.t1-S.t)}${b.k!=='hosp'?` · ${TOUCH?'Sair':KEYS[i].b[0]==='KeyQ'?'Q':'Shift'} interrompe`:''}`:'livre'}</p>
      <div class="sk">${Object.keys(SK).map(k=>`<span>${SK[k]} <b>${p.skills[k]}</b></span>`).join('')}</div>`;
  });
  const n=performance.now(),before=UI.toasts.length;UI.toasts=UI.toasts.filter(t=>t.until>n);if(UI.toasts.length!==before)renderToasts();
  if(UI.pan.some(Boolean))renderPanels();
  if(S.screen==='game'&&NET.role!=='guest'){claimDaily();checkGoals();renderGoals();checkMedals();
    if(S.tut!=null){while(S.tut<TUT.length&&TUT[S.tut].ok())S.tut++;if(S.t>=4*1440)S.tut=TUT.length}}
  dicaTick();resumoTick();
  netHud();document.body.classList.toggle('guest',NET.role==='guest');
  const padOn=TOUCH&&S.screen==='game'&&!S.ev&&(!UI.pan[remoto()?NET.me:0]||PRAT_RE.test(UI.pan[remoto()?NET.me:0].id))&&$('mmenu').hidden;if(!padOn&&JOY.id!=null)joyReset();$('tpad').hidden=!padOn;
  $('help').hidden=NET.on;
  // HUD dos cantos (PC e celular)
  {const on=S.screen==='game';$('hcL').hidden=$('hcR').hidden=!on;
   if(on){const mb=(ic,t,v,lo)=>`<span class="hm${v<lo?' low':''}" title="${t} ${Math.round(v)}">${ic}<i><u style="width:${Math.max(0,Math.min(100,v))}%"></u></i></span>`;
     const quem=remoto()?[NET.me]:S.players.map((_,i)=>i);
     const html=quem.map(i=>{const p=S.players[i];return `<div class="hp" style="--c:var(--p${i})">${avatar(p.look)}<b>${esc(p.name)}</b>${ring('🍔','Fome',p.fome,25)}${ring('💧','Sede',p.sede,25)}${ring('⚡','Energia',p.energia??90,20)}${ring('🧼','Higiene',p.hig??80,25)}</div>`}).join('')
       +`<div class="hp an"><b>Ânimo</b>${ring(animoIc(S.animo),'Ânimo da dupla',S.animo,30)}${S.pet?ring(PETS[S.pet.k].ic,'Pet ('+esc(S.pet.nome)+')',Math.min(S.pet.fome,S.pet.feliz),25):''}</div>`;
     if(html!==UI.hcL){UI.hcL=html;$('hcL').innerHTML=html}
     $('mMoney').textContent=money(S.money);$('mMoney').classList.toggle('low',S.money<0);$('mClock').textContent=ceu(hourOf(S.t))+' '+clock(S.t)+' · '+dataTxt(S.t);moneyFx();
     {const n=(remoto()?[NET.me]:[0,1]).reduce((a,i)=>a+((S.msgN||[])[i]||0),0),cb=$('cbtn');if(n)cb.dataset.n=n;else delete cb.dataset.n}
     const f=vidaF(),V=VIDA[f],nx=vidaProx();let sub='',pct=100;
     if(nx){const miss=nx.reqs.filter(([c])=>!c).map(([,t])=>t),fal=nx.preco-S.money;pct=Math.max(0,Math.min(100,S.money/nx.preco*100));
       sub=`→ ${VIDA[nx.f].n}: `+(fal>0?`faltam ${money(fal)}`:miss.length?`falta ${miss[0]}`:'pronto! '+nx.onde.split(' (')[0])}
     else sub='topo alcançado!';
     const vh=`<b>${V.ic} ${V.n}</b><i><u style="width:${pct}%"></u></i><small>${sub}</small>`;if(vh!==UI.hcV){UI.hcV=vh;$('hcV').innerHTML=vh}
     $('hVida').textContent=`${V.ic} ${V.n} · ${V.txt}`;
     $('hVidaT').innerHTML=nx?`Próxima fase: <b>${VIDA[nx.f].ic} ${VIDA[nx.f].n}</b> (${VIDA[nx.f].txt}) · custa ${money(nx.preco)}${nx.reqs.length?' · pede '+nx.reqs.map(([c,t])=>(c?'✓ ':'✗ ')+t).join(', '):''} · onde: ${nx.onde}.`:'Vocês chegaram ao topo. Aproveitem!'}}
  if(TOUCH){document.body.classList.toggle('mob',S.screen==='game'||S.screen==='over')}
  $('card0').hidden=remoto()&&NET.me!==0;$('card1').hidden=remoto()&&NET.me!==1;
}
function renderOver(){
  const days=Math.floor(S.t/1440),F=S.final||{id:'despejo',txt:S.over||''};
  let seen=[];try{seen=JSON.parse(localStorage.getItem('cdz3d-finais')||'[]')}catch(e){}
  if(!seen.includes(F.id))seen.push(F.id);
  const goals=S.goals?GOALS.filter(g=>S.goals[g.id]).length:0,bom=!['despejo','falencia','separados'].includes(F.id);
  $('over').innerHTML=`<small>${bom?'Final':'Fim da linha'} · Capítulo ${S.city||1} · ${VIDA[vidaF()].n}</small><h2>${FINAIS[F.id]}</h2><p>${F.txt}</p>
    <p>${days} dias · ${S.rent.paid} aluguel(éis) pago(s) · ${money(S.earned)} ganhos · relação: <b>${relTxt()}</b> · casa nota ${casaNota()} · ânimo ${Math.round(S.animo)} · metas ${goals} de ${GOALS.length}</p>
    <p>Finais descobertos neste navegador: <b>${seen.length} de ${Object.keys(FINAIS).length}</b> (${seen.map(k=>FINAIS[k]).join(', ')}).</p>
    <div class="row">${F.cont?`<button class="big" id="cont">${S.city>=2?'Continuar: Capítulo 3, vida de Luxo na capital':'Continuar: Capítulo 2, Rico na cidade grande'}</button>`:''}<button class="${F.cont?'':'big'}" id="again">${F.cont?'Começar outra história':'Tentar de novo'}</button><button id="tomenu">Voltar ao início</button></div>`;
  if(F.cont)$('cont').onclick=S.city>=2?continueLuxo:continueCity;
  $('again').onclick=()=>newGame();
  $('tomenu').onclick=()=>{S={screen:'menu',mode:S.mode,setup:S.setup,slide:0,fast:S.fast};show()};
  if(NET.role==='guest')$('over').querySelector('.row').innerHTML='<p>Quem criou a sala escolhe o que fazer agora.</p>';
}

let last=performance.now();
function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  ambientTick(dt);
  if(S.screen==='menu')menuFrame(dt);
  else if(S.screen==='cut'){if(NET.role==='guest'){CUT.t+=dt;CUT.lt+=dt}else cutUpdate(dt);if(S.screen==='cut')cutDraw()}
  else if(S.screen==='game'){if(NET.role==='guest'){guestSmooth(dt);draw();hud()}else{update(dt);if(S.speed)evTick(dt);if(S.screen==='game'){draw();hud()}}if(S.screen==='game')treDraw()}
  else if(S.screen==='over')draw();
  requestAnimationFrame(loop);
}
function start(d){
  loadDaily();
  if(d&&d.screen){S=d;if(S.screen==='over'&&!S.players)S.screen='menu';
    if(S.players)migrate();
    if(S.screen==='cut'&&!SCENES[S.mode][S.slide])S.slide=0}
  show();requestAnimationFrame(loop);
}
window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
window.__game={get S(){return S},LOB,G,UI,update,draw,kitAct,choose,openPanel,panelFor,openEv,chooseEv,cutAdvance,BUSES,NPCS,hud,endShift,finish,newDay,startShift,startWork,treSkip,clockK,semaforo,vivaSemana,vivaDia,roubRisco,KSPOTS,SOLID,LOJAS,DECOR,HOSP,PLACES,SPOTS,STOPS};
}
