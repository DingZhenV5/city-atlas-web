
// 与沙盘共用 city.json、局部平面距离与详情入口。
;(()=>{
 const placesAll=pts.filter(p=>!isF(p)), stores=pts.filter(isF)
 const reliable=stores.filter(p=>!p.low)
 const groups=['正餐门店','小吃门店','饮品甜品门店','其他餐饮门店','']
 const labels=['正餐','小吃','饮品甜品','其他','待核']
 const palette=['#5ddbd0','#ffad70','#db9ddc','#91acfa','#8999a7']
 const districts=[...new Set(pts.map(p=>p.d))].map(name=>{
   const local=pts.filter(p=>p.d===name),f=local.filter(isF),s=local.length-f.length
   return {name,local,f,s,gap:100*(s/placesAll.length-f.length/stores.length)}
 }).sort((a,b)=>b.local.length-a.local.length)
 const pct=(n,d)=>d?(100*n/d).toFixed(1)+'%':'—'
 const gapText=x=>(x>0?'+':'')+x.toFixed(1)
 const meters=x=>x<1?Math.round(x*1000)+' 米':+x.toFixed(2)+' 公里'
 const color=i=>'style="--tone:'+palette[i]+'"'
 const key=names=>'<div class="stKey">'+names.map((name,i)=>'<span '+color(i)+'>'+name+'</span>').join('')+'</div>'
 const countTypes=arr=>groups.map(group=>arr.filter(p=>p.cat===group).length)
 const around=new Map(placesAll.map(p=>[p,reliable.filter(f=>dist(p,f)<=1).sort((a,b)=>dist(a,p)-dist(b,p))]))
 const nearest=(source,target)=>source.map(p=>{
   const q=target.reduce((a,b)=>dist(p,a)<=dist(p,b)?a:b)
   return {p,q,d:dist(p,q)}
 }).sort((a,b)=>a.d-b.d)
 const samples=[nearest(placesAll,reliable),nearest(reliable,placesAll)]
 const titles=['行政区对比','餐饮品类','最近邻距离','景点覆盖']
 const dialog=document.createElement('dialog')
 dialog.id='stats'
 dialog.setAttribute('aria-label','南京文旅统计分析')
 document.body.append(dialog)
 $('switch').insertAdjacentHTML('beforeend','<button id="insights"><svg viewBox="0 0 24 24"><path d="M3 20h18M5 16v-6m7 6V4m7 12V8"/></svg>统计分析</button>')
 let tab=0,share=false,byGap=false,focusZone='秦淮区',category=1,cut=1,direction=0,site=byId.P010,radius=1,query='',region='',table=[]
 const plot=()=>dialog.querySelector('.stPlot'),side=()=>dialog.querySelector('.stAside')
 const action=(id,text,on=false)=>'<button data-do="'+id+'" class="'+(on?'active':'')+'" aria-pressed="'+on+'">'+text+'</button>'
 const locate=p=>'<button class="stGo" data-pin="'+p.i+'">在三维地图查看 ↗</button>'
 const entries=(arr,origin)=>'<div class="stList">'+arr.map(p=>'<button data-pin="'+p.i+'">'+esc(p.n)+'<small>'+(origin?meters(dist(p,origin))+' · ':'')+esc(isF(p)?p.typ||'品类待核':'游玩地点')+(p.low?' · 街区参考':'')+'</small></button>').join('')+'</div>'
 const methods=[
 '每区游玩点数除以全市 195，门店数除以全市 202。两者相减得到份额差，单位为百分点。总变差距离 TVD 等于各区份额差绝对值之和的一半，0% 表示两类样本的分区构成完全相同。',
 '沿用原表统一大类。待核指统一大类缺失，分母包含待核门店。颜色按当前视图的最大值线性映射。点击单元格可核对分店。小样本区的比例容易受单店影响。',
 '以全市为搜索范围，分别寻找每个游玩点最近的门店和每家店最近的游玩点。每个起点计一次，终点可重复。横轴为对数距离，两组使用同一带宽的高斯核密度估计（log₁₀ 公里，带宽 0.16）。高度表示对数距离上的概率密度，阈值内的数量由原始距离直接计数。',
 '从游玩地点代表点出发，以局部平面直线距离 ≤ 所选半径匹配门店。区县筛选只限制起点，允许跨区匹配。每个景点内按门店编号计数，同一家店可服务多个景点。条长为店数，颜色为大类。'
 ]
 function draw(){
   dialog.innerHTML='<header><strong>金陵四景 · 统计</strong><div class="stNav">'+titles.map((v,i)=>action('tab'+i,v,i===tab)).join('')+'</div><button data-do="atlas">三组专题</button><button class="stBack" data-do="back">返回地图 ×</button></header><div class="stMain"><h2></h2><p id="stSummary"></p><div class="stLayout"><div class="stPlot"></div><div class="stAside" aria-live="polite"></div></div><details><summary>计算方法与样本范围</summary><p>'+methods[tab]+'</p><p>携程、高德、大众点评及南京文旅公开资料 · 2026 年 12 月南京样本。'+(tab<2?'区域统计保留 7 家仅供街区定位的店。':'距离分析剔除 7 家街区参考店，保留 195 个游玩地点和 195 家门店。直线距离未考虑过河、出入口与通行限制。')+' 结果描述所采样本，不代表全市客流或供给总量。</p></details></div><footer><span>南京专题　闫石　 /　'+(tab<2?'全市样本 · 397 个点':'精细定位样本 · 390 个点')+'</span><button data-do="csv">导出本图数据 ↓ CSV</button></footer>'
   ;[difference,heat,density,coverage][tab]()
 }
 function headline(name,text){
   dialog.querySelector('h2').textContent=name
   $('stSummary').innerHTML=text
 }
 function districtPanel(){
   const d=districts.find(x=>x.name===focusZone)
   const selectedItems=tab===0?d.local:d.f.filter(p=>p.cat===groups[category])
   const summary=tab===0?'<div class="stBig">'+gapText(d.gap)+' <small>个百分点</small></div>游玩 '+d.s+' 处 · 占全市 '+pct(d.s,placesAll.length)+'<br>餐饮 '+d.f.length+' 家 · 占全市 '+pct(d.f.length,stores.length):
   '<div class="stBig">'+selectedItems.length+' <small>家 / '+d.f.length+' 家</small></div>占本区门店 '+pct(selectedItems.length,d.f.length)+' · 全市同类占比 '+pct(countTypes(stores)[category],stores.length)
   side().innerHTML='<h3>'+d.name+(tab?' · '+labels[category]:'')+'</h3>'+summary+'<button class="stGo" data-do="zone">查看全区地图 ↗</button>'+entries(selectedItems)+'<small>'+(selectedItems.length?'点击名称定位到地图':'此格没有收录门店')+'</small>'
   plot().querySelectorAll('[data-d]').forEach(el=>el.classList.toggle('picked',el.dataset.d===focusZone&&(!tab||+el.dataset.g===category)))
 }
 function difference(){
   const rows=[...districts]
   if(byGap)rows.sort((a,b)=>b.gap-a.gap)
   const tvd=rows.reduce((sum,d)=>sum+Math.abs(d.gap),0)/2
   const top=[...rows].sort((a,b)=>b.gap-a.gap)
   headline('游玩地点和餐馆集中在同一区吗？','游玩份额领先最多的是 <b>'+top[0].name+' '+top[0].gap.toFixed(1)+'</b> 个百分点，餐饮份额领先最多的是 <b>'+top.at(-1).name+' '+Math.abs(top.at(-1).gap).toFixed(1)+'</b> 个百分点。两类分布的总变差距离为 '+tvd.toFixed(1)+'%。')
   table=[['区县','游玩数','门店数','游玩份额','餐饮份额','游玩减餐饮（百分点）'],...rows.map(d=>[d.name,d.s,d.f.length,pct(d.s,195),pct(d.f.length,202),d.gap.toFixed(3)])]
   plot().innerHTML='<div class="stTools">'+action('size','总量排序',!byGap)+action('gap','份额差排序',byGap)+'</div>'+key(['左 · 游玩占全市比例','右 · 餐饮占全市比例'])+'<div class="stRow stDiff stHint"><span>区县</span><span style="text-align:center">游玩</span><span style="text-align:center">餐饮</span><em>差值</em></div>'+rows.map(d=>'<button class="stRow stDiff" data-d="'+d.name+'"><span>'+d.name+'</span><span class="stRail left"><i style="width:'+d.s/195*170+'%"></i>'+pct(d.s,195)+'</span><span class="stRail right"><i style="width:'+d.f.length/202*170+'%"></i>'+pct(d.f.length,202)+'</span><em style="color:'+(d.gap>0?'var(--teal)':'var(--peach)')+'">'+gapText(d.gap)+'</em></button>').join('')+'<p class="stHint">两侧等比例。差值为游玩份额减餐饮份额，单位为百分点。点选区名查看样本。</p>'
   districtPanel()
 }
 function heat(){
   const counts=countTypes(stores)
   headline('各区的餐饮样本以什么为主？','202 家门店中，正餐 <b>'+counts[0]+' 家</b>，小吃 <b>'+counts[1]+' 家</b>。另有 '+counts[4]+' 家统一大类待核。')
   const cells=districts.map(d=>countTypes(d.f))
   const max=Math.max(...cells.flat())
   table=[['区县',...labels,'总计',...labels.map(s=>s+'占比')],...districts.map((d,j)=>[d.name,...cells[j],d.f.length,...cells[j].map(x=>pct(x,d.f.length))])]
   plot().innerHTML='<div class="stTools">'+action('count','门店数',!share)+action('share','区内占比',share)+'<span>0</span><span style="width:90px;height:8px;background:linear-gradient(90deg,#163443,#63e2cb)"></span>'+(share?'100%':max+' 家')+'</div><div class="stGrid"><span>区县</span>'+labels.map(t=>'<span>'+t+'</span>').join('')+'<span>合计</span>'+districts.map((d,j)=>'<span>'+d.name+'</span>'+cells[j].map((n,k)=>{
     const f=n/(share?d.f.length:max)
     const bg=[22+77*f,52+174*f,67+136*f].map(Math.round)
     return '<button data-d="'+d.name+'" data-g="'+k+'" title="'+d.name+' · '+labels[k]+' '+n+' 家 / '+pct(n,d.f.length)+'" style="--cell:rgb('+bg+');--text:'+(f>.48?'#061b23':'#e1f1f4')+'">'+(share?Math.round(100*f)+'%':n)+'</button>'
   }).join('')+'<span>'+d.f.length+'</span>').join('')+'</div><p class="stHint">点选色块查看门店。占比四舍五入至整数，小样本区请同时看合计。</p>'
   districtPanel()
 }
 const logMin=-2,logMax=2,bandwidth=.16
 const axis=x=>38+644*(Math.log10(x)-logMin)/(logMax-logMin)
 const curves=samples.map(rows=>Array.from({length:321},(_,i)=>{
   const x=logMin+i*(logMax-logMin)/320
   return rows.reduce((sum,row)=>sum+Math.exp(-.5*((Math.log10(row.d)-x)/bandwidth)**2),0)/(rows.length*bandwidth*Math.sqrt(2*Math.PI))
 }))
 const peak=Math.max(...curves.flat())
 const directions=['景点 → 门店','门店 → 景点']
 function density(){
   const med=samples.map(rows=>rows[Math.floor(rows.length/2)].d)
   headline('从景点找餐馆，和从餐馆找景点有多远？','最近邻距离的中位数分别为 <b>'+meters(med[0])+'</b> 和 <b>'+meters(med[1])+'</b>。两边各有 195 个起点。')
   table=[['方向','起点编号','起点','最近终点编号','最近终点','直线距离（米）'],...samples.flatMap((rows,i)=>rows.map(({p,q,d})=>[directions[i],p.i,p.n,q.i,q.n,(d*1000).toFixed(2)]))]
   const lines=curves.map((values,i)=>{
     const sign=i?1:-1,base=184+sign*21
     const path=values.map((v,j)=>(j?'L':'M')+(38+644*j/320).toFixed(2)+','+(base+sign*v/peak*125).toFixed(2)).join('')
     return '<defs><linearGradient id="stFill'+i+'" x2="0" y2="1"><stop offset="0" stop-color="'+palette[i]+'" stop-opacity="'+(i?.06:.8)+'"/><stop offset="1" stop-color="'+palette[i]+'" stop-opacity="'+(i?.8:.06)+'"/></linearGradient></defs><path d="'+path+'L682 '+base+'H38Z" fill="url(#stFill'+i+')"/><path d="'+path+'" stroke="'+palette[i]+'" stroke-width="2.5"/>'+samples[i].map(r=>'<path stroke="'+palette[i]+'" opacity=".46" d="M'+axis(r.d)+' '+base+'v'+sign*9+'"/>').join('')+'<text x="38" y="'+(i?358:23)+'">'+directions[i]+'　中位数 '+meters(med[i])+'</text>'
   }).join('')
   plot().innerHTML='<div class="stTools">'+action('half','500 米')+action('one','1 公里')+action('two','2 公里')+'<b id="stCut"></b></div><svg class="stCurve" viewBox="0 0 720 380" aria-label="上下镜像核密度图，上方为景点到门店，下方为门店到景点">'+[.01,.1,1,10,100].map(d=>'<path d="M'+axis(d)+' 35V340" stroke="#acd5e033" stroke-dasharray="3 5"/><text x="'+axis(d)+'" y="190" text-anchor="middle">'+(d<1?d*1000+'m':d+'km')+'</text>').join('')+lines+'<path id="stMarker" stroke="#ffda8d" stroke-width="2" stroke-dasharray="5 4"/></svg><input id="stSlide" type="range" min="-200" max="200" step="1" aria-label="最近邻距离阈值"><p class="stHint">点击曲线或拖动滑杆调整距离。横轴每大格为前一格的 10 倍。曲线越高，附近距离的配对越集中。短刻线代表各起点。</p>'
   $('stSlide').oninput=e=>{cut=10**(+e.target.value/100);readCut()}
   plot().querySelector('svg').onclick=e=>{
     const svg=e.currentTarget
     const x=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()).x
     cut=10**(logMin+Math.min(1,Math.max(0,(x-38)/644))*4);readCut()
   }
   readCut()
 }
 function readCut(){
   $('stCut').textContent='直线 ≤ '+meters(cut)
   $('stSlide').value=Math.log10(cut)*100
   $('stSlide').setAttribute('aria-valuetext',meters(cut))
   $('stMarker').setAttribute('d','M'+axis(cut)+' 30V161 M'+axis(cut)+' 207V337')
   const rows=samples.map(a=>a.filter(v=>v.d<=cut))
   side().innerHTML='<h3>距最近目标 '+meters(cut)+' 内</h3>'+rows.map((arr,i)=>'<div class="stFlex"><span style="color:'+palette[i]+'">'+directions[i]+'</span><b>'+arr.length+' / 195 · '+pct(arr.length,195)+'</b></div>').join('')+'<p class="stHint">点选起点定位，地图会显示包含最近目标的距离圈。</p><div class="stTools">'+action('forward','从景点',!direction)+action('reverse','从门店',direction)+'</div><div class="stList">'+(rows[direction].map(({p,q,d})=>'<button data-pin="'+p.i+'">'+esc(p.n)+'<small>→ '+esc(q.n)+' · '+meters(d)+'</small></button>').join('')||'此范围内暂无匹配')+'</div>'
 }
 function coverage(){
   headline('逛完景点，附近有多少家餐馆？','')
   plot().innerHTML='<div class="stTools">'+action('r5','500 米',radius===.5)+action('r10','1 公里',radius===1)+'<select id="stRegion" aria-label="筛选景点所在区"><option value="">全部区县</option>'+districts.map(d=>'<option>'+d.name+'</option>').join('')+'</select><input type="search" id="stQuery" aria-label="搜索景点" placeholder="搜索景点或编号"></div>'+key(labels)+'<div id="stRank" class="stView"></div><p class="stHint">按门店总数降序，保留零覆盖景点。点选条形查看构成与距离。</p>'
   $('stRegion').value=region;$('stQuery').value=query
   $('stRegion').onchange=e=>{region=e.target.value;rank()}
   $('stQuery').oninput=e=>{query=e.target.value;rank()}
   rank()
 }
 function rank(){
   const rows=placesAll.filter(p=>(!region||p.d===region)&&(p.n+p.i).toLowerCase().includes(query.trim().toLowerCase())).map(p=>{
     const arr=around.get(p).filter(f=>dist(p,f)<=radius)
     return {p,arr,counts:countTypes(arr)}
   }).sort((a,b)=>b.arr.length-a.arr.length)
   table=[['景点编号','景点','区县','半径（米）','门店数',...labels,'门店编号'],...rows.map(({p,arr,counts})=>[p.i,p.n,p.d,radius*1000,arr.length,...counts,arr.map(v=>v.i).join(' ')])]
   const covered=rows.filter(r=>r.arr.length).length,all=rows.flatMap(r=>r.arr)
   $('stSummary').innerHTML=rows.length?meters(radius)+' 内，<b>'+covered+' / '+rows.length+' 个景点</b> 有门店覆盖（'+pct(covered,rows.length)+'），涉及 <b>'+new Set(all).size+' 家</b>门店，共 '+all.length+' 对景食关系。':'没有匹配的景点，请更换区县或搜索词。'
   if(!rows.length){$('stRank').innerHTML='';side().innerHTML='';return}
   if(!rows.some(r=>r.p===site))site=rows[0].p
   const max=Math.max(1,rows[0].arr.length)
   $('stRank').innerHTML=rows.map(({p,arr,counts})=>'<button class="stRow stCover" data-site="'+p.i+'" title="'+esc(p.n)+' · '+arr.length+' 家"><span>'+esc(p.n)+'</span><span class="stStack">'+counts.map((n,k)=>'<i style="width:'+100*n/max+'%;--tone:'+palette[k]+'"></i>').join('')+'</span><b>'+arr.length+'</b></button>').join('')
   $('stRank').scrollTop=0
   sitePanel()
 }
 function sitePanel(){
   const arr=around.get(site).filter(f=>dist(site,f)<=radius)
   plot().querySelectorAll('[data-site]').forEach(el=>el.classList.toggle('picked',el.dataset.site===site.i))
   side().innerHTML='<small>'+site.d+' · '+site.i+'</small><h3>'+esc(site.n)+'</h3><div class="stBig">'+arr.length+' <small>家 / '+meters(radius)+'</small></div>'+key(countTypes(arr).map((v,i)=>labels[i]+' '+v))+locate(site)+entries(arr,site)+(arr.length?'':'该范围内未收录门店')
 }
 function download(){
   const csv=table.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
   a.download='南京_'+titles[tab]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 dialog.onclick=e=>{
   const button=e.target.closest('button')
   if(!button)return
   const {do:cmd,pin,d,g,site:id}=button.dataset
   if(cmd==='atlas'){dialog.close();$('insights').click();return}
   if(cmd==='back'){dialog.close();return}
   if(cmd==='csv')return download()
   if(cmd==='zone'||pin){
     dialog.close();stop();close();places=food=true;strict=tab>=2
     if(pin){
       zone='';mode='pair';range=tab===3?radius:1
       if(tab===2){
         const match=samples[direction].find(row=>row.p.i===pin)
         range=cut<=.5?.5:Math.max(1,Math.ceil(match.d*10)/10)
       }
       selected=null;update();choose(byId[pin])
     }else{
       mode='poi';$('areas').value=focusZone;$('areas').dispatchEvent(new Event('change'))
     }
     return
   }
   if(d){focusZone=d;if(g!==undefined)category=+g;districtPanel()}
   else if(id){site=byId[id];sitePanel()}
   else if(cmd.startsWith('tab')){tab=+cmd.slice(3);draw();dialog.scrollTop=0;return}
   else if(tab===0){byGap=cmd==='gap';difference()}
   else if(tab===1){share=cmd==='share';heat()}
   else if(tab===2){
     if(['half','one','two'].includes(cmd))cut={half:.5,one:1,two:2}[cmd]
     else direction=Number(cmd==='reverse')
     readCut();return
   }else{radius=cmd==='r5'?.5:1;coverage();return}
   if(innerWidth<=880&&(id||d))side().scrollIntoView({block:'nearest'})
 }
 dialog.onkeydown=e=>e.stopPropagation()
 dialog.openDetails=()=>{
   stop()
   if(zone)focusZone=zone
   if(selected&&!isF(selected)&&site!==selected){site=selected;region=query=''}
   draw();dialog.showModal();dialog.scrollTop=0
 }
 function openFromHash(){
   if(location.hash==='#details'&&!dialog.open)dialog.openDetails()
 }
 window.addEventListener('hashchange',openFromHash)
 openFromHash()
})()
