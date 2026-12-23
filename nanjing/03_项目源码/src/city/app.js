const icons={
 map:'M3 8 12 3 21 8 12 13Z M3 12l9 5 9-5 M3 16l9 5 9-5',
 hex:'M12 2 21 7v10l-9 5-9-5V7Z M3 7l9 5 9-5M12 12v10',
 link:'M6 7a3 3 0 1 0 0 .01M21 6a3 3 0 1 0 0 .01M15 19a3 3 0 1 0 0 .01M6 7l9-1M5 9l5 7M17 9l-4 7',
 search:'M17 10a7 7 0 1 0 0 .1M15 15l6 6',sun:'M17 12a5 5 0 1 0 0 .1M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 moon:'M19.5 14A9 9 0 0 1 10 4a9 9 0 1 0 9.5 10Z',full:'M9 3H3v6M15 3h6v6M3 15v6h6m6 0h6v-6',
 info:'M22 12a10 10 0 1 0 0 .1M12 11v6m0-10v.5',
 settings:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h5m4 0h9M12 6a2 2 0 1 0 0 .01M18 12a2 2 0 1 0 0 .01M12 18a2 2 0 1 0 0 .01',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',home:'M3 11l9-8 9 8m-16-1v10h14V10M10 20v-6h4v6',tilt:'M3 16l6-9h9l3 9H3Z M7 20h10',orbit:'M7 6A9 7 0 1 1 4 16M7 2v5H2',fly:'M5 4l15 8-15 8z',stop:'M6 5v14m12 0V5'}
function icon(n){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[n]+'"/></svg>'}
const btn=(i,n,t)=>'<button id="'+i+'" class="icon glass" aria-label="'+t+'" title="'+t+'">'+icon(n)+'</button>'
const modes=[['poi','城市沙盘','map'],['hex','资源集聚','hex'],['pair','景食关联','link']]
const views=[
 ['全市',0,8,225,0,1.49,'M4 23l7-15 10 3 10-7 11 4-5 16-11-3-11 5zM21 11l-6 15m16-22-5 17'],
 ['主城',view.x,view.z,view.dist,view.angle,view.pitch,'M2 25h44M6 25V13h7v12m2 0V6l7-3v22m2 0V10h8v15m2 0V15h8v10M18 9v4m10 1v4'],
 ['长江',-5.1,-6.9,10,.65,.43,'M2 17h44M9 24V4h4v20M34 24V4h4v20M2 15l7-9m4 0q10 17 21 0m4 0 8 9M2 25q6-3 12 0t12 0 12 0 8 0'],
 ['新街口',0,-1.03,3.8,.38,.43,'M2 25h44M7 25V11h7v14m3 0V9h5V5h5v4h4v16M25 5V1m9 24V14h7v11M21 14h6m-6 4h6'],
 ['钟山',5.8,-2.2,7.5,-.48,.5,'M2 24 15 8l6 7L29 3l17 21H2ZM22 24 33 9m-22 4 5 1 2-2M11 5a3 3 0 1 0 0 .1'],
 ['秦淮',.46,2.19,3.1,.68,.65,'M1 21h10q12-16 25 0h11M7 19v-7h32v7M3 9q15 0 21-7 6 7 21 7L40 12H8ZM2 26q6-3 12 0t12 0 12 0 8 0'],
 ['报恩寺',-.2063,3.1928,2.8,-.52,.54,'M24 1v4m-12 5 12-5 12 5H12Zm5 1v3l-7 3h28l-7-3v-3M16 18v3l-8 3h32l-8-3v-3M15 25v2h18v-2']]
const isF=p=>p.i[0]==='F',byId=Object.fromEntries(pts.map(p=>[p.i,p])),dist=(a,b)=>Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1])
const esc=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
$('switch').innerHTML=modes.map(([k,t,i])=>'<button data-mode="'+k+'">'+icon(i)+t+'</button>').join('')
$('tools').innerHTML='<button class="glass caps" id="find" title="查找地点" aria-label="查找地点">'+icon('search')+'<span>查找地点</span></button>'+btn('day','sun','切换昼夜')+btn('full','full','全屏')+btn('help','info','操作与数据说明')
$('right').innerHTML='<button id="compass" class="glass icon" aria-label="朝北" title="朝北"><div id="north">N<svg viewBox="0 0 24 24"><path d="M12 1 5 21l7-5 7 5z"/><path fill="currentColor" d="M12 1 5 21l7-5z"/></svg></div></button><div class="glass stack">'+btn('plus','plus','放大')+btn('minus','minus','缩小')+'</div><div class="glass stack">'+btn('tilt','tilt','切换俯视与倾斜')+btn('orbit','orbit','环绕观察')+btn('home','home','回到主城并重置筛选')+'</div>'
$('right').querySelectorAll('.stack .icon').forEach(a=>a.classList.remove('glass'))
$('filterMore').innerHTML=icon('settings')+'<span>图层与高度</span><span>›</span>'
$('scenes').innerHTML=views.map(([name,,,,,,path],i)=>'<button data-v="'+i+'"><svg viewBox="0 0 48 29"><path d="'+path+'"/></svg>'+name+'</button>').join('')
Object.keys(dists).forEach(d=>$('areas').add(new Option(d,d)))
let panel='',timer,seq=0,slot=1,tipTimer,animUntil=0,last=0,prevSearch='',panelPts=[],hexSize=.55,mesh=null,flightClock=0
const box=$('box'),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
// Keep the analytical map in the same kilometre plane as the city model.
let planar=!R||location.hash==='#2d'
let orbitPose={angle:view.angle,pitch:view.pitch}
const sheet=document.createElement('canvas')
sheet.id='plan'
sheet.className='screen'
map.after(sheet)
let paperCache=[],paperKey=''
const mapChoice=document.createElement('div')
mapChoice.id='mapChoice'
mapChoice.className='glass'
mapChoice.innerHTML='<button id="planMode" title="二维景食地图">2D</button><button id="modelMode" title="三维城市沙盘">3D</button>'
$('right').prepend(mapChoice)
$('tools').insertAdjacentHTML('afterbegin','<button class="glass caps" id="walkMap" title="原版游线与补充景点">景点与路线</button>')
// Original Jinling guide coordinates are GCJ-02. Interpolate the local offset
// from paired WGS84 and GCJ-02 coordinates in the research sample.
const guideData=[{"title":"中华门 · 大报恩寺 · 老门东","spots":[{"name":"中华门地铁站","lat":32.006748,"lng":118.774447,"tip":"下车起点"},{"name":"大报恩寺遗址公园","lat":32.009204,"lng":118.78301,"tip":"琉璃塔遗址，重现千年地标"},{"name":"秦淮河外环游船","lat":32.0128,"lng":118.78182,"tip":"水上观金陵，桨声灯影"},{"name":"中华门城墙","lat":32.0128,"lng":118.781821,"tip":"现存最大瓮城，夜间灯光秀"},{"name":"城墙博物馆","lat":32.012551,"lng":118.783016,"tip":"了解明城墙营建史"},{"name":"先锋书店(老门东店)","lat":32.011452,"lng":118.785259,"tip":"文艺打卡"},{"name":"老门东","lat":32.011604,"lng":118.787645,"tip":"金陵传统民居聚集地，美食非遗"}]},{"title":"大行宫 · 总统府 · 六朝博物馆","spots":[{"name":"大行宫地铁站","lat":32.041737,"lng":118.794787,"tip":"下车起点"},{"name":"总统府","lat":32.044228,"lng":118.797398,"tip":"近代史遗址，民国建筑群"},{"name":"1912街区","lat":32.044777,"lng":118.795778,"tip":"民国风情休闲街区"},{"name":"六朝博物馆","lat":32.04284,"lng":118.799124,"tip":"宝藏博物馆，体验感很好"},{"name":"江宁织造博物馆","lat":32.042136,"lng":118.794071,"tip":"红楼梦爱好者强推"},{"name":"毗卢寺","lat":32.042875,"lng":118.803341,"tip":"求事业，秋天银杏叶很美"},{"name":"科巷美食街","lat":32.039046,"lng":118.79637,"tip":"本地人美食街，性价比高"}]},{"title":"明故宫 · 南博 · 新街口","spots":[{"name":"明故宫地铁站","lat":32.039218,"lng":118.819746,"tip":"下车起点"},{"name":"南京博物院","lat":32.040802,"lng":118.825064,"tip":"需预约，一院六馆，预计2万步"},{"name":"新街口","lat":32.0415,"lng":118.788055,"tip":"晚饭+逛街，中华第一商圈"}]},{"title":"鸡鸣寺 · 玄武湖 · 颐和路","spots":[{"name":"鸡鸣寺地铁站","lat":32.057266,"lng":118.798082,"tip":"下车起点"},{"name":"鸡鸣寺","lat":32.061061,"lng":118.795246,"tip":"南朝四百八十寺之首，1-2小时"},{"name":"明城墙(台城段)","lat":32.061269,"lng":118.803085,"tip":"登城望玄武湖"},{"name":"玄武湖游船","lat":32.065487,"lng":118.810685,"tip":"五洲风光"},{"name":"颐和路","lat":32.063603,"lng":118.767072,"tip":"民国公馆区，梧桐漫步"}]},{"title":"红山动物园 · 长江轮渡 · 浦口火车站","spots":[{"name":"红山动物园地铁站","lat":32.095774,"lng":118.802053,"tip":"下车起点"},{"name":"红山森林动物园","lat":32.091808,"lng":118.802932,"tip":"中国最美动物园之一，爬山较累"},{"name":"中山码头","lat":32.087671,"lng":118.733456,"tip":"乘坐长江轮渡，2元过江"},{"name":"浦口火车站","lat":32.09675,"lng":118.72012,"tip":"《背影》原型地点，民国风情"},{"name":"南京长江大桥","lat":32.116067,"lng":118.738835,"tip":"步行上桥观长江"}]},{"title":"夫子庙 · 科举博物馆 · 白鹭洲灯会","spots":[{"name":"夫子庙地铁站","lat":32.023567,"lng":118.791072,"tip":"下车起点"},{"name":"夫子庙商业街","lat":32.020414,"lng":118.789464,"tip":"逛即可，不推荐进夫子庙，有点小贵"},{"name":"科举博物馆(江南贡院)","lat":32.020795,"lng":118.790669,"tip":"地下4-5层，沉浸式体验"},{"name":"瞻园","lat":32.021034,"lng":118.785163,"tip":"金陵名园，类似苏州园林"},{"name":"愚园(胡家花园)","lat":32.015967,"lng":118.773568,"tip":"小众园林"},{"name":"南京万象天地","lat":32.021543,"lng":118.779988,"tip":"河西新商业地标"},{"name":"白鹭洲公园","lat":32.017888,"lng":118.79513,"tip":"灯会(12-5月)，秦淮夜景"}]},{"title":"莫愁湖 · 南湖东路 · 鱼嘴湿地日落","spots":[{"name":"莫愁湖地铁站","lat":32.037428,"lng":118.759568,"tip":"下车起点"},{"name":"莫愁湖公园","lat":32.03383,"lng":118.759541,"tip":"胜棋楼、郁金堂"},{"name":"南湖东路","lat":32.027664,"lng":118.75698,"tip":"citywalk，八十年代老街+美食"},{"name":"河西CBD有轨列车","lat":32.00502,"lng":118.72868,"tip":"体验河西有轨电车"},{"name":"鱼嘴湿地公园","lat":31.974255,"lng":118.666004,"tip":"长江日落绝佳地"}]},{"title":"绿博园 · 遇难同胞纪念馆","spots":[{"name":"绿博园地铁站","lat":32.024161,"lng":118.716735,"tip":"下车起点"},{"name":"绿博园","lat":32.019739,"lng":118.709711,"tip":"荷兰园很美，春天成片郁金香"},{"name":"侵华日军南京大屠杀遇难同胞纪念馆","lat":32.035217,"lng":118.742372,"tip":"需预约，保持肃穆"}]},{"title":"牛首山 · 金陵小城","spots":[{"name":"牛首山","lat":31.903309,"lng":118.74415,"tip":"佛顶宫，文化旅游区"},{"name":"金陵小城","lat":31.899529,"lng":118.721906,"tip":"夜景很美，六朝风韵"}]},{"title":"其他推荐景点","spots":[{"name":"明孝陵","lat":32.051926,"lng":118.840463,"tip":"明太祖陵寝，世界遗产"},{"name":"中山陵","lat":32.054508,"lng":118.854097,"tip":"孙中山陵寝，免费"},{"name":"美龄宫","lat":32.045458,"lng":118.846557,"tip":"宋美龄旧居，空中俯瞰似项链"},{"name":"音乐台","lat":32.055096,"lng":118.855382,"tip":"中山陵旁，白鸽飞舞"},{"name":"梧桐大道","lat":32.04605,"lng":118.841586,"tip":"陵园路梧桐隧道，拍照圣地"},{"name":"中山植物园","lat":32.0554,"lng":118.831762,"tip":"最好租一个电动车"},{"name":"紫金山日出","lat":32.070427,"lng":118.853276,"tip":"头陀岭看日出"},{"name":"银杏湖乐园","lat":31.803904,"lng":118.714608,"tip":"主题乐园"},{"name":"石臼湖","lat":31.46746,"lng":118.882541,"tip":"天空之镜、宫崎骏海上列车"}]}]

const offsets=pts.filter(p=>+p.g?.[0]>118&&+p.g[0]<120&&Math.abs(p.g[0]-p.lng)<.012&&Math.abs(p.g[1]-p.lat)<.01)
function shiftAt(lon,lat){
 let a=0,b=0,t=0
 for(const p of offsets){
  const w=1/(1e-7+((p.lng-lon)*.85)**2+(p.lat-lat)**2)**2
  a+=(p.g[0]-p.lng)*w;b+=(p.g[1]-p.lat)*w;t+=w
 }
 return t?[a/t,b/t]:[.0051,-.00215]
}
function guideXY(p){
 const [dx,dy]=shiftAt(p.lng-.0051,p.lat+.00215)
 return [(p.lng-dx-118.78)*94.36,(32.04-p.lat+dy)*111.1]
}
const streets=new Map()
let routeIndex=-1,station=-1
function drawStreets(c,r){
 if(!road||!water)return false
 const lon=118.78+view.x/94.36,lat=32.04-view.z/111.1
 const [dx,dy]=shiftAt(lon,lat),L=(lat+dy)*PI/180
 const level=clamp(Math.round(Math.log2(r*94.36*360/256)),3,18)
 const n=2**level,sx=r*94.36*360/n,sy=r*111.1*360*Math.cos(L)/n
 const x0=(lon+dx+180)*n/360-W/2/sx,y0=(1-Math.asinh(Math.tan(L))/PI)*n/2-focusY()/sy
 let count=0
 c.setTransform(dpr,0,0,dpr,0,0)
 c.imageSmoothingQuality='high'
 for(let i=Math.floor(x0);i<x0+W/sx;i++)for(let j=Math.floor(y0);j<y0+H/sy;j++){
  const key=level+'/'+i+'/'+j
  let tile=streets.get(key)
  if(!tile&&!flight&&navigator.onLine){
   tile=new Image()
   tile.onload=()=>{if(planar)dirty=1}
   tile.onerror=()=>setTimeout(()=>streets.delete(key),25000)
   tile.src='https://webrd0'+(1+(i+j)%4)+'.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x='+i+'&y='+j+'&z='+level
   streets.set(key,tile)
   if(streets.size>220)streets.delete(streets.keys().next().value)
  }
  if(tile?.naturalWidth){
   const x=(i-x0)*sx,y=(j-y0)*sy
   c.drawImage(tile,x,y,sx+.55,sy+.55);count++
  }
 }
 return count>0
}
window.addEventListener('online',()=>{streets.clear();dirty=1})
function guidePanel(id=-1,k=-1){
 stop();if(mode!=="poi"||selected){mode="poi";selected=null;update()}routeIndex=id;station=k
 const route=guideData[id]
 const row=(i,label,sub)=>'<button class="item" data-guide="'+i+'"><span class="name">'+esc(label)+'</span><small>'+esc(sub)+'</small></button>'
 panelHTML('guide','金陵漫游 · 景点与路线',route?
 '<button class="action" id="guideAll">← 全部路线</button><h2>'+esc(route.title)+'</h2><p>'+(id===9?'独立景点，点击定位':'按站点顺序连线，仅示意游览顺序')+'</p>'+route.spots.map((p,i)=>row(i,(i+1)+'　'+p.name,i===k?'当前':'定位')+(i===k?'<p>'+esc(p.tip||'')+'</p>':'')).join(''):
 '<h2>九条金陵游线</h2><p>原版导览 · 不计入统计样本</p>'+guideData.map((v,i)=>row(i,v.title,v.spots.length+' 处')).join(''))
 if(route){
  $('guideAll').onclick=()=>guidePanel()
  const a=(k<0?route.spots:[route.spots[k]]).map(guideXY),xs=a.map(p=>p[0]),ys=a.map(p=>p[1])
  const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys)
  const dist=Math.max(2.4,2.4*h,2.1*w*H/Math.max(240,W-(mobile?0:560)))
  go({x:Math.min(...xs)+w/2+(mobile?0:55)*.67*dist/H,z:Math.min(...ys)+h/2+(mobile?.18:0)*.67*dist,dist})
 }
 box.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>{
  const i=+b.dataset.guide
  if(route){guidePanel(id,i);box.querySelector('[data-guide="'+i+'"]').scrollIntoView({block:'nearest'})}
  else guidePanel(i)
 })
}
function routeInk(){
 if(!planar||panel!=='guide'||routeIndex<0)return
 const a=guideData[routeIndex].spots.map(p=>project(...guideXY(p)))
 C.save()
 if(routeIndex!==9){path(a,'white',6);path(a,'#91482e',3)}
 C.textAlign='center';C.textBaseline='middle';C.font='bold 12px sans-serif'
 a.forEach(([x,y],i)=>{dot(x,y,12,'white');dot(x,y,10,i===station?'#167576':'#91482e');C.fillStyle='#fff';C.fillText(i+1,x,y)})
 C.restore()
}
$('walkMap').onclick=()=>guidePanel()
$('scale').insertAdjacentHTML('beforeend','<span id="mapSource"></span>')
function syncMode(){
 $('mapSource').hidden=!planar
 if(!planar&&panel==='guide')close()
 document.body.classList.toggle('hasPlan',planar)
 sheet.hidden=!planar
 $('modelMode').disabled=!R
 $('modelMode').setAttribute('aria-pressed',!planar)
 $('planMode').setAttribute('aria-pressed',planar)
 $('switch').querySelector('[data-mode=poi]').innerHTML=icon('map')+(planar?'景食地图':'城市沙盘')
 if(panel==='layers')settings()
 $('hover').hidden=true
 dirty=1
}
function setPlan(value){
 if(value===planar||(!value&&!R))return
 stop()
 if(flight){Object.assign(view,flight.to);flight=null}
 if(value)orbitPose={pitch:view.pitch,angle:view.angle}
 else Object.assign(view,orbitPose)
 planar=value
 $('hint').hidden=true
 if(['','#2d','#3d'].includes(location.hash)){
   try{history.replaceState(null,'',value?'#2d':'#3d')}catch{}
 }
 syncMode()
}
$('planMode').onclick=()=>setPlan(true)
$('modelMode').onclick=()=>setPlan(false)
window.addEventListener('hashchange',()=>{
 if(['#2d','#3d'].includes(location.hash))setPlan(location.hash==='#2d')
})
syncMode()
function scale2D(){return H/(2*Math.tan(37*PI/360)*view.dist)}
function focusY(){return H*(mobile&&panel==='detail'?.379:.5)}
function paperTile(texture,limit){
 const img=texture.image,o=document.createElement('canvas')
 o.width=Math.min(limit,img.width)
 o.height=Math.round(o.width*img.height/img.width)
 const c=o.getContext('2d')
 c.drawImage(img,0,0,o.width,o.height)
 const pixels=c.getImageData(0,0,o.width,o.height),d=pixels.data
 for(let i=0;i<d.length;i+=4){
   const shade=(d[i]-118)*.19
   const river=water?clamp((d[i+1]-30)/160,0,1):0
   const street=road?d[i+2]/255:0
   const park=clamp((145-d[i+3])/95,0,1)
   const block=clamp((d[i+3]-160)/95,0,1)
   const base=shade-block*12
   d[i]=mix(mix(248+base-42*park,151,river),255,street)
   d[i+1]=mix(mix(244+base-14*park,205,river),253,street)
   d[i+2]=mix(mix(232+base-25*park,216,river),248,street)
   d[i+3]=255
 }
 c.putImageData(pixels,0,0)
 return o
}
function drawPlan(){
 const key=road+'-'+water
 if(key!==paperKey){
   paperCache=[paperTile(U.allMap.value,1536),paperTile(U.coreMap.value,mobile?2048:3072)]
   paperKey=key
 }
 if(sheet.width!==overlay.width||sheet.height!==overlay.height){
   sheet.width=overlay.width;sheet.height=overlay.height
 }
 const c=sheet.getContext('2d'),r=scale2D()
 c.setTransform(dpr,0,0,dpr,0,0)
 c.fillStyle='#f4f0e6';c.fillRect(0,0,W,H)
 c.translate(W/2-view.x*r,focusY()-view.z*r)
 c.drawImage(paperCache[0],-60*r,-80*r,120*r,180*r)
 c.drawImage(paperCache[1],-16*r,-16*r,32*r,32*r)
 $('mapSource').textContent=drawStreets(c,r)?'高德地图':'本地底图'
 $('north').style.transform='none'
}
function planarHex(g,x,y,r){
 const vertices=Array.from({length:7},(_,k)=>[x+r*Math.cos(k*PI/3),y+r*Math.sin(k*PI/3)])
 path(vertices,'#fffdf5',1.2,g.fill2D)
}

function tip(t,d=3400){clearTimeout(tipTimer);$('hint').textContent=t;$('hint').hidden=false;tipTimer=setTimeout(()=>$('hint').hidden=true,d)}
function close(){box.hidden=true;panel='';hover=null;$('hover').hidden=true;dirty=1}
function panelHTML(id,t,body){
 panel=id;box.hidden=false;box.scrollTop=0;box.innerHTML='<div class="row between"><span class="over">'+t+'</span><button class="x" aria-label="关闭">×</button></div>'+body;box.querySelector('.x').onclick=()=>{if(panel==='detail')selected=null;close()};dirty=1
}
function list(q,withDist=false){return q.map(p=>'<button class="item" data-id="'+p.i+'"><i class="pin '+(isF(p)?'eat':'')+'"></i><span class="name">'+esc(p.n)+'</span><small>'+(withDist?Math.round(dist(selected,p)*1000)+' m':p.d)+'</small></button>').join('')||'<p>没有匹配的样本</p>'}
box.onclick=e=>{let p=e.target.closest('[data-id]');if(p)choose(byId[p.dataset.id])}
function search(){
 stop();panelHTML('find','按名称或编号查找','<input id="search" aria-label="输入地点名称或编号" placeholder="夫子庙、汤包、P010…"><div id="total" class="muted"></div><div id="result"></div>')
 let s=$('search');s.value=prevSearch;s.oninput=()=>{prevSearch=s.value.trim().toLowerCase();let v=points.filter(p=>(p.n+p.i+p.a+p.typ+p.cat).toLowerCase().includes(prevSearch));$('total').textContent='当前筛选中有 '+v.length+' 条结果';$('result').innerHTML=list(v)}
 s.onkeydown=e=>{if(e.key==='Enter')$('result').querySelector('button')?.click()};s.oninput();s.focus();s.select()
}
function nearby(r){return points.filter(p=>isF(p)!==isF(selected)&&dist(p,selected)<=r).sort((p,q)=>dist(selected,p)-dist(selected,q))}
function detail(){
 if(!selected)return
 let p=selected,items=nearby(range),f=isF(p)
 panelHTML('detail',p.i+'　'+p.d+' · '+(f?'美食门店':'景点代表点'),'<h2>'+esc(p.n)+'</h2><p>'+esc([p.typ,p.a].filter(Boolean).join(' · '))+'</p><div class="muted">'+p.s+'　<a href="'+esc(p.u)+'" target="_blank" rel="noopener">坐标来源 ↗</a><br>WGS84　'+p.lng.toFixed(5)+'，'+p.lat.toFixed(5)+'</div>'+(p.low?'<p style="color:var(--gold)">仅作街区参考，门牌或分店仍待核实。</p>':'')+(p.i==='P010'?'<button id="enter" class="action">进入「一塔三时」 · 3D 漫游 ↗</button>':'')+'<h3>附近'+(f?'景点':'门店')+'　'+items.length+'</h3><div class="chips"><button data-r=".5">500 米</button><button data-r="1">1 公里</button>'+(range>1?'<button data-r="'+range+'">'+range+' 公里</button>':'')+'</div><p>按当前筛选估算直线距离，步行需另查路线。</p>'+list(items,true))
 box.querySelectorAll('[data-r]').forEach(b=>{b.classList.toggle('on',+b.dataset.r===range);b.onclick=()=>{range=+b.dataset.r;detail();if(view.dist<range*3.8)go({dist:range*4});dirty=1}})
 if($('enter'))$('enter').onclick=()=>{stop();$('temple').hidden=false;$('inside').srcdoc=new TextDecoder().decode(unpack(TEMPLE))}
}
$('leave').onclick=()=>{$('temple').hidden=true;$('inside').removeAttribute('srcdoc');dirty=1}
function choose(p){
 stop();if(!points.includes(p)){zone='';strict=false;food=places=true;update()}
 if(mode==='hex')mode='poi'
 selected=p;slot=p.i==='P010'?6:-1;update();detail()
 go({x:p.p[0],z:p.p[1],pitch:.76,dist:(mobile?5.7:4.3)*Math.max(.74,range),angle:view.angle},930)
}
function settings(){
 panelHTML('layers','图层与高度','<h2>山水与街巷</h2>'+[['build','建筑轮廓',build],['unknown','显示地表差值估高建筑',unknown],['water','水系',water],['road','路网',road],['border','区县边界',border],['labels','地标文字',annotations],['strict','排除街区参考点',strict]].map(([k,t,v])=>'<label>'+t+'<input type="checkbox" data-layer="'+k+'" '+(v?'checked':'')+'></label>').join('')+'<label>纵向倍率 <span id="ratio">'+exag+'×</span><input type="range" min="1" max="5" step=".1" id="factor" value="'+exag+'"></label><p>1× 还原等比地形和建筑。默认地形放大 3.4 倍，建筑约 2.85 倍。远景自动隐藏建筑体块。原始高度与按层估算建筑在关闭地表估高后保留。</p>')
 box.querySelectorAll('input[data-layer]').forEach(el=>el.onchange=()=>{let c=el.checked;switch(el.dataset.layer){case'build':build=c;break;case'unknown':unknown=c;break;case'water':water=c;break;case'road':road=c;break;case'border':border=c;break;case'labels':annotations=c;break;case'strict':strict=c;break}update()})
 $('factor').oninput=e=>{exag=+e.target.value;$('ratio').textContent=exag+'×';if(mode==='hex')makeHex();dirty=1}
}
function info(){panelHTML('info','金陵四景　 /　南京专题','<h2>如何读这张图</h2><p>右侧 2D 和 3D 切换共享地点与筛选。二维图中空心橙点为街区参考店。联网时使用高德底图，断网或关闭道路、水系时使用本地底图。景点与路线提供原版导览。拖动平移，滚轮缩放。右键或按住 Shift 拖动可旋转和改变俯角。双指缩放、转动或同向上下滑动。双击空白处放大，按 Esc 收起面板。</p><h3>397 个文旅样本</h3><p>195 个景点代表点，202 家去重门店，含 7 个街区参考点。来自高德、点评与携程，核查于 2026 年 12 月。计数随筛选变化，不代表南京全部商户或客流。坐标统一至近似 WGS84，按南京局部平面投影展示。</p><p>沙盘按屏幕距离合并密集点，点击可展开。资源集聚以固定六边形统计样本。景食关联围绕选中地点显示异类样本，连线表示直线邻近，不表示步行可达。</p><h3>地形、水系与建筑</h3><p>Copernicus GLO-30 地表模型经平滑去峰，仍包含地物。OSM 江苏快照提供水面、河线和桥梁，河线宽度示意。道路及建筑来自 Overture Maps 2026-12-16.0。场景选取主城及样本附近的 99,862 个轮廓，随视距加载。其中 10,095 个有高度字段，1,970 个按每层 3.2 米估算，87,797 个用地表与局部低值差近似。灯光、窗格与配色为视觉设计。</p><p>三维作品　闫石　·　课堂展示版</p><details><summary>数据署名与许可</summary>'+$('license').innerHTML+'</details>')}
function setScene(i,manual=true){
 $('hint').hidden=true;if(manual)stop();slot=i;close();selected=null;zone='';$('areas').value='';mode='poi';let [,x,z,dist,angle,pitch]=views[i]
 if(i===0){dist=Math.max(316,147*H/W);z=mobile?1:18;pitch=1.565}
 else if(i!==1&&mobile)dist*=1.42
 if(i===6){selected=byId.P010;mode='pair';places=food=true;range=1}
 update();go({x,z,dist,angle,pitch},manual?1050:2400)
 if(selected&&manual)detail()
}
function stop(){auto=rotate=false;clearTimeout(timer);$('orbit').classList.remove('active');$('fly').innerHTML=icon('fly')+'<span>城市巡航</span>';$('fly').title='城市巡航';$('fly').setAttribute('aria-label','城市巡航')}
function go(next,ms=620){
 let to={...view,...next},v={...view}
 to.dist=clamp(to.dist,.95,450);to.x=clamp(to.x,-49,48);to.z=clamp(to.z,-61,85);to.pitch=clamp(to.pitch,.31,1.567)
 to.angle=v.angle+Math.atan2(Math.sin(to.angle-v.angle),Math.cos(to.angle-v.angle))
 flight={v,to,ms:reduce?1:ms,t:performance.now(),rise:Math.hypot(to.x-v.x,to.z-v.z)*.32};dirty=1
}
const compare=$('compare')
compare.onclick=e=>{let b=e.target.closest('[data-zone]');if(b){$('areas').value=b.dataset.zone;$('areas').dispatchEvent(new Event('change'))}}
function rankDistricts(){
 const rows=Object.keys(dists).map(d=>{let a=points.filter(p=>p.d===d),m=a.filter(isF).length;return {d,n:a.length,f:m,s:a.length-m}}).sort((a,b)=>b.n-a.n)
 const k=100/Math.max(1,rows[0].n)
 compare.innerHTML='<div class="row between"><span class="over">区县样本分布</span><span>'+points.length+' 条</span></div><div class="parts"><span><i class="pin"></i>景点</span><span><i class="pin eat"></i>门店</span></div>'+rows.map(({d,n,f,s})=>'<button data-zone="'+d+'" title="'+d+' · 景点 '+s+' · 门店 '+f+'">'+d+'<span><i style="width:'+s*k+'%;background:var(--teal)"></i><i style="width:'+f*k+'%;background:var(--peach)"></i></span><b>'+n+'</b></button>').join('')+'<small>选择区县，查看区内样本分布 ↗</small>'
}
function update(){
 points=pts.filter(p=>(!zone||zone===p.d)&&(isF(p)?food:places)&&(!strict||!p.low));if(selected&&!points.includes(selected)){selected=null;if(panel==='detail')close()}
 let n=points.filter(isF).length
 $('np').textContent=points.length-n;$('nf').textContent=n;$('number').textContent=points.length
 $('areas').value=zone;$('playF').classList.toggle('off',!food);$('playP').classList.toggle('off',!places)
 document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('on',mode===b.dataset.mode))
 document.querySelectorAll('[data-v]').forEach(b=>b.classList.toggle('on',+b.dataset.v===slot))
 if(panel==='group')close();if(panel==='detail'&&selected)detail();if(panel==='find')search()
 $('legend').hidden=mode!=='hex'
 if(slot===0)rankDistricts();makeHex();dirty=1
}
$('switch').onclick=e=>{
 let k=e.target.closest('[data-mode]')?.dataset.mode;if(!k)return
 stop();close();mode=k
 if(k==='pair'){
  places=food=true;update();if(!points.length){zone='';update()}range=1;choose(selected||points.find(p=>p.i==='P010')||points[0]);tip('点击景点或门店，切换周边关联')
 }else{selected=null;update();if(k==='hex'){if(planar||view.pitch<.84)go({pitch:.88,dist:Math.max(9,view.dist)});if(!mobile)tip('点选六边形，查看格内样本')}}
}
$('scenes').onclick=e=>{let b=e.target.closest('button');if(b)setScene(+b.dataset.v)}
$('playP').onclick=()=>{places=!places;if(!places)food=true;update()}
$('playF').onclick=()=>{food=!food;if(!food)places=true;update()}
$('areas').onchange=e=>{
 stop();close();zone=e.target.value;selected=null;slot=-1;update()
 if(!zone){setScene(0);return}
 let a=dists[zone].flat(),x=a.map(p=>p[0]),z=a.map(p=>p[1]),m=Math.min,M=Math.max
 go({x:(m(...x)+M(...x))/2,z:(m(...z)+M(...z))/2,dist:M((M(...x)-m(...x))*1.86*H/W,(M(...z)-m(...z))*1.76),angle:0,pitch:1.36},1050)
}
$('day').onclick=()=>{night=!night;$('day').innerHTML=icon(night?'sun':'moon');dirty=1}
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>tip('请使用浏览器全屏模式'))}
$('plus').onclick=()=>{stop();go({dist:view.dist*.62})};$('minus').onclick=()=>{stop();go({dist:view.dist*1.62})}
$('tilt').onclick=()=>{stop();go({pitch:view.pitch>1.26?.55:1.565})}
$('compass').onclick=()=>{stop();go({angle:0})}
$('orbit').onclick=()=>{if(rotate){stop();return}stop();rotate=true;$('orbit').classList.add('active')}
$('home').onclick=()=>{places=food=annotations=build=water=unknown=road=true;border=strict=false;exag=3.4;setScene(1)}
$('find').onclick=()=>panel==='find'?close():search()
$('filterMore').onclick=()=>panel==='layers'?close():settings()
$('info').onclick=$('help').onclick=()=>panel==='info'?close():info()
$('fly').onclick=()=>{
 if(auto){stop();return}
 stop();auto=true;seq=0;$('fly').innerHTML=icon('stop')+'<span>暂停巡航</span>';$('fly').setAttribute('aria-label','暂停巡航');$('fly').title='暂停巡航'
 function next(){if(!auto)return;let i=[2,3,4,5,6,1][seq++];if(!i){stop();return}setScene(i,false);timer=setTimeout(next,7100)}
 next()
}
function makeHex(){
 if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();mesh=null}
 clusters=[];if(mode!=='hex')return
 let groups=new Map(),s=hexSize
 for(let p of points){
  let [x,y]=p.p,q=x*2/3/s,r=(-x/3+Math.sqrt(3)/3*y)/s,t=-q-r
  let a=Math.round(q),b=Math.round(r),c=Math.round(t)
  if(Math.abs(a-q)>Math.abs(b-r)&&Math.abs(a-q)>Math.abs(c-t))a=-b-c
  else if(Math.abs(b-r)>Math.abs(c-t))b=-a-c
  let id=a+':'+b
  if(!groups.has(id))groups.set(id,{x:1.5*s*a,z:Math.sqrt(3)*s*(b+.5*a),arr:[]})
  groups.get(id).arr.push(p)
 }
 clusters=[...groups.values()];let max=Math.max(1,...clusters.map(g=>g.arr.length))
 $('legend').innerHTML='六边形边长 550 m<br><div style="width:118px;background:linear-gradient(90deg,#269dc0,#76e1d2,#ffc974,#e56b38);height:6px;border-radius:4px;margin:7px 0"></div>1 <span style="float:right">'+max+' 条</span>'
 if(clusters.length){
  $('legend').innerHTML+='<button id="hottest" style="display:block;border-top:1px solid var(--edge);margin-top:8px;padding-top:7px;width:100%;color:var(--gold)">查看最高值网格 ↗</button>'
  $('hottest').onclick=()=>{let g=clusters.find(g=>g.arr.length===max);if(max>1){go({x:g.x,z:g.z,dist:9,pitch:1.02});openGroup(g)}else choose(g.arr[0])}
 }else $('legend').textContent='当前区域无样本'
 let v=[],col=[],ix=[]
 for(let g of clusters){
  let a=Math.sqrt(g.arr.length/max),q=clamp((a-.12)*3.41,0,2.999),j=Math.floor(q)
  let colors=[[.065,.52,.68],[.28,.875,.77],[1,.76,.42],[1,.36,.16]]
  let rgb=colors[j].map((r,i)=>mix(r,colors[j+1][i],q-j)),n=v.length/3
  g.fill2D='rgb('+rgb.map(v=>Math.round(v*255)).join(',')+')';g.h=.14+1.65*a;g.y=alt(g.x,g.z)*exag+g.h
  for(let k=0;k<6;k++){
   let x=g.x+s*.91*Math.cos(PI*k/3),z=g.z+s*.91*Math.sin(PI*k/3)
   v.push(x,-.12,z,x,g.y,z);col.push(...rgb.map(c=>c*.26),...rgb.map(c=>c*.84))
   let i=n+k*2,l=n+(k+1)%6*2;ix.push(i,i+1,l+1,l+1,l,i)
  }
  for(let k=0;k<6;k++){v.push(v[(n+2*k+1)*3],g.y,v[(n+2*k+1)*3+2]);col.push(...rgb)}
  for(let k=1;k<5;k++)ix.push(n+12,n+12+k,n+13+k)
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(ix)
 mesh=new T.Mesh(geo,new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'attribute vec3 color; varying vec3 c;void main(){c=color;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}'}));scene.add(mesh)
}
const C=ctx,priority=['P010','P011','P009','P020','P025','P007','P006','P004','P001','P012','P024','P015','P013','P028']
function path(coords,color,width,fill){
 C.beginPath();coords.forEach(([x,y],i)=>C[i?'lineTo':'moveTo'](x,y));C.strokeStyle=color;C.lineWidth=width;if(fill){C.fillStyle=fill;C.fill()}C.stroke()
}
function dot(x,y,r,col){C.fillStyle=col;C.beginPath();C.arc(x,y,r,0,7);C.fill()}
function lit(x,y,s,c,back=false){
 C.font='600 '+s+'px -apple-system,"PingFang SC",sans-serif'
 C.textAlign='center';C.textBaseline='middle';C.lineJoin='round';C.strokeStyle='rgba(2,21,33,.82)';C.lineWidth=3.4
 return (t)=>{if(back)C.strokeText(t,x,y);C.fillStyle=c;C.fillText(t,x,y)}
}
function panelOpen(){return !box.hidden}
function pointAt(p){return project(...p.p,clamp(view.dist*.012,.026,.145))}
function overlayDraw(){
 compare.hidden=!(slot===0&&mode==='poi'&&!panelOpen()&&W>=1050&&H>=615&&view.dist>112);hits=[];C.clearRect(0,0,W,H)
 let far=view.dist>56,pad=mobile?11:19
 if(border||zone||far||planar&&view.dist>20){
  for(let [d,polys]of Object.entries(dists))for(let poly of polys){
   let active=d===zone
   path(poly.map(p=>project(...p,.006)),active?(planar?'#994322':'#ffdd95'):planar?'#786e5c91':night?'#95d9d688':'#19404aa1',active?2:.7,active?'#ffde870c':null)
  }
 }
 const ratio=H/(2*Math.tan(37*PI/360)*view.dist)
 let km=[.05,.1,.2,.5,1,2,5,10,20,50].find(x=>x*ratio>(mobile?36:53))||50
 $('unit').textContent=km<1?km*1000+' m':km+' km';$('bar').style.width=km*ratio+'px'
 if(water&&annotations&&view.dist<31&&view.dist>7&&!selected){
  let [x,y]=project(-6.85,-3.65)
  C.save();C.translate(x,y);C.rotate(-.87-view.angle*.5);C.font='italic 19px "Songti SC",serif';C.fillStyle='#c8faf7d9';C.shadowColor='#032030';C.shadowBlur=5;C.fillText('长　江',0,0);C.restore()
 }
 if(water&&annotations&&!selected&&view.dist<6.5&&mode==='poi'){
  for(let [n,a,b] of [['内秦淮河',[.3,2.10],[.58,1.92]],['外秦淮河',[-.46,2.88],[-.1,2.72]]]){
   let [x,y]=project(...a),[u,v]=project(...b)
   if(x<40||y<125||x>W-40||y>H-90)continue
   C.save();C.translate(x,y);C.rotate(Math.atan((v-y)/(u-x||.001)));lit(0,0,13,'#a1edff',true)(n);C.restore()
  }
 }
 let avail=(x,y)=>x>-6&&y>-6&&x<W+6&&y<H+6
 if(mode==='hex'){
  for(let g of [...clusters].sort((a,b)=>b.arr.length-a.arr.length)){
   if(((view.x-g.x)*Math.sin(view.angle)+(view.z-g.z)*Math.cos(view.angle))*Math.cos(view.pitch)>view.dist*.88)continue
   let [x,y]=project(g.x,g.z,g.h)
   if(!avail(x,y))continue
   let rad=clamp(ratio*.48,7,55)
   if(planar&&ratio*.5>=6){planarHex(g,x,y,ratio*hexSize*.94);if(ratio*.5>12)lit(x,y,13,'#fff',true)(g.arr.length)}
   else if(!R||planar||rad<10)dot(x,y,6,g.arr.length>=5?'#ffae63':'#56e6cf')
   if(!planar&&(rad>=13||g.arr.length>=6)&&(!R||rad<10||hexUnder(x,y)===g)&&!hits.some(a=>Math.abs(a.x-x)<21&&Math.abs(a.y-y)<15))lit(x,y,13,'#fff',true)(g.arr.length)
   hits.push({x,y,rad,arr:g.arr,label:g.arr.length+' 条样本 · 点击查看'})
  }return
 }
 const col=p=>planar?(isF(p)?'#bf542b':'#116e72'):isF(p)?'#ffb069':'#81f3eb'
 let related=selected?nearby(range):[],pairs=new Set(related),lim=selected&&mode==='pair'
 if(selected){
  let [x,y]=pointAt(selected)
  let ring=Array.from({length:85},(_,i)=>project(selected.p[0]+range*Math.cos(i*PI/42),selected.p[1]+range*Math.sin(i*PI/42),.011))
  C.setLineDash([5,4]);path(ring,planar?'#17615e':'#ffe0a0c9',1.6,'#57dbda12');C.setLineDash([])
  for(let p of related){
   let [a,b]=pointAt(p)
   C.beginPath();C.moveTo(x,y);C.quadraticCurveTo((a+x)/2,Math.min(y,b)-Math.hypot(x-a,y-b)*.27,a,b)
   C.strokeStyle=planar?'#fff9edcc':'#05203290';C.lineWidth=4;C.stroke()
   C.strokeStyle=col(p);C.globalAlpha=.92;C.lineWidth=2;C.stroke();C.globalAlpha=1
  }
 }
 let groups=[],labelBlocks=[],limit=mobile?4:9
 for(let p of points){
  let [x,y]=pointAt(p)
  if(!avail(x,y)||p===selected)continue
  let depth=(view.x-p.p[0])*Math.sin(view.angle)+(view.z-p.p[1])*Math.cos(view.angle)
  if(depth*Math.cos(view.pitch)>view.dist*.77&&!pairs.has(p))continue
  if(lim&&!pairs.has(p)){dot(x,y,2,col(p)+'69');continue}
  let min=mobile?36:clamp(20+view.dist*1.16,20,51)
  let g=groups.find(a=>Math.hypot(x-a.x,y-a.y)<(selected||view.dist<4?13:min))
  if(!g){g={arr:[],x,y};groups.push(g)}
  g.arr.push(p)
 }
 for(let g of groups){
  let {x,y,arr}=g,n=arr.length,m=arr.filter(isF).length,c=col(arr[0])
  if(n>1){
   let rad=clamp(7+Math.log2(n)*1.78,10,20);dot(x,y,rad+3,'#061b2890');dot(x,y,rad,'#0a2734')
   function arc(k,l,c){C.beginPath();C.arc(x,y,rad,-PI/2+k*2*PI,-PI/2+l*2*PI);C.strokeStyle=c;C.lineWidth=2.25;C.stroke()}
   if(m)arc(0,m/n,'#ffae70');if(m<n)arc(m/n,1,'#7ff2ec')
   lit(x,y,11,'#f7f6ec')(n)
   hits.push({...g,rad:rad+5,label:(n-m)+' 个景点 · '+m+' 家门店'})
  }else{
   let p=arr[0],b=project(...p.p)
   path([b,[x,y]],c+'cc',1.25);dot(x,y,7,planar?'#fffefa':'#042231bb');C.save();C.shadowColor=c;C.shadowBlur=planar?0:9
   if(planar&&p.low){dot(x,y,5.3,c);dot(x,y,3,'white')}else if(isF(p))dot(x,y,4.2,c);else{C.translate(x,y);C.rotate(.785);C.fillStyle=c;C.fillRect(-3.9,-3.9,7.8,7.8)}
   C.restore();hits.push({...g,rad:12,label:p.n})
  }
 }
 function tag(x,y,p,cur=false){
  let t=({'P013':'侵华日军南京大屠杀遇难同胞纪念馆','P010':'大报恩寺','P024':'老门东','P003':'钟山'})[p.i]||p.n.replace(/景区$|历史街区$/,'').split(/[（(]/)[0],w=14*t.length+12
  if(!cur&&t.length>10)return
  if(cur&&t.length>17)t=t.slice(0,16)+'…'
  if(!cur&&(limit<=0||x<w/2||x>W-w/2||y<(mobile?183:114)||y>H-75||!mobile&&x<213&&y<355))return
  let oy=y
  if(!cur){
   let dest=[-27,27,-40,40].find(o=>!hits.some(g=>Math.abs(g.x-x)<w/2+g.rad*.7&&Math.abs(g.y-y-o)<g.rad*.82+7)&&!labelBlocks.some(([u,v,a])=>Math.abs(v-y-o)<25&&Math.abs(u-x)<(w+a)/2))
   if(!dest)return
   y+=dest
  }else y-=31
  lit(x,y,cur?15:13,cur?'#ffe6a6':'#f7fcfa',true)(t)
  labelBlocks.push([x,y,w]);limit--
 }
 if(selected){
  let [x,y]=pointAt(selected);if(planar)dot(x,y,13,'#14414a');dot(x,y,17,'#ffe4a33f');dot(x,y,10,'#ffc36d');dot(x,y,5,'#fff3d0')
  tag(x,y,selected,true);hits.push({x,y,rad:16,arr:[selected],label:selected.n})
 }
 if(annotations){
  const ids=[...priority,...hits.filter(g=>g.arr.length===1).map(g=>g.arr[0].i)]
  for(let k of new Set(ids)){
   let it=hits.find(g=>g.arr.some(p=>p.i===k))
   if(it&&k!==selected?.i&&(!selected||pairs.has(byId[k]))&&(it.arr.length===1||priority.includes(k))&&(priority.includes(k)||view.dist<7))tag(it.x,it.y,byId[k])
  }
 }
 routeInk()
 if(!points.length)lit(W/2,H/2,17,'#fff',true)('该筛选条件下暂无样本')
}
function hexUnder(x,y){
 ray.setFromCamera({x:x*2/W-1,y:1-y*2/H},cam)
 let h=ray.intersectObject(mesh,false)[0]
 return h?clusters[Math.floor(h.faceIndex/16)]:null
}
function lookup(x,y){
 if(planar&&mode==='hex'&&scale2D()*.5>=6){
  const r=scale2D()*hexSize*.94
  const g=clusters.find(g=>{
   const [u,v]=project(g.x,g.z),dx=Math.abs(u-x),dy=Math.abs(v-y)
   return dy<=r*Math.sqrt(3)/2&&dx+dy/Math.sqrt(3)<=r
  })
  return g?{arr:g.arr,label:g.arr.length+' 条样本 · 点击查看'}:null
 }
 if(mode==='hex'&&R&&!planar&&mesh){
  let g=hexUnder(x,y)
  if(g)return {arr:g.arr,label:g.arr.length+' 条样本 · 点击查看'}
  if(view.dist<45)return null
 }
 let pick=null,best=1e6;for(let g of hits){let d=Math.hypot(x-g.x,y-g.y);if(d<g.rad&&d<best){best=d;pick=g}}return pick}
function openGroup(g){
 if(g.arr.length===1)return choose(g.arr[0])
 stop();let n=g.arr.filter(isF).length
 panelHTML('group',mode==='hex'?'六边形 · 边长 550 米':'附近样本','<h2>'+g.arr.length+' 个位置记录</h2><p>'+(g.arr.length-n)+' 个景点 · '+n+' 家门店</p><button class="action" id="expand">放大这一带</button>'+list(g.arr))
 $('expand').onclick=()=>{close();mode='poi';selected=null;slot=-1;update();go({x:g.arr[0].p[0],z:g.arr[0].p[1],dist:Math.max(1.1,view.dist*.34),pitch:.91})}
}
const pointers=new Map()
let drag=false,origin=null
function finger(){let [a,b]=[...pointers.values()];return b?[(a.x+b.x)/2,(a.y+b.y)/2,Math.hypot(a.x-b.x,a.y-b.y),Math.atan2(b.y-a.y,b.x-a.x)]:[a.x,a.y]}
overlay.oncontextmenu=e=>e.preventDefault()
overlay.onpointerdown=e=>{stop();flight=null;$('hover').hidden=true;overlay.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});origin=finger();drag=pointers.size>1}
overlay.onpointermove=e=>{
 let x=e.clientX,y=e.clientY
 if(!pointers.has(e.pointerId)){
  let g=lookup(x,y),v=$('hover')
  overlay.style.cursor=g?'pointer':'grab';v.hidden=!g
  if(g){v.textContent=g.label;v.style.left=clamp(x+14,4,W-250)+'px';v.style.top=(y-48)+'px'}return
 }
 pointers.set(e.pointerId,{x,y});let a=finger(),dx=a[0]-origin[0],dy=a[1]-origin[1]
 if(!drag&&Math.hypot(dx,dy)<3)return
 drag=true
 if(pointers.size>1){
  view.dist=clamp(view.dist*origin[2]/Math.max(1,a[2]),.95,450)
  if(planar){view.x-=dx/scale2D();view.z-=dy/scale2D()}
  else{view.angle+=origin[3]-a[3];view.pitch=clamp(view.pitch+dy*.006,.31,1.566)}
 }
 else if(e.buttons===2||e.shiftKey){view.angle-=dx*.006;view.pitch=clamp(view.pitch+dy*.006,.31,1.566)}
 else{let r=view.dist*.67/H,s=Math.sin(view.angle),c=Math.cos(view.angle);dy/=Math.sin(view.pitch);view.x=clamp(view.x-r*(c*dx+s*dy),-49,49);view.z=clamp(view.z-r*(c*dy-s*dx),-61,85)}
 origin=a;dirty=1
}
overlay.onpointerup=e=>{
 pointers.delete(e.pointerId)
 if(pointers.size){origin=finger();drag=true;return}
 if(!drag&&e.button===0){
  let g=lookup(e.clientX,e.clientY);if(g)openGroup(g);else{close();selected=null;if(mode==='pair'){mode='poi';update()}}
 }
}
overlay.onpointercancel=()=>{pointers.clear();drag=false}
overlay.ondblclick=e=>{if(!lookup(e.clientX,e.clientY))go({dist:view.dist*.58})}
overlay.onwheel=e=>{e.preventDefault();stop();flight=null;let old=view.dist;view.dist=clamp(old*Math.exp(clamp(e.deltaY,-160,160)*.0016),.95,450)
 let dx=(e.clientX-W/2)*(old-view.dist)*.67/H,dy=(e.clientY-(planar?focusY():H/2))*(old-view.dist)*.67/(H*Math.sin(view.pitch)),c=Math.cos(view.angle),s=Math.sin(view.angle)
 view.x=clamp(view.x+c*dx+s*dy,-49,49);view.z=clamp(view.z+c*dy-s*dx,-61,85);dirty=1}
window.onkeydown=e=>{if(e.key==='Escape'){stop();if(!$('temple').hidden)$('leave').click();else{close();selected=null;dirty=1}}if(e.target.tagName==='INPUT')return
 if(e.key==='/'){e.preventDefault();search()}
 if(e.key==='+'||e.key==='=')$('plus').click();if(e.key==='-')$('minus').click()
 if(!planar&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))go({angle:view.angle+(e.key==='ArrowLeft'?.35:-.35)})
}
function texture(url){return new Promise((resolve,reject)=>new T.TextureLoader().load(url,t=>{t.flipY=false;t.anisotropy=2;resolve(t)},undefined,reject))}
async function start(){
 resize();window.addEventListener('resize',resize)
 const [a,b]=await Promise.all(TILES.map(texture))
 U.allMap.value=a;U.coreMap.value=b
 if(R){initLand();construct=collect();scene.background=new T.Color(0x143440)}
 else tip('当前设备使用二维地图',5000)
 update();stop();ready=true;dirty=1;loop()
 $('start').style.opacity='0';setTimeout(()=>$('start').hidden=true,450)
 if(R&&!planar)tip(mobile?'单指平移 · 双指缩放与旋转':'拖动平移　·　右键旋转　·　滚轮缩放　·　点选查看',4500)
}
function loop(t=0){
 requestAnimationFrame(loop)
 if(document.hidden||!$('temple').hidden)return
 let dt=Math.min(60,t-last);last=t
 if(flight){
  let {v,to,t:start,ms,rise}=flight,u=clamp((t-start)/ms,0,1),s=u*u*(3-2*u)
  for(let k of Object.keys(view))view[k]=mix(v[k],to[k],s)
  view.dist+=rise*Math.sin(PI*s)
  if(u>=1)flight=null
  dirty=1
 }else if(rotate||auto){view.angle+=dt*(auto?.000053:.000117);dirty=1}
 if(white!==+!night){white=clamp(white+(night?-1:1)*dt*.002,0,1);U.sun.value=white;dirty=1}
 if(!dirty&&(planar||!R||t-flightClock<175||reduce||!water||view.dist>48))return
 let changed=dirty;dirty=0;flightClock=t
 if(planar){
   view.pitch=PI/2
   view.angle=0
   drawPlan()
   overlayDraw()
   return
 }
 setup()
 if(R){visibility();U.tm.value=t*.001;scene.background.setRGB(.08+.79*white,.19+.712*white,.24+.62*white,T.SRGBColorSpace);R.render(scene,cam)}
 if(changed)overlayDraw()
}
start().catch(e=>{$('loading').textContent='场景未能加载，请尝试用新版 Chrome 打开';console.error(e)})
