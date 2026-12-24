const budgetNJ=BUDGET_NJ
const routesNJ=ROUTES_NJ
const lab={mode:'',focus:'P020',time:10,km:1,cross:false,kind:0,bw:.55,height:2.06,playing:!reduce,stamp:0,seq:0,slide:55,walkType:'both',path:null}
const cyan='#67ebed',apricot='#ffb477',mint='#acfac6'
const studyTabs=['密度山脉','景食网络','步行对照'],studyKeys=['hill','arcs','walk']
const venues=pts.filter(p=>!isF(p)),shops=pts.filter(p=>isF(p)&&!p.low),eligible=shops.filter(p=>walks[p.i])
const studyMenu=studyTabs.map((t,i)=>'<button data-study="'+studyKeys[i]+'">'+t+'</button>').join('')
document.body.insertAdjacentHTML('beforeend',`<nav id="research" class="glass">${studyMenu}<button id="brief">▶ 演示</button></nav>
<section id="studyCard" class="glass" hidden></section><div id="studyBar" class="glass" hidden></div>
<div id="studyCue" hidden></div><button id="studyExit" class="glass" hidden>× 返回地图</button>`)
const cardNJ=$('studyCard'),barNJ=$('studyBar')
function pillNJ(key,value,label,active){return '<button data-lab="'+key+'" data-val="'+value+'" aria-pressed="'+active+'">'+label+'</button>'}
function selectNJ(rows,id){
 return '<select aria-label="分析起点" id="anchorNJ">'+rows.map(p=>'<option value="'+p.i+'" '+(id===p.i?'selected':'')+'>'+esc(p.n)+'</option>').join('')+'</select>'
}
function switchStudy(k,auto=false){
 if(!auto)endBrief()
 if(k==='hill')lab.edge=null
 if(!lab.mode)lab.prior={build,planar,view:{...view},hour,slot,zone,strict,subset,places,food}
 if(planar&&R&&!lab.mode)setPlan(false)
 if(!R&&k==='hill'){tip('三维曲面需要 WebGL，已显示景食网络');k='arcs'}
 stop();close();selected=null;markersNJ();inspectGround=false;slot=-1;mode='poi';zone='';strict=false;subset=null;places=food=true
 if(k==='walk'&&!window.labRoads&&!lab.loading){
 lab.loading=true;const tag=document.createElement('script');tag.src='assets/streets.js';tag.onload=()=>dirty=1;tag.onerror=()=>lab.loading=false;document.head.append(tag)}
 lab.mode=k;lab.path=null;lab.hot=null;lab.started=performance.now();build=false;stamp='';U.study.value=1
 document.body.classList.add('studying')
 cardNJ.scrollTop=0
 for(const el of [cardNJ,barNJ,$('studyExit')])el.hidden=false
 document.querySelectorAll('[data-study]').forEach(b=>b.classList.toggle('active',b.dataset.study===k))
 $('hover').hidden=true;update();clearHill();renderStudy(true)
}
function leaveStudy(finish=true){
 if(finish)endBrief()
 if(!lab.mode)return
 clearHill();lab.mode='';lab.roadCanvas=null;lab.roadCache=null;lab.seq++;U.study.value=0;document.body.classList.remove('studying')
 for(const el of [cardNJ,barNJ,$('studyExit'),$('hover')])el.hidden=true
 document.querySelectorAll('[data-study]').forEach(b=>b.classList.remove('active'))
 const p=lab.prior
 build=p.build;slot=p.slot;zone=p.zone;strict=p.strict;subset=p.subset;places=p.places;food=p.food;hour=p.hour
 stamp='';flight=null;Object.assign(view,p.view);if(p.planar)setPlan(true);update();$('hover').hidden=true
}
$('studyExit').onclick=()=>leaveStudy()
$('research').onclick=e=>{if(e.target.dataset.study)switchStudy(e.target.dataset.study)}
function poseNJ(x,z,d,pitch,angle){
 const shift=mobile?0:d*.092
 go({x:x+Math.cos(angle)*shift,z:z-Math.sin(angle)*shift,dist:d*(mobile?1.6:1),pitch,angle,lift:0},680)
}
function layoutNJ(title,head,body,legend){
 cardNJ.innerHTML='<div class="sKicker">南京文旅　 /　0'+(studyKeys.indexOf(lab.mode)+1)+'</div><h2>'+title+'</h2>'+head+body
 barNJ.innerHTML=legend+'<button data-lab="reset">复位</button><button data-lab="chart">专题图 ↗</button>'
}
function renderStudy(fit=false){
 dirty=1;const k=lab.mode
 if(k==='hill'){
 layoutNJ('景食密度山脉','<div class="sTabs">'+['全部','游玩','餐饮','对照'].map((n,i)=>pillNJ('kind',i,n,i===lab.kind)).join('')+'</div>',
 '<div id="peakNJ">计算中…</div><label>平滑带宽 <b id="bwText">'+Math.round(lab.bw*1000)+' m</b><input aria-label="平滑带宽" type="range" id="bwNJ" min="250" max="1200" step="50" value="'+lab.bw*1000+'"></label><label>峰高倍率 <b id="htText">'+lab.height.toFixed(2)+'×</b><input aria-label="峰高倍率" type="range" id="htNJ" min=".4" max="2.4" step=".05" value="'+lab.height+'"></label><small>点击曲面读取局部密度。全市样本贡献至主城 20 × 20 km 网格。高斯核计算，按本图峰值归一高度，表示样本分布，不代表客流。</small>',
 '<span>低</span><i class="sRamp"></i><span>高　·　点 / km²</span>')
 if(fit)poseNJ(.05,.15,16,.57,-.33)
 computeHill();return
 }
 if(k==='arcs'){
 const edges=[]
 for(const p of venues)for(const f of shops){
 const d=dist(p,f)
 if(d<=lab.km&&(!lab.cross||f.d!==p.d))edges.push({p,f,d})}
 lab.allEdges=edges
 const list=venues.filter(p=>edges.some(e=>e.p===p))
 if(lab.only&&!list.includes(byId[lab.focus]))lab.only=false
 lab.edges=lab.only?edges.filter(e=>e.p.i===lab.focus):edges
 const now=lab.edges,ns=new Set(now.map(e=>e.p)).size,nf=new Set(now.map(e=>e.f)).size
 layoutNJ('景食关联网络','<div class="sNumber">'+now.length+' <em>对关联</em></div><div>'+ns+' 个景点　·　'+nf+' 家门店</div>',
 '<div class="sTabs">'+[.5,1,1.5].map(v=>pillNJ('km',v,v*1000+' m',lab.km===v)).join('')+'</div><div class="sTabs">'+pillNJ('cross',0,'仅跨区 '+edges.filter(e=>e.p.d!==e.f.d).length,lab.cross)+pillNJ('play',0,lab.playing?'暂停流光':'播放流光',lab.playing)+'</div><select aria-label="聚焦景点" id="anchorNJ"><option value="">全部有配对的景点</option>'+list.map(p=>'<option value="'+p.i+'" '+(lab.only&&p.i===lab.focus?'selected':'')+'>'+esc(p.n)+' · '+edges.filter(e=>e.p===p).length+'</option>').join('')+'</select><div class="sList">'+(lab.only?now.slice().sort((a,b)=>a.d-b.d).map(e=>pillNJ('edge',e.f.i,esc(e.f.n)+' · '+Math.round(e.d*1000)+' m',lab.edge===e.f.i)).join(''):'')+'</div><small>全市直线邻近，排除 7 家街区参考门店。青线同区，金线跨区。流光仅示意邻近关系，点击景点可聚焦。</small>',
 '<span style="color:'+cyan+'">● 景点</span><span style="color:'+apricot+'">● 餐饮</span>　'+pillNJ('all',0,'全网',!lab.only))
 if(fit){const p=byId[lab.focus];if(lab.only)poseNJ(...p.p,lab.km*4.6,.88,-.33);else poseNJ(.08,.48,13,.77,-.28)}
 return
 }
 if(k!=='walk')return
 const starts=venues.filter(p=>walks[p.i]);if(!starts.includes(byId[lab.focus]))lab.focus='P020'
 const p=byId[lab.focus],m=80*lab.time,w=walks[p.i]
 const direct=eligible.filter(f=>dist(p,f)*1000<=m)
 const ok=eligible.filter(f=>w[1][f.i]<=m).sort((a,b)=>w[1][a.i]-w[1][b.i])
 lab.direct=direct;lab.ok=ok
 if(!direct.includes(lab.path))lab.path=ok[0]
 layoutNJ('步行能到哪儿？',selectNJ(starts,p.i),'<div class="sTabs">'+[5,10,15].map(t=>pillNJ('time',t,t+' 分钟',t===lab.time)).join('')+'</div><div class="sCompare"><div>'+direct.length+'<small>直线 '+m+' m 内</small></div><div>'+ok.length+'<small>路网 '+m+' m 内</small></div></div><div class="sTabs">'+['both','swipe','road'].map((a,i)=>pillNJ('type',a,['叠加','卷帘','仅路网'][i],lab.walkType===a)).join('')+'</div>'+(lab.walkType==='swipe'?'<input aria-label="分界线" id="swipeNJ" type="range" value="'+lab.slide+'">':'')+'<div class="sList">'+[...ok,...direct.filter(q=>!ok.includes(q))].map(f=>pillNJ('route',f.i,(ok.includes(f)?'● ':'○ ')+esc(f.n)+' · '+(budgetNJ[p.i][f.i]?budgetNJ[p.i][f.i]+' m':'未解算'),lab.path===f)).join('')+'</div><div id="ratioNJ"></div><button data-lab="download" style="color:#98e8de;padding:6px 0">导出直线圈内门店 CSV ↓</button><small>仅比较可接入的 '+eligible.length+' 家门店。OSM 最短路含两端接入，起点接入 '+w[0]+' m。按 80 m/分估算，未计等灯、门禁及缺失通道。40 m 栅格示意，不作导航。虚线为接入段。</small>',
 '<span style="color:'+mint+'">● 可达</span><span style="color:'+apricot+'">○ 仅直线内</span>　'+pillNJ('rank',0,'排行',false))
 if(lab.path){const f=lab.path,d=dist(p,f)*1000,L=budgetNJ[p.i][f.i]
 $('ratioNJ').textContent='直线 '+Math.round(d)+' m'+(L?' · 路网 '+L+' m'+(d>1?' · '+(L/d).toFixed(2)+' 倍':''):' · 5 km 内无计算路径')}
 if(fit)poseNJ(...p.p,Math.max(1.95,lab.time*.34),1.23,0)
}
let hillMesh=null,fieldWorker=null
function clearHill(){
 if(hillMesh){scene.remove(hillMesh);hillMesh.geometry.dispose();hillMesh.material.dispose();hillMesh=null}
}
function fieldTask(data){
 const {xy,bw,n,seq,split}=data,step=20/(n-1),arr=new Float32Array(n*n)
 const foodField=new Float32Array(n*n)
 for(const [x,z,foodFlag] of xy){
  const r=bw*4
  for(let j=Math.max(0,Math.floor((z+10-r)/step));j<n&&j*step-10<=z+r;j++){
   const dz=(j*step-10-z)**2
   for(let i=Math.max(0,Math.floor((x+10-r)/step));i<n&&i*step-10<=x+r;i++)
    (split&&foodFlag?foodField:arr)[j*n+i]+=Math.exp(-((i*step-10-x)**2+dz)/(2*bw*bw))/(2*Math.PI*bw*bw)
  }
 }
 const share=foodField.map((v,i)=>v/(v+arr[i]+1e-8))
 if(split)for(let i=0;i<arr.length;i++)arr[i]+=foodField[i]
 return {arr,n,seq,share}
}
function computeHill(){
 const rows=lab.kind===1?venues:lab.kind===2?pts.filter(isF):pts
 const data={seq:++lab.seq,split:lab.kind===3,xy:rows.map(p=>[...p.p,isF(p)]),bw:lab.bw,n:mobile?151:241}
 lab.samples=rows
 if(lab.kind===3){
 barNJ.querySelectorAll('span')[0].textContent='游玩偏多';barNJ.querySelectorAll('span')[1].textContent='餐饮偏多'
 }
 barNJ.querySelector('.sRamp').style.background=['','linear-gradient(90deg,#103968,#178df8,#61dbfc,#d7ffff)','linear-gradient(90deg,#642138,#e15b31,#ffb347,#ffedbf)','linear-gradient(90deg,#007fe6,#a5fcd2,#ff7031)'][lab.kind]
 if(!fieldWorker)try{
 const u=URL.createObjectURL(new Blob([fieldTask.toString()+';onmessage=e=>{const r=fieldTask(e.data);postMessage(r,[r.arr.buffer])}'],{type:'text/javascript'}))
 fieldWorker=new Worker(u);URL.revokeObjectURL(u)
 fieldWorker.onmessage=e=>mountHill(e.data)
 fieldWorker.onerror=()=>{fieldWorker.terminate();fieldWorker=null;if(lab.mode==='hill')mountHill(fieldTask({...data,seq:lab.seq,split:lab.kind===3,xy:lab.samples.map(p=>[...p.p,isF(p)]),bw:lab.bw}))}
 }catch{}
 if(fieldWorker)fieldWorker.postMessage(data);else mountHill(fieldTask(data))
}
function mountHill({arr,n,seq,share}){
 if(lab.mode!=='hill'||seq!==lab.seq)return
 clearHill()
 const p=new Float32Array(arr.length*3),idx=[],step=20/(n-1)
 let max=0,peak=0
 for(let i=0;i<arr.length;i++)if(arr[i]>max){max=arr[i];peak=i}
 const level=arr.map(v=>Math.sqrt(v/max))
 for(let i=0;i<arr.length;i++){
 const x=i%n*step-10,z=Math.floor(i/n)*step-10
 p.set([x,alt(x,z)*exag+.02,z],i*3)
 if(i%n<n-1&&i<arr.length-n-1)idx.push(i,i+n,i+1,i+1,i+n,i+n+1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(p.slice(),3));geo.setAttribute('ratio',new T.BufferAttribute(share,1));geo.setAttribute('intensity',new T.BufferAttribute(level,1));geo.setIndex(idx)
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:true,side:T.DoubleSide,uniforms:{rise:{value:lab.height},kind:{value:lab.kind}},
 vertexShader:`attribute float intensity,ratio;varying float portion;uniform float rise;varying float h;varying vec3 xyz;
 void main(){h=intensity;portion=ratio;xyz=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(xyz,1.);}`,
 fragmentShader:`varying float h,portion;varying vec3 xyz;uniform float kind;
 void main(){if(h<.048)discard;
 vec3 a=vec3(.026,.22,.40),b=vec3(.09,.82,.82),c=vec3(1.,.824,.41),d=vec3(1.,.32,.156);
 if(kind==1.){b=vec3(.12,.65,.94);c=vec3(.43,1.,.97);d=vec3(.93,1.,1.);}
 if(kind==2.){a=vec3(.35,.11,.20);b=vec3(.85,.28,.18);c=vec3(1.,.65,.22);d=vec3(1.,.96,.73);}
 vec3 col=mix(mix(a,b,smoothstep(.04,.47,h)),mix(c,d,smoothstep(.65,.98,h)),smoothstep(.45,.72,h));
 if(kind>2.5){
 col=mix(mix(vec3(.04,.49,.94),vec3(.60,.98,.85),smoothstep(.10,.54,portion)),vec3(1.,.39,.12),smoothstep(.54,.87,portion))*(.64+.52*h);
 }
 vec3 norm=normalize(cross(dFdx(xyz),dFdy(xyz)));
 float light=.60+.5*abs(dot(norm,normalize(vec3(-.5,.86,.26))));
 float l=h*14.;float stripe=1.-smoothstep(.0,max(fwidth(l)*1.22,.026),abs(fract(l)-.5));
 gl_FragColor=vec4(col*light+stripe*vec3(.15,.21,.2),smoothstep(.035,.215,h)*.93);}`})
 hillMesh=new T.Mesh(geo,mat);hillMesh.frustumCulled=false;hillMesh.renderOrder=5;scene.add(hillMesh)
 lab.field={arr,n,max,peak,p,level,share};lab.hot=peak;setRise();describeHill();dirty=1
}
function describeHill(){
 const {arr,n,peak,p}=lab.field,i=lab.hot
 const x=p[i*3],z=p[i*3+2]
 const sorted=lab.samples.map(q=>[Math.hypot(q.p[0]-x,q.p[1]-z),q]).sort((a,b)=>a[0]-b[0])
 lab.near=sorted.filter(a=>a[0]<=1).map(a=>a[1])
 $('peakNJ').innerHTML='<div class="sNumber">'+arr[i].toFixed(2)+' <em>点 / km²</em></div>'+(lab.kind===3?'<div>平滑后餐饮占比 '+Math.round(lab.field.share[i]*100)+'%</div>':'')+'<div>'+(i===peak?'主城峰值':'选中位置')+' · 近 '+esc(sorted[0][1].n)+'</div><p>周围 1 km 内 '+lab.near.length+' 个样本　'+pillNJ('locate',0,'查看 ↗',false)+'</p>'
}
function studyLabel(x,y,label,color){
 C.save();C.font='600 13px system-ui';const w=C.measureText(label).width
 C.fillStyle='#071e2de8';C.beginPath();C.roundRect(x-w/2-9,y-28,w+18,24,7);C.fill()
 C.textAlign='center';C.fillStyle=color;C.fillText(label,x,y-11);C.restore()
}
function studyHit(q,x,y,r,label){hits.push({arr:[q],x,y,rad:r,label:label||q.n})}
function inkStudy(){
 const k=lab.mode
 C.save()
 if(k==='hill'&&hillMesh){
 const {p,level,arr}=lab.field,i=lab.hot
 const [x,y]=project(p[i*3],p[i*3+2],.024+level[i]*lab.height)
 dot(x,y,6,'#fff9');dot(x,y,3,'#fff');studyLabel(x,y-7,arr[i].toFixed(2)+' 点/km²','#ffd582')
 }else if(k==='arcs'){
 const coords=new Map(),now=lab.phase||0
 const anchor=q=>{if(!coords.has(q))coords.set(q,project(...q.p,.025));return coords.get(q)}
 const active=lab.only||lab.edges.length<160
 if(lab.only)drawRoadsNJ(byId[lab.focus])
 for(const {p,f,d}of lab.edges){
 const [x,y]=anchor(p),[a,b]=anchor(f),[u,v]=project((p.p[0]+f.p[0])/2,(p.p[1]+f.p[1])/2,d*.52+.079)
 if(Math.max(x,a)<0||Math.min(x,a)>W||Math.min(y,b,v)>H||Math.max(y,b)<0)continue
 const lit=lab.edge===f.i&&lab.only
 C.beginPath();C.moveTo(x,y);C.quadraticCurveTo(u,v,a,b)
 C.lineWidth=lit?3:active?1.8:1.2
 C.strokeStyle=lit?'#fff':p.d===f.d?(active?'#61eef0aa':'#65eeff69'):(active?'#ffc36ecc':'#ffac607f');C.stroke()
 const t=(now*.00034+Number(f.i.slice(1))*.167+Number(p.i.slice(1))*.231)%1,s=1-t
 if(!reduce||lab.playing)dot(s*s*x+2*s*t*u+t*t*a,s*s*y+2*s*t*v+t*t*b,active?2:1.13,active?'#fff9cf':'#fff2bfaf')
 }
 for(const [q,[x,y]]of [...coords].sort((a,b)=>+isF(b[0])-+isF(a[0]))){
 const r=lab.only?(isF(q)?5:9):isF(q)?2.5:4
 dot(x,y,r+1.8,'#061f32');dot(x,y,r,isF(q)?apricot:cyan);studyHit(q,x,y,r+6)
 if(lab.only&&(!isF(q)||q.i===lab.edge))studyLabel(x,y-r, q.n,'white')
 }
 placesStudy()
 }else if(k==='walk'){
 const p=byId[lab.focus],m=lab.time,split=lab.walkType==='swipe',sx=W*lab.slide/100
 drawRoadsNJ(p)
 const mask=(left)=>{C.beginPath();C.rect(left?0:sx,0,left?sx:W-sx,H);C.clip()}
 if(lab.walkType!=='road'){
 C.save();if(split)mask(true)
 const circ=d3.range(101).map(i=>project(p.p[0]+m*.08*Math.cos(i*PI/50),p.p[1]+m*.08*Math.sin(i*PI/50),.009))
 C.setLineDash([7,5]);path(circ,'#ffcf96',1.6,'#fdb97614');C.restore()
 }
 C.save();if(split)mask(false)
 const old=minutes;minutes=m;walkInk(p);minutes=old
 const f=lab.path
 if(f&&routesNJ[p.i][f.i]&&(lab.walkType!=='road'||lab.ok.includes(f))){
 const route=routesNJ[p.i][f.i].map(([x,z])=>project(x/1000,z/1000,.016))
 path(route,'#032736',6);path(route,lab.ok.includes(f)?'#fff6bd':'#ff9551',3)
 C.setLineDash([3,4]);path([project(...p.p,.016),route[0]],'white',2);path([route.at(-1),project(...f.p,.016)],'white',2);C.setLineDash([])
 }
 C.restore()
 for(const q of lab.direct){
 const [x,y]=project(...q.p,.016),valid=lab.ok.includes(q)
 if((split&&x>=sx||lab.walkType==='road')&&!valid)continue
 dot(x,y,6,'#06212d');dot(x,y,4.5,valid?mint:apricot)
 if(!valid)dot(x,y,2.6,'#102434')
 studyHit(q,x,y,10,q.n+(valid?' · 路网 '+walks[p.i][1][q.i]+' m':' · 超出步行预算或缺少连接'))
 }
 const [x,y]=project(...p.p,.016);dot(x,y,9,'#032434');dot(x,y,6,'white');studyLabel(x,y-8,p.n,cyan)
 if(f){const [a,b]=project(...f.p,.016);if((!split||a>=sx)&&(lab.walkType!=='road'||lab.ok.includes(f)))studyLabel(a,Math.abs(y-b)<45?b+42:b-4,f.n,lab.ok.includes(f)?mint:apricot)}
 if(split){path([[sx,0],[sx,H]],'#ffe6b0',1.8);studyLabel(sx,H*.32,'直线  ◀  ▶  路网','#ffe6b0')}
 }
 if(k==='hill')placesStudy()
 C.restore()
}
function placesStudy(){
 for(const [name,x,z]of [['玄武湖',.45,-3.6],['夫子庙',.3457,1.9159],['钟山',5.539,-2.9521],['新街口',.1367,-.3929],['河西',-4.68,2.33],['长江',-5,-4.2]]){
 const [a,b]=project(x,z,.01)
 if(lab.mode==='arcs'&&lab.only)continue
 if(lab.mode==='hill'&&['新街口','玄武湖','夫子庙'].includes(name))continue
 if(a>60&&a<W-80&&b>125&&b<H-50)studyLabel(a,b,name,'#e0f0ef')
 }
}
function pickStudy(x,y){
 if(lab.mode==='hill'&&hillMesh){
 ray.setFromCamera({x:x*2/W-1,y:1-y*2/H},cam)
 const q=ray.intersectObject(hillMesh)[0]
 if(q){const {n}=lab.field,i=Math.round((q.point.z+10)*(n-1)/20)*n+Math.round((q.point.x+10)*(n-1)/20);lab.hot=i;describeHill();dirty=1}
 return
 }
 const p=lookup(x,y)?.arr[0];if(!p)return
 if(lab.mode==='arcs'){
 if(isF(p)){lab.edge=p.i;lab.focus=lab.edges.filter(e=>e.f===p).sort((a,b)=>a.d-b.d)[0].p.i}
 else{lab.focus=p.i;lab.edge=null}
 lab.only=true;renderStudy(true)
 }else if(lab.direct.includes(p)){lab.path=p;renderStudy()}
 else tip(p.n+' · 当前时长内未找到步行路径')
}
function drawRoadsNJ(p){
 if(!window.labRoads)return
 const [x,z]=p.p
 const id=[W,H,dpr,planar,x,z,...Object.values(view)].join('/')
 if(lab.roadCache===id){C.drawImage(lab.roadCanvas,0,0,W,H);return}
 const off=lab.roadCanvas||(lab.roadCanvas=document.createElement('canvas'))
 off.width=overlay.width;off.height=overlay.height
 const pen=off.getContext('2d');pen.setTransform(dpr,0,0,dpr,0,0)
 lab.roadCache=id
 pen.save()
 for(let teir=0;teir<=1;teir++){
  pen.beginPath()
  for(let i=Math.floor(x)-2;i<=Math.floor(x)+2;i++)for(let j=Math.floor(z)-2;j<=Math.floor(z)+2;j++){
   const set=window.labRoads[i+','+j]||[]
   for(let l=0;l<set.length;l+=5){
    if(set[l]!==teir)continue
    const a=project(set[l+1]/1000,set[l+2]/1000,.003),b=project(set[l+3]/1000,set[l+4]/1000,.003)
    if(a[0]<-9000||b[0]<-9000)continue
    pen.moveTo(...a);pen.lineTo(...b)
   }
  }
  pen.lineWidth=teir?2.2:.94;pen.strokeStyle=teir?'#abd5e05c':'#a3c6d734';pen.stroke()
 }
 pen.restore();C.drawImage(off,0,0,W,H)
}
function tickStudy(t){
 if(lab.mode!=='arcs'||!lab.playing||reduce||t-lab.stamp<33||flight||dirty)return
 lab.phase=t;lab.stamp=t;overlayDraw()
}
function setRise(){
 const {level,p}=lab.field,a=hillMesh.geometry.attributes.position
 for(let i=0;i<level.length;i++)a.setY(i,p[i*3+1]+level[i]*lab.height)
 a.needsUpdate=true;hillMesh.geometry.computeBoundingSphere();dirty=1
}
cardNJ.onchange=e=>{
 if(e.target.id!=='anchorNJ')return
 lab.only=!!e.target.value;lab.focus=e.target.value||'P020';lab.path=null;lab.edge=null;renderStudy(true)
}
cardNJ.oninput=e=>{
 const v=+e.target.value
 if(e.target.id==='bwNJ'){lab.bw=v/1000;$('bwText').textContent=v+' m';computeHill()}
 if(e.target.id==='htNJ'){lab.height=v;$('htText').textContent=v.toFixed(2)+'×';if(hillMesh)setRise()}
 if(e.target.id==='swipeNJ'){lab.slide=v;dirty=1}
}
barNJ.onclick=cardNJ.onclick=e=>{
 const b=e.target.closest('[data-lab]');if(!b)return
 const {lab:k,val:v}=b.dataset
 if(k==='download'){
 const p=byId[lab.focus],d=lab.direct.map(q=>[p.n,q.n,q.d,Math.round(dist(p,q)*1000),budgetNJ[p.i][q.i]??'未解算',lab.time,lab.ok.includes(q)?'是':'否'])
 const rows=[['起点','样本门店','行政区','直线距离（米）','估算路网距离（米）','时间预算（分钟）','预算内可达'],...d]
 const blob=new Blob(['\ufeff'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=p.n+'-'+lab.time+'分钟对照.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);return
 }
 if(k==='chart'){
 const idx=lab.mode==='hill'?0:2;leaveStudy();$('insights').click();document.querySelector('#atlas [data-topic="'+idx+'"]')?.click();return
 }
 if(k==='locate'){const rows=lab.near;if(!rows.length)return tip('此处 1 公里内没有样本');leaveStudy();groupFocus(rows);return}
 if(k==='rank'){
 const sorted=venues.filter(p=>walks[p.i]).map(p=>[p,eligible.filter(f=>walks[p.i][1][f.i]<=lab.time*80).length]).sort((a,b)=>b[1]-a[1])
 cardNJ.innerHTML='<h2>'+lab.time+' 分钟可达门店</h2>'+pillNJ('back',0,'← 返回对照',false)+'<div class="sList rankNJ">'+sorted.map(([p,num],i)=>pillNJ('rankTo',p.i,(i+1)+'　'+esc(p.n)+'　'+num+' 家',false)).join('')+'</div>';return
 }
 if(k==='rankTo'){lab.focus=v;lab.path=null}
 if(k==='time')lab.path=null
 if(k==='kind'||k==='time'||k==='km')lab[k]=+v
 if(k==='type')lab.walkType=v
 if(k==='route')lab.path=byId[v]
 const scroll=cardNJ.querySelector('.sList')?.scrollTop||0
 if(k==='edge')lab.edge=v
 if(k==='play')lab.playing=!lab.playing
 if(k==='cross')lab.cross=!lab.cross
 if(k==='all'){lab.only=false;lab.edge=null;lab.cross=false}
 renderStudy(['reset','km','time','all','rankTo'].includes(k))
 if((k==='route'||k==='edge')&&cardNJ.querySelector('.sList'))cardNJ.querySelector('.sList').scrollTop=scroll
}
let briefTimer,stepNJ=-1
function endBrief(){clearTimeout(briefTimer);stepNJ=-1;$('studyCue').hidden=true;$('brief').textContent='▶ 演示'}
function briefNJ(i){
 clearTimeout(briefTimer)
 if(i>=5){endBrief();hour=16.75;setScene(1);return}
 stepNJ=i;lab.only=false;lab.km=1;lab.cross=false;lab.focus='P020';lab.kind=0;lab.time=10;lab.bw=.55;lab.height=2.06;lab.playing=!reduce;lab.walkType='both'
 if(i<3)switchStudy(studyKeys[i],true)
 else{
  if(lab.mode)leaveStudy(false)
  setScene(1);if(planar)setPlan(false)
  if(i===3){hour=16.75;focusId=0;$('groveView').click()}
  else{hour=21;go({x:-.206,z:3.19,dist:1.6,pitch:.49,angle:-.38,lift:0},1100)}
 }
 $('studyCue').hidden=false;$('brief').textContent='■ 结束'
 $('studyCue').innerHTML='<span>0'+(i+1)+' / 05　'+['主城样本集中在哪里？','1 公里内共 988 对景食关联','新街口 · 直线与路网的差别','紫峰大厦 · 街区与幕墙','大报恩寺 · 城南夜景'][i]+'</span><button id="pauseNJ">暂停</button><button id="nextNJ">下一幕</button>'
 $('nextNJ').onclick=()=>briefNJ(i+1)
 $('pauseNJ').onclick=()=>{if(briefTimer){clearTimeout(briefTimer);briefTimer=null;$('pauseNJ').textContent='继续'}else{briefTimer=setTimeout(()=>briefNJ(i+1),5000);$('pauseNJ').textContent='暂停'}}
 briefTimer=setTimeout(()=>briefNJ(i+1),8000)
}
$('brief').onclick=()=>{if(stepNJ>=0){if(lab.mode)leaveStudy();else{endBrief();hour=16.75;setScene(1)}}else briefNJ(0)}
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(lab.mode)leaveStudy();else endBrief()}})
