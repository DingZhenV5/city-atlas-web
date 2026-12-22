const stages=[
[0,5,'营建','1412','永乐十年 · 1412','敕建报恩','明成祖下令营建大报恩寺。沿着脚手架向上看，八面塔身逐层升起，彩釉屋檐依次合拢。','八面 · 九层'],
[11,13,'落成','明代','明代 · 琉璃宝塔','九级流光','白瓷砖铺满塔身，拱门镶嵌五色琉璃。檐角垂铃，塔刹上九重相轮层层收小，八条铁索连向檐端。','塔高约 78 米'],
[17,19,'损毁','1856','咸丰六年 · 1856','毁于战火','琉璃塔毁于战火，地上高塔从南京城南消失。此处以构件坠落表现损毁，史料无法确定具体倒塌顺序。','从塔刹到残砖'],
[25,28,'考古','2008','遗址发掘 · 2008','塔下见宋','考古人员在明代塔基下发现宋代长干寺地宫。剖面中央的圆井揭示了同一处塔址之下更早的历史。','深 6.74 米 · 径约 2.2 米'],
[31,36,'新建','保护工程','遗址保护 · 新塔营造','钢骨成塔','为保护塔基和地下遗存，新塔采用钢结构和玻璃。先观察逐层接合的钢架，再看玻璃围护如何勾勒塔身。','钢结构 · 超白玻璃'],
[42,45,'重光','2015','遗址公园开放 · 2015','古址重光','新塔延续了九层八面的轮廓。沿着玻璃翼片向上看，通透的立面和层间挑台让古塔的节奏重新出现在城南。','塔高 93.157 米']]
const both=[0,0,'','','建筑对读 · 同一比例','两塔对望','左侧是明代琉璃塔，右侧是现代保护塔。以塔基齐平对读，观察两座塔的收分、出檐与竖向轮廓。','约 78 米　/　93.157 米']
let t=13,running=false,first=true,mode='full',yaw=0,tilt=0,zoom=1,stamp=0,last=-1,btns=[],raf=0
let rate=1
let slider=$('time'),play=$('play')
function mountains(){
 let ctx=$('mount').getContext('2d')
 for(let k=0;k<6;k++){
 ctx.fillStyle=['#78959725','#73939242','#7c968666','#59777588','#436361bb','#243e42'][k]
 ctx.beginPath();ctx.moveTo(0,900)
 for(let i=0;i<=1800;i+=2){
 let x=i+k*480;ctx.lineTo(i,545+k*59+sin(.009*x)*35+cos(.012*x)*19+sin(.032*x)*7+cos(.071*x)*4+rng()*3)}
 ctx.lineTo(1800,900);ctx.fill()
 }
}
mountains()
let cut=new T.Plane(vec(0,-1,0),100),floor=new T.Plane(vec(0,1,0),.1)
ceramic.clippingPlanes=[cut,floor]
old.peak.material=metal.clone();old.peak.material.clippingPlanes=[cut,floor]
function size(){
 let w=S.clientWidth,h=S.clientHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();draw()
}
let plain=false
$('light').oninput=()=>{$('light').style.setProperty('--p',((+$('light').value+95)/1.9)+'%');draw()}
$('plain').onclick=()=>{plain=!plain;draw()}
let site=-1
const pins=axis.map(([name],j)=>{
 let b=document.createElement('button');b.textContent=name;b.onclick=()=>go(j);$('marks').append(b);return b
})
function go(j){site=j;reset();mode='court';first=true;t=13;pause();draw()}
$('overview').onclick=()=>go(-1)
$('prev').onclick=()=>go(site<1?axis.length-1:site-1)
$('next').onclick=()=>go((site+1)%axis.length)
function draw(){
 let lamps=t>=11&&t<17&&mode!=='compare'&&mode!=='glaze'
 let court=mode==='court',glaze=mode==='glaze',tx=0,tz=0
 $('raking').hidden=!glaze
 let display=glaze&&plain
 if(!!ceramic.map===display){
 ceramic.map=display?null:baked[0];ceramic.normalMap=display?null:baked[2]
 ceramic.roughnessMap=ceramic.metalnessMap=display?null:baked[1]
 ceramic.roughness=display?.36:1;ceramic.metalness=display?.04:1
 ceramic.needsUpdate=true
 }
 $('plain').textContent=display?'开贴图':'关贴图'
 let lightAngle=+$('light').value*pi/180
 if(glaze)sun.position.set(159*sin(lightAngle),78,159*cos(lightAngle))
 else sun.position.set(74,155,52)
 let compare=mode==='compare',u=compare?14:t,i=stages.filter(a=>t>=a[0]).length-1,exc=i===3&&!compare,modern=t>=31&&!compare
 pit.visible=exc;terrain.visible=modern;halls.visible=u<25&&!compare;museum.visible=modern
 old.root.visible=compare||t<22.5;now.root.visible=compare||modern
 cut.constant=clamp(u/11)*79
 for(let j=0;j<9;j++){
 let g=old.layers[j][0]
 g.visible=u>=j*.96
 scaffold[j].visible=u>=j*.88&&u<9.2+j*.20
 for(let k=0;k<4;k++){
 let m=g.children[k],s=Math.max(0,u-17-(8-j)*.13-k*.2),a=k*pi/2+A/2
 m.position.set(sin(a)*s*2.5,-7*s*s,cos(a)*s*2.5)
 m.rotation.set(s*.29,k*pi/2+.08*s,s*.19*(k%2?1:-1))
 m.visible=m.position.y+g.position.y>-13
 }
 now.layers[j].forEach((phase,k)=>{
 let q=compare?1:ease((u-31-j*.84-k*1.04)/1.19)
 phase.visible=q>0;phase.scale.y=Math.max(.001,q)
 })
 }
 let q=Math.max(0,u-17)
 old.peak.position.set(0,-q*q*7.25,0);old.peak.rotation.z=q*.096;old.peak.visible=u>8&&q<3.55
 let h=compare?1:ease((u-40.6)/1.4)
 now.peak.scale.y=Math.max(.001,h);now.peak.position.y=77.6*(1-h);now.peak.visible=h>0
 debris(u)
 if(running){
 let fade=Math.min(Math.abs(t-25),Math.abs(t-31))
 S.style.opacity=ease(fade/.48)
 }else S.style.opacity=1
 let angle=exc?clamp(yaw+.18,-1.15,1.15):yaw+(u<25&&!compare?1.25:.31)+.028*(u-13)
 let y=modern?44:36,d=modern?196:167,p=.145
 if(court){
 if(site<0){tx=24;tz=27;angle=yaw+1.31;p=.82;y=5;d=Math.max(472,620/cam.aspect)}
 else{
 let [name,x,z,H]=axis[site];tx=x;tz=z;y=H*.41
 angle=yaw+(site===4?1.23:site===8?.92:site===0?.23:.50)
 p=site===4?.31:site===1?.6:site===0?.29:.38
 d=[60,48,77,125,180,68,79,48,122][site]*Math.max(1,.97/cam.aspect)
 }
 }else if(glaze){angle=yaw+.079;p=.035;d=18.7;y=33.4}
 else if(compare){y=46;d=201;p=.045}
 else if(exc){d=20;y=-3.35;p=.29}
 else if(mode==='detail'){y=modern?38:33;d=30;p=-.055;if(!modern)angle=yaw+.19}
 else if(mode==='spire'){y=modern?82:69;d=39;p=.15}
 else if(t<=11){y=8+28*ease(u/11);d=69+98*ease(u/11);p+=.24*(1-ease(u/11))}
 else if(i===2){let r=ease((u-18)/5);y=36-r*34;d=167-80*r;p+=r*.49}
 else if(i===4){let r=ease((u-31)/9.1);y=12+32*r;d=97+99*r;p+=.21*(1-r)}
 if(compare){old.root.position.set(-18*cos(angle),0,18*sin(angle));now.root.position.copy(old.root.position).negate()}
 else {old.root.position.set(0,0,0);now.root.position.set(0,0,0)}
 d*=zoom*(court?1:Math.max(1,(exc?.98:compare?.68:mode==='full'?.41:1.1)/cam.aspect));p=clamp(p+tilt,exc?.01:court?.14:-.28,1.49)
 cam.position.set(tx+sin(angle)*d*cos(p),y+d*sin(p),tz+cos(angle)*d*cos(p));cam.lookAt(tx,y,tz)
 scene.fog.density=court?.00064:.00155
 let fov=walking?(cam.aspect<.75?93:84):32
 if(cam.fov!==fov){cam.fov=fov;cam.near=walking?.085:1;cam.updateProjectionMatrix()}
 if(walking)viewWalk()
 evening(lamps,walking);dome.visible=walking;dome.position.copy(cam.position)
 cam.updateMatrixWorld()
 $('guide').hidden=!court;$('marks').hidden=!court||site>=0
 if(court&&site<0){
 let used=[]
 pins.forEach((b,j)=>{
 let [,x,z,h]=axis[j],v=vec(x,h-1.2,z).project(cam),w=S.clientWidth,H=S.clientHeight
 let a=(v.x+1)*w/2,l=(1-v.y)*H/2-17,lead=18
 for(let m=0;m<3&&used.some(([u,v])=>Math.abs(u-a)<(w<550?49:71)&&Math.abs(v-l)<33);m++){l-=34;lead+=34}
 b.style.setProperty('--lead',lead+'px')
 b.hidden=v.z>1||a<21||a>w-23||l<30||l>H||used.some(([u,v])=>Math.abs(u-a)<(w<550?47:64)&&Math.abs(v-l)<32)
 if(!b.hidden){used.push([a,l]);b.style.left=a+'px';b.style.top=l+'px'}
 })
 }
 let key=glaze?'sun'+lightAngle:compare?'pair'+angle:exc?'dig':i===1?'old':i===5?'new':Math.floor(t*10)
 if(key!==shadowState){ren.shadowMap.needsUpdate=true;shadowState=key}
 baseLeft.visible=baseRight.visible=compare
 baseLeft.position.copy(old.root.position);baseRight.position.copy(now.root.position)
 ren.render(scene,cam)
 let n=court?9+site:glaze?7:compare?6:i===1&&nightWanted?20:i
 if(last!==n){
 S.parentNode.dataset.state=court?'court':exc?'pit':compare?'pair':'normal'
 $('detail').hidden=$('spire').hidden=exc
 $('full').textContent=compare?'返回':'全景'
 let stage=compare?both:stages[i]
 if(n===20)stage=[0,0,0,0,'明代 · 长明塔灯','九层灯火','檐下灯火映亮白釉砖，沿八面塔身层层升起。点击「重燃」看灯光次第亮起，或从山门步行进入塔院。','146 盏 · 据塔志介绍']
 if(court)stage=site<0?[0,0,0,0,'明代 · 寺院鸟瞰','伽蓝全景','寺院坐东朝西。点选建筑，沿北区中轴从山门走向法堂。南区只示意部分僧房与附属院落。','九处导览 · 点击地标']:[0,0,0,0,'寺院导览 · '+(site+1)+' / 9',axis[site][0],axis[site][4],axis[site][5]]
 if(glaze)stage=[0,0,0,0,'材质近观 · 明代','釉色之间','白釉砖错缝铺砌，青绿琉璃瓦沿坡搭接。移动侧光，观察光斑掠过砖面细纹和瓦垄。关闭贴图可对照原有几何。','白釉面砖 · 琉璃瓦']
 $('note').textContent=n===20?'灯数有异说 · 灯位和点亮顺序为示意':court?'据考古次序示意 · 形制与间距含推测':glaze?'参照实物照片生成纹理 · 非原物扫描':'分期演示 · 工序与倒塌过程为艺术示意'
 ;['date','head','info','num'].forEach((key,j)=>$(key).textContent=stage[j+4])
 btns.forEach((b,j)=>b.setAttribute('aria-pressed',j===(n===20?1:n)))
 $('detail').textContent=modern?'钢架':'檐下'
 last=n
 }
 for(let k of ['full','court','glaze','detail','spire','compare'])$(k).setAttribute('aria-pressed',mode===k)
 let f=(i+(t-stages[i][0])/((stages[i+1]?.[0]??46)-stages[i][0]))/6
 slider.value=f*60;slider.style.setProperty('--p',f*100+'%');slider.setAttribute('aria-valuetext',stages[i][3]+' '+stages[i][2])
}
function reset(){yaw=0;tilt=0;zoom=1;mode='full'}
function pause(){cancelAnimationFrame(raf);running=false;S.style.opacity=1;play.textContent=first||t>=46?'▶ 播放全程':'▶ 继续播放'}
function seek(x){reset();first=false;t=x;pause();draw()}
function tick(ms){
 if(!running)return
 if(stamp)t=Math.min(46,t+rate*Math.min(.5,(ms-stamp)/1000));stamp=ms;draw()
 if(t<46)raf=requestAnimationFrame(tick);else pause()
}
function toggle(){
 if(running){pause();return}
 if(first||t>=46||mode==='compare')t=0
 reset();stamp=0;running=true;first=false;play.textContent='Ⅱ 暂停';raf=requestAnimationFrame(tick)
}
stages.forEach((a,i)=>{
 let b=document.createElement('button');b.innerHTML=a[2]+'<span>'+a[3]+'</span>';b.onclick=()=>seek(a[1]);document.querySelector('nav').append(b);btns.push(b)
})
$('speed').onclick=()=>{rate=rate===1?.5:rate===.5?2:1;$('speed').textContent=rate+'×'}
$('replay').onclick=()=>{pause();first=true;toggle()}
slider.oninput=()=>{let v=+slider.value/10,i=Math.min(5,Math.floor(v)),s=stages[i][0];seek(s+(v-i)*((stages[i+1]?.[0]??46)-s))};play.onclick=toggle
for(let key of ['full','court','glaze','detail','spire','compare'])$(key).onclick=()=>{
 let exit=mode===key;pause();reset()
 if(!exit)mode=key
 if(mode==='court'||mode==='glaze'){site=-1;t=13;first=true}
 if(mode==='detail'||mode==='spire'){t=t>=31?45:13;first=true}
 if(mode==='compare')first=true
 pause();draw()
}
$('ref').onclick=()=>{pause();if(walking){stopMotion();updateMap()}$('refs').showModal()}
let drag=null
C.onpointerdown=e=>{if(walking){stopMotion();updateMap()}drag=[e.clientX,e.clientY];C.setPointerCapture(e.pointerId)}
C.onpointermove=e=>{if(!drag)return;if(walking){heading+=(e.clientX-drag[0])*.005;elev=clamp(elev-(e.clientY-drag[1])*.005,-1.36,1.49);drag=[e.clientX,e.clientY];draw();return}yaw-=(e.clientX-drag[0])*.009;tilt=clamp(tilt+(e.clientY-drag[1])*.005,-.3,.77);drag=[e.clientX,e.clientY];draw()}
C.onpointerup=C.onpointercancel=()=>drag=null
C.onwheel=e=>{e.preventDefault();if(walking)return;zoom=clamp(zoom*Math.exp(e.deltaY*.001),mode==='glaze'?.77:mode==='court'?.45:mode==='full'?.23:.65,1.8);draw()}
window.addEventListener('keydown',e=>{if(!walking&&e.code==='Space'&&!$('refs').open&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}})
window.onresize=size;size()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)changeTime(true,true)
