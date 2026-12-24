;(()=>{
const geo=QIN_DATA
const dock=document.createElement('section')
dock.id='qinStage';dock.hidden=true;document.body.append(dock)
dock.innerHTML='<header><div><strong>灯影秦淮</strong><small>夫子庙 · 文德桥　/　拖动环看，滚轮缩放</small></div><button>返回地图 ×</button></header><nav>'+['画舫巡游','文德桥','双龙照壁','俯瞰河街','切换日景','暂停'].map(n=>'<button>'+n+'</button>').join('')+'</nav><footer>© OpenStreetMap contributors　·　建筑与灯影为示意复原，游船为模拟</footer>'
let tick=0;let opened=false,ready=false,night=true,playing=!reduce,idx=0,clock=0,prev=0,yaw=0,pitch=0,zoom=1,drag=null,renderQ,resizeQ,lightQ
const keys=[...dock.querySelectorAll('nav button')]
function preset(i){idx=i;yaw=pitch=0;zoom=1;keys.forEach((e,j)=>e.classList.toggle('on',j===i))}
function exitQ(){cancelAnimationFrame(tick);opened=false;dock.hidden=true;document.body.classList.remove('qMode');dirty=1;prev=0}
function loopQ(t){if(!opened)return;tick=requestAnimationFrame(loopQ);if(document.hidden||t-prev<31)return;if(playing)clock+=Math.min(.065,(t-prev)/1000);prev=t;renderQ()}
function enterQ(){
 if(opened||!R)return
 stop();if(!$('cb').querySelector('section').hidden)$('cbFold').click()
 if(!ready){init();ready=true}
 dock.hidden=false;document.body.classList.add('qMode');opened=true;clock=0;night=true;resizeQ();preset(0);lightQ();tick=requestAnimationFrame(loopQ)
}
dock.querySelector('header button').onclick=exitQ
 const jump=document.createElement('button');jump.textContent='秦淮地图';jump.id='qinMap'
 dock.querySelector('header').append(jump)
 jump.onclick=()=>{exitQ();close();setScene(5)}
keys.forEach((b,i)=>b.onclick=()=>{if(i<4)preset(i);if(i===4){night=!night;lightQ()}if(i===5){playing=!playing;b.textContent=playing?'暂停':'继续'}})
keys[5].textContent=playing?'暂停':'继续'
addEventListener('keydown',e=>{if(opened){if(e.key==='Escape')exitQ();e.stopImmediatePropagation()}},true)
window.enterQin=enterQ
if(R){
 const b=document.querySelector('#scenes [data-v="5"]')
 b.lastChild.textContent='夫子庙';b.title='夫子庙 · 秦淮河夜游'
 b.onclick=e=>{e.stopPropagation();enterQ()}
}
function init(){
 const gl=new T.WebGLRenderer({antialias:true,alpha:false}),cv=gl.domElement
 dock.prepend(cv)
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(53,1,.12,720),mirror=cam.clone()
 const rt=new T.WebGLRenderTarget(800,450,{depthBuffer:true})
 const hemi=new T.HemisphereLight(0xd8ecff,0x997562,1),sun=new T.DirectionalLight(0xffdfb4,1)
 sun.position.set(-75,100,50);sc.add(hemi,sun)
 const wood=0x6d2a1a,red=0xb8381f,warm=0xffb44b,cream=0xffe3a2,ink=0x24313c,grey=0x52606a,white=0xf0e3c8
 const lit=new T.MeshBasicMaterial(),wall=new T.MeshLambertMaterial({side:T.DoubleSide}),gold=new T.MeshBasicMaterial(),redLight=new T.MeshBasicMaterial()
 const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,10,8),leaf=new T.IcosahedronGeometry(1,1),round=new T.CylinderGeometry(1,1,1,10)
 let batches=new Map(),seed=9871
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const object=new T.Object3D()
 function obj(g,x,y,z,a,b,c,color,m=wall,rx=0,ry=0,rz=0){
 const k=g.uuid+m.uuid
 if(!batches.has(k))batches.set(k,{g,m,list:[]})
 object.position.set(x,y,z);object.scale.set(a,b,c);object.rotation.set(rx,ry,rz,'YXZ');object.updateMatrix()
 batches.get(k).list.push([object.matrix.clone(),new T.Color(color)])
 }
 const block=(...a)=>obj(cube,...a)
 function flush(target){
 batches.forEach(({g,m,list})=>{const h=new T.InstancedMesh(g,m,list.length);list.forEach(([matrix,col],i)=>{h.setMatrixAt(i,matrix);h.setColorAt(i,col)});h.frustumCulled=false;target.add(h)})
 batches.clear()
 }
 function beam(a,b,w,c,m=wall){
 let v=new T.Vector3(...b).sub(new T.Vector3(...a)),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(1,0,0),v.clone().normalize()),'YXZ')
 block(...a.map((x,i)=>(x+b[i])/2),v.length+.025,w,w,c,m,e.x,e.y,e.z)
 }
 const halos=[]
 function lantern(x,y,z,r=.39){
 obj(orb,x,y,z,r,r*1.23,r,0xff4820,redLight)
 for(let s of [-1,1])obj(round,x,y+s*r*1.13,z,r*.53,.09,r*.53,cream,lit)
 block(x,y-r*1.6,z,.048,r*.7,.048,warm,gold)
 halos.push([x,y,z,r*6])
 }
 const haloCanvas=document.createElement('canvas');haloCanvas.width=haloCanvas.height=64
 let ctx=haloCanvas.getContext('2d'),gr=ctx.createRadialGradient(32,32,0,32,32,32)
 gr.addColorStop(0,'#ffcb7c');gr.addColorStop(.23,'#ff762b70');gr.addColorStop(1,'#f1370100');ctx.fillStyle=gr;ctx.fillRect(0,0,64,64)
 const glowMat=new T.SpriteMaterial({map:new T.CanvasTexture(haloCanvas),fog:false,blending:T.AdditiveBlending,depthWrite:false,transparent:true})
 function glows(parent){for(const [x,y,z,r]of halos){let sp=new T.Sprite(glowMat);sp.position.set(x,y,z);sp.scale.setScalar(r);parent.add(sp)}halos.length=0}
 function roof(x,y,z,w,d,h,rich=true){
 const tip=Math.min(h*.42,1.25)
 for(const side of [-1,1]){
 const pt=(u,v)=>[x+u*w*.5*(.79+.21*v),y+h*(1-v)**1.55+tip*v*Math.abs(u)**5,z+side*v*d*.5]
 let prev
 for(let j=0;j<=4;j++){
 let row=[]
 for(let i=0;i<=10;i++){
 let u=i/5-1,v=j/4,q=pt(u,v);row.push(q)
 if(i&&j){
 const a=prev[i-1],b=prev[i],c=row[i-1]
 const pos=[...a,...b,...q,...q,...c,...a]
 for(let k=0;k<pos.length;k+=3)tiles.push(pos[k],pos[k+1],pos[k+2])
 }
 if(i&&j===4){beam(row[i-1],q,.24,wood);if(rich)beam([q[0],q[1]+.09,q[2]],[row[i-1][0],row[i-1][1]+.09,row[i-1][2]],.082,warm,gold)}
 }
 prev=row
 }
 if(rich)for(let i=0;i<=w*2.1;i++){let u=i/Math.floor(w*2.1)*2-1;for(let j=0;j<4;j++)beam(pt(u,j/4),pt(u,(j+1)/4),.068,grey)}
 }
 block(x,y+h,z,w*.81,.28,.34,grey)
 if(rich)block(x,y+h+.15,z,w*.81,.067,.195,0xffbd64,gold)
 for(let s of [-1,1])beam([x+s*w*.38,y+h,z],[x+s*w*.43,y+h+.44,z],.21,grey)
 }
 const tiles=[]
 function finishRoof(parent){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tiles,3));g.computeVertexNormals();tiles.length=0
 parent.add(new T.Mesh(g,new T.MeshPhongMaterial({color:0x334455,specular:0x7b8291,shininess:12,side:T.DoubleSide})))
 }
 const bank=(x,s)=>geo.banks[clamp(Math.round((x+132)/2),0,geo.banks.length-1)][s<0?1:2]
 function house(x,z,w,d,h,s,rich=true){
 block(x,1+h/2,z,w,h,d,white)
 const front=z-s*(d/2+.09)
 for(const sign of [-1,1]){
 const a=x+sign*(w/2+.055)
 for(let j=0;j<3;j++){
 const v=z+(j-1)*d*.25
 block(a,h*.55+1,v,.18,h*.67,d*.19,wood)
 block(a+sign*.12,h*.55+1,v,.13,h*.57,d*.16,j===0?0xbc682c:0xeead5b,lit)
 for(let b=-1;b<=1;b++)block(a+sign*.2,h*.55+1,v+b*d*.044,.11,h*.64,.1,wood)
 for(let b=-2;b<=2;b++)block(a+sign*.22,h*.55+1+b*h*.115,v,.09,.1,d*.17,wood)
 }
 for(let v of [-.48,.48])block(a,1+h*.5,z+v*d,.22,h,.23,wood)
 block(a,1+h*.9,z,.33,.21,d,wood)
 block(a,1.45,z,.34,.71,d,grey)
 }
 if(rich){
 const floors=h>7?2:1, bays=Math.max(2,Math.round(w/3)),bw=w/bays
 for(let j=0;j<floors;j++){
 const y=1+(j+.5)*h/floors
 block(x,y,front,w,h/floors,.3,wood)
 for(let i=0;i<bays;i++){
 const u=x-w/2+bw*(i+.5)
 block(u,y,front-s*.2,bw*.79,2.5,.12,rnd()>.2?[warm,cream,0xff8829][i%3]:0x76432c,lit)
 for(let k=-2;k<=2;k++)block(u+k*bw*.136,y,front-s*.29,.068,2.65,.08,wood)
 for(let v of [-1,-.7,.62,1])block(u,y+v,front-s*.3,bw*.86,.08,.08,wood)
 obj(round,u-bw*.48,y,front-s*.58,.15,h/floors,.15,red)
 if(j===0&&i%2===0)lantern(u,y+1.04,front-s*1.05)
 }
 block(x,y+h/floors*.5,front-s*.55,w+.5,.31,1.7,ink)
 block(x,y+h/floors*.5,front-s*1.42,w+.5,.08,.08,warm,gold)
 if(j)for(let i=0;i<w*2;i++)block(x-w/2+i*.5,1+h/floors+.55,front-s*1.17,.085,.92,.09,red)
 if(j)block(x,1+h/floors+1,front-s*1.17,w,.12,.13,red)
 }
 }
 roof(x,1+h,z,w+2,d+2,Math.min(3,w*.18),rich)
 }
 for(let s of [-1,1]){
 for(let i=1;i<geo.banks.length;i++){
 let [x]=geo.banks[i],a=bank(x-2,s),b=bank(x,s)
 const u=x-1,z=(a+b)/2
 block(u,.2,z+s*64,2.02,1.95,128,0x817b70)
 beam([x-2,1.17,a],[x,1.17,b],.35,0xbcb39c)
 beam([x-2,1.92,a],[x,1.92,b],.12,0xab8a68)
 block(u,1.55,z,.18,1,.18,white)
 if(i%3===0){block(u,1.22,z,.29,.16,.28,warm,gold);if(i%9===0)lantern(u,2.31,z,.29)}
 }
 for(let x=-122;x<221;x+=13){
 if(Math.abs(x)<10||(s===1&&x<120&&x>0)||(s===-1&&x>6&&x<120))continue
 const z=(s<0?Math.min:Math.max)(bank(x,s),bank(x-6,s),bank(x+6,s))
 house(x,z+s*9.3,12.6,9,6.8+Math.floor(rnd()*3)*1.7,s,Math.abs(x)<190)
 }
 for(let x=-118;x<227;x+=5+rnd()*7){
 if(Math.abs(x)<8||s===1&&x>12&&x<116)continue
 const z=bank(x,s)+s*(2.4+rnd()),y=4+rnd()*3
 obj(round,x,y/2+1,z,.19,y,.19,0x493321)
 for(let j=0;j<6;j++)obj(leaf,x+rnd()*3-1.5,y+rnd()*2,z+rnd()*2,1.8,1.7,1.8,[0x345a39,0x51682e,0x26593f][j%3])
 }
 }
 for(const [x,z,w,d,id]of geo.houses)if(Math.abs(z)>50&&id!==371535526&&id!==371535525)house(x,z,w,d,6+rnd()*8,Math.sign(z),false)
for(let x=-113;x<210;x+=20){
 if(x>21&&x<103)continue
 for(let s of [-1,1]){
 const z=s*(48+10*rnd())
 house(x,z,17+rnd()*3,11,8+rnd()*6,s,false)
 }
 }
 for(let x of [24,92,120])house(x,x===120?-23:-48,15,10,8,-1)
 // Riverside gate
 for(let j of [-1,0,1]){
 const x=59+j*9.6,h=j?8:11.7,w=j?8.8:12.8
 roof(x,h,-39,w,4.8,1.6)
 block(x,h-1.27,-39,w-.7,2.4,.85,red)
 for(let k=0;k<3;k++)block(x,h-.44-k*.9,-38.52,w-.54,.14,.14,warm,gold)
 for(let a of [-1,1]){
 let u=x+a*(w*.41)
 obj(round,u,h*.5+.6,-39,.41,h,.41,red)
 block(u,1.9,-39,1.65,1.44,1.55,grey)
 lantern(u,h-2.65,-38.25,.52)
 }
 }
 const signCv=document.createElement('canvas');signCv.width=512;signCv.height=128
 const pen=signCv.getContext('2d');pen.fillStyle='#172532';pen.fillRect(0,0,512,128);pen.strokeStyle='#fcd07c';pen.lineWidth=6;pen.strokeRect(4,4,504,120)
 pen.textAlign='center';pen.fillStyle='#ffdc87';pen.font='bold 88px serif';pen.fillText('天 下 文 枢',256,96)
 const signTex=new T.CanvasTexture(signCv);signTex.colorSpace=T.SRGBColorSpace
 const sign=new T.Mesh(new T.PlaneGeometry(7.8,1.95),new T.MeshBasicMaterial({map:signTex}));sign.position.set(59,10.39,-38.29);sc.add(sign)
 for(let i=0;i<72;i++){
 const x=22+i*1.05,z=bank(x,-1)-.8
 block(x,1.33,z,1.1,.28,1.52,white)
 block(x,1.42,z+.68,1.11,.09,.12,warm,gold)
 if(i%6===0){
 block(x,2.7,z,.14,3.3,.14,wood)
 lantern(x,4.26,z,.46)
 }
 }
 house(61,-104,33,11,11,-1)
 house(60,-61,29,12,8,-1)
 for(let j=0;j<3;j++){
 let y=2+j*5,w=12-j*1.9
 block(103,y+1.95,-38,w*.76,4,w*.76,wood)
 for(let side of [-1,1])for(let i=-2;i<=2;i++)block(103+i*w*.14,y+2,-38+side*w*.39,w*.105,2.2,.14,warm,lit)
 roof(103,y+4,-38,w+3,w+3,2.5)
 }
 // 文德桥
 const mid=geo.bridge.reduce((a,b)=>a+b[0]/2,0)
 for(let i=-26;i<=26;i++){
 const y=1.16+3.25*Math.cos(i*.059),x=mid-.073*i
 block(x,y-.46,i,6.6,.9,1.06,0xbeb39c)
 if(Math.abs(i)>11)block(x,(y-1)/2,i,6.4,y,1.04,0x918873)
 for(const s of [-1,1]){
 const xx=x+s*3.22
 block(xx,y+.45,i,.22,1.14,.25,white)
 block(xx,y+1,i,.26,.18,1.13,white)
 block(xx,y-.37,i,.27,.12,1.1,warm,gold)
 if(i%8===0){block(xx,y+1.7,i,.15,1.7,.15,wood);lantern(xx,y+2.55,i,.42)}
 }
 }
for(let i=-12;i<=12;i++){
 const v=1.16+3.25*Math.cos(i*.059)-.7,under=3.3*Math.sqrt(Math.max(0,1-i*i/144))
 const x=mid-i*.073
 block(x,(v+under)/2,i,6.58,Math.max(.1,v-under),1.06,0xa39986)
 for(let k of [-1,1]){
 block(x+3.33*k,v+.4,i,.15,.21,1.12,white)
 if(i<12)beam([x+3.33*k,under,i],[x+3.26*k,3.3*Math.sqrt(Math.max(0,1-(i+1)**2/144)),i+1],.17,warm,gold)
 }
 }
 for(let i=0;i<26;i++){
 let a=i*PI/26,b=(i+1)*PI/26
 beam([3.55-.87*Math.cos(a),.17+3.14*Math.sin(a),12*Math.cos(a)],[3.55-.87*Math.cos(b),.17+3.14*Math.sin(b),12*Math.cos(b)],.21,cream,gold)
 }
 // 照壁彩绘
 block(61,5.9,24,105,9.9,1.6,0xa52b1b)
 roof(61,10.91,24,108,3.8,1.1)
 const painting=document.createElement('canvas');painting.width=2048;painting.height=192
 const c=painting.getContext('2d')
 c.fillStyle='#9f2817';c.fillRect(0,0,2048,192)
 c.strokeStyle='#e29444';c.lineWidth=3;c.strokeRect(10,8,2028,176)
 for(let s of [-1,1]){
 c.save();c.translate(1024,96);c.scale(s,1)
 for(let i=0;i<245;i++){
 let x=60+i*3.55,y=39*Math.sin(x*.022)+10*Math.sin(x*.041),r=16-i*.042
 c.beginPath();c.arc(x,y,r,0,PI*2);c.fillStyle='#f6b342';c.fill();c.strokeStyle='#ac5610';c.lineWidth=1.3;c.stroke()
 if(i%3===0){c.beginPath();c.moveTo(x,y-r);c.lineTo(x+9,y-r-11);c.lineTo(x+8,y-r+6);c.fill()}
 }
 c.fillStyle='#ffcd64';c.beginPath();c.ellipse(60,11,31,17,-.4,0,PI*2);c.fill()
 for(let k=0;k<4;k++){c.beginPath();c.moveTo(57,4);c.quadraticCurveTo(57+k*10,-28,118+k*13,-52);c.strokeStyle='#ffd16e';c.lineWidth=4;c.stroke()}
 c.fillStyle='#4f210c';c.fillRect(48,6,7,7);c.restore()
 }
 for(let s of [-1,1]){
 c.save();c.translate(1024,96);c.scale(s,1)
 for(let i=0;i<6;i++){
 let x=154+i*136,y=39*Math.sin(x*.022)+10*Math.sin(x*.041),dir=i%2?1:-1
 c.lineWidth=6;c.lineCap='round';c.strokeStyle='#fac358'
 for(let j=0;j<4;j++){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+38,y+dir*30,x-10,dir*58);c.lineTo(x-35+j*13,dir*74);c.stroke()}
 }
 for(let i=0;i<23;i++){
 c.strokeStyle='#eb7138';c.lineWidth=2;c.beginPath();c.arc(i*41+45,i%2?64:-65,13,0,5.3);c.stroke()
 }
 c.strokeStyle='#ffe88d';c.lineWidth=3
 for(let j=0;j<3;j++){c.beginPath();c.moveTo(38,16);c.bezierCurveTo(27,51,76,73+j*5,138,57+j*9);c.stroke()}
 c.restore()
 }
 c.fillStyle='#ffe57f';c.beginPath();c.arc(1024,96,20,0,PI*2);c.fill()
 const muralTex=new T.CanvasTexture(painting);muralTex.colorSpace=T.SRGBColorSpace
 const mural=new T.Mesh(new T.PlaneGeometry(102,8.5),new T.MeshBasicMaterial({map:muralTex}));mural.rotation.y=PI;mural.position.set(61,6,23.15);sc.add(mural)
 for(let i=0;i<=20;i++){lantern(11+i*5,2.25,22,.38)}
 finishRoof(sc);flush(sc);glows(sc)
 const boats=[]
 for(let k=0;k<3;k++){
 const hull=new T.Group()
 const hullV=[]
 const rib=(u,s,h)=>[u*6.5,.62*h+.48*u**6,s*(1.2+.38*h)*(1-.84*u**6)]
 for(let j=0;j<36;j++){
 const u=j/18-1,v=(j+1)/18-1
 for(let s of [-1,1]){
 const a=rib(u,s,0),b=rib(u,s,1),q=rib(v,s,0),d=rib(v,s,1)
 hullV.push(...a,...b,...q,...q,...b,...d,...b,...d,...rib(u,-s,1))
 beam(b,d,.078,warm,gold)
 }
 }
 for(const u of [-1,1])hullV.push(...rib(u,-1,0),...rib(u,1,0),...rib(u,1,1),...rib(u,-1,0),...rib(u,1,1),...rib(u,-1,1))
 const hullG=new T.BufferGeometry();hullG.setAttribute('position',new T.Float32BufferAttribute(hullV,3));hullG.computeVertexNormals()
 hull.add(new T.Mesh(hullG,new T.MeshLambertMaterial({color:0x993d20,side:T.DoubleSide})))
 for(let a of [-1,1]){
 for(let i=-4;i<=4;i++)block(4.27*a,1.66,i*.266,.11,1.85,.064,wood)
 for(let j of [.89,1.11,2.16,2.35])block(4.27*a,j,0,.14,.073,2.53,wood)
 for(let j of [-1,1]){
 beam([a*4.4,1.07,j*1.24],[a*6.35,1.44,j*.34],.093,wood)
 block(a*5.4,.95,j*.77,.09,.57,.1,red)
 }
 }
 block(0,.6,0,9,.44,2.92,red)
 block(0,1.6,0,8.4,1.67,2.32,k%2?0xffac56:0xffdb88,lit)
 for(let s of [-1,1]){
 for(let j=-12;j<=12;j++){
 let x=j*.35
 block(x,1.64,s*1.21,j%4?.054:.145,1.99,.13,wood)
 if(j%4===0)lantern(x,2.24,s*1.59,.2)
 }
 for(let y of [.84,1.09,2.1,2.46])block(0,y,s*1.31,8.75,.099,.1,red)
 for(let j of [-1,1])block(j*4.5,1.6,s*1.24,.18,2.06,.18,wood)
 }
 for(const side of [-1,1]){
 block(0,2.5,side*1.83,9.7,.07,.1,warm,gold)
 for(let i=-10;i<=10;i++)block(i*.44,2.45,side*1.64,.09,.18,.35,red)
 for(let sign of [-1,1])lantern(4.77*side,2.22,sign*1.16,.23)
 }
 roof(0,2.63,0,10.4,3.65,.87)
 finishRoof(hull);flush(hull);glows(hull);sc.add(hull);boats.push(hull)
 }
 const uniforms={mirror:{value:rt.texture},time:{value:0},day:{value:0},size:{value:new T.Vector2()},ships:{value:boats.map(()=>new T.Vector4())}}
 const waterMat=new T.ShaderMaterial({uniforms,vertexShader:`varying vec3 wp;
 void main(){vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`uniform sampler2D mirror;uniform float time,day;uniform vec2 size;uniform vec4 ships[3];varying vec3 wp;
 float rand(vec2 p){return fract(sin(dot(p,vec2(12.71,78.23)))*43758.54);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+1.),f.x),f.y);}
 void main(){
 vec2 p=wp.xz,uv=gl_FragCoord.xy/size;
 float t=time,r=noise(p*vec2(1.6,4.)+vec2(-t*.66,t*.34))-.5;
 float b=noise(p*vec2(3.,9.)+vec2(t*.53,-t*.31))-.5;
 float w=sin(p.x*3.+p.y*6.+t*1.5+3.*r)*.24+r+b*.57;
 float foam=0.;
 for(int i=0;i<3;i++){
 vec2 d=p-ships[i].xy;float aft=-dot(d,ships[i].zw);
 float trail=abs(dot(d,vec2(-ships[i].w,ships[i].z)))-1.31-max(aft-4.,0.)*.21;
 float wake=exp(-abs(trail)*2.2)*smoothstep(0.,4.,aft)*(1.-smoothstep(6.,20.,aft));
 foam+=wake*(.41+.36*cos(trail*11.+t*4.)+b*.33);
 w+=wake*sin(trail*9.+t*3.);
 }
 float edge=1.-smoothstep(.6,1.,abs(uv.y*2.-1.));
 vec2 m=vec2(uv.x,1.-uv.y)+vec2(b*.012,w*.062)*edge;
 vec3 col=texture2D(mirror,clamp(m,.001,.999)).rgb;
 col=mix(col,texture2D(mirror,clamp(m+vec2(.002,r*.029),.001,.999)).rgb,.24);
 float fres=pow(1.-clamp(normalize(cameraPosition-wp).y,0.,1.),3.);
 vec3 deep=mix(vec3(.002,.016,.033),vec3(.028,.143,.133),day);
 vec3 finalCol=deep*(.77+.21*w)+col*(.47+.42*fres)*(1.-day*.36)+vec3(.16,.19,.18)*foam;
 gl_FragColor=vec4(finalCol,1.);
 #include <colorspace_fragment>
 }`})
 const plane=new T.Mesh(new T.PlaneGeometry(480,340),waterMat);plane.rotation.x=-PI/2;plane.position.x=44;sc.add(plane)
 sc.fog=new T.FogExp2(0x102039,.0062)
 const moon=new T.Mesh(new T.SphereGeometry(5.1,32,18),new T.MeshBasicMaterial({color:0xffefcc,fog:false}));moon.position.set(266,86,-88);sc.add(moon)
 const shine=new T.Sprite(glowMat);shine.position.copy(moon.position);shine.scale.setScalar(55);sc.add(shine)
 const sky=new T.Mesh(new T.SphereGeometry(475,32,18),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,vertexShader:`varying float yy;void main(){yy=position.y/475.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float day;varying float yy;void main(){
 float h=pow(clamp(abs(yy)*1.9,0.,1.),.56);vec3 tint=mix(mix(vec3(.116,.18,.274),vec3(.008,.018,.058),h),mix(vec3(.95,.88,.75),vec3(.25,.56,.84),h),day);
 gl_FragColor=vec4(tint,1.);}`}))
 sc.add(sky)
 lightQ=()=>{
 moon.visible=shine.visible=night;uniforms.day.value=night?0:1;keys[4].textContent=night?'切换日景':'切换夜景'
 hemi.intensity=night?.84:1.83;sun.intensity=night?.54:2.05
 sc.fog.color.set(night?0x152439:0xc5d6dc)
 glowMat.opacity=night?.8:.09;lit.color.set(night?0xffffff:0x9f8873)
 gold.color.set(night?0xffe5bd:0x86786b)
 }
 resizeQ=()=>{
 const w=innerWidth,h=innerHeight;gl.setPixelRatio(Math.min(devicePixelRatio,1.35,Math.sqrt(1760000/(w*h))))
 gl.setSize(w,h,false);gl.getDrawingBufferSize(uniforms.size.value)
 const scale=Math.min(1,900/w)
 rt.setSize(Math.round(w*scale),Math.round(h*scale))
 cam.aspect=w/h;cam.fov=w<h?70:53;cam.updateProjectionMatrix()
 }
 addEventListener('resize',()=>{if(opened)resizeQ()})
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]}
 cv.onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.005;pitch=clamp(drag[3]+(e.clientY-drag[1])*.003,-.26,.4)}}
 cv.onpointerup=cv.onpointercancel=()=>drag=null
 cv.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.001),.52,1.45)}
 const target=new T.Vector3(),dir=new T.Vector3()
 renderQ=()=>{
 boats.forEach((boat,k)=>{
 let phase=clock*.037+[1.98,3.55,5.77][k],x=57+37*Math.cos(phase),z=-6+12*Math.sin(phase)
 let angle=Math.atan2(-12*Math.cos(phase),-37*Math.sin(phase))
 boat.position.set(x,.035*Math.sin(clock*1.9+k),z);boat.rotation.set(.024*Math.sin(clock*1.2+k),angle,.009*Math.sin(clock*1.44),'YXZ')
 uniforms.ships.value[k].set(x,z,Math.cos(angle),-Math.sin(angle))
 })
 uniforms.time.value=clock
 const [x,y,z,u,v,w]=[[23,5.8,14,80,5,-16],[31,4,-21,0,3.5,-7],[57,4,-30,57,5,23],[32,68,65,56,0,-10]][idx]
 cam.position.set(x,y,z);target.set(u,v,w)
 dir.copy(target).sub(cam.position).normalize().applyAxisAngle(new T.Vector3(0,1,0),yaw)
 dir.y+=pitch;target.copy(cam.position).add(dir)
 cam.zoom=1/zoom;cam.updateProjectionMatrix();cam.lookAt(target)
 mirror.copy(cam);mirror.position.y=-cam.position.y;mirror.lookAt(target.x,-target.y,target.z)
 plane.visible=false;gl.setRenderTarget(rt);gl.render(sc,mirror);plane.visible=true
 gl.setRenderTarget(null);gl.render(sc,cam)
 }
}
})()
