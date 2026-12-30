// Headless playthrough for Node.js. This checks real movement, input and rules.
// DOM and GL are stubs here. Test graphics and media separately on a desktop.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const dummy = () => {};
const nodes = {}, storage = {}, handlers = {};
const graphics = new Proxy({}, {get: () => () => true});
function element(id) {
  return nodes[id] ??= {
    style: {}, getContext: () => graphics, play: () => Promise.resolve(),
    setAttribute: dummy, pause: dummy, addEventListener: dummy,
    replaceChildren: dummy, append: dummy, focus: dummy,
    classList: {toggle: dummy}, querySelector: q => element(id + q)
  };
}
const context = vm.createContext({
  console, assert, handlers, innerWidth: 1280, innerHeight: 720, devicePixelRatio: 1,
  document: {getElementById: element, createElement: () => element(Math.random()), addEventListener: dummy},
  localStorage: {getItem: k => storage[k] || null, setItem: (k,v) => storage[k] = v, removeItem: k => delete storage[k]},
  requestAnimationFrame: dummy, addEventListener: (n,fn) => handlers[n]=fn
});
context.window = context;
for (const file of ['renderer.js','dogs.js','garden.js','game.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8'),context,{filename:file});
}
vm.runInContext(`
const press=code=>handlers.keydown({code,preventDefault(){}});
const tap=code=>{press(code);handlers.keyup({code})};
function advance(seconds){
 while(seconds>0){const step=min(.01,seconds);update(step);t+=step;seconds-=step}
}
function move(x,z){
 for(let k=0;k<800;k++){
  const dx=x-player.x,dz=z-player.z;
  if(hypot(dx,dz)<.08)return;
  if(abs(dx)>.045)press(dx<0?'KeyA':'KeyD');
  if(abs(dz)>.045)press(dz<0?'KeyW':'KeyS');
  advance(.01);keys.clear();
 }
 throw Error('blocked at '+JSON.stringify(player)+' going to '+[x,z]);
}
$('play').onclick()
for(let j=0;j<4;j++){
 if(j)start(save.level,save);
 assert.equal(j,level);
 assert(!solved());
 assert.equal(valid(theme.bridge,1.3),!locked());
 tap('Space');advance(.24);assert(player.y>0);advance(.71);assert.equal(player.y,0);
 move(...cfg().spots[0]);tap('KeyE');assert.equal(collected(),0);tap('KeyQ');tap('KeyE');assert.equal(collected(),1)
 tap('Escape');assert.equal(mode,'pause');tap('Escape');assert.equal(mode,'play');
 menu();$('play').onclick();assert.equal(collected(),1);
 tap('Tab');assert.equal(dog,1)
 if(cfg().crate){
  move(-2.52,4.6);tap('KeyE');advance(.46);
  move(-3.5,4.6);tap('KeyE');advance(.46);assert(!needsCrate())
 }
 move(theme.bridge,3.22);
 if(!clear)tap('KeyQ');
 assert(!locked())
 if(cfg().log){move(theme.bridge,1.7);press("KeyW");advance(.4);keys.clear();assert(player.z>.44);tap("Space")}
 move(theme.bridge,-3.08)
 move(...cfg().spots[1]);tap('KeyE');assert.equal(collected(),2);
 move(0,-3.57);move(-3.4,-5.75);move(-3.4,-8.3);
 move(...cfg().spots[2]);tap('KeyQ');assert.equal(bones[2],0);
 tap('Tab');tap('KeyQ');tap('KeyE');assert.equal(collected(),3);
 if(cfg().order){
  const lightOne=i=>{
   const [x,z]=lamps[i];move(x,-8.34);move(x,z-1.11);tap('KeyE');move(x,-8.34)
  };
  lightOne(cfg().order[2]);assert.equal(lit,0);
  cfg().order.forEach(lightOne);assert.equal(lit,3)
 }
 assert(solved());move(0,-8.66);move(0,-9.97);tap('KeyE');
 assert.equal(mode,j===3?'won':'complete');console.log(theme.name,mode)
}
assert(!save);menu();help();tap('Escape');assert.equal(mode,'menu');
`,context);
