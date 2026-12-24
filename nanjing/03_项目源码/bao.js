// One model for the main map. The full historical player is lazy-loaded separately.
let preferMing=true,baoFailed=false,litAt=null,lamps
document.body.insertAdjacentHTML('beforeend',`<div class="glass" id="baoBar" hidden>
<span id="baoLabel"></span><button id="baoEra"></button><button id="baoSun">燃灯</button><button id="baoStory">历史演变</button><button id="baoWalk">入寺漫游</button></div>`)
const baoBar=$('baoBar')
function baoPose(){
 go({x:-.219,z:3.193,lift:.041,dist:mobile?.283:.247,angle:-1.16,pitch:.32},1050)
}
function loadMing(){
 if(modelLoaded||loadingModel||baoFailed)return
 loadingModel=true
 const el=document.createElement('script');el.src='./tiles/temple.js'
 el.onload=()=>el.remove()
 el.onerror=()=>{loadingModel=false;baoFailed=true;dirty=1;el.remove()}
 document.head.append(el)
}
function makeLamps(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
 for(const [i,v] of [[0,'#fffbe6'],[.16,'#ffdf8f'],[.33,'#ff912bc0'],[1,'#ff640000']])g.addColorStop(i,v)
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
 const tex=new T.CanvasTexture(canvas)
 lamps=[]
 // Same eight faces and two lamps per face as the original 一塔三时 scene.
 for(let j=0;j<9;j++){
  const pts=[],f=8.25-j*.42
  for(let k=0;k<8;k++)for(const s of [-1,1]){
   const a=k*Math.PI/4,x=s*f*.252,z=f+.99
   pts.push(x*Math.cos(a)+z*Math.sin(a),(j*6.65+4.21)*78/74.1,z*Math.cos(a)-x*Math.sin(a))
  }
  if(j===0){
   for(const sign of [-1,1]){
    for(const v of [-62,-54,-23,67,73,100,108,113,129,134])pts.push(sign*4.28,1.5,v)
    for(const [z,w,d,h,n] of [[145,24,11,6.6,5],[87,28.2,17.6,9.24,5],[42.62,53.1,36.23,11.108,9],[-38,22,16,9.24,3],[-78,31,15,8.58,5]])
     for(let k=0;k<n;k++)pts.push((k-(n-1)/2)*(w-1.6)/n,h-3,z+sign*(d/2+.36))
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  const row=new T.Points(geo,new T.PointsMaterial({map:tex,size:.0044,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  historic.add(row);lamps.push(row)
 }
}
function eraFrame(){
 const near=build&&!lab.mode&&!planar&&mode==='poi'&&view.dist<3.8&&Math.hypot(view.x+.2063,view.z-3.1928)<view.dist*1.28+.19
 if(near&&preferMing)loadMing()
 const active=near&&preferMing&&modelLoaded
 historic.visible=oldTemple=active
 U.ancient.value=+active
 if(active){
  landmarks[2].visible=false
  if(landmarks[2].userData.shadow)landmarks[2].userData.shadow.visible=false
  historic.rotation.y=-Math.PI/2;historic.scale.set(.001,.001,.001)
  historic.position.set(-.2063,alt(-.2063,3.1928)*exag+.006,3.1928)
  if(!lamps)makeLamps()
  for(const obj of historic.children)if(obj.material?.isMeshStandardMaterial)obj.material.color.setScalar(.32+.68*white)
  if(white<.95&&litAt===null)litAt=performance.now()
  if(white>=.95)litAt=null
  const progress=reduce?12:(performance.now()-litAt)/155
  lamps.forEach((row,j)=>{row.material.opacity=(1-white)*clamp(progress-j,0,1);row.visible=row.material.opacity>0})
  if(litAt!==null&&progress<11)dirty=1
 }
 const show=near&&view.dist<.98&&Math.hypot(view.x+.2063,view.z-3.1928)<.32
 baoBar.hidden=!show
 if(show){
  const write=(id,val)=>{if($(id).textContent!==val)$(id).textContent=val}
  write('baoLabel',active?'明代复原示意':loadingModel?'载入塔院…':'现代保护塔')
  write('baoEra',active?'看现代':baoFailed?'重试':'看明代')
  write('baoSun',hour===21?'日景':active?'燃灯':'夜景')
 }
}
$('baoEra').onclick=()=>{preferMing=baoFailed||!preferMing;baoFailed=false;dirty=1}
$('baoSun').onclick=()=>$('times').querySelectorAll('button')[hour===21?1:2].click()
$('eraBtn').onclick=()=>{preferMing=true;baoFailed=false;stop();setScene(6)}
function openBao(action){
 stop()
 const frame=$('inside')
 $('temple').hidden=false
 frame.onload=()=>{
  const doc=frame.contentDocument
  if(!doc?.getElementById('walk'))return
  frame.onload=null
  if(action)doc.getElementById(action).click()
  frame.contentWindow.focus()
 }
 const show=t=>{window.towerPage=t;if(!$('temple').hidden)frame.srcdoc=new TextDecoder().decode(unpack(t))}
 if(window.towerPage)return show(window.towerPage)
 window.showTempleNJ=show
 const el=document.createElement('script');el.src='assets/temple.js'
 el.onerror=()=>{$('leave').click();tip('塔院资源加载失败，请检查网络或离线资源')}
 document.head.append(el)
}
$('baoStory').onclick=()=>openBao('replay')
$('baoWalk').onclick=()=>openBao('walk')
