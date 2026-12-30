// Procedural landscapes. A seeded generator keeps a level identical after reload.
const themes=[
 {name:'Enchanted Garden',sky:'57c7ff',haze:'fffed6',grass:'9ad956',leaf:'53b858',accent:'ff92b0',water:'43d5df',bridge:0},
 {name:'Mysterious Forest',sky:'7398e9',haze:'c6f2dc',grass:'60b981',leaf:'289673',accent:'b298ea',water:'319dac',bridge:3,night:.29},
 {name:'Haunted Mansion',sky:'584d9c',haze:'dfb0da',grass:'7694a5',leaf:'536797',accent:'9e77bf',water:'5065a8',bridge:-3,night:.8,sun:'ffeaff'},
 {name:'Journey Home',sky:'fa979e',haze:'ffedbd',grass:'b3ce62',leaf:'6bb365',accent:'ff996b',water:'5dc4c3',bridge:0,sun:'ffce94'}
];
let seed=1;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[Math.floor(random()*a.length)];
function flower(x,z,size,color,tilt=0){
 group(x,0,z,0,0,tilt,size,()=>{
  pole('559139',0,.15,0,.016,.155,.016);
  dot('71b63e',.063,.118,0,.09,.034,.045,.61);
  group(0,.32,0,0,-.64,0,1,()=>{
   for(let i=0;i<5;i++)dot(color,.091*sin(i*TAU/5),.091*cos(i*TAU/5),0,.065,.092,.042,-i*TAU/5);
   dot('ffad15',0,0,.045,.071,.071,.05);
  });
 });
}
function tuft(x,z,h,c){
 for(let s of [-1,0,1])dot(c,x+s*h*.48,h*.5,z,.17*h,h*(s?.67:.84),.18*h,-s*.61,random()*.7);
}
function bush(x,z,r,c){
 ball(c,x,.32*r,z,r,.79*r,r*.84);
 for(let i=0;i<5;i++){
  let a=TAU*i/5;
  dot(c,x+r*.62*sin(a),r*(.24+.35*random()),z+.61*r*cos(a),r*.54,r*.55,r*.5);
 }
}
function tree(x,z,s,c,pine=false){
 group(x,0,z,random()*TAU,0,0,s,()=>{
  pole('975033',0,1.43,0,.273,1.45,.273);
  if(!pine)for(let r of [-1,1])pole('874432',r*.43,2.02,0,.154,.92,.154,-r*.68);
  if(pine){
   for(let i=0;i<3;i++)cone(c,0,2.18+i*.99,0,1.52-i*.27,1.43-i*.17,1.52-i*.27);
  }else{
   ball(c,0,3.72,0,1.72,1.43,1.65);
   for(let i=0;i<8;i++){
    let a=i*TAU/8;
    ball(c,1.27*sin(a),2.96+random()*.66,1.23*cos(a),1.08,1.06,1.04);
   }
   for(let i=0;i<12;i++){
    let a=random()*TAU;
    dot(c,2*sin(a),3.48+random()*.64,2*cos(a),.46);
   }
  }
 });
}
function fence(x,z,n,yaw=0){
 group(x,0,z,yaw,0,0,1,()=>{
  for(let j=0;j<=n;j++){
   box('d88e50',j*1.55,.53,0,.102,.53,.111);
   box('ffcd83',j*1.55,1.06,0,.125,.062,.132);
   if(j<n)for(let h of [.35,.823])box('efaf68',j*1.55+.775,h,0,.779,.104,.062);
  }
 });
}
function cottage(x,z,s,dark){
 group(x,0,z,0,0,0,s,()=>{
  let roof=dark?'604678':'da5540';
  box(dark?'9987ab':'ffe4ae',0,1.66,0,2.94,1.67,2);
  for(let i of [-1,1]){
   box(roof,i*1.51,4.05,0,1.937,.195,2.36,-i*.58);
   box('805140',i*2.79,1.66,2,.105,1.66,.13);
   for(let k of [1.16,2.51]){
    box('724451',i*1.74,k,2.041,.5,.535,.122);
    for(let u of [-1,1])for(let v of [-1,1])box('ffe38a',i*1.74+.203*u,k+.21*v,2.18,.16,.174,.03,0,0,0,1);
   }
  }
  box('ffc789',0,3.2,0,1.48,1.48,1.99,PI/4);
  box('844135',0,1,2,.611,1,.19);
  dot('ffcf58',.36,1,2.23,.077);
  box('a06059',1.82,4.47,-.91,.32,.92,.33);
  if(dark)for(let i of [-1,1]){
   pole('8976a3',i*2.78,2.33,.25,.87,2.33,.87);
   cone(roof,i*2.78,5.83,.25,1.16,1.68,1.16);
  }
 });
}
function landscape(theme,intro=false){
 seed=intro?753:301+themes.indexOf(theme);
 const {grass,accent,leaf,water,bridge}=theme;
 const blooms=['fff9df','fff9df','ff839b','ffae28','f16c9d','bc93fc'];
 // Background hills & clouds
 for(let i=0;i<28;i++){
  let a=i*TAU/28,x=sin(a),z=cos(a);
  ball(pick([leaf,'7ccfb1','6dbd9c']),x*31,-2,z*31,7,5+random()*7,7);
  if(i%2===0) for(let j=-2;j<=2;j++) ball('fffdf2',x*26+j*1.55,6.6+sin(i*4)*2+(2-abs(j))*.55,z*26,2.52,1.6,1.87,0,0,0,.96);
 }
 if(intro){
  box(grass,0,-.43,0,22,.43,18);
  fence(-12,-4.5,17);
  cottage(-2.25,-17,.89,false);
  for(let i=-7;i<=7;i++){
   if(abs(i)>2)tree(i*2.9,-15-random()*3,.85+random()*.42,pick([leaf,"8dce54",accent]),i%3===0);
   bush(i*1.47,-5.72,.89+random()*.72,pick(['79c63d','58b14c',leaf]));
  }
  for(let s of [-1,1]){
   tree(s*5.12,-2,1.32,accent);
   tree(s*7,-.66,1.6,leaf);
   for(let j=0;j<7;j++)bush(s*(3.36+random()*3),-2.71+j*.88,.86,leaf);
  }
  for(let i=0;i<250;i++){
   let x=random()*12-6,z=random()*7-4.21;
   if(z>-.77&&z<1.72&&x>-.9&&x<3.71)continue;
   if(i%3===0)flower(x,z,.66+random()*.86,pick(blooms),random()-.5);
   else tuft(x,z,.072+random()*.18,pick(['8ccc3f','72b64f','c8e659']));
  }
  for(let s of [-1,1])for(let i=0;i<9;i++)flower(s*(2.1+random()*1.55),1.41+random()*1.04,1.04+random()*.86,pick(blooms),random()-.5);
  return;
 }
 box(water,0,-.54,0,26,.33,23);
 for(let s of [-1,1]){
  box('b67750',0,-.44,s*10.12,22,.32,8.7);
  box(grass,0,-.098,s*10.16,22,.098,8.7);
  fence(-8.53,s*11.76,11);
  for(let i=0;i<2;i++)fence(s*8.82,(i?1.66:-11.58),i?6:6,-PI/2);
  for(let j=0;j<12;j++){
   let z=-12+j*2.19;
   if(abs(z)>1.66)bush(s*(9.7+random()),z,.88+random()*.766,leaf);
   if(j%2===0)tree(s*(11+random()*1.7),z,1.01+random()*.63,j%4===0?accent:leaf,theme.night>.2);
   if(s===-1&&abs(j-6)<2)continue;
   tree(-16+j*2.91,s*15.88,.86+random()*.82,pick([accent,leaf,leaf]),j%3===0||theme.night>.2);
  }
  for(let i=0;i<41;i++){
   let x=random()*19-9.5;
   if(abs(x-bridge)<1.85)continue;
   dot(pick(['a3ad95','92968d','cbd0aa']),x,-.112,s*1.49,.18+random()*.31,.21,.32);
   tuft(x,s*1.84,.21,leaf);
  }
  for(let i=0;i<83;i++){
   let x=random()*17-8.5,z=s*(random()*9.12+1.94);
   if(abs(x-bridge)<1.6)continue;
   if(i%4===0||abs(x)>7.7)flower(x,z,.74+random()*.73,pick(blooms),random()-.5);
   else tuft(x,z,.09+random()*.16,pick([leaf,'a4d956',grass]));
  }
  // Footpath stepping stones
  for(let j=0;j<10;j++){
   let v=j/10;
   pole(j%2?'f2cb85':'eac47e',bridge*(1-v)+sin(j*1.43)*.24,.009,s*(2.05+j*.905),.74+random()*.19,.01,.41,0,0,j*.13);
  }
 }
 // Plank bridge
 for(let j=-5;j<=5;j++)box(j%2?'cc8049':'e8a35e',bridge,.056,j*.337,1.5,.082,.162);
 for(let s of [-1,1]){
  box('955133',bridge+s*1.47,.43,0,.07,.072,1.84);
  for(let j=-1;j<=1;j++){
   pole('985735',bridge+s*1.47,.33,j*1.71,.115,.44,.115);
   ball('ffbc4d',bridge+s*1.47,.795,j*1.71,.124);
  }
 }
 const haunted=theme===themes[2];
 if(haunted||theme===themes[3])cottage(0,-16,1.56,haunted);
 // Decorative landmarks at the edges of the walkable area.
 if(theme===themes[1]||haunted){
  for(let side of [-1,1])for(let j=0;j<12;j++){
   let x=side*(7.65+random()*.86),z=(j<6?-1:1)*(2.6+(j%6)*1.48+random()*.55);
   let size=.48+random()*.73;
   group(x,0,z,0,0,0,size,()=>{
    if(haunted){
     for(let k=0;k<7;k++)ball('ed822b',.24*cos(k*TAU/7),.301,.24*sin(k*TAU/7),.191,.302,.191);
     pole('7e583d',0,.596,0,.052,.123,.052,.29);
    }else{
     pole('fff0cd',0,.28,0,.119,.277,.119);
     ball(j%2?'e85255':'ac73e4',0,.569,0,.41,.26,.41);
     for(let k=0;k<6;k++)dot('fff3d1',.26*cos(k*TAU/6),.757,.26*sin(k*TAU/6),.068,.047,.068);
    }
   });
  }
 }
 if(theme===themes[3]){
  for(let side of [-1,1]){
   for(let k=0;k<10;k++)flower(side*(7.8+random()*.38),k<5?2.9+k*1.8:-2.9-(k-5)*1.8,2.5,'ffbc25',random()*.37-.18);
   for(let j=0;j<2;j++)pole('9c503a',side*(2.3+j*5.5),1.72,-11.55,.071,1.72,.071);
   for(let k=0;k<11;k++){
    let x=side*(2.55+k*.5),y=3.3-.42*sin(k*PI/10);
    pole('985634',x,y,-11.55,.024,.27,.024,PI/2-side*.22*cos(k*PI/10));
    cone(['f96363','ffcf32','43cac7'][k%3],x,y-.21,-11.55,.19,.224,.054,PI);
   }
  }
 }
 // Exit arbor with climbing blossoms
 for(let s of [-1,1]){
  box('a05b3a',s*1.39,1.66,-10.31,.16,1.66,.16);
  box('864432',s*.957,3.524,-10.31,1.24,.156,.31,-s*.43);
  for(let j=0;j<7;j++){
   dot(leaf,s*(1.42+.115*sin(j*2)),.33+j*.43,-10.154,.284,.304,.233);
   dot(accent,s*(1.41+.126*cos(j)),.41+j*.43,-9.948,.124);
  }
 }
 pole('a36337',0,3.24,-10.28,.5,.115,.5,0,PI/2);
 bone(0,3.25,-10.136,-.03,.788);
}
function atmosphere(theme,t,intro){
 seed=445;
 for(let i=0;i<(intro?34:54);i++){
  let x=(random()-.5)*(intro?11:18),z=(random()-.5)*(intro?9:22);
  let y=(random()*6+t*(intro?-.32:.31)+600)%6;
  if(intro&&z>1&&x>-.4&&x<3)continue;
  if(i%4===0)sparkle(x,y,z,.025+.045*abs(sin(t+i)));
  else dot(theme.night?'ffed96':'ffb4c7',x+.41*sin(t+i),y,z,.063,.015,.035,t+i,t*.86,i,.84);
 }
 if(!intro)for(let i=0;i<46;i++){
  let x=random()*24-12;
  if(abs(x-theme.bridge)>1.6)dot('c1fff2',x+sin(t+i)*.32,-.207,random()*2.6-1.3,.14+random()*.37,.009,.024,0,0,0,.85);
 }
}
