/* Hangzhou works off a separate snapshot. Other chapters keep their own denominators. */
window.openHangzhou = (() => {
const root=document.getElementById('hz'), $=s=>root.querySelector(s);
const {doc,routes}=window.HZ_BOOK, records=doc.records;
const play=records.filter(p=>p.resource_type==='play'), food=records.filter(p=>p.resource_type==='food');
const byId=new Map(records.map(x=>[x.id,x])), xy=p=>[p.longitude,p.latitude], ll=p=>xy(p).reverse();
const B='#286493',O='#C65D2F',I='#172B35',G='#536973',paper='#FCFAF5',line='#d8deda';
const fixed=n=>n.toFixed(1), pct=(a,b)=>fixed(100*a/b)+'%',signed=n=>(n>0?'+':'')+fixed(n);
const dist=(p,q)=>haversine(xy(p),xy(q)), fmt=m=>m<1000?Math.round(m)+' m':fixed(m/1000)+' km';
const near=new Map(play.map(p=>[p,food.map(f=>({f,m:dist(p,f)})).sort((a,b)=>a.m-b.m)]));
const areas=A.byKey.hangzhou.geo.features.map(f=>{
 const name=f.properties.name,a=play.filter(p=>p.district===name),b=food.filter(p=>p.district===name);
 return {f,name,a,b,gap:100*(a.length/play.length-b.length/food.length),total:a.length+b.length}
});
let map,layer,tiles,focus=areas.find(x=>x.name==='西湖区'),metric='gap',radius=1000,source='全部',route=routes[6],sourceOfFood='全部',pin=byId.get('hz:hefang'),selectedFood=null;
const options=a=>a.map(x=>`<option>${esc(x)}</option>`).join('');
const groups=['全部','大众点评必吃榜','高德烟火小店','高德状元榜','地方风味','百县千碗','老字号'];
const within=(x,s)=>s==='全部'||x.source_groups.includes(s);
const parts=['区县分布','游玩与就餐','距离与覆盖','风味流向','餐饮风味','路线与共站','西湖密度图','类别构成','空间聚类','就餐距离'];
const order=[0,2,6,3,4,7,1,5,8,9];
const num=i=>'3.'+(order.indexOf(i)+1);
const chart=(i,name,controls,body,note,save=true)=>`<article id="hz-sec${i}"><header><div><span class="hz-no">图 ${num(i)}</span><h3>${name}</h3></div><div class="hz-tools">${controls}${save?'<button data-save="svg">SVG</button><button data-save="png">PNG</button>':''}</div></header>${body}<footer>${note}</footer></article>`;
function init(){
root.innerHTML=`<div class="hz-intro"><div><small>第三章　/　HANGZHOU</small><h2>杭州<span> · </span>山水与烟火</h2></div>
<div class="hz-totals"><div><strong>211</strong>游玩地点</div><div><strong>244</strong>美食门店</div><div><strong>42</strong>游览路线</div></div></div>
<nav>${order.map(i=>`<button data-scroll="${i}">${num(i)}　${parts[i]}</button>`).join('')}<button id="hz-json">下载杭州数据 ↓</button></nav>
${chart(0,'杭州各区县的游玩与美食分布','<div class="hz-seg"><button data-mode="gap" class="on">份额差</button><button data-mode="total">点位总量</button></div>',
'<div class="hz-scroll" id="hz-district"></div><div class="hz-area"><div id="hz-inspect"></div><button id="hz-locate">在地图中查看 ↗</button></div>',
'份额差 = 区内游玩点数 ÷ 211 − 区内门店数 ÷ 244，单位为百分点。点击区县或右侧行可锁定选择。')}
${chart(1,'从一个景点出发，附近能吃什么？','<button id="hz-home">全市</button><button id="hz-core">主城</button><button id="hz-base" aria-pressed="true">高德底图 ✓</button>',
`<div class="hz-mapbox"><div id="hz-map"></div><div class="hz-list"><div class="hz-row"><select id="hz-d" aria-label="选择区县">${options(['全市',...areas.map(x=>x.name)])}</select><select id="hz-t" aria-label="地点主题">${options(['全部主题','古街古镇','古村落','西湖十景','博物馆','独立景区'])}</select></div>
<input type="search" id="hz-q" placeholder="搜索地点、店名或地址" aria-label="查找杭州点位"><div id="hz-found"></div><div id="hz-point"></div></div></div>`,
'蓝圆为游玩点，橙菱形为餐厅，虚线指向最近的样本门店。圆形范围和图 3.2、3.4 共用半径。',false)}
<div class="hz-radius"><label for="hz-range">就餐半径　<b id="hz-rval"></b></label><input id="hz-range" type="range" min="100" max="3000" step="100" value="1000"><div class="hz-seg">${[500,1000,1500].map(n=>`<button data-r="${n}">${fmt(n)}</button>`).join('')}</div></div>
${chart(2,'半径扩大后，多少游玩点能找到餐厅？','<select aria-label="覆盖分组" id="hz-kind"><option>餐别</option><option>榜单</option></select><button id="hz-rate">切换为点数</button>','<div class="hz-scroll" id="hz-curve"></div><div class="hz-read" id="hz-stats"></div>','固定 211 个游玩点，逐点计算距最近样本门店的近似直线距离。点击曲线区域可改变就餐半径。')}
${chart(3,'从游玩类型到最近一餐',`<select aria-label="选择餐饮来源" id="hz-src">${options(groups)}</select>`,'<div class="hz-scroll" id="hz-flow"></div><div id="hz-examples" class="hz-read"></div>','每个游玩点只匹配半径内最近的一家店，带宽表示游玩点数。点选流带可查看具体地点。')}
${chart(4,'杭州餐桌上的风味构成',`<select id="hz-count" aria-label="风味来源">${options(groups)}</select>`,'<div class="hz-scroll" id="hz-matrix"></div><div class="hz-read" id="hz-shops"></div>','面积表示门店数，店名节选展示，字号仅用于排版。点击色块查看门店。')}
${chart(5,'沿着共用站点换一条路线','<select id="hz-route" aria-label="选择路线"></select>','<div class="hz-scroll" id="hz-network"></div><div id="hz-itinerary"></div>','圆点标出各路线共用的站点，横向排列仅用于比较。点击站名切换路线，或从下拉框选择任意路线。')}
${chart(6,'西湖周边的游玩与餐饮热点','<div class="hz-seg"><button data-bw="400">400 m</button><button data-bw="650" class="on">650 m</button><button data-bw="1000">1 km</button></div>','<div class="hz-scroll" id="hz-relief"></div><div class="hz-read" id="hz-slice"></div>','同一范围、同一高度比例。峰高表示每平方公里的样本密度。切换高斯核带宽或移动指针比较同一位置，点击查看附近地点。')}
${chart(7,'各区县有哪些游玩与美食选择？',`<select id="hz-catdist" aria-label="类别统计区县">${options(['全市',...areas.map(x=>x.name)])}</select>`,'<div class="hz-scroll" id="hz-wheels"></div><div id="hz-category-list" class="hz-read"></div>','左图按游玩大类分组，右图按餐饮细类分组。内圈表示类别占比，外圈可选择区县或具体地点。')}
 ${chart(8,'杭州的游玩与美食在哪里聚集？','','<div class="hz-scroll" id="hz-cluster"></div><div class="hz-read" id="hz-clist">点选片区，查看游玩地点与餐厅。</div>','DBSCAN 先在全市聚类，再对西湖周边单独细分，最小点数含自身。各图独立缩放，等值线表示组内相对密度。')}
${chart(9,'哪类游玩点更容易顺路就餐？','','<div class="hz-scroll" id="hz-ridge"></div><div class="hz-read" id="hz-pair">移动指针查看最近餐厅，点击锁定，再点一次解除。</div>','短线代表游玩点，圆点标记中位数，曲线按各组峰值归一化。橙色竖线标记 1 公里，10 米以内合并在左端。')}
<details><summary>数据与计算方法　·　2026.12.17</summary><p>杭州全量样本覆盖 13 个区县，来源包括高德、大众点评、浙江百县千碗和文旅名录。相同 ID 只计一次，餐饮按正餐与小吃分类，榜单标签可重叠。坐标沿用杭州地图，距离不含道路绕行。图册第六章保留原三城比较版本，杭州为 257 条。</p></details>`;
 const end=$(':scope > details');
 order.forEach(i=>{if(i===2)root.insertBefore($('.hz-radius'),end);root.insertBefore($('#hz-sec'+i),end)});
}
function svg(id,w,h,label){
 const el=d3.select($('#hz-'+id));el.selectAll('*').remove();
 return el.append('svg').attr('viewBox',`0 0 ${w} ${h}`).attr('aria-label',label).attr('font-family','Microsoft YaHei, sans-serif').attr('font-size',14).attr('fill',I).attr('xmlns','http://www.w3.org/2000/svg');
}
const at=(g,x,y)=>g.append('g').attr('transform',`translate(${x} ${y})`);
const txt=(g,x,y,s,size=14,col=I,anchor='start',weight=400)=>g.append('text').attr('x',x).attr('y',y).attr('font-size',size).attr('fill',col).attr('text-anchor',anchor).attr('font-weight',weight).text(s);
const rule=(g,x,y,X,Y,c=line,w=1)=>g.append('line').attr('x1',x).attr('x2',X).attr('y1',y).attr('y2',Y).attr('stroke',c).attr('stroke-width',w);
const rect=(g,x,y,w,h,c,r=0)=>g.append('rect').attr('x',x).attr('y',y).attr('width',w).attr('height',h).attr('rx',r).attr('fill',c);
const dot=(g,x,y,r,c)=>g.append('circle').attr('cx',x).attr('cy',y).attr('r',r).attr('fill',c);
function action(g,fn,tip){
 g.style('cursor','pointer').attr('tabindex',0).attr('role','button').attr('aria-label',tip).on('click',fn).on('keydown',e=>{if(e.key==='Enter')fn(e)});
 g.append('title').text(tip);return g
}
function district(){
 const g=svg('district',1200,494,'杭州区县地图与排序'),gap=metric==='gap';
 const color=d=>gap?d3.interpolateLab('#f1ebe0',d.gap>0?B:O)(Math.sqrt(Math.abs(d.gap)/(22))):d3.interpolateLab('#e9eee9','#155679')(Math.sqrt(d.total/112));
 const path=d3.geoPath(d3.geoMercator().fitExtent([[20,70],[612,426]],A.byKey.hangzhou.geo));
 const xy0=path.projection(),marks=new Map(),rows=new Map();
 txt(g,26,31,gap?'美食份额高':'点位较少',14,gap?O:G);
 for(let i=0;i<81;i++)rect(g,112+i*2.2,19,3.2,13,gap?d3.interpolateLab(i<40?O:'#f1ebe0',i<40?'#f1ebe0':B)(i<40?i/40:(i-40)/40):d3.interpolateLab('#e9eee9','#155679')(i/80));
 txt(g,301,31,gap?'游玩份额高':'点位较多',14,B);
 txt(g,607,29,'N  ↑',14,I,'end',600);
 rule(g,635,18,635,460);
 const sort=areas.slice().sort((a,b)=>gap?b.gap-a.gap:b.total-a.total);
 const scale=d3.scaleLinear().domain(gap?[-6,24]:[0,120]).range([768,1082]);
 txt(g,672,30,'区县',14,G);txt(g,1178,30,gap?'百分点':'总数',14,G,'end');
 for(const k of gap?[-5,0,5,10,15,20]:[0,30,60,90,120]){
  const x=scale(k);rule(g,x,46,x,458,k===0?G:line,k===0?1.3:1);txt(g,x,30,k>0&&gap?'+'+k:k,13,G,'middle')
 }
 function show(d){
  marks.forEach((m,a)=>m.attr('stroke',a===d?I:'#fffaf1').attr('stroke-width',a===d?2.3:1.3));
  marks.get(d).raise();rows.forEach((m,a)=>m.attr('opacity',a===d?1:0));
  $('#hz-inspect').innerHTML=`<strong>${d.name}</strong><span style="color:${B}">● 游玩 ${d.a.length} 处　${pct(d.a.length,211)}</span><span style="color:${O}">◆ 美食 ${d.b.length} 家　${pct(d.b.length,244)}</span><span>份额差 ${signed(d.gap)} 个百分点</span>`;
 }
 const hit=(m,d)=>action(m,()=>{focus=d;show(d)},d.name+' · 游玩 '+d.a.length+' / 美食 '+d.b.length).on('pointerenter',()=>show(d)).on('pointerleave',()=>show(focus));
 const land=g.append('g');
 sort.forEach((d,i)=>{
  const m=land.append('path').attr('d',path(d.f)).attr('fill',color(d)).attr('stroke-linejoin','round');marks.set(d,m);hit(m,d);
  const row=at(g,0,62+31.7*i);rows.set(d,rect(row,652,-15,544,30,'#e6e5da',5));
  txt(row,672,5,d.name,15,I,'start',550);
  const v=gap?d.gap:d.total,x=scale(v),z=scale(0),c=v<0?O:B;
  if(gap){rect(row,Math.min(x,z),-6,Math.abs(x-z),12,c,1);rule(row,x,-8,x,8,c,2)}
  else{rect(row,z,-6,scale(d.a.length)-z,12,B);rect(row,scale(d.a.length),-6,x-scale(d.a.length),12,O)}
  txt(row,1178,5,gap?signed(v):v,15,c,'end',600);hit(row,d)
 });
 const offsets={'上城区':[64,-56],'拱墅区':[-44,-60],'滨江区':[64,47],'西湖区':[-46,-5],'萧山区':[19,63],'临平区':[5,-56],'钱塘区':[24,40],'余杭区':[-43,-25]};
 areas.forEach(d=>{
  const [x,y]=xy0(d.f.properties.centroid||d.f.properties.center),[dx,dy]=offsets[d.name]||[0,0];
  if(dx){rule(g,x,y,x+dx,y+dy,G).attr('pointer-events','none');dot(g,x,y,2.5,I).attr('pointer-events','none')}
  const l=txt(g,x+dx,y+dy+5,d.name,15,I,'middle',600).attr('stroke',paper).attr('stroke-width',4).attr('paint-order','stroke');hit(l,d)
 });
 const km=xy0([120,30])[0]-xy0([119,30])[0],len=km*40/96.4;
 rule(g,28,459,28+len,459,I,2);for(const x of [28,28+len])rule(g,x,454,x,460,I,2);
 txt(g,38+len,464,'约 40 km',13,G);txt(g,1176,481,gap?'游玩份额 − 美食份额':'蓝色为游玩，橙色为美食',13,G,'end');show(focus)
}
function initMap(){
 map=L.map('hz-map',{scrollWheelZoom:false,preferCanvas:true}).setView(ll(pin),14);
 tiles=L.tileLayer('https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',{subdomains:'1234',attribution:'高德地图 · GCJ-02',maxZoom:18}).addTo(map);
 L.control.scale({imperial:false}).addTo(map);
 L.geoJSON(A.byKey.hangzhou.geo,{style:{weight:1,color:'#899698',fillOpacity:.045},interactive:false}).addTo(map);
 layer=L.layerGroup().addTo(map);
}
let mode='pin',routeOn=false;
function fly(p,fromRoute=false,scroll=false){
 pin=p;selectedFood=null;mode='pin';routeOn=fromRoute;
 $('#hz-d').value='全市';$('#hz-t').value='全部主题';$('#hz-q').value='';
 if(scroll)jump(1);
 drawMap(true)
}
function drawMap(move){
 layer.clearLayers();
 const area=$('#hz-d').value,t=$('#hz-t').value,q=$('#hz-q').value.trim().toLowerCase();
 const matched=records.filter(p=>(area==='全市'||p.district===area)&&(t==='全部主题'||p.themes.includes(t))&&(!q||[p.name,p.address,p.food_subcategory,p.district,...p.source_groups].join(' ').toLowerCase().includes(q)));
 const list=near.get(pin),adj=list.filter(a=>a.m<=radius);
 function marker(p,strong=false){
  const eat=p.resource_type==='food',color=eat?O:B;
  const m=L.marker(ll(p),{title:p.name,alt:p.name,riseOnHover:true,zIndexOffset:strong?2000:0,icon:L.divIcon({className:'hz-icon',iconSize:[20,20],html:`<i style="--hc:${color};transform:rotate(${eat?45:0}deg) scale(${strong?1.6:1});border-radius:${eat?'2px':'50%'}"></i>`})}).addTo(layer);
  m.bindTooltip(esc(p.name),{direction:'top',offset:[0,-7]});
  m.on('click',()=>{if(eat){selectedFood=p;pointInfo();m.openTooltip()}else fly(p,false)})
 }
 if(mode==='pin'){
  L.circle(ll(pin),{radius,weight:1.6,color:B,dashArray:'5 4',fillOpacity:.065,interactive:false}).addTo(layer);
  if(routeOn)L.polyline(route.path.map(([x,y])=>[y,x]),{weight:4,color:B}).addTo(layer);
  L.polyline([ll(pin),ll(list[0].f)],{color:O,dashArray:'4 5',weight:2}).addTo(layer);
  const nearby=play.filter(p=>p!==pin&&dist(p,pin)<=radius);
  [...nearby,...(adj.length?adj:[list[0]]).map(x=>x.f)].forEach(p=>marker(p));
  marker(pin,true);
  if(move){
   const box=L.latLng(ll(pin)).toBounds(radius*2.25);
   box.extend(ll(list[0].f));if(routeOn)route.path.forEach(([x,y])=>box.extend([y,x]));
   map.fitBounds(box,{padding:[15,15],maxZoom:16,animate:false})
  }
 }else{
  matched.forEach(p=>marker(p));
  if(move&&matched.length)map.fitBounds(matched.map(ll),{padding:[22,22],maxZoom:16,animate:false});
 }
 $('#hz-found').textContent=mode==='pin'?'选中地点 · '+pin.district:'匹配 '+matched.length+' 处';
 function pointInfo(){
  const p=selectedFood||pin,el=$('#hz-point');
  const links=p.source.filter(s=>/^https?:/.test(s.url)).map(s=>`<a target="_blank" rel="noopener" href="${esc(s.url)}">${esc(s.label)} ↗</a>`).join(' ');
  const row=p=>`<button data-p="${p.id}"><b style="color:${p.resource_type==='food'?O:B}">${p.resource_type==='food'?'◆':'●'}</b> ${esc(p.name)}</button>`;
  if(selectedFood)el.innerHTML=`<button data-back>← 返回列表</button><h4>${esc(p.name)}</h4><p>${esc(p.food_subcategory)} · ${esc(p.district)}</p><p>${esc(p.address||'')}</p>${links}`;
  else if(mode!=='pin')el.innerHTML=matched.length?matched.map(row).join(''):'<p>试试其他区县或关键词。</p>';
  else el.innerHTML=`<h4>${esc(pin.name)}</h4><details><summary>${esc(pin.standard_category)} · 查看来源</summary>${links}</details><p>${fmt(radius)} 内有 <strong>${adj.length}</strong> 家店${adj.length?'':'，以下为最近一家'}</p>${(adj.length?adj:list.slice(0,1)).map(({f,m})=>`<button data-p="${f.id}"><em>${fmt(m)}</em>${esc(f.name)}<small>${esc(f.food_subcategory)}</small></button>`).join('')}`;
  el.scrollTop=0;
  el.onclick=e=>{
   const btn=e.target.closest('button');if(!btn)return;
   if(btn.hasAttribute('data-back')){selectedFood=null;pointInfo();return}
   const a=byId.get(btn.dataset.p);
   if(a.resource_type==='play')fly(a);
   else {selectedFood=a;map.setView(ll(a),16);pointInfo();layer.eachLayer(l=>{if(l.options?.title===a.name)l.openTooltip()})}
  }
 }
 pointInfo()
}
function browse(){mode='browse';selectedFood=null;routeOn=false;drawMap(true)}
function setRadius(n){
 radius=Math.max(100,Math.min(3000,Math.round(n/100)*100));$('#hz-range').value=radius;$('#hz-rval').textContent=fmt(radius);
 root.querySelectorAll('[data-r]').forEach(b=>b.classList.toggle('on',+b.dataset.r===radius));
 if(mode==='pin'){selectedFood=null;drawMap(true)}
 curve();flow();network()
}
let percent=true;
const groupCount=(a,key)=>d3.rollups(a,x=>x.length,key).sort((a,b)=>b[1]-a[1]);
function curve(){
 const list=$('#hz-kind').value==='餐别'?['全部餐厅','正餐','小吃']:groups.slice(1,4);
 const g=svg('curve',1150,374,'就餐半径与游玩点覆盖率'),X=d3.scaleLinear([0,3000],[0,310]);
 const label=n=>percent?pct(n,211):n+' 处';
 const stats=list.map((name,i)=>{
  const c=[B,'#257969',O][i],panel=at(g,46+i*377,0),Y=d3.scaleLinear([0,211],[314,84]);
  const match=f=>name==='全部餐厅'||f.standard_category===name+'门店'||within(f,name);
  const values=play.map(p=>near.get(p).find(({f})=>match(f))?.m??Infinity).sort(d3.ascending);
  const n=r=>d3.bisectRight(values,r);
  const a=[0,...values.filter(v=>v<=3000),3000];
  const grad=panel.append('defs').append('linearGradient').attr('id','hzgrad'+i).attr('x2',0).attr('y2',1);
  [0,1].forEach(j=>grad.append('stop').attr('offset',j).attr('stop-color',c).attr('stop-opacity',j?.03:.46));
  txt(panel,0,46,name,19,I,'start',600);txt(panel,310,48,label(n(radius)),30,c,'end',600);
  [0,.25,.5,.75,1].forEach(t=>{const y=Y(211*t);rule(panel,0,y,310,y);if(!i)txt(panel,-6,y+4,percent?t*100+'%':Math.round(t*211),11,G,'end')});
  for(let j=0;j<4;j++)txt(panel,X(j*1000),340,j+' km',13,G,j===0?'start':j===3?'end':'middle');
  const shape=d3.area().x(X).y0(314).y1(v=>Y(n(v))).curve(d3.curveStepAfter);
  panel.append('path').attr('d',shape(a)).attr('fill','url(#hzgrad'+i+')');
  panel.append('path').attr('d',shape.lineY1()(a)).attr('fill','none').attr('stroke',c).attr('stroke-width',2.4);
  rule(panel,X(radius),84,X(radius),314,c,1.4).attr('stroke-dasharray','4 4');
  dot(panel,X(radius),Y(n(radius)),6,c).attr('stroke',paper).attr('stroke-width',2);
  rect(panel,0,80,310,238,'transparent').style('cursor','crosshair').on('click',e=>setRadius(X.invert(d3.pointer(e,panel.node())[0])));
  return name+'覆盖 '+n(radius)+' 个游玩点'
 });
 $('#hz-stats').textContent=fmt(radius)+' 内　'+stats.join('　·　')
}

function examples(id,arr,kind){
 const el=$(id);el.innerHTML=arr.slice(0,6).map(p=>`<button data-x="${p.id}">${esc(p.name)} ↗</button>`).join('');
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=byId.get(b.dataset.x);
 if(kind==='play')fly(p,false,true);
 else {jump(1);$('#hz-q').value=p.name;$('#hz-d').value='全市';$('#hz-t').value='全部主题';browse();$('#hz-point button')?.click()}}
}
function flow(){
 const g=svg('flow',1150,465,'景点类型与最近美食细类');
 const a=play.map(p=>({p,r:near.get(p).find(v=>v.m<=radius&&within(v.f,source))})).filter(x=>x.r);
 $('#hz-examples').innerHTML='';
 if(!a.length){txt(g,575,220,'当前半径内没有匹配，试试扩大半径',20,G,'middle');return}
 const left=v=>v.p.standard_category,right=v=>v.r.f.food_subcategory;
 const ls=groupCount(a,left),rs=groupCount(a,right),unit=(386-17*(rs.length-1))/a.length;
 const nodes=(entries,x,start)=>{
  const space=(386-unit*a.length)/Math.max(1,entries.length-1);
  let y=52;const m=new Map();
  entries.forEach(([k,n],i)=>{
   const h=unit*n,col=d3.interpolateLab(start?B:O,start?'#8baebc':'#e6ab78')(i/entries.length);
   m.set(k,{y,col});
   rect(g,x,y,10,h,col,1);
   txt(g,x+(start?-14:24),y+h/2+5,k+'   '+n,15,I,start?'end':'start',550);
   y+=h+space
  });return m
 };
 const l=nodes(ls,197,true),r=nodes(rs,935,false);
 txt(g,195,25,'游玩类型',14,B,'end');txt(g,957,25,'最近门店品类',14,O);
 const mid=txt(g,570,25,source+' · '+fmt(radius)+' 内匹配 '+a.length+' 个游玩点',16,I,'middle',600);
 const paths=[],defs=g.append('defs');
 let best=[],locked=null;
 for(const [i] of ls)for(const [j] of rs){
  const matches=a.filter(v=>left(v)===i&&right(v)===j);if(!matches.length)continue;
  const n=matches.length,h=n*unit,u=l.get(i),v=r.get(j),y=u.y,z=v.y,id='hzGrad'+paths.length;
  const grad=defs.append('linearGradient').attr('id',id);
  grad.append('stop').attr('stop-color',u.col);grad.append('stop').attr('offset','100%').attr('stop-color',v.col);
  const p=g.append('path').attr('d',`M207,${y} C530,${y} 610,${z} 935,${z} v${h} C610,${z+h} 530,${y+h} 207,${y+h}Z`).attr('fill','url(#'+id+')').attr('opacity',.51).attr('stroke',paper).attr('stroke-width',.6);
  const description=i+' → '+j+' · '+n+' 处';
  const hi=()=>{paths.forEach(q=>q.attr('opacity',q===p ? .92 : .1));mid.text(description)};
  action(p,()=>{locked=hi;hi();examples('#hz-examples',matches.map(x=>x.p),'play');$('#hz-examples').insertAdjacentHTML('afterbegin','<strong>'+description+'</strong>')},description).on('pointerenter',hi).on('pointerleave',()=>{if(locked)return locked();paths.forEach(q=>q.attr('opacity',.51));mid.text(source+' · '+fmt(radius)+' 内匹配 '+a.length+' 个游玩点')});
  paths.push(p);u.y+=h;v.y+=h;if(n>best.length)best=matches
 }
 examples('#hz-examples',best.map(x=>x.p),'play');$('#hz-examples').insertAdjacentHTML('afterbegin','<strong>'+left(best[0])+' → '+right(best[0])+'</strong>')
}
function shopCloud(panel,arr,w,top,bottom){
 const taken=[],seen=new Set(),ctx=document.createElement('canvas').getContext('2d');
 const height=bottom-top;
 const shops=height<95?[...arr].sort((a,b)=>a.name.split(/[（(·]/)[0].length-b.name.split(/[（(·]/)[0].length):arr;
 for(const shop of shops){
  const label=shop.name.split(/[（(·]/)[0].trim();
  if(!label||seen.has(label))continue;
  seen.add(label);
  const idx=taken.length;
  const size=Math.min([19,16,14,17,13,15,13,14][idx%8],Math.floor((w-20)/label.length),Math.floor(height-2));
  if(size<12)continue;
  ctx.font=size+'px Microsoft YaHei, sans-serif';
  const width=Math.ceil(ctx.measureText(label).width)+7, h=size+6;
  if(width>w-12||h>height+2)continue;
  for(let t=0;t<520;t++){
   const angle=t*2.4, r=Math.sqrt(t/520);
   const x=w/2+r*Math.cos(angle)*(w-width-14)/2;
   const y=height<95&&height>=46?(idx%2?bottom-h/2:top+h/2):(top+bottom)/2+r*Math.sin(angle)*(height-h)/2;
   if(taken.some(m=>Math.abs(m.x-x)<(width+m.width)/2&&Math.abs(m.y-y)<(h+m.h)/2))continue;
   taken.push({x,y,width,h});
   txt(panel,x,y+size*.35,label,size,paper,'middle').attr('opacity',[.94,.78,.71,.88][idx%4]).append('title').text(shop.name);
   break
  }
 }
}
function matrix(){
 const filter=$('#hz-count').value, subset=food.filter(p=>within(p,filter)),g=svg('matrix',1150,584,'风味矩形树图');
 const cats=groupCount(subset,p=>p.food_subcategory);
 const tree=d3.hierarchy({children:cats.map(([name,n])=>({name,n}))}).sum(d=>d.n||0);
 d3.treemap().tile(d3.treemapBinary).size([1120,518]).paddingInner(4)(tree);
 const colors=['#234e61','#276e72','#ad532e','#397b95','#967039','#526b52','#804536','#495f75','#836753','#385457','#944835'];
 txt(g,16,27,filter+'　/　'+subset.length+' 家',16,I,'start',600);
 const small=[];
 tree.leaves().forEach(({data:{name,n},x0,y0,x1,y1},i)=>{
  const w=x1-x0,h=y1-y0,p=at(g,15+x0,48+y0),c=colors[i],arr=subset.filter(d=>d.food_subcategory===name);
  action(p,()=>examples('#hz-shops',arr,'food'),name+' '+n+' 家');
  rect(p,0,0,w,h,c,5);
  const size=Math.min(31,(w-28)/name.length,h/3);
  if(size<12||h<55){if(w>42&&h>42&&(name.length<=3||name==="烘焙与甜品")){txt(p,w/2,h/2-2,name.length<=3?name:'烘焙甜品',12,paper,'middle',600);txt(p,w/2,h/2+15,n+' 家',12,paper,'middle')}else{small.push(name+' '+n);txt(p,w/2,h/2+5,n,14,paper,'middle',700)};return}
  const pad=w>160?15:8;
  txt(p,pad,pad+size,name,size,paper,'start',700);
  txt(p,pad,h-pad-1,n+' 家'+(w>160?'  /  '+pct(n,subset.length):''),Math.min(19,size),paper);
  const y0Cloud=pad+size+14, y1Cloud=h-pad-30;
  if(y1Cloud-y0Cloud>14)shopCloud(p,arr,w,y0Cloud,y1Cloud);

 });
 txt(g,1135,27,small.join(' 家　')+(small.length?' 家':''),14,G,'end');
 examples('#hz-shops',subset.filter(f=>f.food_subcategory===cats[0][0]),'food')
}

const shared=play.map(p=>({p,rs:routes.filter(r=>r.stops.includes(p.id))})).filter(x=>x.rs.length>1);
function network(){
 const g=svg('network',1150,610,'杭州游览线路共站换乘示意图');
 const relevant=shared.filter(x=>x.rs.includes(route)),neighbors=new Set(relevant.flatMap(x=>x.rs));
 const groups=[
  ['吴山古城',[11,7,13,10],['河坊街','胡庆余堂','南宋御街','城隍阁'],'#b45832'],
  ['九溪茶山',[32,1,33,3],['理安寺','九溪烟树','龙井村','杨梅岭','十里琅珰'],'#277869'],
  ['西湖北岸',[5,9,8],['少年宫广场','葛岭','中山公园（孤山）'],'#346d97'],
  ['运河桥西',[6,12],['拱宸桥','桥西历史文化街区'],'#806342']
 ];
 const overview='共用站点 '+shared.length+' 处　 /　涉及 '+new Set(shared.flatMap(x=>x.rs)).size+' 条路线';
 const info=txt(g,18,24,overview,15,G);
 txt(g,1130,24,'横线代表路线　　竖向连接表示共站',14,G,'end');
 let top=40;
 for(const [label,nos,names,c] of groups){
  const panel=at(g,12,top),height=45+28*nos.length;
  const rows=nos.map(no=>routes.find(r=>+r.order===no)),Y=r=>46+28*rows.indexOf(r);
  const nodes=names.map(name=>shared.find(x=>x.p.name===name));
  const X=d3.scalePoint(names,[386,1100]).padding(.35);
  rect(panel,0,0,1126,height,'#eeeae0',10).attr('opacity',.62);
  rect(panel,0,0,6,height,c,3);
  txt(panel,20,23,label,17,c,'start',700);
  rows.forEach(r=>{
   const m=at(panel,0,Y(r)),active=r===route;
   const bg=rect(m,13,-13,1102,26,c,6).attr('opacity',active?.11:0);
   rect(m,20,-10,34,20,active?c:paper,10);
   txt(m,37,5,String(r.order).padStart(2,'0'),13,active?paper:c,'middle',700);
   txt(m,65,5,r.name,15,active?c:I,'start',active?700:500);
   rule(m,293,0,1095,0,c,active?5:3).attr('stroke-linecap','round').attr('opacity',active?1:.5);
   action(m,()=>pickRoute(r),r.name).on('pointerenter',()=>bg.attr('opacity',.14)).on('pointerleave',()=>bg.attr('opacity',active?.11:0))
  });
  nodes.forEach(({p,rs})=>{
   const x=X(p.name),ys=rs.map(Y),low=Math.min(...ys),high=Math.max(...ys),m=at(panel,x,0);
   const halo=rect(m,-11,low-11,22,high-low+22,c,11).attr('opacity',0);
   txt(m,0,23,p.name,15,c,'middle',600);
   rect(m,-7,low-7,14,high-low+14,paper,7).attr('stroke',c).attr('stroke-width',2);
   rs.forEach(r=>dot(m,0,Y(r),r===route?5:3.5,c));
   const msg=p.name+'　/　'+rs.map(r=>r.name).join(' · ');
   action(m,()=>pickRoute(rs[(rs.indexOf(route)+1)%rs.length]),msg).on('pointerenter',()=>{info.text(msg);halo.attr('opacity',.25)}).on('pointerleave',()=>{info.text(overview);halo.attr('opacity',0)})
  });
  top+=height+6
 }

 $('#hz-route').value=route.id;
 const last=byId.get(route.stops.at(-1)),closest=near.get(last)[0];
 const foodAtEnd=near.get(last).filter(a=>a.m<=radius).length;
 const allStops=new Set(route.stops.flatMap(id=>near.get(byId.get(id)).filter(a=>a.m<=radius).map(a=>a.f.id)));
 $('#hz-itinerary').innerHTML=`<h4>${esc(route.name)}　<small>${esc(route.type)} · ${esc(route.duration)} · ${esc(route.distance)}</small></h4><div>${route.stops.map(id=>`<button data-stop="${id}">${esc(byId.get(id).name)}</button>`).join(' → ')}</div><p>距任一站点 ${fmt(radius)} 内共 ${allStops.size} 家餐厅，其中终点附近 ${foodAtEnd} 家。</p><p>${relevant.length?'共站可衔接 '+(neighbors.size-1)+' 条路线':'没有与其他路线重复的站点'}　·　终点最近的样本餐厅为 ${esc(closest.f.name)}，直线约 ${fmt(closest.m)}</p><button id="hz-showroute">查看线路与终点附近餐厅 ↗</button>`;
 $('#hz-showroute').onclick=()=>fly(last,true,true);
 root.querySelectorAll('[data-stop]').forEach(el=>el.onclick=()=>fly(byId.get(el.dataset.stop),true,true));
}
// DBSCAN. Include each point in its own neighbourhood and allow noise to join as a border point.
function dbscan(data,eps,min){
 const neighbours=data.map(p=>data.flatMap((q,i)=>dist(p,q)<=eps?[i]:[]));
 const seen=new Set(),assigned=new Set(),sets=[];
 neighbours.forEach((ns,i)=>{
  if(seen.has(i))return;
  seen.add(i);if(ns.length<min)return;
  const queue=new Set(ns),points=[];
  for(const j of queue){
   if(!seen.has(j)){seen.add(j);if(neighbours[j].length>=min)neighbours[j].forEach(k=>queue.add(k))}
   if(!assigned.has(j)){points.push(data[j]);assigned.add(j)}
  }
  sets.push(points)
 });
 return {sets:sets.sort((a,b)=>b.length-a.length),count:assigned.size}
}
function clusters(){
 const city=dbscan(records,800,5),[lake,...outer]=city.sets;
 const local=dbscan(records.filter(p=>lake.includes(p)),600,6);
 const refs=[['拱宸桥',120.138,30.312],['下沙高沙',120.335,30.315],['虎跑',120.132,30.215],['北高峰',120.1,30.242],['龙井村',120.117,30.226],['西湖南岸',120.149,30.229],['塘栖古镇',120.186,30.477],['城西银泰',120.108,30.303],['桐庐城区',119.695,29.8]];
 const g=svg('cluster',1150,832,'杭州游玩与美食的空间聚类');
 txt(g,15,29,'西湖周边  /  局部聚类',18,I,'start',600);
 txt(g,928,28,'●  游玩',15,B);txt(g,1018,28,'◆  美食',15,O);txt(g,1120,28,'北 ↑',14,G,'end');
 const summary=at(g,10,48);
 rect(summary,0,0,220,238,'#204c59',9);
 txt(summary,18,37,'西湖周边',19,paper,'start',600);
 txt(summary,18,98,lake.length+' 处',35,paper,'start',600);
 rule(summary,18,117,200,117,'#679197');
 txt(summary,18,151,local.count+' 处形成 '+local.sets.length+' 个子群',16,paper);
 txt(summary,18,179,(lake.length-local.count)+' 处未归入子群',15,'#c4dada');
 txt(summary,18,216,'600 m   /   至少 6 个点',14,'#c4dada');
 txt(g,15,322,'其他片区  /  全市聚类',18,I,'start',600);
 txt(g,1132,322,'800 m   /   至少 5 个点',14,G,'end');
 const end=at(g,918,342+247);
 rect(end,0,0,220,238,'#e3e8e2',9);
 txt(end,18,37,'全市概览',19,I,'start',600);
 txt(end,18,98,records.length+' 处',35,I,'start',600);
 rule(end,18,117,200,117,'#b6c6bf');
 txt(end,18,151,city.count+' 处形成 '+city.sets.length+' 个片区',16,I);
 txt(end,18,179,(records.length-city.count)+' 处分散点',15,G);
 txt(end,18,216,'西湖周边按 1 个片区计',14,G);
 [...local.sets,...outer].forEach((a,i)=>{
  const j=i-local.sets.length;
  const panel=j<0?at(g,10+(i+1)*227,48):at(g,10+j%5*227,342+Math.floor(j/5)*247);
  const n=a.filter(p=>p.resource_type==='play').length;
  const lon=d3.mean(a,p=>p.longitude),lat=d3.mean(a,p=>p.latitude);
  const landmark=[['湖滨步行街','湖滨步行街'],['河坊街','河坊街 · 吴山'],['断桥','断桥 · 北山街'],['西泠桥','孤山 · 西泠桥']];
  const name=j<0?(landmark.find(([key])=>a.some(p=>p.name===key))?.[1]||a[0].name):d3.least(refs,d=>Math.hypot(d[1]-lon,d[2]-lat))[0];
  const box=rect(panel,0,0,220,238,'#eeeee6',9).attr('class','hz-tile');
  action(panel,()=>{
   g.selectAll('.hz-tile').attr('stroke',null);
   box.attr('stroke',B).attr('stroke-width',2);
   const list=$('#hz-clist');
   list.innerHTML='<strong>'+esc(name)+'　·　'+a.length+' 处</strong><div id="hz-places"></div><div id="hz-eats"></div>';
   for(const [id,kind] of [['#hz-places','play'],['#hz-eats','food']]){
    const items=a.filter(p=>p.resource_type===kind);
    if(!items.length)continue;
    examples(id,items,kind);
    $(id).insertAdjacentHTML('afterbegin','<strong>'+(kind==='play'?'游玩':'美食')+' '+items.length+'　</strong>');
    for(const p of items.slice(6))$(id).insertAdjacentHTML('beforeend','<button data-x="'+esc(p.id)+'">'+esc(p.name)+' ↗</button>');
   }
   list.scrollIntoView({block:'nearest',behavior:'smooth'});
  },name+' · 查看地点').on('pointerenter',()=>box.attr('fill','#dce9e4')).on('pointerleave',()=>box.attr('fill','#eeeee6'));
  txt(panel,13,26,name,17,I,'start',600);txt(panel,207,26,a.length+' 处',14,G,'end');
  const points=a.map(p=>[(p.longitude-lon)*96.3,(lat-p.latitude)*111.2,p]);
  const [l,r]=d3.extent(points,d=>d[0]),[t,b]=d3.extent(points,d=>d[1]),k=Math.min(146/(r-l),100/(b-t),132);
  const pos=points.map(([x,y,p])=>[110+(x-(r+l)/2)*k,117+(y-(b+t)/2)*k,p]);
  const density=d3.contourDensity().size([220,210]).cellSize(2).bandwidth(13).thresholds(9)(pos);
  density.forEach((d,j)=>panel.append('path').attr('d',d3.geoPath()(d)).attr('fill',d3.interpolateLab('#dbe6dd','#7ca9a4')((j+1)/density.length)).attr('stroke',paper).attr('stroke-width',.85));
  pos.forEach(([x,y,p])=>{
   const food=p.resource_type==='food',s=a.length>25?3.3:4.7;
   (food?rect(panel,x-s*.85,y-s*.85,s*1.7,s*1.7,O).attr('transform','rotate(45 '+x+' '+y+')'):dot(panel,x,y,s,B)).attr('stroke',paper).attr('stroke-width',1).append('title').text(p.name)
  });
  const km=k<40?1:k<88?.5:.25;
  rule(panel,14,190,14+km*k,190,G,2);txt(panel,19+km*k,194,fmt(km*1000),10,G);
  txt(panel,14,222,'游玩 '+n,14,B,'start',600);txt(panel,205,222,'美食 '+(a.length-n),14,O,'end',600);
  rect(panel,70,213,80,6,O,3);rect(panel,70,213,80*n/a.length,6,B,3)
 })
}
function ridge(){
 const g=svg('ridge',1150,500,'不同类型游玩点距最近餐厅的距离分布');
 const rows=d3.groups(play,p=>p.standard_category).map(([name,a])=>{
  const m=a.map(p=>near.get(p)[0].m);
  return {name,a,m,median:d3.median(m)}
 }).sort((a,b)=>a.median-b.median);
 const max=d3.max(rows,d=>d3.max(d.m)),x=d3.scaleLog([10,Math.max(30000,max*1.3)],[174,970]);
 const ticks=[10,30,100,300,1000,3000,10000,30000];
 ticks.forEach(m=>{rule(g,x(m),44,x(m),447,m===1000?O:line,m===1000?1.6:1);txt(g,x(m),472,fmt(m),13,m===1000?O:G,'middle')});
 txt(g,18,26,'游玩类型',14,G);txt(g,174,26,'距最近餐厅的直线距离（对数刻度）',14,G);
 txt(g,1120,26,'距离中位数',14,G,'end');
 const color=['#1d5069','#26767e','#508774','#ac783d','#ba5633'];
 let locked=false,selected=null;
 const read=$('#hz-pair'),hint=read.textContent;
 const cursor=at(g,0,0).attr('data-probe','').attr('pointer-events','none').attr('display','none');
 const band=rect(cursor,8,0,1130,80,B,8).attr('opacity',.06);
 const mark=dot(cursor,0,64,7,B).attr('stroke',paper).attr('stroke-width',2);
 function clear(){locked=false;selected=null;cursor.attr('display','none');read.textContent=hint}
 rows.forEach(({name,a,m,median},i)=>{
  const y=107+84*i,c=color[i],xs=m.map(n=>x(Math.max(10,n)));
  const vals=d3.range(174,971,2).map(u=>[u,d3.sum(xs,v=>Math.exp(-.5*((v-u)/27)**2))]);
  const scale=64/d3.max(vals,v=>v[1]);
  txt(g,18,y-25,name,17,I,'start',600);txt(g,18,y-4,m.length+' 处',13,G);
  rule(g,174,y,970,y);
  const area=d3.area().x(v=>v[0]).y0(y).y1(v=>y-v[1]*scale);
  g.append('path').attr('d',area(vals)).attr('fill',c).attr('opacity',.32);
  g.append('path').attr('d',area.lineY1()(vals)).attr('stroke',c).attr('stroke-width',2).attr('fill','none');
  xs.forEach(u=>rule(g,u,y-6,u,y+4,c,1.2));
  const u=x(median);rule(g,u,y-54,u,y,c,1.5);dot(g,u,y-54,4,c);
  txt(g,1120,y-16,fmt(median),22,c,'end',600);
  const inspect=e=>{
   const u=e.type==='keydown'?x(median):d3.pointer(e,g.node())[0];
   const k=d3.leastIndex(xs,v=>Math.abs(v-(u<174||u>970?x(median):u)));
   const point=a[k],{f,m:distance}=near.get(point)[0];
   if(locked&&selected===point)return clear();
   if(locked)selected=point;
   cursor.attr('display',null).attr('transform','translate(0 '+(y-69)+')').raise();
   band.attr('fill',c);mark.attr('cx',xs[k]).attr('cy',69).attr('fill',c);
   read.innerHTML='<strong>'+esc(name)+'</strong><span>'+esc(point.name)+' → '+esc(f.name)+'</span><b>'+fmt(distance)+'</b><button>在地图查看 ↗</button>'+(locked?'<button class="release">解除锁定</button>':'');
   read.querySelector('button').onclick=()=>fly(point,false,true);
   if(locked)read.querySelector('.release').onclick=clear;
  };
  action(rect(g,8,y-69,1130,80,'transparent'),e=>{locked=true;inspect(e)},name+' · 锁定地点')
   .on('pointermove',e=>{if(!locked)inspect(e)}).on('pointerleave',()=>{if(!locked)clear()}).select('title').remove()

 })
}

function pickRoute(r){route=r;network();if(routeOn)fly(byId.get(r.stops.at(-1)),true)}
let bw=650;
function relief(){
 const g=svg('relief',1180,467,'西湖周边样本密度 · 西向东、北向南');
 const W=18,H=14,px=24,dy=14,skew=7,base=158;
 const local=p=>[(p.longitude-120.046)*96.3,(30.306-p.latitude)*111.2];
 const panels=[play,food].map((a,i)=>{
  const pts=a.map(local).filter(([x,y])=>x>-4&&x<W+4&&y>-4&&y<H+4);
  const sigma=bw/1000;
  const density=(x,y)=>d3.sum(pts,([a,b])=>Math.exp(-((x-a)**2+(y-b)**2)/(2*sigma*sigma)))/(2*Math.PI*sigma**2);
  const samples=d3.range(0,H+.01,.25).map(y=>d3.range(0,W+.01,.125).map(x=>({x,y,z:density(x,y)})));
  return {density,samples,peak:d3.greatest(samples.flat(),p=>p.z),side:at(g,i*584+27,0),col:i?O:B}
 });
 const max=d3.max(panels,d=>d.peak.z),scale=151/max;
 const proj=(x,y,z)=>[x*px+y*skew,base+y*dy-z*scale];
 panels.forEach(({side,samples,peak,col},i)=>{
  txt(side,0,35,i?'美食门店':'游玩地点',20,col,'start',650);
  txt(side,535,34,'峰值  '+fixed(peak.z)+' 处/km²',15,col,'end',550);
  for(let y=0;y<=14;y+=2)rule(side,...proj(0,y,0),...proj(W,y,0),'#d7dacf');
  for(let x=0;x<=18;x+=2)rule(side,...proj(x,0,0),...proj(x,H,0),'#d7dacf');
  const defs=side.append('defs'),grad=defs.append('linearGradient').attr('id','relief'+i).attr('x1','0%').attr('y1','0%').attr('x2','0%').attr('y2','100%');
  grad.append('stop').attr('stop-color',col);grad.append('stop').attr('offset','100%').attr('stop-color',i?'#f0d6bd':'#cee0dd');
  const ridge=d3.line().x(p=>proj(p.x,p.y,p.z)[0]).y(p=>proj(p.x,p.y,p.z)[1]);
  samples.forEach((a,j)=>{
   const y=a[0].y,peak=d3.max(a,p=>p.z);
   side.append('path').attr('d',ridge(a)+'L'+proj(W,y,0)+'L'+proj(0,y,0)+'Z').attr('fill','url(#relief'+i+')').attr('fill-opacity',.82);
   side.append('path').attr('d',ridge(a)).attr('stroke',d3.interpolateLab('#d6d8c9',col)(.32+.68*peak/max)).attr('stroke-width',1.05).attr('fill','none');
  });
  for(const [x,y] of [[0,0],[0,14],[18,14],[18,0]])txt(side,x*px+y*skew+(x?4:-4),base+y*dy+(y?23:-9),(x?'东':'西')+(y?'南':'北'),12,G,x?'end':'start');
  const nearName=(x,y)=>d3.least(play,p=>{const [a,b]=local(p);return Math.hypot(x-a,y-b)}).name;
  const [x,y]=proj(peak.x,peak.y,peak.z);
  rule(side,x,y,x,y-17,col);dot(side,x,y,4,col).attr('stroke',paper);
  txt(side,x,y-24,nearName(peak.x,peak.y)+'附近',14,I,'middle',600).attr('paint-order','stroke').attr('stroke',paper).attr('stroke-width',4);
  rule(side,108,410,108+px*2,410,I,2);txt(side,165,415,'2 km',13,G);
  txt(side,520,415,'东西 18 km  ×  南北 14 km',13,G,'end');
 });
 const markers=panels.map(({side,col})=>{const m=side.append('g').attr('pointer-events','none');rule(m,0,0,0,1,col,1.3).attr('stroke-dasharray','3 3');dot(m,0,0,5,col).attr('stroke',paper).attr('stroke-width',2);return m});
 function locate(x,y){
  const closest=d3.least(play,p=>{const [a,b]=local(p);return Math.hypot(x-a,y-b)});
  const z=panels.map((d,i)=>{const v=d.density(x,y);markers[i].attr('transform','translate('+proj(x,y,v)+')').select('line').attr('y2',v*scale);return fixed(v)});
  $('#hz-slice').textContent=closest.name+'附近　·　游玩 '+z[0]+' 处/km²　 ·　美食 '+z[1]+' 家/km²';return closest
 }
 panels.forEach(({side})=>{
  function target(e){
   const [a,b]=d3.pointer(e,side.node());
   const y=Math.max(0,Math.min(H,(b-base)/dy)),x=Math.max(0,Math.min(W,(a-skew*y)/px));
   return locate(x,y)
  }
  rect(side,0,base,535,H*dy,'transparent').style('cursor','crosshair').on('pointermove',target).on('click',e=>fly(target(e),false,true))
 });
 locate(...local(byId.get('hz:hefang')));
 root.querySelectorAll('[data-bw]').forEach(b=>b.onclick=()=>{bw=+b.dataset.bw;root.querySelectorAll('[data-bw]').forEach(a=>a.classList.toggle('on',a===b));relief()})
}

let categoryDistrict='全市';
function wheels(){
 const g=svg('wheels',1160,422,'游玩与美食类别构成');
 const readout=$('#hz-category-list');readout.textContent='选择一个类别，查看其中的地点。外圈细分至区县，选定区县后显示各地点。';
 [play,food].forEach((all,i)=>{
  const a=all.filter(p=>categoryDistrict==='全市'||p.district===categoryDistrict),key=p=>i?p.food_subcategory:p.standard_category;
  const groups=d3.groups(a,key).sort((a,b)=>b[1].length-a[1].length);
  const side=at(g,580*i,0),wheel=at(side,162,214);
  const slices=d3.pie().sort(null).value(x=>x[1].length)(groups),base=i?O:B;
  const arc=d3.arc().innerRadius(84).outerRadius(119).cornerRadius(2).padAngle(.009);
  const child=d3.arc().innerRadius(122).outerRadius(146).padAngle(.007);
  const title=txt(wheel,0,-15,i?'美食门店':'游玩地点',16,G,'middle');
  const count=txt(wheel,0,25,a.length+(i?' 家':' 处'),29,base,'middle',600);
  let locked=null;
  const reset=()=>{if(locked)return locked();title.text(i?'美食门店':'游玩地点');count.text(a.length+(i?' 家':' 处')).attr('font-size',29);wheel.selectAll('path').attr('opacity',1)};
  slices.forEach((d,j)=>{
   const [name,items]=d.data,n=items.length;
   const c=d3.interpolateLab(i?'#933d24':'#15496d',i?'#edc191':'#8cbaba')(j/Math.max(1,groups.length-1));
   const choose=(node,txtLabel,list,tip)=>{
    const hi=()=>{title.text(txtLabel.length>10?txtLabel.slice(0,9)+'…':txtLabel);count.text(list.length+' · '+pct(list.length,a.length)).attr('font-size',20);wheel.selectAll('path').attr('opacity',function(){return +this.dataset.j===j?1:.21})};
    action(node,()=>{locked=hi;hi();examples('#hz-category-list',list,i?'food':'play');readout.insertAdjacentHTML('afterbegin','<strong>'+esc(tip)+'</strong>')},tip).on('pointerenter',hi).on('pointerleave',reset)
   };
   const item=wheel.append('path').attr('data-j',j).attr('d',arc(d)).attr('fill',c);
   choose(item,name,items,name+' · '+n);
   let angle=d.startAngle;
   const districts=d3.groups(items,p=>categoryDistrict==='全市'?p.district:p.name).sort((a,b)=>b[1].length-a[1].length);
   for(const [k,[area,list]] of districts.entries()){
    const end=angle+(d.endAngle-d.startAngle)*list.length/n;
    const path=wheel.append('path').attr('data-j',j).attr('fill',d3.interpolateLab(c,paper)(k%2?.38:.12)).attr('d',child({startAngle:angle,endAngle:end}));
    choose(path,area,list,area+' · '+name+' · '+list.length);angle=end
   }
   const m=at(side,326,214+(j-(groups.length-1)/2)*Math.min(40,348/groups.length));
   rect(m,-7,-13,244,27,'transparent');rect(m,0,-5,10,10,c,2);txt(m,20,5,name,14);txt(m,163,5,n,14,I,'end',600);txt(m,231,5,pct(n,a.length),14,G,'end');choose(m,name,items,name+' · '+n)
  })
 });rule(g,578,30,578,394)
}

function jump(i){$('#hz-sec'+i).scrollIntoView({block:'start',behavior:'smooth'})}
async function saveChart(button){
 const article=button.closest('article'),v=article.querySelector('svg').cloneNode(true);
 v.querySelector('[data-probe]')?.remove();
 v.querySelectorAll('.hz-tile').forEach(el=>{el.removeAttribute('stroke');el.setAttribute('fill','#eeeee6')});
 const [,,w,h]=v.getAttribute('viewBox').split(' ').map(Number);
 const title=article.querySelector('h3').innerText,name=article.querySelector('.hz-no').textContent+'-'+title.replace(/[？?]/g,'');
 v.setAttribute('viewBox',`0 -60 ${w} ${h+106}`);v.setAttribute('width',w);v.setAttribute('height',h+106);
 d3.select(v).insert('rect',':first-child').attr('x',0).attr('y',-60).attr('width',w).attr('height',h+106).attr('fill',paper);
 txt(d3.select(v),24,-21,title,23,I,'start',600);
 const label=article.id==='hz-sec4'?' · '+$('#hz-count').value:article.id==='hz-sec7'?' · '+categoryDistrict:article.id==='hz-sec2'?' · '+fmt(radius):article.id==='hz-sec6'?' · '+fmt(bw):'';
 txt(d3.select(v),24,h+25,'杭州  ·  2026.12.17'+label+'    '+article.querySelector('footer').innerText.split('。')[0],14,G);
 const blob=new Blob([new XMLSerializer().serializeToString(v)],{type:'image/svg+xml;charset=utf-8'});
 if(button.dataset.save==='svg')return download(blob,name+'.svg');
 const im=new Image(),url=URL.createObjectURL(blob);im.src=url;
 try{await im.decode();const can=document.createElement('canvas');can.width=w*3;can.height=(h+106)*3;can.getContext('2d').drawImage(im,0,0,can.width,can.height);can.toBlob(b=>download(b,name+'.png'))}finally{URL.revokeObjectURL(url)}
}
return ()=>{
 if(map){requestAnimationFrame(()=>map.invalidateSize());return}
 init();district();initMap();matrix();relief();wheels();clusters();ridge();
 $('#hz-catdist').onchange=e=>{categoryDistrict=e.target.value;wheels()};
 $('#hz-route').innerHTML=routes.map(r=>`<option value="${r.id}">${r.order} · ${esc(r.name)}</option>`).join('');
 $('#hz-route').onchange=e=>pickRoute(routes.find(r=>r.id===e.target.value));
 setRadius(radius);
 $('#hz-range').oninput=e=>setRadius(+e.target.value);
 $('#hz-src').onchange=e=>{source=e.target.value;flow()};
 $('#hz-rate').onclick=e=>{percent=!percent;e.target.textContent=percent?'切换为点数':'切换为比例';curve()};
 $('#hz-count').onchange=matrix;$('#hz-kind').onchange=curve;
 $('#hz-json').onclick=()=>download(new Blob([JSON.stringify(doc,null,2)],{type:'application/json'}),'hangzhou_poi.json');
 $('#hz-locate').onclick=()=>{$('#hz-d').value=focus.name;$('#hz-t').value='全部主题';$('#hz-q').value='';jump(1);browse()};
 $('#hz-home').onclick=()=>{$('#hz-d').value='全市';$('#hz-t').value='全部主题';$('#hz-q').value='';browse()};
 $('#hz-core').onclick=()=>{$('#hz-home').click();map.setView([30.247,120.15],12,{animate:false})};
 $('#hz-base').onclick=e=>{if(map.hasLayer(tiles))map.removeLayer(tiles);else tiles.addTo(map);e.target.setAttribute('aria-pressed',map.hasLayer(tiles));e.target.textContent='高德底图'+(map.hasLayer(tiles)?' ✓':'')};
 $('#hz-d').onchange=$('#hz-t').onchange=browse;
 $('#hz-q').oninput=browse;
 root.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>setRadius(+b.dataset.r));
 root.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>saveChart(b));
 root.querySelectorAll('[data-scroll]').forEach(b=>b.onclick=()=>jump(b.dataset.scroll));
 root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{metric=b.dataset.mode;root.querySelectorAll('[data-mode]').forEach(e=>e.classList.toggle('on',e===b));district()});
 requestAnimationFrame(()=>map.invalidateSize())
}
})();
