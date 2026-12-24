;(()=>{
if(!R)return
const data=RELIEF_DATA,stage=document.createElement('section')
stage.id='mountView';stage.hidden=true;document.body.append(stage)
stage.innerHTML='<header><div><h2>钟山 · 双陵</h2><small></small></div><button>切换秋色</button><button>钟山地图</button><button>返回 ×</button></header><footer><nav>'+['中山陵','祭堂近观','陵门碑亭','明孝陵','方城明楼','宝城山林'].map(x=>'<button>'+x+'</button>').join('')+'</nav><small>© OpenStreetMap · Copernicus DEM　｜　建筑与林相为示意复原</small></footer>'
const menu=[...stage.querySelectorAll('nav button')],actions=stage.querySelectorAll('header button')
let gl,sc,cam,shadow,hemi,active=false,autumn=false,site=-1,slotM=0,drag,task,req,woodland=[]
const views=[[17,40,122,0,3,29],[-5,7,51,0,8,3],[3,-29,304,0,-38,237],[55,51,112,0,11,10],[3,8,87,0,17,0],[144,215,298,0,32,-65]]
const captions=['392 级石阶与十个平台 · 拖动环看','蓝瓦祭堂 · 四柱三拱门','天下为公 · 沿轴向北望','方城、明楼与独龙阜','青石拱券 · 红墙黄瓦','宝城围合的山林 · 滚轮缩放']
const focus=new T.Vector3(),orbit=new T.Spherical()
function draw(){
 if(!active)return
 cam.position.copy(focus).add(new T.Vector3().setFromSpherical(orbit))
 cam.lookAt(focus);gl.render(sc,cam)
}
function paint(){cancelAnimationFrame(req);req=requestAnimationFrame(draw)}
function angle(i){
 slotM=i;let [x,y,z,u,v,w]=views[i]
 focus.set(u,v,w);orbit.setFromVector3(new T.Vector3(x-u,y-v,z-w))
 if(innerWidth<innerHeight)orbit.radius*=Math.max(1.43,innerHeight/innerWidth*.81)
 menu.forEach((b,j)=>b.classList.toggle('sel',i===j))
 stage.querySelector('h2').textContent=i<3?'钟山 · 中山陵':'钟山 · 明孝陵'
 stage.querySelector('header small').textContent=captions[i]
}
function resize(){
 if(!active)return
 const w=innerWidth,h=innerHeight
 gl.setPixelRatio(Math.min(devicePixelRatio,1.55,Math.sqrt(2380000/w/h)))
 gl.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?61:46;cam.updateProjectionMatrix();paint()
}
function init(){
 gl=new T.WebGLRenderer({antialias:true});gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.shadowMap.autoUpdate=false
 const cv=gl.domElement;stage.prepend(cv);cam=new T.PerspectiveCamera(46,1,.42,4600)
 const fingers=new Map()
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);drag=null}
 cv.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return
 let [x,y]=fingers.get(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])
 if(fingers.size===2){const [a,b]=[...fingers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(drag&&d>5)orbit.radius=clamp(orbit.radius*drag/d,30,620);drag=d}
 else{orbit.theta=clamp(orbit.theta-(e.clientX-x)*.005,-1.28,1.28);orbit.phi=clamp(orbit.phi-(e.clientY-y)*.004,.14,1.55)}
 paint()}
 cv.onpointerup=cv.onpointercancel=e=>{fingers.delete(e.pointerId);drag=null}
 cv.onwheel=e=>{e.preventDefault();orbit.radius=clamp(orbit.radius*Math.exp(e.deltaY*.001),30,620);paint()}
 window.addEventListener('resize',resize)
}
function center(id){
 let p=data.osm[id][1];if(p.length>1)p=p.slice(0,-1)
 return [0,1].map(i=>p.reduce((s,a)=>s+a[i],0)/p.length)
}
function height(x,z){
 let a=clamp((x-data.x)/data.dx,0,data.h[0].length-1.01),b=clamp((z-data.z)/data.dz,0,data.h.length-1.01),u=Math.floor(a),v=Math.floor(b),h=data.h
 return .1*mix(mix(h[v][u],h[v][u+1],a-u),mix(h[v+1][u],h[v+1][u+1],a-u),b-v)
}
function build(isM){
 if(sc){shadow.shadow.dispose();const mats=new Set();sc.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();if(o.material)mats.add(o.material)});for(const m of mats){m.map?.dispose();m.dispose()}}
 site=+isM;woodland=[];sc=new T.Scene()
 sc.fog=new T.FogExp2(0xc7d4cc,.00143)
 sc.background=new T.Color(0xbfd4df)
 const [ox,oz]=center(isM?380923042:483693967),[tx,tz]=center(isM?743687351:12345226894)
 const theta=Math.atan2(tx-ox,tz-oz),co=Math.cos(theta),si=Math.sin(theta)
 const base=height(ox,oz)- (isM?6:3)
 function local(id){let [a,b]=center(id);return Math.round((a-ox)*si+(b-oz)*co)}
 const pin=local(1334432182),gate=local(1334432181)
 let seed=74551
 function rand(){seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296}
 hemi=new T.HemisphereLight(0xe6f2ff,0xa6a588,1.32);sc.add(hemi)
 shadow=new T.DirectionalLight(0xfff1d4,2.32);shadow.position.set(-98,140,76);sc.add(shadow,shadow.target);shadow.castShadow=true
 shadow.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048)
 Object.assign(shadow.shadow.camera,{left:-105,right:105,top:112,bottom:-112,near:1,far:440});shadow.shadow.camera.updateProjectionMatrix()
 shadow.shadow.bias=-.00022;shadow.shadow.normalBias=.065
 const sky=new T.Mesh(new T.SphereGeometry(3500,36,20),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:`varying vec3 p;void main(){vec3 d=normalize(p);float m=smoothstep(-.08,.61,d.y);vec3 c=mix(vec3(.85,.89,.86),vec3(.31,.61,.82),m);float v=d.x*18.+d.y*81.+5.*sin(d.z*15.)+2.*sin(d.x*62.+d.y*51.);c+=.029*smoothstep(.0,1.,sin(v)+sin(v*.43))*m;c+=vec3(.23,.17,.085)*pow(max(0.,dot(d,normalize(vec3(-.6,.63,-.62)))),16.);gl_FragColor=vec4(c,1.);}`}))
 sc.add(sky)
 const steps=[44,44,44,44,44,44,44,44,40]
 function axis(z){
 if(isM)return -Math.max(0,z-21)*.047
 if(z<24)return 0
 if(z<=pin-12)return -Math.min(392,Math.floor((z-24)/((pin-36)/9))*44+Math.max(0,(z-24)%((pin-36)/9)-4)/(((pin-36)/9)-4)*44)*.148
 return -58.016-Math.max(0,z-gate)*.031
 }
 function ground(x,z){
 const raw=height(ox+x*co+z*si,oz+z*co-x*si)-base
 const span=isM?32:Math.abs(z)<31?23:11
 const blend=clamp(Math.max((Math.abs(x)-span)/33,(-z-16)/36,(z-(isM?402:630))/50),0,1)
 const wild=raw+(.87*Math.sin(x*.093+z*.16)+.66*Math.cos(x*.16-z*.12)+.19*Math.sin(z*.57+x*.53))
 return mix(axis(z)-.58,wild,blend*blend*(3-2*blend))
 }
 const g=new T.PlaneGeometry(1,1,280,280);g.rotateX(-PI/2)
 const pos=g.attributes.position,colors=[],range=u=>Math.sign(u)*(Math.abs(u)*318+Math.abs(u)**5*1640)
 for(let i=0;i<pos.count;i++){
 let x=range(pos.getX(i)*2),z=range(pos.getZ(i)*2),y=ground(x,z)
 pos.setXYZ(i,x,y,z)
 const l=.65+.22*rand()+.11*Math.sin(z*.07+x*.086)
 colors.push(.125*l,.238*l,.084*l)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 const floor=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));floor.receiveShadow=true;sc.add(floor)
 const batches=new Map(),boxG=new T.BoxGeometry(),poleG=new T.CylinderGeometry(1,1,1,14),ballG=new T.SphereGeometry(1,9,7)
 const tex=document.createElement('canvas');tex.width=tex.height=256
 const ctxt=tex.getContext('2d'),img=ctxt.createImageData(256,256)
 for(let i=0;i<img.data.length;i+=4){
 const v=199+rand()*56;img.data.set([v,v,v,255],i)
 }
 ctxt.putImageData(img,0,0)
 const stoneTex=new T.CanvasTexture(tex);stoneTex.wrapS=stoneTex.wrapT=T.RepeatWrapping
 const solid=new T.MeshStandardMaterial({roughness:.75,map:stoneTex,bumpMap:stoneTex,bumpScale:.014}),tile=new T.MeshStandardMaterial({roughness:.34,metalness:.08,side:T.DoubleSide})
 const obj=new T.Object3D()
 function put(geo,x,y,z,w,h,d,col,mat=solid,ax=0,ay=0,az=0){
 let k=geo.uuid+mat.uuid
 if(!batches.has(k))batches.set(k,{geo,mat,items:[]})
 obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(ax,ay,az);obj.updateMatrix()
 batches.get(k).items.push([obj.matrix.clone(),new T.Color(col)])
 }
 const box=(...p)=>put(boxG,...p),post=(x,y,z,r,h,c)=>put(poleG,x,y,z,r,h,r,c)
 function bar(a,b,r,col,mat=solid){
 const d=new T.Vector3(...b).sub(new T.Vector3(...a)),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1,0,0),d.clone().normalize()))
 put(boxG,...a.map((n,i)=>(n+b[i])/2),d.length+.02,r,r,col,mat,e.x,e.y,e.z)
 }
 const stone=0xe4dfce,light=0xf5efdd,dark=0x324047,blue=0x145295,red=0xa43320,amber=0xde8c21,trim=0x32615e
 const jitter=(c,f=.07)=>new T.Color(c).multiplyScalar(1+f*(rand()*2-1))
 function mesh(geo,mat,x,y,z){
 let m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;sc.add(m);return m
 }
 function plaque(text,x,y,z,w,h,c=0x192f45,fg='#ffdf8e'){
 const cv=document.createElement('canvas');cv.width=768;cv.height=256
 const p=cv.getContext('2d');p.fillStyle='#'+c.toString(16).padStart(6,'0');p.fillRect(0,0,768,256);p.strokeStyle=fg;p.lineWidth=9;p.strokeRect(9,9,750,238)
 p.textAlign='center';p.textBaseline='middle';p.fillStyle=fg;p.font='bold 152px serif';p.fillText(text,384,132,710)
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
 mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z)
 }
 function arch(x,y,z,r,h,c,edge){
 const shape=new T.Shape();shape.moveTo(-r,0);shape.lineTo(r,0);shape.lineTo(r,h);shape.absarc(0,h,r,0,Math.PI,false);shape.lineTo(-r,0)
 mesh(new T.ShapeGeometry(shape),new T.MeshLambertMaterial({color:c}),x,y,z)
 for(let i=0;i<23;i++){
 const a=(i+.5)*Math.PI/23
 put(boxG,x+Math.cos(a)*(r+.16),y+h+Math.sin(a)*(r+.16),z+.045,.34,(r+.16)*.133,.23,jitter(edge),solid,0,0,a)
 }
 for(const s of [-1,1])box(x+s*(r+.16),y+h/2,z+.04,.34,h,.25,edge)
 }
 function roof(x,y,z,w,d,h,col){
 const verts=[],ridge=Math.max(.21,w*.5-d*.43)
 for(let face=0;face<4;face++){
 const front=face<2,s=face%2?-1:1
 const point=(u,t)=>{
 let a=front?u*mix(ridge,w*.5,t):s*mix(ridge,w*.5,t),b=front?s*d*.5*t:u*d*.5*t
 return [x+a,y+h*(1-t)**1.43+Math.abs(u)**5*t*t*Math.min(1.45,h*.32),z+b]}
 const n=Math.ceil((front?w:d)/.32)
 for(let j=0;j<n;j++){
 let u=j/n*2-1,v=(j+1)/n*2-1
 for(let t=0;t<6;t++){
 const a=point(u,t/6),b=point(v,t/6),c=point(u,(t+1)/6),e=point(v,(t+1)/6)
 verts.push(...a,...b,...e,...a,...e,...c)
 bar(a.map((v,i)=>i===1?v+.045:v),c.map((v,i)=>i===1?v+.045:v),j===0?.29:.134,new T.Color(col).multiplyScalar(.44+rand()*.42),tile)
 if(t===5){bar(c,e,.23,col,tile);bar([c[0],c[1]-.21,c[2]],[e[0],e[1]-.21,e[2]],.17,isM?red:trim)}
 }
 }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals()
 mesh(geo,new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:.48}),0,0,0)
 box(x,y+h+.12,z,2*ridge,.46,.51,new T.Color(col).multiplyScalar(.52),tile)
 for(let s of [-1,1]){
 bar([x+s*ridge,y+h,z],[x+s*(ridge+.45),y+h+.73,z],.34,col,tile)
 for(let e of [-1,1])for(let k=0;k<5;k++)put(ballG,x+s*(w/2-.46*k),y+Math.min(1.45,h*.32)+.15-k*.085,z+e*(d/2-.45*k),.14,.29,.14,col)
 }
 }
 function brackets(x,y,z,w,color){
 for(let i=0;i<=w/1.4;i++){
 let q=x-w/2+i*1.4
 box(q,y,z,.33,.39,.75,color);box(q,y+.29,z+.18,.89,.25,.83,trim)
 box(q,y+.5,z+.45,.52,.21,1.05,color)
 }
 }
 function rail(x,y,z,n,spacing,slope=0,along=true){
 for(let i=0;i<=n;i++){
 let X=x+(along?0:i*spacing),Z=z+(along?i*spacing:0),Y=y+i*slope
 box(X,Y+.57,Z,.34,1.24,.34,stone);box(X,Y+1.17,Z,.42,.14,.42,light)
 put(ballG,X,Y+1.36,Z,.17,.2,.17,stone)
 if(i<n)for(let h of [.37,.94])bar([X,Y+h,Z],[X+(along?0:spacing),Y+h+slope,Z+(along?spacing:0)],.17,light)
 }
 }
 function plaza(y,z,w,d){
 box(0,y-.99,z,w,1.94,d,stone)
 for(let i=0;i<Math.ceil(d/2);i++)box(0,y,z-d/2+(i+.5)*d/Math.ceil(d/2),w,.08,d/Math.ceil(d/2)-.034,jitter(0xbab9af))
 }
 if(!isM){
 for(let i=-11;i<=11;i++)box(i*2,.052,3,.024,.017,42,0x857f73)
 plaza(0,3,53,42)
 for(let s of [-1,1]){
 rail(s*25.5,0,-12,14,2.5)
 rail(s*24.5,0,23,6,-2.5,0,false)
 }
 const stride=(pin-36)/9
 let y=0
 for(let i=0;i<9;i++){
 let z=24+i*stride,depth=(stride-4)/steps[i]
 plaza(y,z+2,22,4)
 for(let j=0;j<steps[i];j++){
 y-=.148
 box(0,y-.52,z+4+depth*(j+.5),15.7,1.04,depth+.006,jitter(stone,.085))
 box(0,y-.085,z+4+depth*(j+1),15.65,.061,.028,0x817e75)
 }
 for(let s of [-1,1]){
 rail(s*7.6,y+.148*steps[i],z+4,8,(stride-4)/8,-steps[i]*.148/8)
 box(s*8,y+steps[i]*.074-.52,z+2+stride/2,.92,.92,Math.hypot(stride-4,steps[i]*.148),stone,solid,Math.atan2(steps[i]*.148,stride-4))
 }
 }
 box(0,6,0,28,12,22,stone)
 box(0,5.6,11.14,16,10.8,.4,0xa59f90)
 for(let i=-1;i<=1;i++){
 arch(i*4.55,.05,11.4,1.51,5.31,0x282627,light)
 for(let k=-3;k<=3;k++)box(i*4.55+k*.36,2.65,11.43,.047,5.24,.06,0x806542)
 plaque(['民生','民权','民族'][i+1],i*4.55,7.94,11.43,2.39,1.03,0xddd8c4,'#26333b')
 }
 for(let i of [-1.5,-.5,.5,1.5]){
 let x=i*4.55
 box(x,5.25,13,.9,10.5,1,light)
 for(let h of [.45,9.81,10.34])box(x,h,13,1.29,.32,1.4,stone)
 }
 for(let s of [-1,1]){
 let x=11.55*s
 box(x,6.22,11,5.4,12.4,6,light)
 for(let h of [.5,1,10.55,11.16,12.32])box(x,h,11,5.87,.24,6.59,stone)
 for(let j=0;j<4;j++)box(x+(j-1.5)*.8,6.06,14.04,.42,4.34,.1,0xb4ac98)
 box(x,12.59,11,5.1,.42,5.8,stone)
 }
 box(0,11.12,11,18,1.15,6,stone)
 brackets(0,11.61,12.7,25,blue);roof(0,12.31,0,33,29.8,6.55,blue)
 for(let x of [-18,18]){
 post(x,1.13,15,1.52,2.25,stone);post(x,2.33,15,1.78,.27,light)
 for(let s of [-1,0,1])post(x+s*.6,2.96,15,.18,1,0x294338)
 put(ballG,x,3.7,15,1.43,1.02,1.43,0x345048);post(x,4.3,15,1.56,.25,0x36574c)
 }
 plaza(y,pin,31,24)
 for(let a of [-1,1])for(let b of [-1,1])box(a*5,y+4.8,pin+b*4.8,1.7,9.6,1.7,stone)
 box(0,y+4,pin,3.13,8,1.33,0x857563)
 roof(0,y+9.4,pin,15,15,4.2,blue)
 for(let a of [-1,1])for(let b of [-1,1]){
 box(5*a,y+.4,pin+4.8*b,2.3,.85,2.3,light)
 box(5*a,y+8.94,pin+4.8*b,2.32,.75,2.32,stone)
 }
 plaza(y,gate,40,26);plaza(y,(gate+pin)/2,15,gate-pin)
 box(0,y+5,gate,24,10,9,stone)
 for(let i of [-1,0,1])arch(6*i,y,gate+4.54,2.03,4.62,0x333331,light)
 roof(0,y+10.2,gate,27,13,3.65,blue)
 for(let s of [-1,1]){
 box(s*10.6,y+5.34,gate+4.5,2.3,10.7,1.36,light)
 for(let v of [.45,1,9.5,10.5])box(s*10.6,y+v,gate+4.5,2.75,.28,1.8,stone)
 for(let a of [-1,0,1])box(s*10.6+a*.48,y+5.5,gate+5.2,.26,5.7,.14,0x958f80)
 }
 for(let i=-1;i<=1;i++)for(let k=-4;k<=4;k++)box(i*6+k*.41,y+2.24,gate+4.58,.056,4.4,.12,0x866448)
 brackets(0,y+9.42,gate+4.9,19,blue)
 plaque('天下为公',0,y+8,gate+4.61,6,1.54,0xeae2c9,'#20303a')
 for(let j=0;j<182;j++)box(0,axis(gate+13+j*2.06)-.32,gate+14+j*2.06,15,.72,2.08,jitter(stone))
 const pa=local(12345226894),yp=axis(pa)
 for(let x of [-9,-4,4,9])box(x,yp+5,pa,1,10,1,stone)
 box(0,yp+8,pa,21,2.4,1.3,light);plaque('博爱',0,yp+8,pa+.68,4,1.9,0xe4dfce,'#17344c')
 }else{
 plaza(0,37,57,52)
 for(let i=-13;i<=13;i++)box(i*2,.053,38,.026,.024,50,0x817e74)
 for(const sign of [-1,1]){
 rail(sign*24.8,.04,17,16,2.8)
 for(let j=0;j<6;j++)box(sign*18,.14-j*.15,63+j*.62,21,.32,.65,stone)
 for(let j=0;j<4;j++)box(sign*14,14.7+j*.16,12-j*.62,23,.25,.65,stone)
 }
 for(let i=0;i<164;i++)box(0,axis(70+i*2)-.4,71+i*2,13,.85,2.05,jitter(stone))
 box(0,7.1,0,53,14.2,30,0x656259)
 for(let i=0;i<29;i++)for(let j=0;j<35;j++){
 const x=(j-17)*1.5+(i%2?.3:-.3)
 box(x,i*.48+.24,15.05,1.47,.456,.24,jitter(0x888479,.27))
 }
 arch(0,.05,15.21,3.15,3.72,0x171716,0xa49c88)
 for(let i=0;i<12;i++){
 const r=3.67+.109*i
 for(let j=0;j<21;j++){
 let a=(j+.5)*PI/21
 if(i===0||i===1||i===10||i===11)put(boxG,Math.cos(a)*r,3.73+Math.sin(a)*r,15.25,.11,.15*r,.16,jitter(0xc4b89e),solid,0,0,a)
 }
 }
 for(let j=0;j<12;j++)box(0,.23+j*.16,15.24,6.18-j*.36,.138,.038,new T.Color(0x514c41).multiplyScalar(1-j*.065))
 for(let k=-12;k<=12;k++){
 box(k*2.1,13.62,15.18,2.06,.43,.38,jitter(0xc2bba5))
 box(k*2.1,14.35,15.18,2.06,.22,.8,stone)
 }
 for(let s of [-1,1])for(let j=0;j<9;j++){
 let x=s*(12.2+j*1.03)
 box(x,18.49,10.08,.08,6.94,.19,0x83211b)
 }
 for(let i=-8;i<=8;i++){
 box(i*2.12,27.4,8.05,1.86,1.95,.2,0x67241a)
 for(let k=-1;k<=1;k++)box(i*2.12+k*.45,27.4,8.18,.11,1.86,.15,red)
 }
 for(let s of [-1,1])for(let i=0;i<3;i++){
 let x=s*(3.3+i*.43);box(x,2.1,15.34,.19,4.2,.22,stone)
 }
 for(let a of [-1,1])for(let i=0;i<29;i++)for(let j=0;j<19;j++)
 box(a*26.5,i*.48+.24,(j-9)*1.52+(i%2?.24:-.24),.27,.46,1.49,jitter(0x807c70,.26))
 box(0,14.2,0,54,.8,31,0xb4aa90)
 rail(-26,14.6,15,26,2,0,false)
 box(0,19.5,0,44,10,20,red)
 for(let i=-1;i<=1;i++){
 const x=i*8
 arch(x,14.65,10.12,1.92,3.78,0x341c17,0x8c2415)
 for(let j=-4;j<=4;j++)box(x+j*.39,16.53,10.18,.076,3.74,.1,0x64332b)
 }
 for(let i=-5;i<=5;i++){
 let x=i*4.04
 post(x,18.9,11,.34,8.6,red);post(x,15.08,11,.53,.86,stone);post(x,22.2,11,.47,.29,amber)
 }
 box(0,22.69,0,45,.66,23,trim)
 brackets(0,23,11,43,0xd49835)
 roof(0,23.85,0,50,27,3.75,amber)
 box(0,26.95,0,39,4.8,16,red)
 brackets(0,28.35,8,38,0xe0a338)
 roof(0,29.06,0,44,21,6.2,amber)
 plaque('明孝陵',0,21.6,11.73,5,1.71)
 const edge=data.osm[380923041][1].map(([a,b])=>[(a-ox)*co-(b-oz)*si,(a-ox)*si+(b-oz)*co])
 for(let i=1;i<edge.length;i++){
 let [x,z]=edge[i-1],[a,b]=edge[i],len=Math.hypot(x-a,z-b),n=Math.ceil(len/3)
 for(let j=0;j<n;j++){
 let u=mix(x,a,(j+.5)/n),v=mix(z,b,(j+.5)/n)
 if(Math.abs(u)<27&&v>-26)continue
 const y=ground(u,v),ang=Math.atan2(a-x,b-z)
 for(const [h,sz,w,c]of [[1,9,4,0x756f64],[5.6,1,4.5,stone]])put(boxG,u,y+h,v,w,sz,len/n+.3,c,solid,0,ang)
 }
 }
 for(let j=0;j<11;j++)box(0,-.15-j*.18,63+j*.61,15,.72,.64,stone)
 for(let id of [743687351,859643765,1434634313]){
 const z=local(id),y=axis(z)
 box(0,y+3,z,22,7,9,red);roof(0,y+6.6,z,26,12,4.6,amber)
 for(let x of [-6,0,6])arch(x,y,z+4.58,1.55,3.2,dark,stone)
 }
 }
 const screen=new T.PlaneGeometry(1,1)
 function foliage(conifer,variant){
 const cv=document.createElement('canvas');cv.width=cv.height=512
 const c=cv.getContext('2d')
 c.fillStyle='#624e39';c.beginPath();c.moveTo(246,512);c.lineTo(257,64);c.lineTo(265,512);c.fill()
 let clusters=[]
 for(let j=0;j<44;j++){
 const a=j*2.4,t=j/44,dx=Math.cos(a)*(conifer?202*(1-t)**.69:165*Math.sqrt(1-(t*2-1)**2))*(.54+rand()*.54)
 const x=256+dx,y=(conifer?412:331)-t*(conifer?379:273)+14*rand()
 c.beginPath();c.moveTo(256,y+(conifer?-18:72));c.quadraticCurveTo(260+dx*.42,y+18,x,y);c.lineWidth=2+(1-t)*4;c.strokeStyle='#655c4a';c.stroke()
 clusters.push([x,y,conifer?20+32*(1-t):46+rand()*30])
 }
 for(let [x,y,r] of clusters){
 const shine=.4+.28*rand()+(1-y/512)*.24
 for(let k=0;k<390;k++){
 let ang=rand()*6.283,dist=Math.sqrt(rand()),u=dist*Math.sin(ang),v=dist*Math.cos(ang)
 const shade=Math.min(255,Math.round(255*shine*(.8+.37*rand()-.23*v-.13*u)))
 c.fillStyle='rgb('+shade+','+shade+','+shade+')'
 c.beginPath();c.ellipse(x+r*u,y+r*v*(conifer?.53:.85),2+rand()*7,1.5+rand()*4,ang,0,6.29);c.fill()
 }
 }
 const map=new T.CanvasTexture(cv);map.colorSpace=T.NoColorSpace;map.anisotropy=2
 return new T.MeshLambertMaterial({map,alphaTest:.43,side:T.DoubleSide})
 }
 const greens=[foliage(false,0),foliage(false,1),foliage(false,2)],fir=foliage(true)
 function tree(x,z,h,ever,near){
 const y=ground(x,z),tone=rand(),c=new T.Color().setHSL((ever?.318:.215)+tone*.075,ever?.32:.415,(ever?.258:.327)+rand()*.145)
 const m=ever?fir:greens[Math.floor(rand()*3)],a=rand()*Math.PI,wide=h*(ever?.48:.88)
 let n=near?3:2
 for(let i=0;i<n;i++)put(screen,x,y+h*.47,z,wide,h,1,c,m,0,a+i*PI/n)
 if(near)post(x,y+h*.22,z,h*.012,h*.52,0x51402c)
 }
 const avoid=(x,z)=>Math.abs(x)<(isM?(z<65?31:11):(z<33?27:z>pin-19&&z<gate+22?20:13))&&z>-(isM?22:18)&&z<665
 for(let i=0;i<(mobile?21400:37800);i++){
 let r=i<4800?11+Math.sqrt(rand())*200:i<18200?150+rand()*420:490+rand()*940,t=rand()*PI*2
 let x=Math.sin(t)*r,z=Math.cos(t)*r
 if(isM&&z<18&&Math.abs(x)<34&&z>-32)continue; if(avoid(x,z)||Math.abs(x)<8&&z>0&&z<400)continue
 const h=(r<180?7:r<335?9:r<550?13:19)*(1+rand()*.95)
 tree(x,z,h,rand()<.23,r<180)
 }
 for(let s of [-1,1])for(let z=40;z<(isM?392:635);z+=5.6){
 if(!isM&&z>pin-18&&z<gate+24||isM&&z<76)continue
 tree(s*(isM?12:10.6),z,10+rand()*3,true,true)
 }
 batches.forEach(({geo,mat,items})=>{
 const m=new T.InstancedMesh(geo,mat,items.length)
 items.forEach(([a,c],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,c)})
 m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;sc.add(m)
 if(greens.includes(mat))woodland.push([m,items])
 })
 season()
}
function season(){
 for(const [m,items] of woodland){
 items.forEach(([a,c],i)=>{
 const p=a.elements,u=Math.sin(p[12]*.085+p[14]*.041)+.56*Math.sin(p[14]*.35)
 let col=c
 if(autumn&&u>-.65)col=new T.Color().setHSL(.082+.051*Math.sin(u*3.6+i*.005),.65,.41+.105*Math.sin(p[12]))
 m.setColorAt(i,col)
 });m.instanceColor.needsUpdate=true}
 actions[0].textContent=autumn?'切换夏色':'切换秋色'
 shadow.color.set(autumn?0xffd299:0xfff1d4)
 gl.shadowMap.needsUpdate=true;paint()
}
function select(i){
 const changed=site!==+(i>=3)
 if(changed)build(i>=3)
 angle(i)
 const dz=i===2?233:0
 shadow.position.set(-98,140,76+dz);shadow.target.position.set(0,i===2?-40:0,dz)
 shadow.target.updateMatrixWorld()
 gl.shadowMap.needsUpdate=true;paint()
}
function open(i=0){
 stop();if(!gl)init()
 active=true;stage.hidden=false;document.body.classList.add('mtn');resize();select(i)
}
function end(){active=false;stage.hidden=true;document.body.classList.remove('mtn');dirty=1}
menu.forEach((b,i)=>b.onclick=()=>select(i))
actions[0].onclick=()=>{autumn=!autumn;season()}
actions[1].onclick=()=>{end();close();setScene(4)}
actions[2].onclick=end
document.addEventListener('keydown',e=>{if(active){e.stopImmediatePropagation();if(e.key==='Escape')end()}},true)
window.mountNJ=open
const entry=document.querySelector('#scenes [data-v="4"]')
entry.title='中山陵与明孝陵';entry.onclick=e=>{e.stopPropagation();open()}
})()
