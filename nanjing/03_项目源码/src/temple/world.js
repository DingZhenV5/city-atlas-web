const $=id=>document.getElementById(id),S=$('scene'),ren=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'}),C=ren.domElement
S.prepend(C);ren.setPixelRatio(Math.min(1.75,devicePixelRatio));ren.localClippingEnabled=true
const scene=new T.Scene,cam=new T.PerspectiveCamera(32,1,1,950)
scene.fog=new T.FogExp2(0xe7d5b8,.00145)
const sun=new T.DirectionalLight(0xffe0a8,2.45),fill=new T.HemisphereLight(0xfffaff,0xc7a58c,1.73),rim=new T.DirectionalLight(0xffc783,2.3)
sun.position.set(70,112,52);rim.position.set(-78,68,-105);scene.add(sun,fill,rim)
const old=buildTower(false),now=buildTower(true)
scene.add(old.root,now.root)
let texture=document.createElement('canvas');texture.width=512;texture.height=256
let ctx=texture.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,256)
for(let [p,c]of [[0,'#6587ab'],[.42,'#ccedf4'],[.51,'#fff1cd'],[.52,'#657773'],[1,'#242e32']])grad.addColorStop(p,c)
ctx.fillStyle=grad;ctx.fillRect(0,0,512,256);ctx.fillStyle='#fff';ctx.fillRect(50,36,62,84)
let reflection=new T.CanvasTexture(texture);reflection.mapping=T.EquirectangularReflectionMapping;reflection.colorSpace=T.SRGBColorSpace
scene.environment=reflection;ceramic.envMapIntensity=.34;metal.envMapIntensity=.56;glass.envMapIntensity=.48
const terrain=new T.Group;scene.add(terrain)
function plaza(){
 cyl(-5,4,23,0x756958,22,0,0,8)
 for(let i=0;i<8;i++){basis(i*A)
 for(let j=0;j<6;j++)box(0,-1.57+j*.215,16-j*.31,12,.25,3,stone)
 for(let s of [-1,1]){
 for(let j=0;j<9;j++){let x=s*(3.2+j*.39);box(x,.39,14,.14,1.2,.16,stone);cyl(.82,.32,.15,ivory,.04,x,14,6)}
 for(let h of [.06,.76])box(s*4.7,h,14,3.4,.14,.19,ivory)
 }}
 basis();cyl(-2.8,2.68,15,stone,15,0,0,8)
 for(let i=0;i<6;i++)cyl(-1.44+i*.24,.24,13.4-i*.37,i%2?stone:0x978778,13.4-i*.37,0,0,8)
 cyl(-6.8,4,74,0x4e635a,74,0,0,64)
 for(let j=-9;j<10;j++)for(let k=-9;k<10;k++)if(Math.hypot(j,k)<10)box(4*j,-2.72,4*k,3.97,.22,3.97,mix(stone,.72+rng()*.22))
 for(let i=0;i<4;i++){
 basis(i*pi/2)
 for(let s of [-1,1])for(let j=0;j<4;j++){
 let x=4.8*s,z=20+j*6
 cyl(-2.58,1.7,.26,stone,.19,x,z,8);box(x,-.56,z,.85,.82,.85,lemon);cyl(-.12,.38,.84,ink,.08,x,z,8)
 }
 }
 basis();return batch(earth)
}
terrain.add(plaza())
const halls=buildTemple(true);scene.add(halls)
for(let j=0;j<8;j++){basis(j*A);box(0,-1.1,24,20,3.3,16,0x485d5e)
 for(let k=-14;k<=14;k++)box(k*.65,.62,24,.59,.15,16,k%2?0x666f6d:0x757e7d)
 for(let k=-9;k<=9;k++)box(k,-1.2,32,.07,3,.18,steel)}
let museum=batch(earth);terrain.add(museum)
basis()
for(let j=0;j<235;j++){
 let a=rng()*pi*2,r=29+43*rng(),x=sin(a)*r,z=cos(a)*r
 if(Math.min(Math.abs(x),Math.abs(z))<6||Math.abs(Math.max(Math.abs(x),Math.abs(z))-43)<4)continue
 let h=3+5*rng(),c=[0x365947,0x49694f,0x284a42,0x778251,0x945637][j%5]
 cyl(-3,h*.76,.22,dark,.12,x,z,5)
 for(let u=0;u<6;u++){
 let dx=x+(rng()-.5)*h*.57,dz=z+(rng()-.5)*h*.57,dy=h*.64-3+rng()*h*.26,R=h*(.15+rng()*.11)
 cyl(dy-R*.6,R*.68,R*.46,mix(c,.6),R,dx,dz,6);cyl(dy+.08*R,R,R,mix(c,.7+rng()*.63),.22,dx,dz,6)}
}
terrain.add(batch(earth))
function alphaMap(){let e=document.createElement('canvas');e.width=e.height=128;let c=e.getContext('2d'),gr=c.createRadialGradient(64,64,0,64,64,64);for(let [n,a] of [[0,1],[.42,.53],[1,0]])gr.addColorStop(n,'rgba(255,255,255,'+a+')');c.fillStyle=gr;c.fillRect(0,0,128,128);return new T.CanvasTexture(e)}
const puff=alphaMap()
let shadow=new T.Mesh(new T.PlaneGeometry(41,43),new T.MeshBasicMaterial({map:puff,transparent:true,depthWrite:false,color:0x211a13,opacity:.83}));shadow.rotation.x=-pi/2;shadow.position.y=.03;terrain.add(shadow)
let dust=[]
for(let j=0;j<55;j++){
 let o=new T.Sprite(new T.SpriteMaterial({map:puff,color:j%2?0xb39373:0x836955,depthWrite:false,transparent:true}))
 scene.add(o);dust.push({o,a:rng()*pi*2,d:rng(),h:rng()})
}
let blocks=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.89}),580),mover=new T.Object3D
scene.add(blocks);blocks.frustumCulled=false
const fall=Array.from({length:blocks.count},(_,i)=>{blocks.setColorAt(i,col([jade,gold,ivory,stone,red,dark][i%6]));return {a:pi*2*rng(),y:rng()*64+3,d:rng(),r:8+10*rng(),w:.18+rng()*.86}})
function debris(t){
 blocks.visible=t>17&&t<25
 if(blocks.visible)fall.forEach(({a,y,d,r,w},i)=>{
 let q=Math.max(0,t-17-d*1.6),end=Math.sqrt((y-.42)/7.5),l=Math.min(1,q/end),b=clamp(q-end,0,.45)
 let h=y-7.5*Math.min(q,end)**2+2.9*b*(.45-b)
 mover.position.set((6+r*l+1.6*b)*sin(a),h,(6+r*l+1.6*b)*cos(a));mover.rotation.set(l*10+d*6,b+4*a,l*6+a)
 mover.scale.set(w,w*.58,w*.78).multiplyScalar(ease(q*6)*(1-ease((t-23)/2)));mover.updateMatrix();blocks.setMatrixAt(i,mover.matrix)
 });blocks.instanceMatrix.needsUpdate=true
 for(let {o,a,d,h}of dust){
 let p=(t-17.75-2.1*d)/4.3;o.visible=p>0&&p<1;if(!o.visible)continue
 let r=5+20*p,size=8+p*24;o.position.set(sin(a)*r,1+h*(6+p*14),cos(a)*r);o.scale.set(size,size*.86,1);o.material.opacity=sin(pi*p)*.5
 }
}
let scaffold=[]
for(let i=0;i<8;i++){
 basis(i*A)
 for(let u of [-4.8,0,4.8])box(u,3.35,12,.1,6.7,.11,brass)
 for(let q of [.5,3.2,6.2])box(0,q,12,10,.1,.12,oak)
 for(let s of [-1,1])rod([s*4.8,.3,12],[-s*4.8,6.3,12],.053,brass)
}
let frame=batch(earth)
for(let j=0;j<9;j++){let o=frame.clone();o.position.y=j*6.65*old.root.scale.y;scene.add(o);scaffold.push(o)}
const pit=new T.Group;scene.add(pit)
for(let i=0;i<15;i++){
 let h=i*.45-6.74
 let mat=new T.MeshStandardMaterial({color:[0x996346,0xba8053,0x925839,0xb37552,0x88523c][i%5],side:T.DoubleSide})
 let path=new T.Shape;path.absarc(0,0,5.2,0,pi,false);path.absarc(0,0,1.1,pi,0,true);path.closePath()
 let m=new T.Mesh(new T.ExtrudeGeometry(path,{depth:.447,bevelEnabled:false,curveSegments:44}),mat);m.rotation.x=-pi/2;m.position.y=h;pit.add(m)
 for(let j=0;j<14;j++){basis(pi/2+(j+.5)*pi/14);box(0,h+.22,1.124,.239,.425,.087,mix(0x605548,.75+rng()*.35))}
}
basis();cyl(-6.81,.08,1.08,gold,1.08,0,0,50);rod([1.48,0,.13],[1.48,-6.74,.13],.018,lemon)
for(let j=0;j<=14;j++)box(1.48,-6.74*j/14,.13,j%7?.12:.5,.025,.03,lemon)
pit.add(batch(earth))

// Shadows follow the active geometry and sun direction.
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
sun.shadow.normalBias=.046;sun.shadow.bias=-.00016
sun.position.set(74,155,52)
sun.target.position.set(0,32,0);scene.add(sun.target)
Object.assign(sun.shadow.camera,{left:-172,right:172,top:172,bottom:-172,near:1,far:390})
sun.shadow.camera.updateProjectionMatrix()
for(let root of [old.root,now.root,terrain,pit,halls])root.traverse(o=>{
 if(o.isMesh&&!o.material.transparent){o.receiveShadow=true;o.castShadow=true}
})
ceramic.clipShadows=true;old.peak.material.clipShadows=true
ren.shadowMap.autoUpdate=false
let shadowState=''

basis()
cyl(-.67,.67,12.6,stone,12.4,0,0,8)
cyl(-1.04,.37,13.1,brass,13,0,0,8)
const baseLeft=batch(earth),baseRight=baseLeft.clone()
scene.add(baseLeft,baseRight)

const atlas=['DATAglaze','DATAsurface','DATAnormal']
const baked=atlas.map((src,i)=>{
 let texture=new T.TextureLoader().load('data:image/png;base64,'+src,()=>{draw()})
 texture.flipY=false;texture.anisotropy=Math.min(6,ren.capabilities.getMaxAnisotropy())
 if(i===0)texture.colorSpace=T.SRGBColorSpace
 return texture
})
for(let m of [ceramic,templeMat]){
 m.map=baked[0];m.normalMap=baked[2];m.normalScale.set(.78,.78);m.roughnessMap=m.metalnessMap=baked[1];m.envMapIntensity=.63
}

// Batch repeated foliage into five instanced draws on the web. The GLB keeps individual locations.
let treeSets=new Map()
for(let m of halls.children.slice())if(m.name==='庭树'){
 if(!treeSets.has(m.geometry))treeSets.set(m.geometry,[])
 m.updateMatrix();treeSets.get(m.geometry).push(m.matrix.clone());halls.remove(m)
}
for(let [geometry,matrices] of treeSets){
 let trees=new T.InstancedMesh(geometry,earth,matrices.length)
 matrices.forEach((m,i)=>trees.setMatrixAt(i,m));trees.castShadow=trees.receiveShadow=true;halls.add(trees)
}
const foot=new T.MeshBasicMaterial({map:puff,transparent:true,opacity:.62,color:0x382e19,depthWrite:false})
for(let host of halls.children.slice()){
 if(!host.isMesh||host.isInstancedMesh||host.material!==templeMat||host.name.includes('廊')||host.name.includes('桥'))continue
 let base=new T.Mesh(new T.PlaneGeometry(1,1),foot)
 let ext=new T.Box3().setFromObject(host).getSize(vec())
 base.rotation.x=-pi/2;base.scale.set(ext.x*1.95,ext.z*1.93,1)
 base.position.set(host.position.x,-2.46,host.position.z);halls.add(base)
}
