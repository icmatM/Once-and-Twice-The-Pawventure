// Each dog is a hierarchy of local transforms. Both face local +Z.
const ivory='fff8ec', charcoal='363044', ink='2b2030', rose='ff5b88', teal='28c5c1', gold='ffb633';
function puppy(id,x,y,z,angle,size,t,run=0,jump=0,act=0,posing=false){
 if(!gl){
  const ground=posing?0:(abs(z)<1.84?.14:0);
  ball(posing?'7fb545':theme.leaf,x,ground+.026,z,.55*size,.012,.75*size,0,0,angle,.9);
 }
 const fluffy=id===1, fur=fluffy?'fff9ed':charcoal;
 const phase=t*12+id*2, bounce=run*.065*abs(sin(phase)), breath=.014*sin(3*t+id*2);
 const blink=clamp(1-abs(((t+id*1.2)%4.3)-2)*11,0,.96);
 const tail=sin(t*(fluffy?9:6))*.55;
 group(x,y,z,angle,0,0,size,()=>{
  group(0,bounce+breath,0,0,0,0,1,()=>{
   group(0,.68,-.46,tail,fluffy?-.8:-.5,0,1,()=>{
    ball(fur,0,.18,-.26,.135,.14,.34,0,.6);
    ball(ivory,0,.35,-.49,.14,.16,.21,0,.55);
   });
   smooth(fur,0,.625,-.055,.465,.46,.725);
   ball(ivory,0,.64,.35,.425,.44,.36);
   if(!fluffy)ball(ivory,-.17,.73,-.37,.285,.32,.31);
   else for(let i=0;i<10;i++)ball(ivory,.33*sin(TAU*i/10),.58,.54*cos(TAU*i/10),.17,.27,.19);
   // Collar, brass tag and inset heart.
   ball(fluffy?rose:teal,0,.915,.32,.466,.155,.455);
   pole(gold,0,.825,.769,.122,.026,.122,0,PI/2);
   for(let s of [-1,1])ball('fff5b5',s*.025,.825,.798,.028,.047,.012,-s*.57);
   group(0,1.434+breath-run*.04,.34,posing?.09*sin(t*.85+id*3):0,
     (posing?-.08:-.11)+(fluffy?-.22:.48)*act+run*.055*cos(phase),
     (fluffy?.085:-.07)+.025*sin(t*2+id*1.9),1,()=>{
    smooth(fur,0,0,0,.695,.635,.615);
    if(fluffy){
     // Scalloped silhouette, floppy honey-tipped ears and a little topknot.
     for(let i=0;i<15;i++){
      let a=TAU*i/15;
      ball(ivory,.533*sin(a),.461*cos(a),.034,.205,.223,.296);
     }
     for(let s of [-1,1]){
      ball('ecd0ae',s*.598,-.015,.036,.232,.473,.26,s*.27);
      ball('f8dfc1',s*.64,-.207,.093,.215,.25,.241,s*.2);
      ball(ivory,s*.46,-.207,.311,.233,.23,.21);
     }
     ball(ivory,.025,.57,.11,.235,.157,.196,.31);
     group(.355,.48,.37,.25,-.31,-.35,1,()=>{
      for(let s of [-1,1]){
       ball(rose,s*.128,0,0,.142,.139,.081,s*.34);
       ball('ff99ac',s*.158,.033,.063,.065,.071,.024);
      }
      ball('e93e72',0,0,.07,.084,.09,.055);
      dot('ffc3b0',-.016,.025,.125,.031);
     });
    }else{
     for(let s of [-1,1]){
      ball('262338',s*.614,-.02-.05*run*sin(phase),.015,.232,.485,.245,s*(.31+run*.13*sin(phase)));
      ball('40394a',s*.64,-.235,.069,.208,.257,.231);
      ball(ivory,s*.299,-.261,.285,.305,.254,.225);
     }
     smooth(ivory,0,.165,.421,.118,.453,.191,0,-.35);
     ball(ivory,0,-.202,.397,.419,.35,.259);
     for(let i=-1;i<=1;i++)ball(charcoal,i*.105,.573,.044,.085,.132-i*.023,.117,-.56);
    }
    for(let s of [-1,1]){
     // Eyes, glints, blush, eyebrows.
     group(.263*s,.017,.564,.34*s,0,0,1,()=>{
      if(!fluffy)ball('211f32',0,.012,-.016,.127,.153,.067);
      let h=1-blink;
      smooth(ink,0,0,.024,.099,.125*h,.065);
      if(h>.45){
       ball('7b4438',.008,-.044,.056,.069,.063*h,.03);
       ball('251d27',.002,.014,.057,.083,.086*h,.04);
       ball('ffffff',-.026,.051,.092,.033,.035,.012,0,0,0,1);
       dot('fff8e2',.032,-.035,.093,.015);
      }
      ball(fluffy?'c39475':'c1a492',s*.016,.187,-.008,.079,.025,.031,-s*(fluffy?.16:.28));
      ball('ff9a94',s*.115,-.128,-.031,.087,.044,.028,0,0,.17*s);
     });
    }
    // Open smile and tongue tucked behind the two muzzle lobes.
    ball('522537',0,-.239,.641,.144,.124+act*.035,.071);
    ball('ff788a',0,-.316-act*.053,.685,.089,.097,.047);
    ball('e24c66',0,-.296-act*.053,.731,.007,.042,.006);
    for(let s of [-1,1])smooth('fff5df',s*.107,-.152,.604,.147,.127,.122);
    smooth(ink,0,-.085,.718,.116,.079,.066);
    ball('a48a8b',-.025,-.055,.773,.034,.015,.009);
   });
  });
  for(let s of [-1,1])for(let j of [-1,1]){
   let swing=s*j*sin(phase)*run*.58+j*jump*.46;
   group(.254*s,.485,.384*j+.002,0,swing,0,1,()=>{
    ball(j===1?ivory:fur,0,-.119,0,.155,.253,.165);
    ball(ivory,0,-.345,.041,.178,.142,.216);
    if(fluffy)ball(ivory,0,-.244,-.024,.175,.128,.18);
    if(posing)for(let k of [-1,1])ball('fff2e2',k*.069,-.381,.176,.069,.086,.075);
   });
  }
 });
}
function bone(x,y,z,yaw,scale=1){
 group(x,y,z,yaw,0,.38,scale,()=>{
  pole('ffb323',0,0,0,.112,.312,.112,PI/2);
  for(let s of [-1,1])for(let j of [-1,1])ball('ffbe29',s*.33,j*.098,0,.143,.147,.145);
  ball('fff495',0,.061,.083,.247,.019,.028,0,0,0,1);
 });
}
function sparkle(x,y,z,size,c='fffbc2'){
 dot(c,x,y,z,size*.24,size,size*.24,0,0,0,1);
 dot(c,x,y,z,size*.72,size*.23,size*.23,0,0,0,1);
}
