// Small instanced WebGL2 renderer. All transforms are column-major.
const canvas = document.getElementById('world');
const gl = canvas.getContext('webgl2',{alpha:false,antialias:true});
// The gameplay and geometry are shared by both rendering paths.
const raster = gl ? null : canvas.getContext('2d',{alpha:false});
canvas.setAttribute('aria-label', 'Once and Twice · ' + (gl ? 'WebGL 2' : 'Software 3D'));
const PI=Math.PI, TAU=2*PI, {sin,cos,sqrt,hypot,min,max,abs}=Math;
const clamp=(x,a,b)=>min(max(x,a),b);
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function mul(a,b){
  const m=[];
  for(let i=0;i<16;i++){
    let j=i&3,k=i&12;
    m[i]=a[j]*b[k]+a[j+4]*b[k+1]+a[j+8]*b[k+2]+a[j+12]*b[k+3];
  }
  return m;
}
function transform(x,y,z,yaw=0,pitch=0,roll=0,w=1,h=1,d=1){
  let a=cos(yaw),b=sin(yaw),c=cos(pitch),e=sin(pitch),f=cos(roll),g=sin(roll);
  return [(a*f+b*e*g)*w,c*g*w,(a*e*g-b*f)*w,0,(b*e*f-a*g)*h,c*f*h,(a*e*f+b*g)*h,0,b*c*d,-e*d,a*c*d,0,x,y,z,1];
}
function view(x,y,z,yaw,pitch){
  let m=transform(0,0,0,yaw,pitch);
  return mul([m[0],m[4],m[8],0,m[1],m[5],m[9],0,m[2],m[6],m[10],0,0,0,0,1],transform(-x,-y,-z));
}
let vp=I;
function camera(x,y,z,yaw,pitch,fov){
  const f=1/Math.tan(fov/2);
  vp=mul([f*canvas.height/canvas.width,0,0,0,0,f,0,0,0,0,-1.002,-1,0,0,-.16,0],view(x,y,z,yaw,pitch));
}
function project(x,y,z){
  let p=i=>vp[i]*x+vp[i+4]*y+vp[i+8]*z+vp[i+12],w=p(3);
  return [(1+p(0)/w)*innerWidth/2,(1-p(1)/w)*innerHeight/2,w];
}
function program(v,f){
  if(!gl)return null;
  let p=gl.createProgram();
  for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
    let s=gl.createShader(type);
    gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);
    gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(p,s);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  return p;
}
const attrs=`layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in mat4 model;
layout(location=6) in vec4 tint;
uniform mat4 light;`;
const depthProgram=program(attrs+`void main(){ gl_Position=light*model*vec4(pos,1.); }`, 'void main(){}');
const mainProgram=program(attrs+`
uniform mat4 vp;
out vec3 n,shadowCoord;
out vec4 color;
out float dist;
void main(){
 vec4 world=model*vec4(pos,1.);
 gl_Position=vp*world;
 dist=gl_Position.w;
 n=normalize(mat3(model)*(normal/vec3(dot(model[0].xyz,model[0].xyz),dot(model[1].xyz,model[1].xyz),dot(model[2].xyz,model[2].xyz))));
 shadowCoord=(light*vec4(world.xyz+n*.027,1.)).xyz*.5+.5;
 color=tint;
}`,`
precision highp sampler2DShadow;
in vec4 color;
in vec3 n,shadowCoord;
in float dist;
uniform float cutaway;
uniform vec3 haze, sun;
uniform sampler2DShadow shadowMap;
uniform float night;
out vec4 frag;
void main(){
 if(dist<cutaway)discard;
 vec3 N=normalize(n);
 float lambert=max(0.,dot(N,normalize(vec3(-.48,.88,.38))));
 vec3 uv=shadowCoord-vec3(0,0,.00055);
 float lit=1.;
 if(all(lessThan(abs(uv-.5),vec3(.499)))){
   vec2 d=vec2(.00047,0.);
   lit=.25*(texture(shadowMap,uv+d.xyy)+texture(shadowMap,uv-d.xyy)+texture(shadowMap,uv+d.yxy)+texture(shadowMap,uv-d.yxy));
 }
 vec3 ambient=mix(vec3(.67,.64,.71),vec3(.80,.83,.90),N.y*.5+.5);
 vec3 rgb=color.rgb*(ambient*mix(vec3(1.),vec3(.77,.80,.96),night)+sun*(.32*lambert*lit)-vec3(.095,.08,.04)*(1.-lit));
 rgb+=vec3(.022,.017,.015)*(N.y+.7);
 rgb=mix(rgb,color.rgb, color.a);
 float fog=smoothstep(10.,42.,dist);
 frag=vec4(mix(rgb,haze,fog*.94),1.);
}`);
const skyProgram=program(`
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,.99999,1.);
}`,`
in vec2 uv; uniform vec3 topColor,haze; uniform float horizon;
out vec4 frag;
void main(){frag=vec4(mix(haze,topColor,smoothstep(horizon-.07,1.08,uv.y)),1.);}`);
const palettes=new Map();
function rgb(hex){
 if(!palettes.has(hex)){
  let k=parseInt(hex,16);
  palettes.set(hex,[(k>>16)/255,(k>>8&255)/255,(k&255)/255]);
 }
 return palettes.get(hex);
}
const meshes={};
function geometry(name,vertices,indices){
 if(!gl){
  meshes[name]={v:new Float32Array(vertices),indices:new Uint16Array(indices),data:[],base:0};
  return;
 }
 let vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const buffer=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
 function attr(i,size,stride,offset,div){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,size,gl.FLOAT,false,stride,offset);
  gl.vertexAttribDivisor(i,div);
 }
 attr(0,3,24,0,0);attr(1,3,24,12,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 let instances=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,instances);
 for(let i=0;i<5;i++)attr(2+i,4,80,i*16,1);
 meshes[name]={vao,instances,count:indices.length,data:[],base:0};
}
function surface(name,sides,profile){
 let v=[],ind=[];
 for(let j=0;j<profile.length;j++){
  let [r,y,nr,ny]=profile[j];
  for(let i=0;i<sides;i++){
   let a=TAU*i/sides;
   v.push(r*cos(a),y,r*sin(a),nr*cos(a),ny,nr*sin(a));
   if(j){
    let k=(j-1)*sides+i,l=(j-1)*sides+(i+1)%sides;
    ind.push(k,k+sides,l,l,k+sides,l+sides);
   }
  }
 }
 geometry(name,v,ind);
}
for(const [name,sides,rings] of (gl?[['ball',16,12],['small',8,6],['round',28,20]]:[['ball',10,7],['small',6,4],['round',18,14]])){
 surface(name,sides,Array.from({length:rings+1},(_,i)=>{
  const a=PI*(i/rings-.5);return [cos(a),sin(a),cos(a),sin(a)];
 }));
}
surface('pole',12,[[0,-1,0,-1],[1,-1,0,-1],[1,-1,1,0],[1,1,1,0],[1,1,0,1],[0,1,0,1]]);
surface('cone',12,[[0,-1,0,-1],[1,-1,0,-1],[1,-1,1,.5],[.03,1,1,.5],[0,1,0,1]]);
{
 let v=[],idx=[];
 for(let i=0;i<3;i++) for(let s of [-1,1]){
  let k=v.length/6;
  for(let a of [-1,1])for(let b of [-1,1]){
   let p=[0,0,0],n=[0,0,0];p[i]=n[i]=s;p[(i+1)%3]=a;p[(i+2)%3]=b;
   v.push(...p,...n);
  }
  idx.push(k,k+1,k+2,k+1,k+2,k+3);
 }
 geometry('box',v,idx);
}
let localFrame=I;
function group(x,y,z,yaw,pitch,roll,scale,fn){
 let old=localFrame;localFrame=mul(old,transform(x,y,z,yaw,pitch,roll,scale,scale,scale));fn();localFrame=old;
}
function shape(type,c,x,y,z,w,h=w,d=w,roll=0,pitch=0,yaw=0,glow=0){
 const m=transform(x,y,z,yaw,pitch,roll,w,h,d);
 meshes[type].data.push(...(localFrame===I?m:mul(localFrame,m)),...rgb(c),glow);
}
const ball=(...a)=>shape('ball',...a), dot=(...a)=>shape('small',...a), box=(...a)=>shape('box',...a),
      pole=(...a)=>shape('pole',...a), cone=(...a)=>shape('cone',...a), smooth=(...a)=>shape('round',...a);
let sceneRevision=0;
function bake(fn){
 sceneRevision++;
 for(let m of Object.values(meshes))m.data.length=0;
 fn();
 for(let m of Object.values(meshes))m.base=m.data.length;
}
function dynamic(){for(let m of Object.values(meshes))m.data.length=m.base}
const shadowSize=1536;
let fb;
if(gl){
const shadow=gl.createTexture(); fb=gl.createFramebuffer();
gl.bindTexture(gl.TEXTURE_2D,shadow);
gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,shadowSize,shadowSize);
for(let [key,val] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],
 [gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],
 [gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,key,val);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0);
gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
gl.enable(gl.DEPTH_TEST);
}
let lowDetail=false,slowFrames=0;
function resize(){
 let scale=min(devicePixelRatio,1.6,(gl?1850:lowDetail?576:896)/max(innerWidth,innerHeight));
 canvas.width=Math.round(innerWidth*scale);canvas.height=Math.round(innerHeight*scale);
}
resize();window.addEventListener('resize',resize);
function render(theme,intro){
 if(!gl){renderCPU(theme,intro);return}
 let span=intro?6:18;
 let light=mul([1/span,0,0,0,0,1/span,0,0,0,0,-1/40,0,0,0,0,1],view(0,0,0,-.901,-.963));
 function start(p){
   gl.useProgram(p);
   let u=n=>gl.getUniformLocation(p,n);
   gl.uniformMatrix4fv(u('light'),false,light);
   gl.uniformMatrix4fv(u('vp'),false,vp);
   gl.uniform3fv(u('haze'),rgb(theme.haze));gl.uniform3fv(u('topColor'),rgb(theme.sky));
   gl.uniform3fv(u('sun'),rgb(theme.sun||'fff3ce'));
   gl.uniform1f(u('night'),theme.night||0);gl.uniform1f(u('horizon'),intro?.50:.7);
   gl.uniform1f(u('cutaway'),intro?0:4.7);
 }
 function draw(upload){
  for(let m of Object.values(meshes)){
   if(!m.data.length)continue;
   gl.bindVertexArray(m.vao);
   if(upload){
    gl.bindBuffer(gl.ARRAY_BUFFER,m.instances);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.data),gl.DYNAMIC_DRAW);
   }
   gl.drawElementsInstanced(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0,m.data.length/20);
  }
 }
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,shadowSize,shadowSize);
 gl.clear(gl.DEPTH_BUFFER_BIT);start(depthProgram);draw(true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);
 gl.clear(gl.DEPTH_BUFFER_BIT);start(skyProgram);gl.bindVertexArray(null);
 gl.drawArrays(gl.TRIANGLES,0,3);start(mainProgram);draw(false);
}

// Software 3D for browsers that cannot allocate a WebGL 2 context.
// The same meshes, camera, hierarchy and animation feed this rasterizer.
let frameBuffer,px,depth,staticPixels,staticDepth,oldVP,oldRevision;
const projected=new Float32Array(6*300);
let W,H,nearClip;

function updateQuality(elapsed,intro){
 if(intro||lowDetail)return;
 if(elapsed>64)slowFrames++;else slowFrames=Math.max(0,slowFrames-1);
 if(slowFrames>=3){lowDetail=true;resize()}
}
// Three projected points define an inverse-depth plane and an intensity plane.
function triangle(a,b,c,r,g,bl){
 const v=projected;
 if(v[a+1]>v[b+1]){let t=a;a=b;b=t}
 if(v[b+1]>v[c+1]){let t=b;b=c;c=t}
 if(v[a+1]>v[b+1]){let t=a;a=b;b=t}
 const x=v[a],y=v[a+1],dx=v[b]-x,dy=v[b+1]-y,ex=v[c]-x,ey=v[c+1]-y;
 if(y>=H||y+ey<0||ey<.001)return;
 const area=dx*ey-ex*dy;
 if(abs(area)<.021)return;
 const z=v[a+2],dz=v[b+2]-z,ez=v[c+2]-z,q=v[a+3],dq=v[b+3]-q,eq=v[c+3]-q;
 const zx=(dz*ey-ez*dy)/area,zy=(ez*dx-dz*ex)/area;
 const qx=(dq*ey-eq*dy)/area,qy=(eq*dx-dq*ex)/area;
 const mid=v[b+1],end=min(H,Math.ceil(v[c+1]-.5));
 for(let row=max(0,Math.ceil(y-.5));row<end;row++){
  const h=row+.5-y;
  const left=x+h*ex/ey,right=row+.5<mid?x+h*dx/dy:v[b]+(h-dy)*(ex-dx)/(ey-dy);
  const start=max(0,Math.ceil(min(left,right)-.5)),stop=min(W,Math.ceil(max(left,right)-.5));
  if(stop<=start)continue;
  let d=z+zx*(start+.5-x)+zy*h,shade=q+qx*(start+.5-x)+qy*h;
  for(let k=row*W+start,last=row*W+stop;k<last;k++,d+=zx,shade+=qx){
   if(d<=depth[k])continue;
   depth[k]=d;
   const cr=r*shade,cg=g*shade,cb=bl*shade;
   px[k]=0xff000000|((cb>255?255:cb)<<16)|((cg>255?255:cg)<<8)|(cr>255?255:cr);
  }
 }
}
function cutEdge(a,b,out){
 const v=projected,f=(nearClip-v[a+2])/(v[b+2]-v[a+2]);
 v[out]=(1+(v[a+4]+f*(v[b+4]-v[a+4]))/nearClip)*W*.5;
 v[out+1]=(1-(v[a+5]+f*(v[b+5]-v[a+5]))/nearClip)*H*.5;
 v[out+2]=1/nearClip;
 v[out+3]=v[a+3]+f*(v[b+3]-v[a+3]);
}
function renderInstances(m,first,stop,theme){
 const M=m.data,V=projected,P=vp;
 const fog=rgb(theme.haze),night=theme.night||0;
 for(let o=first;o<stop;o+=20){
  let X=M[o+12],Y=M[o+13],Z=M[o+14];
  let cx=P[0]*X+P[4]*Y+P[8]*Z+P[12],cy=P[1]*X+P[5]*Y+P[9]*Z+P[13],cw=P[3]*X+P[7]*Y+P[11]*Z+P[15];
  let a=M[o],b=M[o+1],c=M[o+2],d=M[o+4],e=M[o+5],f=M[o+6],g=M[o+8],h=M[o+9],i=M[o+10];
  let aa=a*a+b*b+c*c,bb=d*d+e*e+f*f,cc=g*g+h*h+i*i;
  let radius=sqrt(aa+bb+cc);
  if(cw+radius<nearClip||abs(cx)>cw+radius*4||abs(cy)>cw+radius*4)continue;
  const cheap=lowDetail&&first===0;
  if(cheap&&radius<.052&&cw>10)continue;
  const mesh=cheap&&m===meshes.ball?meshes.small:m;
  const n=mesh.v,idx=mesh.indices,convex=mesh!==meshes.box;
  let mist=clamp((cw-10)/32,0,1);mist=mist*mist*(3-2*mist)*.91;
  let glow=M[o+19],co=1-mist,light=(1-glow)*co;
  let R=255*(M[o+16]*co*(1-.22*night*(1-glow))+fog[0]*mist);
  let G=255*(M[o+17]*co*(1-.18*night*(1-glow))+fog[1]*mist);
  let B=255*(M[o+18]*co*(1-.04*night*(1-glow))+fog[2]*mist);
  let behind=0;
  for(let p=0;p<n.length;p+=6){
   let x=n[p],y=n[p+1],z=n[p+2],u=n[p+3]/aa,v=n[p+4]/bb,w=n[p+5]/cc;
   let nx=a*u+d*v+g*w,ny=b*u+e*v+h*w,nz=c*u+f*v+i*w;
   let l=1/sqrt(nx*nx+ny*ny+nz*nz);
   V[p+3]=1+light*(-.219+.081*ny*l+.305*max(0,(-.44*nx+.82*ny+.35*nz)*l));
   let xx=a*x+d*y+g*z,yy=b*x+e*y+h*z,zz=c*x+f*y+i*z;
   let tx=cx+P[0]*xx+P[4]*yy+P[8]*zz,ty=cy+P[1]*xx+P[5]*yy+P[9]*zz;
   let dist=cw+P[3]*xx+P[7]*yy+P[11]*zz;
   V[p+4]=tx;V[p+5]=ty;
   V[p+2]=dist;
   if(dist<nearClip){behind++;continue}
   V[p]=(1+tx/dist)*W*.5;V[p+1]=(1-ty/dist)*H*.5;
  }
  if(behind*6===n.length)continue;
  // Keep camera depths separate while finding intersections with the near plane.
  if(behind){
   for(let j=0;j<idx.length;j+=3){
    let a=idx[j]*6,b=idx[j+1]*6,c=idx[j+2]*6;
    let mask=Number(V[a+2]<nearClip)+2*Number(V[b+2]<nearClip)+4*Number(V[c+2]<nearClip);
    if(mask===7||!mask)continue;
    if(mask===2||mask===5){let tmp=a;a=b;b=tmp}
    if(mask===4||mask===3){let tmp=a;a=c;c=tmp}
    let k=6*290;
    cutEdge(a,b,k);cutEdge(a,c,k+6);
    if(V[a+2]>=nearClip){
     let z=V[a+2];V[a+2]=1/z;triangle(a,k,k+6,R,G,B);V[a+2]=z;
    }else{
     let z=V[b+2],w=V[c+2];V[b+2]=1/z;V[c+2]=1/w;
     triangle(b,c,k,R,G,B);triangle(k,c,k+6,R,G,B);V[b+2]=z;V[c+2]=w;
    }
   }
  }
  for(let p=2;p<n.length;p+=6)V[p]=V[p]<nearClip?-1:1/V[p];
  for(let j=0;j<idx.length;j+=3){
   let a=idx[j]*6,b=idx[j+1]*6,c=idx[j+2]*6;
   if(behind&&(V[a+2]<0||V[b+2]<0||V[c+2]<0))continue;
   if(convex&&(V[b]-V[a])*(V[c+1]-V[a+1])>(V[c]-V[a])*(V[b+1]-V[a+1]))continue;
   triangle(a,b,c,R,G,B);
  }
 }
}
function renderCPU(theme,intro){
 const began=performance.now();
 W=canvas.width;H=canvas.height;nearClip=intro?.12:4.7;
 if(!frameBuffer||W!==frameBuffer.width||H!==frameBuffer.height){
  frameBuffer=raster.createImageData(W,H);
  px=new Uint32Array(frameBuffer.data.buffer);depth=new Float32Array(W*H);
  staticPixels=new Uint32Array(W*H);staticDepth=new Float32Array(W*H);oldVP=null;
 }
 if(!oldVP||oldRevision!==sceneRevision||vp.some((v,j)=>abs(v-oldVP[j])>.0003)){
  const low=rgb(theme.haze),high=rgb(theme.sky);
  for(let y=0;y<H;y++){
   let t=clamp(1-y/(H*.54),0,1),v=k=>255*(low[k]*(1-t)+high[k]*t);
   px.fill(0xff000000|(v(2)<<16)|(v(1)<<8)|v(0),y*W,(y+1)*W);
  }
  depth.fill(0);
  for(let m of [meshes.box,meshes.pole,meshes.cone,meshes.small,meshes.ball,meshes.round])renderInstances(m,0,m.base,theme);
  staticPixels.set(px);staticDepth.set(depth);oldVP=vp;oldRevision=sceneRevision;
 }else{px.set(staticPixels);depth.set(staticDepth)}
 for(let m of Object.values(meshes))renderInstances(m,m.base,m.data.length,theme);
 raster.putImageData(frameBuffer,0,0);
 updateQuality(performance.now()-began,intro);
}
