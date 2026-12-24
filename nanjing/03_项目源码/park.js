const parkData=PARK_SOURCE,parkState={active:false,pose:null,trees:null,key:'',focus:-1}
function parkSurface(){
 const cv=document.createElement('canvas'),w=mobile?1024:2048
 cv.width=cv.height=w
 const c=cv.getContext('2d');c.scale(w/3200,w/3200);c.translate(0,5500)
 const draw=a=>{c.moveTo(...a[0]);for(let j=1;j<a.length;j++)c.lineTo(...a[j])}
 c.beginPath();parkData.park.forEach(draw);c.fillStyle='#000';c.fill('evenodd')
 c.beginPath();parkData.lake.forEach(draw);c.fillStyle='#ffff00';c.fill('evenodd')
 c.lineJoin='round';c.lineCap='round';c.strokeStyle='#ff0000';c.lineWidth=19;c.stroke()
 c.beginPath();parkData.lake.forEach(draw);c.fillStyle='#ffff00';c.fill('evenodd')
 c.lineWidth=6;c.strokeStyle='#ff0000';c.stroke()
 c.beginPath();parkData.islands.forEach(a=>draw(a[3]));c.fillStyle='#000';c.fill('evenodd')
 for(const [bridge,name,line] of parkData.paths){c.beginPath();draw(line);c.strokeStyle='#0000ff';c.lineWidth=bridge?9:5;c.stroke()}
 const texture=new T.CanvasTexture(cv);texture.flipY=false
 U.xuanLake={value:texture}
 parkState.mask=cv
}
parkSurface()
function forestLake(){
 const w=parkState.mask.width,pixels=parkState.mask.getContext('2d').getImageData(0,0,w,w).data
 let seed=7223
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const points=[]
 for(let j=0;j<(mobile?32000:66000);j++){
 const x=random()*3.2,z=random()*3.2-5.5
 const k=4*(Math.floor(x*w/3.2)+Math.floor((z+5.5)*w/3.2)*w)
 if(pixels[k+3]<240||pixels[k]>15||pixels[k+2]>10||Math.sin(x*105)*Math.cos(z*80)<-.47)continue
 points.push([x,z])
 }
 const mesh=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({flatShading:true}),points.length)
 const ob=new T.Object3D()
 points.forEach(([x,z],i)=>{
 const r=.004+random()*.005
 ob.position.set(x,alt(x,z)*exag+r*.68,z);ob.scale.set(r,r*(.9+random()*.83),r);ob.rotation.y=random()*6
 ob.updateMatrix();mesh.setMatrixAt(i,ob.matrix)
 mesh.setColorAt(i,new T.Color().setHSL(.225+random()*.107,.26+random()*.29,.21+random()*.20))
 })
 mesh.frustumCulled=false;scene.add(mesh);parkState.trees=mesh;parkState.gain=exag
}
function parkBridges(){
 const mats=[new T.MeshLambertMaterial({color:0xe6cc9d}),new T.MeshLambertMaterial({color:0x984b2e}),new T.MeshBasicMaterial({color:0xffca73})]
 const batches=[[],[],[]],obj=new T.Object3D()
 function put(i,x,y,z,w,h,l,a){
  obj.position.set(x/1000,y/1000,z/1000);obj.scale.set(w/1000,h/1000,l/1000);obj.rotation.set(0,a,0);obj.updateMatrix()
  batches[i].push(obj.matrix.clone())
 }
 const group=new T.Group()
 for(const [bridge,name,line] of parkData.paths){
  if(!bridge)continue
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[X,Z]=line[i],dx=X-x,dz=Z-z,l=Math.hypot(dx,dz)
   if(l<1)continue
   const a=Math.atan2(dx,dz),w=name==='栈道'?3.6:6.2,steps=Math.ceil(l/8)
   for(let j=0;j<steps;j++){
    const u=(j+.5)/steps,px=x+u*dx,pz=z+u*dz
    const y=alt(px*.001,pz*.001)*1000*exag+1.4+Math.sin(u*Math.PI)*Math.min(l*.025,1.7)
    put(0,px,y-1.1,pz,w,2.2,l/steps+.25,a)
    for(const s of [-1,1]){
     const bx=px+s*dz/l*w*.45,bz=pz-s*dx/l*w*.45
     put(1,bx,y+.53,bz,.39,1.06,l/steps+.22,a)
     put(1,bx,y+.74,bz,.64,1.52,.64,a)
     if(j%2===0)put(2,bx,y+1.7,bz,.86,.66,.86,a)
    }
   }
  }
 }
 batches.forEach((list,i)=>{
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),mats[i],list.length)
  list.forEach((m,j)=>mesh.setMatrixAt(j,m));mesh.frustumCulled=false;group.add(mesh)
 })
 scene.add(group);parkState.bridges=group
}

function lakeFrame(){
 const s=parkState,show=U.naturalNJ.value&&view.dist<(s.active?13:7)&&Math.hypot(view.x-1.33,view.z+3.83)<4&&$('trees').checked
 if(show&&s.trees&&s.gain!==exag){scene.remove(s.trees);s.trees.geometry.dispose();s.trees.material.dispose();s.trees.dispose?.();s.trees=null}
 if(show&&!s.trees)forestLake()
 if(s.trees){s.trees.visible=!!show;s.trees.material.color.setScalar(.16+.84*U.sun.value)}
 const visible=U.naturalNJ.value&&view.dist<6.5&&Math.hypot(view.x-1.33,view.z+3.83)<4&&road
 if(s.bridges&&s.bridgeGain!==exag){scene.remove(s.bridges);for(const m of s.bridges.children){m.geometry.dispose();m.material.dispose();m.dispose?.()}s.bridges=null}
 if(visible&&!s.bridges){parkBridges();s.bridgeGain=exag}
 if(s.bridges){
 s.bridges.visible=!!visible;s.bridges.children[2].visible=U.sun.value<.56
 }
}
document.body.insertAdjacentHTML('beforeend','<div id="parkLabels"></div><div id="parkDock"><strong>玄武湖</strong><button>五洲全景</button><button>湖畔远眺</button><button>昼夜</button><button>景点详情</button><button>返回地图</button></div>')
const parkButtons=[...$('parkDock').querySelectorAll('button')]
const parkSites=[...parkData.islands.map(a=>a.slice(0,3)),...['P071','P143','P136'].map((id,i)=>[['玄武门','解放门','情侣园'][i],...byId[id].p.map(v=>v*1000),id])]
const lakeTags=parkSites.map(([n,x,z,id],i)=>{
 const el=document.createElement('button');el.textContent=n;if(id)el.className='gate';$('parkLabels').append(el)
 el.onclick=()=>{if(id){exitLake(false);choose(byId[id]);return}lakePose(i)}
 return el
})
function parkInk(){
 const ratio=scale2D(),km=[.02,.05,.1,.2,.5,1,2,5,10,20,50].find(x=>x*ratio>(mobile?36:53))||50
 $('unit').textContent=km<1?Math.round(km*1000)+' m':km+' km';$('bar').style.width=km*ratio+'px'
 const used=[]
 for(const b of lakeTags)b.hidden=true
 const order=lakeTags.map((_,i)=>i).sort((a,b)=>+(b===parkState.focus)- +(a===parkState.focus))
 for(const i of order){
 const b=lakeTags[i],[n,x,z]=parkSites[i],[u,v]=project(x/1000,z/1000,.014)
 if(parkState.focus===-2||u<2||u>W-2||v<30||v>H-70)continue
 const wide=mobile?60:80
 let dx=0,dy=-26
 if(n==='环洲')dx=-35
 if(n==='樱洲'){dx=34;dy=5}
 if(n==='玄武门'){dx=-26;dy=30}
 if(n==='梁洲')dy=-38
 if(n==='解放门')dx=20
 const offsets=[[dx,dy],[0,-28],[42,25],[-46,34],[0,53],[63,-49],[-51,-55],[0,-80]]
 for(const [a,c] of offsets){
 const l=clamp(u+a,wide/2+5,W-wide/2-5),t=v+c
 if(t<58||t>H-(mobile?132:105)||used.some(([q,r])=>Math.abs(q-l)<wide&&Math.abs(r-t)<(mobile?33:39)))continue
 used.push([l,t]);b.hidden=false;b.style.left=l+'px';b.style.top=t+14+'px';b.classList.toggle('active',parkState.focus===i)
 C.save();C.beginPath();C.moveTo(l,t);C.lineTo(u,v);C.lineWidth=1.15;C.strokeStyle='#fff2c7';C.stroke();C.fillStyle='#ffdf92';C.beginPath();C.arc(u,v,2.8,0,2*Math.PI);C.fill();C.restore();break
 }
 }
}
function lakePose(i=-1){
 parkState.focus=i
 parkButtons[0].classList.toggle('active',i===-1);parkButtons[1].classList.toggle('active',i===-2)
 if(i===-2){hour=17.12;parkButtons[2].textContent='夜景';update();go({x:-.145,z:-2.62,lift:.135,dist:2.48,pitch:.145,angle:2.17},980);return}
 if(i<0)go({x:1.39,z:-3.82,dist:Math.max(5.55,4.85*H/W),pitch:1.16,angle:0},850)
 else{const [,x,z]=parkSites[i];go({x:x/1000,z:z/1000,dist:mobile?2.15:1.36,pitch:.74,angle:-.34},760)}
}
function enterLake(){
 if(!R||parkState.active)return
 parkState.pose={...view};parkState.plan=planar;parkState.hour=hour;parkState.natural=naturalSwitch.checked;parkState.slot=slot;parkState.settings={water,road,build,inspectGround,focusModel,trial:U.trial.value}
 stop();close();if(planar)setPlan(false)
 if(!$('cb').querySelector('section').hidden)$('cbFold').click()
 selected=null;mode='poi';slot=-1;water=road=true;inspectGround=false;cbSet(1);naturalSwitch.checked=true;markersNJ()
 parkState.active=true;parkButtons[2].textContent=hour>=19?'日景':'夜景';document.body.classList.add('inLake');update();lakePose()
}
function exitLake(back=true){
 const s=parkState;if(!s.active)return
 s.active=false;document.body.classList.remove('inLake');hour=s.hour;naturalSwitch.checked=s.natural;slot=s.slot;water=s.settings.water;road=s.settings.road;build=s.settings.build;inspectGround=s.settings.inspectGround;focusModel=s.settings.focusModel;cbSet(s.settings.trial)
 if(s.plan)setPlan(true)
 update();if(back)go(s.pose)
}
$('lakeBtn').onclick=enterLake
parkButtons[0].onclick=()=>lakePose()
parkButtons[1].onclick=()=>lakePose(-2)
parkButtons[2].onclick=()=>{hour=hour>=19?15:20;parkButtons[2].textContent=hour>=19?'日景':'夜景';update();dirty=1}
parkButtons[3].onclick=()=>{exitLake(false);choose(byId.P011)}
parkButtons[4].onclick=()=>exitLake()
document.addEventListener('keydown',ev=>{if(parkState.active&&ev.key==='/'){exitLake(false);return}if(parkState.active&&ev.key==='Escape'){ev.stopImmediatePropagation();exitLake()}},true)
if(R){
 const b=document.createElement('button');b.id='parkEntry';b.innerHTML='<svg viewBox="0 0 48 29"><path d="M3 22Q10 18 17 22T31 22T45 22M6 16H42M14 16V9H34V16M10 9Q19 8 24 2Q29 8 38 9Z"/></svg>玄武湖'
 b.onclick=e=>{e.stopPropagation();enterLake()};$('scenes').insertBefore(b,$('scenes').children[3])
}
