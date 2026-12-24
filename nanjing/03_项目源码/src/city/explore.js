// Walking model in metres, 80 m/min. Raster and graph counts use distinct data.
const [walks,legs,walls]=WALK_DATA
let minutes=0,metric=0,subset=null,hour=21,landmarks=[],brush=null,cruise=null
const bands=['#4ddbc2','#f2cd6c','#fa8953'],metricNames=['样本密度','餐饮占比','业态多样性','景食均衡度']
const kind=p=>isF(p)?p.cat||'餐饮待核':'游玩景点'
function score(g){
 const n=g.arr.length,r=g.arr.filter(isF).length/n
 const counts=Array.from(d3.rollup(g.arr,v=>v.length,kind).values())
 g.kinds=counts.length
 g.value=[n/(2.598076*hexSize**2),r,-d3.sum(counts,v=>v/n*Math.log(v/n)),1-Math.abs(2*r-1)][metric]
 g.caption=metricNames[metric]+' '+(metric===1?(100*r).toFixed(0)+'%':g.value.toFixed(2))+(metric===0?' 条/km²':'')
}
function hexLegend(){
 const peak=d3.greatest(clusters,g=>g.value)
 $('legend').innerHTML='<select id="indicator" aria-label="颜色指标">'+metricNames.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')+'</select><select id="edge" aria-label="边长">'+[.25,.5,.55,1].map(v=>'<option value="'+v+'">'+v*1000+' m</option>').join('')+'</select><div class="spectrum"></div>'+['低 → 高 · 条/km²','全景点 → 全餐饮','Shannon H · 自然对数','单一 → 各半'][metric]+'<br>柱高 · '+(metric===2?'业态类数':'样本量')+'　数字 · 条数<br><button id="peak">'+(peak?'最高 '+peak.caption+' ↗':'暂无样本')+'</button>'
 $('indicator').value=metric;$('edge').value=hexSize
 $('indicator').onchange=e=>{metric=+e.target.value;update()}
 $('edge').onchange=e=>{hexSize=+e.target.value;update()}
 $('peak').onclick=()=>{if(peak){go({x:peak.x,z:peak.z,dist:6,pitch:1.19});openGroup(peak)}}
}
function walkPanel(p){
 const w=walks[p.i],section=document.createElement('section')
 box.querySelector('h3').before(section)
 if(!w){section.innerHTML='<p>街区参考点或附近缺少连通步道，仅显示直线距离。</p>';return}
 const rows=points.filter(q=>w[1][q.i]<=80*minutes).sort((a,b)=>w[1][a.i]-w[1][b.i]),fs=rows.filter(isF)
 const direct=points.filter(q=>q!==p&&walks[q.i]&&dist(q,p)<=minutes*.08)
 section.innerHTML='<b>步行范围</b><div class="chips">'+[0,5,10,15].map((m,i)=>'<button data-min="'+m+'" style="color:'+(bands[i-1]||'white')+'" aria-pressed="'+(m===minutes)+'">'+(m?m+' 分':'关闭')+'</button>').join('')+'</div>'+(minutes?'<p>路网可达 '+rows.length+' 处 · 游玩 '+(rows.length-fs.length)+' / 餐饮 '+fs.length+' / 餐饮细类 '+new Set(fs.map(q=>q.typ).filter(Boolean)).size+' 种<br>同半径直线 '+direct.length+' 处（可接入样本）</p><details><summary>查看步行清单及方法</summary><p>绿 5 分 · 黄 10 分 · 橙 15 分。OSM 道路双向最短路，每分 80 米。接入 '+w[0]+' 米，含两端直线接入。40 米栅格近似，未计门禁和等待，非导航。</p>'+rows.map(q=>'<button class="item" data-id="'+q.i+'">'+esc(q.n)+' · '+w[1][q.i]+' m</button>').join('')+'</details>':'<p>选择时长，与同半径直线圈比较。</p>')
 section.querySelectorAll('button[data-min]').forEach(b=>b.onclick=()=>{minutes=+b.dataset.min;detail();dirty=1;if(minutes)go({dist:(mobile?7:4.8)*Math.max(.6,minutes/15),pitch:1.28})})
}
const contours=new Map()
function walkInk(p){
 if(!minutes||!walks[p.i])return
 if(!contours.has(p.i)){
  const raw=unpack(walks[p.i][2])
  contours.set(p.i,d3.contours().size([65,65]).smooth(false).thresholds([-.5-150,-.5-100,-.5-50])(Array.from(raw,v=>-v)))
 }
 C.save()
 for(const [i,c] of contours.get(p.i).entries()){
  if(15-i*5>minutes)continue
  C.beginPath()
  for(const poly of c.coordinates)for(const ring of poly){
   ring.forEach(([u,v],j)=>{const [x,y]=project(p.p[0]+(u-32.5)*.04,p.p[1]+(v-32.5)*.04,.009);if(j)C.lineTo(x,y);else C.moveTo(x,y)})
   C.closePath()
  }
  C.fillStyle=bands[2-i]+'58';C.fill('evenodd');C.strokeStyle=bands[2-i];C.lineWidth=1.2;C.stroke()
 }
 C.setLineDash([4,4]);path(d3.range(85).map(i=>project(p.p[0]+minutes*.08*Math.cos(i*PI/42),p.p[1]+minutes*.08*Math.sin(i*PI/42),.012)),planar?'#513b37':'white',1.6);C.restore()
}
function groupFocus(rows,fit=true){
 if(!rows.length)return tip('范围内没有样本')
 stop();close();selected=null;mode='poi';slot=-1;zone='';strict=false;places=food=true;subset=new Set(rows);update()
 const xx=rows.map(p=>p.p[0]),zz=rows.map(p=>p.p[1])
 if(fit)go({x:d3.mean(d3.extent(xx)),z:d3.mean(d3.extent(zz)),pitch:1.38,angle:0,dist:Math.max(2.4,2.25*(d3.max(xx)-d3.min(xx))*H/W,2*(d3.max(zz)-d3.min(zz)))})
 const fs=rows.filter(isF),ps=rows.filter(q=>!isF(q)),pairs=ps.flatMap(p=>fs.filter(f=>!f.low&&dist(p,f)<=1))
 panelHTML('summary','选区统计 · '+rows.length+' 处','<h2>游玩 '+ps.length+'　餐饮 '+fs.length+'</h2><p>1 公里内 '+pairs.length+' 对景食关联，剔除街区参考店</p><button class="action" id="clearArea">恢复全市</button>'+Array.from(d3.rollup(rows,a=>a.length,kind),([n,k])=>'<p>'+esc(n)+' · '+k+'<meter min="0" max="'+rows.length+'" value="'+k+'"></meter></p>').join('')+list(rows))
 $('clearArea').onclick=()=>{subset=null;setScene(1)}
}
function selectArea(){
 close();stop();flight=null;mode='poi';selected=null;update()
 const layer=document.createElement('div');layer.id='brush';layer.innerHTML='<button class="glass">取消框选</button><i></i>';document.body.append(layer)
 layer.querySelector('button').onclick=()=>layer.remove()
 layer.onpointerdown=e=>{if(e.target!==layer)return;layer.setPointerCapture(e.pointerId);brush=[e.clientX,e.clientY]}
 layer.onpointermove=e=>{if(!brush)return;const [x,y]=brush;layer.lastChild.style.cssText='left:'+Math.min(x,e.clientX)+'px;top:'+Math.min(y,e.clientY)+'px;width:'+Math.abs(x-e.clientX)+'px;height:'+Math.abs(y-e.clientY)+'px'}
 layer.onpointerup=e=>{if(!brush)return;const [x,y]=brush;brush=null;layer.remove();groupFocus(points.filter(p=>{const [a,b]=pointAt(p);return (a-x)*(a-e.clientX)<=0&&(b-y)*(b-e.clientY)<=0}),false)}
 layer.onpointercancel=()=>{brush=null;layer.remove()}
}
const stopsNJ=['metro','P010','P028','P024','P007','P023']
const titles=['中华门站','大报恩寺','中华门','老门东','夫子庙','秦淮河']
const line=[],marksNJ=[0],mileage=[]
for(const leg of legs){
 for(const pt of leg){
  const last=line.at(-1)
  if(last&&last[0]===pt[0]&&last[1]===pt[1])continue
  mileage.push(last?mileage.at(-1)+Math.hypot(last[0]-pt[0],last[1]-pt[1]):0);line.push(pt)
 }
 marksNJ.push(mileage.at(-1))
}
const totalNJ=mileage.at(-1)
function localAt(m){
 const i=clamp(d3.bisectRight(mileage,m),1,line.length-1)
 return line[i].map((v,j)=>mix(line[i-1][j],v,(m-mileage[i-1])/(mileage[i]-mileage[i-1]))/1000)
}
function travel(i=0,play=false){
 stop();flight=null;selected=null;mode='poi';slot=-1;subset=null;zone='';places=food=true;strict=false;update()
 cruise={m:marksNJ[i],i,play:play&&i<5,wait:1900}
 const p=byId[stopsNJ[i]],pos=localAt(cruise.m)
 const foodList=pts.filter(q=>isF(q)&&!q.low&&Math.hypot(q.p[0]-pos[0],q.p[1]-pos[1])<.5).sort((a,b)=>dist(a,{p:pos})-dist(b,{p:pos})).slice(0,4)
 panelHTML('tour','城南步行 · '+(totalNJ/1000).toFixed(2)+' km · 约 '+Math.ceil(totalNJ/80)+' 分','<h2>'+('0'+(i+1))+'　'+titles[i]+'</h2><progress max="'+totalNJ+'" value="'+cruise.m+'"></progress><div class="chips"><button id="run">'+(cruise.play?'暂停':i===5?'重游':'播放')+'</button><button id="nextStop">下一站</button><button id="flat">'+(planar?'三维跟随':'二维俯视')+'</button></div><p id="travelled"></p><div class="chips">'+titles.map((s,j)=>'<button data-stop="'+j+'" aria-pressed="'+(i===j)+'">'+s+'</button>').join('')+'</div>'+(i===1?'<button class="action" id="visit">进入一塔三时 ↗</button>':'')+'<h3>站点周边 500 米 · 直线</h3>'+list(foodList)+'<p>OSM 步行路网节点间估算，每分钟 80 米。站点距道路约 4–103 米，未计接入、门禁与停留。仅供演示。</p>')
 if(p&&realPhotos[p.i])gallery(p)
 if($('visit'))$('visit').onclick=()=>{cruise.play=false;$('run').textContent='播放';enterTower()}
 $('run').onclick=()=>{if(i===5)return travel(0,true);cruise.play=!cruise.play;$('run').textContent=cruise.play?'暂停':'播放'}
 $('nextStop').onclick=()=>travel((i+1)%6)
 $('flat').onclick=()=>{setPlan(!planar);$('flat').textContent=planar?'三维跟随':'二维俯视'}
 box.querySelectorAll('[data-stop]').forEach(b=>b.onclick=()=>travel(+b.dataset.stop))
 go({x:pos[0],z:pos[1],dist:mobile?2.5:1.85,pitch:.76,angle:0},550)
 track(0)
}
function track(dt){
 if(panel!=='tour'||!cruise)return
 const t=cruise
 if(dt&&(!t.play||flight))return
 if(t.play&&!flight){
  t.wait-=dt
  if(t.wait<0){
   t.m+=dt*.125
   if(t.m>=marksNJ[t.i+1])return travel(t.i+1,true)
   const [x,z]=localAt(t.m)
   view.x=x;view.z=z;dirty=1
  }
 }
 $('travelled').textContent=Math.round(t.m)+' m　·　剩余约 '+Math.ceil((totalNJ-t.m)/80)+' 分钟'
 box.querySelector('progress').value=t.m
}
function inkTour(){
 const pts=line.map(([x,z])=>project(x/1000,z/1000,.012)),k=d3.bisectRight(mileage,cruise.m)
 const head=project(...localAt(cruise.m),.012)
 C.save()
 for(const [pathPts,color,w] of [[pts,'#092f42',8],[pts,'#ffe7ab',4],[[...pts.slice(0,k),head],planar?'#007b72':'#37f6dc',5]]){
  C.beginPath();let prev
  for(const [x,y] of pathPts){if(x===-1e5){prev=false;continue}if(prev)C.lineTo(x,y);else C.moveTo(x,y);prev=true}
  C.strokeStyle=color;C.lineWidth=w;C.stroke()
 }
 marksNJ.forEach((m,i)=>{const [x,y]=project(...localAt(m),.012);dot(x,y,12,'#143143');lit(x,y,13,'#ffe5a3')(i+1);lit(x,y-27,14,'white',true)(titles[i])})
 dot(...head,15,'#3bf4db65');dot(...head,7,'#fff');dot(...head,5,'#008c85');C.restore()
}
function enterTower(){stop();$('temple').hidden=false;$('inside').srcdoc=new TextDecoder().decode(unpack(TEMPLE))}
function studio(){
 stop();minutes=0;pairMap=false;
 panelHTML('studio','金陵 · 地图工具','<h2>山水光影</h2><p id="clockNJ"></p><input aria-label="场景时刻" id="hours" type="range" min="5" max="23" step=".25" value="'+hour+'"><div class="chips">'+['晨曦','日间','日落','夜泊'].map((s,i)=>'<button data-hour="'+[6,12,18,21][i]+'">'+s+'</button>').join('')+'</div><p>三维场景艺术光照，时刻仅示意。</p><button class="action" id="trip">城南六站 · 步行巡游 ↗</button><button class="action" id="pairNJ">全市景食网络 ↗</button><button class="action" id="rectNJ">框选地图 · 即时统计</button><button class="action" id="pure">纯地图模式</button><h3>地标近览</h3><div class="chips">'+sites.map(([n],i)=>'<button data-building="'+i+'">'+n+'</button>').join('')+'</div><p>大报恩寺使用项目保护塔模型，其余地标为简化示意。位置取项目代表点或近似中心，比例为展示优化。</p>')
 const setHour=v=>{hour=+v;night=hour<6||hour>=19;$('hours').value=v;$('clockNJ').textContent=String(Math.floor(hour)).padStart(2,'0')+':'+String(Math.round(hour%1*60)).padStart(2,'0')+'　南京 · 模拟光照';dirty=1}
 setHour(hour);$('hours').oninput=e=>setHour(e.target.value)
 box.querySelectorAll('[data-hour]').forEach(b=>b.onclick=()=>setHour(b.dataset.hour))
 $('trip').onclick=()=>travel();$('pairNJ').onclick=allLinks;$('rectNJ').onclick=selectArea
 $('pure').onclick=()=>{close();selected=null;document.body.classList.add('pure');dirty=1}
 box.querySelectorAll('[data-building]').forEach(b=>b.onclick=()=>{
  const [n,x,z,d]=sites[+b.dataset.building];stop();close();if(R)setPlan(false);build=true;selected=null;mode='poi';slot=-1;update()
  go({x,z,dist:d,angle:-.45,pitch:.49});tip(n+' · 地标示意')
 })
}
const sites=[['紫峰大厦',-.2122,-2.5262,2.4,.061],['南京长江大桥',-3.95,-8.41,4,0],['大报恩寺',-.2063,3.1928,1.2,.043],['中华门',-.3149,2.7966,1,.076],['中山陵',6.6017,-1.9156,1.4,.045],['鸡鸣寺',.9486,-2.5712,1,.032],['南京眼',-7.7972,4.6876,1.6,0],['南京奥体中心',-5.96,3.1,1.9,.159]]
function loadTower(group){
 const bytes=unpack('TOWER_BINARY'),dv=new DataView(bytes.buffer),size=dv.getUint32(12,true)
 const doc=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+size)))
 function read(i){
  const a=doc.accessors[i],b=doc.bufferViews[a.bufferView],n=a.type==='VEC3'?3:1
  const V=a.componentType===5126?Float32Array:a.componentType===5125?Uint32Array:Uint16Array
  return new T.BufferAttribute(new V(bytes.buffer,28+size+(b.byteOffset||0)+(a.byteOffset||0),a.count*n),n)
 }
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.26,emissive:0x785021})
 for(const m of doc.meshes){
  const p=m.primitives[0],geo=new T.BufferGeometry()
  for(const [key,k] of [['position','POSITION'],['normal','NORMAL'],['color','COLOR_0']])geo.setAttribute(key,read(p.attributes[k]))
  geo.setIndex(read(p.indices));group.add(new T.Mesh(geo,mat))
 }
 group.scale.set(.0025,.002103,.0025)
}
const lightNJ=new T.DirectionalLight(0xffdda3,2)
function buildCity(){
 scene.add(lightNJ,new T.HemisphereLight(0xc6edff,0x806347,1.75))
 const steel=0x66a7bb,ivory=0xe6d5b1,gold=0xffb750,red=0xba5033,blue=0x276798
 sites.forEach(([name,x,z],i)=>{
  const root=new T.Group(),fine=new T.Group();root.add(fine);scene.add(root);landmarks.push(root)
  const mats=new Map()
  function add(geo,c,a,b,d,detail=false){
   if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,metalness:c===steel?.55:.14,roughness:.39,emissive:c===gold?0xaf540b:0x091115}))
   const o=new T.Mesh(geo,mats.get(c));o.position.set(a,b,d);(detail?fine:root).add(o);return o
  }
  const cube=(a,b,d,w,h,l,c,det=false)=>add(new T.BoxGeometry(w,h,l),c,a,b,d,det)
  const oct=(b,r,s,h,c,det=false)=>add(new T.CylinderGeometry(s,r,h,8),c,0,b,0,det)
  const curve=(coords,r,c)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(coords.map(p=>new T.Vector3(...p))),36,r,7,false),c,0,0,0)
  if(![1,6].includes(i)){
   const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0x142535,transparent:true,depthWrite:false,opacity:.23}))
   shadow.rotation.x=-Math.PI/2;scene.add(shadow);root.userData.shadow=shadow
  }
  if(i===0){
   for(const [y,r,s,h] of [[.13,.054,.047,.26],[.31,.046,.035,.1],[.378,.032,.018,.036],[.423,.004,.002,.062]])oct(y,r,s,h,steel)
   for(let j=0;j<34;j++)oct(.012+j*.01,.054-j*.00045,.054-j*.00045,.001,j%6?ivory:gold,true)
   cube(.022,.195,0,.016,.39,.044,steel);oct(.455,.004,.001,.008,gold)
  }else if(i===1){
   root.rotation.y=-.55
   for(const y of [.043,.076])cube(0,y,0,1.97,.012,.045,ivory)
   for(let j=-5;j<=5;j++){
    cube(j*.193,.013,0,.021,.07,.05,steel)
    if(Math.abs(j)===5)cube(j*.193,.099,0,.043,.083,.064,red)
   }
   for(let j=0;j<100;j++)cube((j-49.5)*.0195,.06,0,.005,.039,.039,red,true).rotation.z=j%2?.57:-.57
  }else if(i===2){
   loadTower(fine);root.userData.proxy=oct(.092,.021,.005,.184,gold)
  }else if(i===3){
   for(let j=0;j<4;j++){
    cube(0,.017,.045-j*.03,.115,.034,.013,0x8a8478)
    cube(0,.039,.045-j*.03,.043,.009,.012,red,true)
    cube(0,.046,.045-j*.03,.051,.006,.018,blue,true)
   }
   for(let s of [-1,1])cube(.06*s,.016,0,.012,.032,.103,ivory)
  }else if(i===4){
   cube(0,.023,0,.064,.05,.048,ivory);cube(0,.054,0,.08,.013,.064,blue)
   for(let j=0;j<28;j++)cube(0,.016-j*.003,.03+j*.005,.035,.008,.006,ivory,true)
  }else if(i===5){
   for(let j=0;j<7;j++){oct(.008+.016*j,.015-j*.001,.014-j*.001,.016,gold);oct(.016+.016*j,.024-j*.001,.009,.009,red)}
   oct(.124,.004,0,.025,gold)
  }else if(i===6){
   root.rotation.y=-.88;cube(0,.029,0,.61,.012,.02,ivory)
   for(let s of [-1,1])for(let a of [-1,1])curve([[s*.21,.03,a*.007],[s*.127,.133,a*.044],[s*.078,.067,a*.019],[0,.03,a*.007]],.005,ivory)
  }else{
   const ring=add(new T.TorusGeometry(.115,.034,12,60),ivory,0,.034,0)
   ring.rotation.x=PI/2;ring.scale.y=1.26
   for(let s of [-1,1])curve([[.083*s,0,-.147],[.132*s,.1,0],[.083*s,0,.147]],.007,red)
  }
 })
 const chunks=[]
 for(const wall of walls)for(let i=1;i<wall.length;i++){
  const [x,z]=wall[i-1].map(v=>v/1000),[u,v]=wall[i].map(v=>v/1000)
  if(Math.hypot(x-u,z-v)<.4)chunks.push([(x+u)/2,(z+v)/2,Math.hypot(x-u,z-v),Math.atan2(z-v,u-x)])
 }
 const battlements=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0x998364}),chunks.length)
 const temp=new T.Object3D()
 battlements.userData.align=()=>{chunks.forEach(([x,z,w,a],j)=>{temp.position.set(x,alt(x,z)*exag+.007,z);temp.rotation.y=a;temp.scale.set(w+.002,.024,.012);temp.updateMatrix();battlements.setMatrixAt(j,temp.matrix)});battlements.instanceMatrix.needsUpdate=true}
 scene.add(battlements);landmarks.push(battlements)
}
function environment(){
 const angle=(hour-6)/12*PI,warm=Math.exp(-Math.pow((hour-18)/1.55,2))+.64*Math.exp(-Math.pow((hour-6)/1.4,2))
 U.dusk.value=warm;U.az.value=Math.cos(angle)
 lightNJ.position.set(Math.cos(angle)*10,Math.max(1,Math.sin(angle)*9),4);lightNJ.intensity=.55+white*2
 landmarks.forEach((obj,i)=>{
  obj.visible=build&&view.dist<30&&mode!=='hex'
  if(i===8){if(obj.userData.gain!==exag){obj.userData.align();obj.userData.gain=exag}return}
  const [,x,z]=sites[i];obj.position.set(x,alt(x,z)*exag,z)
  obj.visible&&=Math.hypot(x-view.x,z-view.z)<view.dist*1.48
  const shadow=obj.userData.shadow
  if(shadow){
   shadow.visible=obj.visible&&white>.1
   const h=[.6,0,.2,.07,.09,.18,0,.11][i],l=h*(.32+1.55*Math.abs(U.az.value))
   shadow.position.set(x-U.az.value*l*.5,obj.position.y+.002,z-l*.2)
   shadow.scale.set(l,sites[i][4]*1.3,1);shadow.rotation.order='YXZ';shadow.rotation.y=-Math.atan2(.4,U.az.value)
   shadow.material.opacity=.21*white
  }
  obj.children[0].visible=view.dist<8
  if(obj.userData.proxy)obj.userData.proxy.visible=view.dist>=8
  obj.scale.y=i===1||i===6?1.3:i===2?1.07:i===0?1.46:Math.min(1.85,.55+.39*exag)
 })
}
let pairMap=false,linksNJ=[]
function pairInk(){
 const t=performance.now()
 C.save()
 C.fillStyle=planar?'#fff6e890':'#03192793';C.fillRect(0,0,W,H)
 C.strokeStyle=planar?'#b84c24':'#ffb765';C.lineWidth=1.5
 const projected=new Map(points.map(p=>[p,pointAt(p)]))
 const visible=new Set()
 for(const [p,f] of linksNJ){
  if(!projected.has(p)||!projected.has(f))continue
  const [x,y]=projected.get(p),[a,b]=projected.get(f)
  if(x<-100||x>W+100||y<-100||y>H+100||a<0||b<0)continue
  visible.add(p);visible.add(f)
  const cy=Math.min(y,b)-Math.hypot(a-x,b-y)*.35
  C.strokeStyle=dist(p,f)<.5?(planar?'#097576':'#77ffe3'):'#ffae63';C.globalAlpha=.49;C.beginPath();C.moveTo(x,y);C.quadraticCurveTo((x+a)/2,cy,a,b);C.stroke()
  if(!reduce&&(+f.i.slice(1)+ +p.i.slice(1))%5===0){
   const u=(t/3100+Number(p.i.slice(1))*.141)%1,v=1-u
   C.globalAlpha=.9;dot(mix(x,a,u),y*v*v+2*v*u*cy+b*u*u,1.8,planar?'#653a20':'#fff1bc')
  }
 }
 C.globalAlpha=1
 for(const p of visible){
  const [x,y]=projected.get(p)
  dot(x,y,5,planar?'white':'#102e3d');dot(x,y,3.6,isF(p)?'#ff9649':planar?'#127a99':'#5df2ed')
  hits.push({x,y,rad:7,arr:[p],label:p.n})
 }
 C.restore()
 if(annotations&&!planar){const saved=road;road=false;drawNames([]);road=saved}
}
function allLinks(){
 stop();close();mode='pair';subset=null;strict=true;places=food=true;zone='';slot=-1;selected=null;update()
 const foodPts=points.filter(isF)
 linksNJ=points.filter(p=>!isF(p)).flatMap(p=>foodPts.filter(f=>dist(p,f)<=1).map(f=>[p,f]))
 pairMap=true;go({x:.1,z:1.4,dist:mobile?12:8,angle:0,pitch:1.14})
 tip('全市 '+linksNJ.length+' 对 · 1 公里内空间邻近，不代表客流。点选查看局部。',6500)
}
