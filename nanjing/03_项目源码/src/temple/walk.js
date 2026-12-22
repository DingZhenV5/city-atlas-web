// Coordinates in metres. The guide follows walkable ground outside the buildings.
const route=[[0,162],[0,145],[0,120],[0,105],[16.7,99.7],[17.7,93],[17.7,72],[30.7,68.5],[30.7,24],[30.7,9],[30.7,0]]
const lengths=[0]
for(let i=1;i<route.length;i++)lengths.push(lengths[i-1]+Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]))
let total=lengths.at(-1),walking=false,auto=false,progress=0,wx=0,wz=162,heading=0,elev=.08,bob=0,wFrame=0,prevTime=0,keys=new Set
const stops=[['山门',0],['石桥',2],['天王殿',3],['大殿',7],['塔院',10]]
const obstacles=[]
function block(x,z,w,h){obstacles.push([x,z,w/2+.31,h/2+.31])}
for(let a of [[0,87,28.2,17.6],[0,42.62,53.1,36.23],[0,-38,22,16],[0,-78,31,15],[0,0,0,0]])block(...a)
for(let s of [-1,1]){
 for(let a of [[21,120,9,9],[36,-38,11,17],[46,42,11,24],[46,86,10,20],[8.7,145,6.4,11]])block(s*a[0],...a.slice(1))
 for(let a of [[37,5,9],[39,-16,8],[41,67,6],[23,80,7],[23,101,5],[25,136,5],[21,-74,6]])block(s*a[0],a[1],7,a[2]*1.76)
 for(let z of [-62,-54,-23,67,73,100,108,113,129,134])block(s*4.28,z,.93,.93)
 for(let z of [149.8,140.2])for(let x of [2.24,6.72,11.2])block(s*x,z,.5,.5)
}
for(let matrices of treeSets.values())for(let m of matrices){
 let p=vec().setFromMatrixPosition(m)
 if(Math.abs(p.x)<54)block(p.x,p.z,.65,.65)
}
function valid(x,z){
 if(Math.abs(x)>53.4||z>163||z< -98||Math.hypot(x,z)<15.63)return false
 if(z>=153&&Math.abs(x)>7.34)return false
 if(Math.abs(z-120)<4.65&&Math.abs(x)>1.83)return false
 if(Math.abs(z-145)<5.98&&Math.abs(x)>5.19&&Math.abs(x)<12.4)return false
 for(let [i,j,w,d] of obstacles)if(Math.abs(x-i)<w&&Math.abs(z-j)<d)return false
 return true
}
function stepHeight(x,z){
 let g=.08
 if(Math.abs(z-120)<4.6&&Math.abs(x)<2.24)g=Math.max(g,.82-.0382*(z-120)**2)
 if(Math.abs(z-145)<8.05&&Math.abs(x)<5.4)g=Math.max(g,1.14*clamp((8.05-Math.abs(z-145))/2.55))
 for(let [a,w,d,h]of [[87,6.65,8.8,1.1],[42.62,10.32,18.115,2.85],[-38,5.14,8,1.1],[-78,7.2,7.5,1.1]]){
 if(Math.abs(x)<w)g=Math.max(g,h*clamp(1-(Math.abs(z-a)-d)/(h*2.15)))
 }
 return g
}
function at(s){
 s=clamp(s,0,total)
 let j=1;while(j<route.length-1&&lengths[j]<s)j++
 let v=(s-lengths[j-1])/(lengths[j]-lengths[j-1])
 return route[j].map((x,k)=>x*v+route[j-1][k]*(1-v))
}
function follow(s){
 progress=clamp(s,0,total)
 ;[wx,wz]=at(progress)
 let ahead=at(progress+7),behind=at(progress-3)
 let aim=Math.atan2(ahead[0]-behind[0],behind[1]-ahead[1])
 let turn=ease((progress-lengths[8]+6)/30)
 heading=aim*(1-turn)+Math.atan2(-wx,wz)*turn
 let glance=(location,span)=>ease(1-Math.abs(location-progress)/span)
 let a=glance(lengths[3],9),b=glance(lengths[7],16)
 heading=heading*(1-a-b)-.78*b
 elev=.075+.12*ease((progress-49)/40)+.36*turn+.088*a+.09*b
}
function updateMap(){
 let c=$('map').getContext('2d'),X=x=>128+x*1.82,Z=z=>20+(z+102)*1.41
 c.clearRect(0,0,256,422)
 c.fillStyle='#447f91';c.fillRect(20,Z(118),215,6)
 c.fillStyle='#a1aaa1'
 for(let [x,z,w,d]of obstacles)if(w>3.1&&d>3)c.fillRect(X(x-w),Z(z-d),w*3.64,d*2.82)
 c.fillStyle='#e4b369';c.beginPath();c.arc(X(0),Z(0),19,0,2*pi);c.fill()
 c.strokeStyle='#ffd383';c.lineWidth=3;c.beginPath()
 for(let [x,z]of route)c.lineTo(X(x),Z(z));c.stroke()
 c.font='19px sans-serif';c.fillStyle='#f8eed4'
 for(let [name,z]of [['塔',0],['殿',43],['桥',120],['门',145]])c.fillText(name,4,Z(z)+5)
 c.save();c.translate(X(wx),Z(wz));c.rotate(heading)
 c.beginPath();c.moveTo(0,-18);c.lineTo(11,11);c.lineTo(0,6);c.lineTo(-11,11);c.closePath();c.fillStyle='#faffff';c.fill();c.strokeStyle='#2a8585';c.stroke();c.restore()
 $('where').textContent=wz>133?'山门':wz>103?'香水河桥':wz>72?'天王殿':wz>23?'大殿':wz> -22?'琉璃塔':wz> -61?'观音殿':'法堂'
 $('meters').textContent='距塔心 '+Math.round(Math.hypot(wx,wz))+' 米'
 $('tour').textContent=auto?'暂停导览':progress>=total?'重走全程':'自动导览'
 $('map').dataset.x=wx.toFixed(2);$('map').dataset.z=wz.toFixed(2)
}
function viewWalk(){
 cam.position.set(wx,-2.58+stepHeight(wx,wz)+1.66+.032*sin(bob),wz)
 cam.lookAt(wx+sin(heading)*cos(elev),cam.position.y+sin(elev),wz-cos(heading)*cos(elev))
 updateMap()
}
function stopMotion(){auto=false;keys.clear();cancelAnimationFrame(wFrame);wFrame=prevTime=0}
function startFrame(){if(!wFrame)wFrame=requestAnimationFrame(move)}
function move(ms){
 wFrame=0
 if(!walking||$('refs').open)return
 let dt=prevTime?Math.min(.15,(ms-prevTime)/1000):.024;prevTime=ms
 let pace=dt*(keys.has('ShiftLeft')?7.25:3.6)
 if(auto){
 follow(progress+dt*3.8)
 if(progress>=total)auto=false
 }else{
 let side=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),front=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))
 heading+=dt*1.48*(Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')))
 let f=pace/Math.max(1,Math.hypot(front,side))
 let dx=f*(front*sin(heading)+side*cos(heading)),dz=f*(-front*cos(heading)+side*sin(heading))
 if(valid(wx+dx,wz))wx+=dx
 if(valid(wx,wz+dz))wz+=dz
 }
 if(auto||keys.has('KeyW')||keys.has('KeyS'))bob+=pace*3.1
 draw()
 if(auto||keys.size)startFrame();else prevTime=0
}
function walkOn(){
 pause();reset();t=13;first=true;walking=true
 document.body.classList.add('walking')
 follow(0);size()
}
function walkOff(){
 stopMotion();walking=false;document.body.classList.remove('walking')
 reset();size()
}
$('walk').onclick=walkOn;$('leave').onclick=walkOff
$('tour').onclick=()=>{
 if(auto){stopMotion();draw();return}
 if(progress>=total)progress=0
 let dist=1e9,near=0
 for(let i=0;i<=total;i+=.4){let [x,z]=at(i),d=Math.hypot(wx-x,wz-z);if(d<dist){near=i;dist=d}}
 progress=progress===0&&Math.hypot(wx-route.at(-1)[0],wz)<.3?0:near
 keys.clear();auto=true;startFrame()
}
for(let [name,j] of stops){
 let b=document.createElement('button');b.textContent=name;b.onclick=()=>{stopMotion();follow(lengths[j]);if(j===3){heading=0;elev=.19}if(j===7){heading=-.79;elev=.28}draw()}
 $('stops').append(b)
}
function manual(code){if(!walking)return;keys.add(code);auto=false;startFrame()}
for(let b of document.querySelectorAll('#pad button')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);manual(b.dataset.key)}
 b.onlostpointercapture=b.onpointerup=b.onpointercancel=()=>keys.delete(b.dataset.key)
}
window.addEventListener('keydown',e=>{
 if(!walking||$('refs').open)return
 if(e.code==='Escape'){walkOff();return}
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','ShiftLeft'].includes(e.code)){e.preventDefault();manual(e.code)}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',()=>{if(walking){stopMotion();updateMap()}})
$('dusk').onclick=()=>{
 if(!walking&&(t<11||t>=17||mode==='compare'||mode==='glaze')){seek(13);changeTime(true,true)}
 else changeTime(!nightWanted)
}
$('relight').onclick=()=>changeTime(true,true)
