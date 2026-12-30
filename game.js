const $=id=>document.getElementById(id);
let theme=themes[0],t=0;
function title(){
 const ratio=innerWidth/innerHeight,portrait=ratio<.8;
 let d=portrait?5.8/ratio:max(5.67,8.40/ratio);
 let cx=portrait?1.36:1.40-.172*d*.80*ratio;
 camera(cx,1.88,d,0,portrait?-.31:-.132,.76);
 puppy(0,.51,0,.05,.075,1.057,t,0,0,0,true);
 puppy(1,2.31,0,.44,-.36,.915,t,0,0,0,true);
 atmosphere(theme,t,true);
}
// Level rules. A scent mound, a loose bone and a second scent mound per area.
const levels=[
 {spots:[[-4,6],[4.8,-4.5],[-4.9,-7.2]],vines:true},
 {spots:[[5.8,7.3],[-5.7,-4.8],[4.9,-8]],crate:true},
 {spots:[[-5.8,8],[4.8,-4],[-5.9,-8.2]],log:true,order:[2,0,1]},
 {spots:[[5.6,5.3],[-4.7,-4.4],[5.3,-8.3]],crate:true,vines:true,log:true,order:[1,2,0]}
];
const lampNames=['Rose','Sky','Sun'],lampColors=['ff5481','45bdff','ffca28'];
const lamps=[[-5.7,-6.6],[0,-5.4],[5.7,-6.6]];
const key='pawventure-v1';
const music=$('music');
let muted=false,save=null,audioCtx;
try{muted=localStorage.getItem(key+'-mute')==='1';save=JSON.parse(localStorage.getItem(key))}catch{}
if(!save||!Number.isInteger(save.level)||!levels[save.level]||!Array.isArray(save.bones)||
 save.bones.length!==3||!save.bones.every(v=>[0,1,2].includes(v))||typeof save.clear!=='boolean'||
 ![-2,-1,0].includes(save.crate)||![0,1,2,3].includes(save.lit)||![0,1].includes(save.dog))save=null;
function soundtrack(){
 music.volume=mode==='pause'?.08:.24;
 $('sound').querySelector('use').setAttribute('href',muted?'#mute':'#volume');
 $('sound').setAttribute('aria-pressed',String(!muted));
 if(muted||document.hidden)music.pause();
 else music.play().catch(()=>{});
}
function effect(freq,to,duration=.16,wave='sine'){
 if(muted||!window.AudioContext)return;
 try{
  audioCtx??=new AudioContext();
  if(audioCtx.state==='suspended')audioCtx.resume();
  const o=audioCtx.createOscillator(),v=audioCtx.createGain(),a=audioCtx.currentTime;
  o.type=wave;o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(to,a+duration);
  v.gain.value=.001;v.gain.linearRampToValueAtTime(.09,a+.011);v.gain.exponentialRampToValueAtTime(.001,a+duration);
  o.connect(v).connect(audioCtx.destination);o.start();o.stop(a+duration);
 }catch{}
}
function remember(){
 save={level,bones:[...bones],clear,crate,lit,dog};
 try{localStorage.setItem(key,JSON.stringify(save))}catch{}
}
let mode='menu',level=0,dog=0,bones,clear,crate,lit,player,friend,trail=[],keys=new Set();
let yaw=0,tilt=.57,drag=false,oldX=0,oldY=0,notice='',until=0,last=0,burst=[],pulse=-10;
let crateX,camX,camZ,backAction;
const cfg=()=>levels[level],collected=()=>bones.filter(b=>b===2).length;
const dist=(x,z)=>hypot(x-player.x,z-player.z);
const needsCrate=()=>cfg().crate&&crate!==-2;
const locked=()=>!clear||needsCrate();
const solved=()=>!locked()&&collected()===3&&(!cfg().order||lit===3);
function say(msg,duration=1.7){notice=msg;until=t+duration}
function particles(x,z,color){
 for(let i=0;i<18;i++){
  let a=i*TAU/18;
  burst.push({x,z,dx:cos(a),dz:sin(a),v:1+Math.random()*2.3,start:t,color});
 }
}
function hud(active){
 $('menu').hidden=active;
 for(let id of ['game','pauseBtn','count'])$(id).hidden=!active;
 $('shade').hidden=true;keys.clear();drag=false;
}
function menu(){
 mode='menu';hud(false);theme=themes[0];music.volume=.24;
 $('play').querySelector('span').textContent=save?'Continue · '+(save.level+1)+'/4':'Start adventure';
 $('sound').querySelector('use').setAttribute('href',muted?'#mute':'#volume');
 if(muted)music.pause();
 bake(()=>landscape(theme,true));
}
function start(number,data=null){
 level=number;theme=themes[level];mode='play';hud(true);
 player={x:0,z:9.35,y:0,vy:0,a:PI,run:0};friend={x:1.12,z:9.9,y:0,a:PI,run:0};
 yaw=0;tilt=.57;camX=0;camZ=player.z;trail=[];burst=[];pulse=-10;until=0;
 bones=data?[...data.bones]:[0,1,0];clear=data?data.clear:!cfg().vines;
 crate=data?data.crate:0;crateX=crate-3.7;lit=data?data.lit:0;dog=data?data.dog:0;
 $('chapter').textContent='0'+(level+1)+' / 04  ·  '+theme.name;
 bake(()=>landscape(theme));remember();soundtrack();refresh();
}
function dialog(state,label,title,html,actions,back){
 mode=state;keys.clear();drag=false;backAction=back;
 $('shade').hidden=false;$('heading').textContent=title;$('eyebrow').textContent=label;$('copy').innerHTML=html;
 const area=$('buttons');area.replaceChildren();
 actions.forEach(([label,fn],i)=>{
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;
  if(!i)b.className='primary';area.append(b);if(!i)b.focus();
 });
}
function resume(){mode='play';hud(true);soundtrack()}
function pause(){
 dialog('pause','Chapter '+(level+1)+' of 4','Taking a break?',
 'Your puzzle progress is saved in this browser when local storage is available.',
 [['Resume',resume],['How to play',help],['Restart level',restart],['Title screen',menu]],resume);soundtrack();
}
function restart(){
 dialog('restart',theme.name,'Try again?','This clears only the current chapter.',
 [['Restart level',()=>start(level)],['Keep playing',resume]],resume);
}
function help(){
 let back=mode==='menu'?menu:pause;
 dialog('help','Two pups · One way home','How to play',
 'Find three golden bones in each chapter. The other pup follows when you switch.'+
 '<div class="guide"><kbd>W A S D</kbd><span>Move relative to the camera</span><kbd>Drag</kbd><span>Look around · R resets the view</span><kbd>Space</kbd><span>Jump</span><kbd>Tab</kbd><span>Switch Once and Twice</span><kbd>Q</kbd><span>Once sniffs out buried bones. Twice barks away thorns.</span><kbd>E</kbd><span>Collect, push, light or enter</span><kbd>Esc</kbd><span>Pause or go back</span></div>Follow the paw marker and read the clues at the top.',[['Got it',back]],back);
}
function finish(){
 effect(480,1300,.5);
 if(level===3){
  save=null;try{localStorage.removeItem(key)}catch{}
  dialog('won','12 / 12 golden bones','Home at last!',
   'Nhaieah Once found the trail. Whishieah Twice cleared the way. The two sisters curl up by the door, just in time for dinner.',
   [['Play again',()=>start(0)],['Title screen',menu]],menu);
 }else{
  const next=level+1;
  save={level:next,bones:[0,1,0],clear:!levels[next].vines,crate:0,lit:0,dog:0};
  try{localStorage.setItem(key,JSON.stringify(save))}catch{}
  dialog('complete','3 / 3 golden bones',theme.name+' cleared!',
   ['Two muddy paw prints lead into the forest. A wooden crate guards the next crossing.',
   'Three lanterns flicker in the mist. Look for the order in which they should glow.',
   'The roof of home is just visible across the stream. One last crossing!'][level],
   [['Next · '+themes[next].name,()=>start(next)],['Title screen',menu]],menu);
 }
}
$('play').onclick=()=>start(save?.level||0,save);
$('sound').onclick=()=>{muted=!muted;try{localStorage.setItem(key+'-mute',muted?'1':'0')}catch{}soundtrack()};
$('pauseBtn').onclick=pause;$('how').onclick=help;
function swap(){
 if(mode!=='play')return;
 dog=1-dog;until=0;pulse=-10;effect(335,615);remember();refresh();
}
$('swap').onclick=swap;
function task(){
 const spots=cfg().spots;
 for(let i=0;i<3;i++){
  if(bones[i]===2)continue;
  let [x,z]=spots[i],buried=bones[i]===0;
  if(i>0&&locked())break;
  return {x,z,label:buried?'Sniff the sparkling soil with Once':'Pick up the golden bone',range:buried?2.4:1.65,
    hint:buried?(dog?'Tab  ·  Switch to Once':'Q  ·  Sniff here'):'E  ·  Collect bone'};
 }
 if(needsCrate())return {x:crate-3.7,z:4.6,label:'Push the crate onto the gold pad',range:2.05,
   hint:dog?(player.x<crate-3.7+.66?'Move to the side opposite the pad':'E  ·  Push toward the pad'):'Tab  ·  Switch to Twice'};
 if(!clear)return {x:theme.bridge,z:1.05,label:'Clear the thorns with Twice',range:2.75,
   hint:dog?'Q  ·  Bark at the thorns':'Tab  ·  Switch to Twice'};
 if(cfg().order&&lit<3){
  let index=cfg().order[lit], [x,z]=lamps[index];
  return {x,z,label:'Light the lanterns from fewest dots to most  ·  '+lit+'/3',range:1.8,
    hint:'E  ·  Light '+lampNames[index]+' lantern',puzzle:true};
 }
 return {x:0,z:-10.31,label:'Go through the flower gate',range:2,hint:'E  ·  Enter gate'};
}
function refresh(){
 $('dogName').textContent=dog?'Twice':'Once';$('swap').classList.toggle('pink',dog===1);
 $('ability').textContent=dog?'Bark':'Sniff';$('count').querySelector('span').textContent=collected()+' / 3';
}
function showObjective(){
 let obj=task(),x=obj.x,z=obj.z;
 let tip=dist(x,z)<=obj.range?obj.hint:'';
 if(obj.puzzle){
  for(let i=0;i<3;i++)if(dist(...lamps[i])<1.8)tip='E  ·  Light '+lampNames[i]+' lantern';
 }
 if(!locked()&&player.z*z<0&&abs(player.z)>1.7){
  x=theme.bridge;z=Math.sign(player.z)*1.4;
  if(!tip)tip='Cross the wooden bridge';
 }
 if(cfg().log&&!locked()&&abs(player.x-theme.bridge)<1.75&&abs(player.z)<2.3){
  tip='Space  ·  Jump over the log while moving';x=theme.bridge;z=0;
 }
 $('goal').textContent=obj.label;
 $('hint').textContent=t<until?notice:tip;
 let [sx,sy,w]=project(x,1.61+sin(t*3)*.09,z);
 let marker=$('marker');
 marker.hidden=obj.puzzle&&player.z<0;
 if(w<.1){sx=sx>innerWidth/2?30:innerWidth-30;sy=innerHeight-105}
 marker.style.left=clamp(sx,30,innerWidth-30)+'px';
 marker.style.top=clamp(sy,innerWidth<800?173:124,innerHeight-115)+'px';
}
function ability(){
 pulse=t;let success=false;
 if(!dog){
  effect(290,790,.25);
  cfg().spots.forEach(([x,z],i)=>{
   if(bones[i]===0&&dist(x,z)<=2.4){
    bones[i]=1;particles(x,z,'ffe888');say('Once found a bone!',.88);success=true;
   }
  });
  if(!success)say('Sniff beside a sparkling mound.');
 }else{
  effect(450,95,.22,'triangle');
  if(!clear&&dist(theme.bridge,1.05)<2.75){
   clear=true;particles(theme.bridge,1,'ff96ba');say('The thorns are gone!');success=true;
  }else say('Twice barks! Get close to the thorns.');
 }
 if(success)remember();
}
function interact(){
 for(let [i,[x,z]] of cfg().spots.entries()){
  if(dist(x,z)<=1.65&&bones[i]===1){
   bones[i]=2;particles(x,z,'ffda46');say('Golden bone  ·  '+collected()+' / 3',1.2);
   effect(540,1190,.27);refresh();remember();return;
  }
 }
 if(needsCrate()&&dist(crate-3.7,4.6)<=2.05){
  if(!dog){say('Only Twice can push the crate. Press Tab.');return}
  if(abs(crateX-(crate-3.7))>.1)return;
  if(player.x<crate-3.7+.66){say('Stand opposite the gold pad, facing the crate.');return}
  crate--;effect(207,79,.22,'triangle');
  say(crate===-2?'The pad unlocked the bridge!':'One more push from the right.',1.5);
  if(crate===-2)particles(-5.7,4.6,'ffdb54');remember();return;
 }
 if(cfg().order&&lit<3){
  let i=lamps.findIndex(([x,z])=>dist(x,z)<1.8);
  if(i!==-1){
   let step=cfg().order.indexOf(i);
   if(step<lit){say('That lantern is already lit.');return}
   if(step===lit){
    lit++;effect(400,740,.2);particles(...lamps[i],lampColors[i]);say(lit===3?'All lanterns lit!':lampNames[i]+' lantern lit.');
   }else{lit=0;say('The lanterns went dark. Start with one dot.');effect(300,100,.34)}
   remember();return;
  }
 }
 if(dist(0,-10.31)<2&&solved()){finish();return}
 say(task().label);
}
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat){
  if(mode==='play')pause();else if(mode!=='menu')backAction();return;
 }
 if(mode!=='play'||e.altKey||e.metaKey||e.ctrlKey)return;
 if(!['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','KeyR','Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return;
 e.preventDefault();keys.add(e.code);if(e.repeat)return;
 if(e.code==='Tab')swap();
 if(e.code==='KeyE')interact();
 if(e.code==='KeyQ')ability();
 if(e.code==='KeyR'){yaw=0;tilt=.57}
 if(e.code==='Space'&&player.y===0){player.vy=5.55;effect(265,518)}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();if(mode==='play')pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else if(mode!=='menu')soundtrack()});
canvas.addEventListener('pointerdown',e=>{
 if(mode==='play'){drag=true;oldX=e.clientX;oldY=e.clientY;canvas.setPointerCapture(e.pointerId)}
});
canvas.addEventListener('pointermove',e=>{
 if(drag){yaw-=(e.clientX-oldX)*.006;tilt=clamp(tilt+(e.clientY-oldY)*.005,.36,1.12);oldX=e.clientX;oldY=e.clientY}
});
for(let n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,()=>drag=false);
function valid(x,z){
 if(abs(x)>8.25||abs(z)>11.14)return false;
 if(abs(z)<1.84&&(abs(x-theme.bridge)>1.06||locked()))return false;
 if(cfg().log&&abs(z)<.46&&player.y<.45&&abs(z)<abs(player.z))return false;
 if(cfg().crate&&abs(x-crateX)<.95&&abs(z-4.6)<.96)return false;
 if(cfg().order&&lamps.some(([a,b])=>hypot(a-x,b-z)<.69))return false;
 if(abs(z+10.31)<.56&&(abs(abs(x)-1.39)<.56||(!solved()&&abs(x)<1.39)))return false;
 return true;
}
function update(dt){
 const held=(a,b)=>Number(keys.has(a)||keys.has(b));
 const f=held('KeyW','ArrowUp')-held('KeyS','ArrowDown'),r=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft');
 const step=dt*4.72/max(1,hypot(f,r));
 const dx=(r*cos(yaw)-f*sin(yaw))*step,dz=(-r*sin(yaw)-f*cos(yaw))*step;
 const p=player,oldX=p.x,oldZ=p.z;
 crateX+=clamp(crate-3.7-crateX,-dt*3.5,dt*3.5);
 p.vy-=14.3*dt;p.y=max(0,p.y+p.vy*dt);if(!p.y)p.vy=0;
 if(valid(p.x+dx,p.z))p.x+=dx;
 if(valid(p.x,p.z+dz))p.z+=dz;
 let moved=hypot(oldX-p.x,oldZ-p.z);
 if(f||r){
  let da=Math.atan2(dx,dz)-p.a;p.a+=Math.atan2(sin(da),cos(da))*min(1,dt*16);
 }
 p.run+=((moved>.001?1:0)-p.run)*min(1,dt*10);
 // Follow recent points on the path so the second pup crosses the bridge too.
 if(!trail.length||hypot(p.x-trail[0].x,p.z-trail[0].z)>.09){
  trail.unshift({x:p.x,z:p.z,y:p.y});if(trail.length>22)trail.pop();
 }
 let target=trail[0],len=0;
 for(let i=1;i<trail.length&&len<1.42;i++){
  len+=hypot(trail[i].x-target.x,trail[i].z-target.z);target=trail[i];
 }
 let a=target.x-friend.x,b=target.z-friend.z,d=hypot(a,b);
 let speed=len>1.28?min(dt*5.8,d*.23):0;
 if(hypot(target.x-p.x,target.z-p.z)<.98&&len>1.28&&abs(p.z)>2.1){
  // On a sharp turn, step to one side to keep both silhouettes readable.
  for(const side of [1,-1]){
   const nx=p.x+side*1.12*cos(yaw),nz=p.z-side*1.12*sin(yaw);
   if(valid(nx,nz)){a=nx-friend.x;b=nz-friend.z;d=hypot(a,b);speed=min(dt*5.8,d*.23);break}
  }
 }
 if(d>.025&&speed>0){
  friend.x+=a/d*speed;friend.z+=b/d*speed;
  let da=Math.atan2(a,b)-friend.a;friend.a+=Math.atan2(sin(da),cos(da))*min(1,dt*14);
 }
 friend.y+=((p.run>.05?target.y:0)-friend.y)*dt*10;
 friend.run+=((speed>.009?1:0)-friend.run)*dt*10;
 camX+=(p.x-camX)*dt*9;camZ+=(p.z-camZ)*dt*9;
 burst=burst.filter(b=>t-b.start<.81);
}
function props(){
 const b=theme.bridge;
 if(cfg().log){
  pole('8b4735',b,.379,0,.254,1.392,.254,PI/2);
  for(let s of [-1,1]){
   pole('e4ac6e',b+s*1.399,.379,0,.213,.02,.213,PI/2);
   pole('85513e',b+s*.98,.603,0,.085,.21,.085,s*-.67);
   ball('84b445',b+s*1.18,.733,.033,.18,.083,.093,s*.44);
  }
 }
 if(!clear)for(let i=0;i<9;i++){
  let x=b-1.24+.31*i;
  pole('77365f',x,.83,1.05,.121,.83,.12,(i%2?1:-1)*.45);
  cone('ad4772',x,1.63,1.05,.166,.34,.16,.29*sin(i));
  dot('e94885',x,.89,.99,.206);
  for(let s of [-1,1])dot('733155',x+s*.16,.56,1.17,.223,.114,.14,.77*s);
 }
 if(cfg().crate){
  for(let s of [-1,1])box('845136',-4.72,.046,4.6+s*.43,1.78,.045,.077);
  box(needsCrate()?gold:teal,-5.7,.083,4.6,.799,.064,.799);
  group(crateX,.764,4.6,0,0,0,1,()=>{
   box('b66931',0,0,0,.581,.58,.582);
   for(let i=0;i<4;i++)group(0,0,0,i*PI/2,0,0,1,()=>{
    for(let s of [-1,1]){
     box('f7b65c',s*.53,0,.59,.067,.603,.06);
     box('f7b65c',0,s*.53,.59,.59,.067,.06);
    }
    box('e79d48',0,0,.61,.08,.67,.052,-.77);
   });
   box('ffe093',0,.62,0,.36,.027,.059);
   for(let s of [-1,1])box('ffe093',-.22,.62,s*.12,.195,.029,.06,s*0,0,s*-.76);
  });
  if(needsCrate())for(let j=0;j<2;j++)box('c15236',b,.72+j*.34,.41,1.55,.119,.093);
 }
 if(level===2){
  for(let side of [-1,1]){
   group(side*(6.92+.49*sin(t)),1.29+.205*sin(t*2+side),-1.9+.79*cos(t),-side*.37,0,.092*cos(t),1,()=>{
    ball('fff6ec',0,.11,0,.42,.52,.41,0,0,0,.78);
    for(let i=-1;i<=1;i++)ball('fff6ec',i*.256,-.2+sin(i+t*4)*.036,0,.183,.21,.29,0,0,0,.78);
    for(let i of [-1,1]){
     ball('5b396a',i*.146,.15,.391,.047,.085,.033);
     dot('f697ad',i*.246,.05,.336,.069,.035,.035);
    }
    ball('7d507d',0,-.013,.418,.056,.065,.026);
   });
  }
 }
 if(cfg().order){
  lamps.forEach(([x,z],i)=>{
   let order=cfg().order.indexOf(i),on=order<lit,c=lampColors[i];
   pole('543658',x,.51,z,.18,.51,.18);
   pole('473252',x,.99,z,.49,.11,.49);
   ball(c,x,1.47,z,.398,.488,.398,0,0,0,on?1:.15);
   cone('493857',x,2.066,z,.59,.31,.59);
   ball(gold,x,2.394,z,.092);
   for(let k=0;k<=order;k++)ball('fffce8',x+(k-order/2)*.261,2.83,z,.096,.096,.096,0,0,0,1);
   if(on)for(let j=0;j<7;j++)sparkle(x+.55*sin(t+j),1.5+.53*cos(t+j*3),z+.53*cos(t+j),.1,c);
  });
 }
 for(let [i,[x,z]] of cfg().spots.entries()){
  if(bones[i]===2)continue;
  if(!bones[i]){
   ball('a05b3a',x,.044,z,.71,.195,.58);
   for(let j=0;j<6;j++)dot('ce8a57',x+.47*cos(j),.146,z+.29*sin(j),.11,.09,.12);
   for(let s of [-1,1])ball('82d847',x+s*.111,.326,z,.102,.224,.078,-s*.73);
  }else bone(x,.88+.106*sin(t*3+i),z,.65*sin(t*2+i),1.16);
  for(let k=0;k<5;k++)sparkle(x+.55*sin(t+k*1.26),.39+((t*.72+k*.53)%1.28),z+.48*cos(t+k*1.26),.087);
 }
 if(!solved()){
  for(let i=0;i<8;i++)box('bf7543',-1.069+i*.305,.91,-10.31,.129,.91,.09);
  for(let y of [.28,1.61])box('a26136',0,y,-10.21,1.31,.109,.09);
  box(gold,0,.95,-10.11,.273,.216,.117);
 }else for(let i=0;i<20;i++)sparkle(1.04*cos(i*2.43),(.38*i+t*.85)%3,-10.13,.102);
 for(let v of burst){
  let age=t-v.start;
  sparkle(v.x+v.dx*age*1.6,.65+age*(v.v*2.2-5*age),v.z+v.dz*age*1.6,.157*(1-age/.83),v.color);
 }
}
function gameScene(){
 const p=player,d=8.65;
 camera(camX+d*sin(yaw)*cos(tilt),.61+d*sin(tilt),camZ+d*cos(yaw)*cos(tilt),yaw,-tilt+.124,.87);
 atmosphere(theme,t,false);props();
 let age=t-pulse;
 if(age<.57)for(let i=0;i<24;i++){
  let a=i*TAU/24,r=.6+age*3.4;
  sparkle(p.x+sin(a)*r,.37+age,p.z+cos(a)*r,.079,dog?'ff8ac4':'fff3a1');
 }
 for(let who of [0,1]){
  let pup=who?friend:p,id=who?1-dog:dog;
  let floor=abs(pup.z)<1.84?.14:0;
  puppy(id,pup.x,floor+pup.y,pup.z,pup.a,id?.68:.74,t,pup.run,min(1,pup.y*2),who?0:max(0,1-age*2.3));
 }
 // Mint diamond always identifies the dog under player control.
 let h=1.92+p.y+sin(t*4)*.063;
 for(let s of [-1,1])cone(dog?'ff5c8b':'20c8c3',p.x,h+s*.076,p.z,.139,.082,.139,0,s<0?PI:0,0,.74);
 showObjective();
}
function frame(ms){
 const dt=clamp((ms-last)*.001,0,gl?.09:.22);last=ms;
 const intro=mode==='menu'||(mode==='help'&&$('game').hidden);
 if(intro||mode==='play')t+=dt;
 if(mode==='play'){
  // Substeps prevent fast movement through thin collision boundaries.
  let steps=Math.ceil(dt*75);
  for(let i=0;i<steps;i++)update(dt/steps);
 }
 dynamic();
 if(intro)title();else gameScene();
 render(theme,intro);
 requestAnimationFrame(frame);
}
menu();
requestAnimationFrame(frame);
