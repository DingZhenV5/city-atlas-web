// The atlas shares the map's point identities. Each interactive mark keeps its source rows.
;(()=>{
const all=pts,bounds=dists
const subjects=[
 ['金陵城势','空间格局','主城景食分布','新街口周边的方位','距新街口的累积占比'],
 ['金陵百味','餐饮结构','从平台到行政区','门店细分口味','各区餐饮构成'],
 ['景食交织','空间关联','跨区的景食配对','双向最近邻距离','六处地标的一公里']
]
const atlas=document.createElement('dialog')
atlas.id='atlas'
atlas.setAttribute('aria-label','南京文旅统计专题')
document.body.append(atlas)
let subject=0, chosen=null, zoom=-1, bandwidth=.65
const $=id=>document.getElementById(id),bg='#fdfcf9',ink='#282f2b',blue='#276491',orange='#c65c30',green='#38796c',gold='#c28936',gray='#74786c',light='#e4dfd4'
const colors=[blue,orange,green,gold,'#a64a37','#6197ad','#8d775e','#7ca494']
const P=all.filter(p=>p.i.startsWith('P')),F=all.filter(p=>!P.includes(p)),M=F.filter(f=>!f.low)
const origin=P.find(p=>p.i==='P020'),dist=(a,b)=>Math.hypot(a.p[0]-b.p[0],a.p[1]-b.p[1])
const near=P.map(p=>({p,fs:M.filter(f=>dist(f,p)<=1)})),pairs=near.flatMap(({p,fs})=>fs.map(f=>({p,f})))
const zones=d3.groups(all,p=>p.d).sort((a,b)=>b[1].length-a[1].length).map(([name,items])=>({name,items,n:items.filter(p=>P.includes(p)).length,m:items.filter(p=>F.includes(p)).length}))
const short=d=>d.replace(/区$/,''),pct=(a,b)=>(100*a/b).toFixed(1)+'%',num=i=>String(i+1).padStart(2,'0'),tau=2*Math.PI
const plots=[]
let g
function add(group,title,type,desc,note){
 g=d3.create('svg').attr('xmlns','http://www.w3.org/2000/svg').attr('viewBox','0 0 720 424').attr('font-family','PingFang SC, Microsoft YaHei, sans-serif').attr('font-size',15).attr('fill',ink)
 rect(0,0,720,424,bg)
 plots.push({group,title,type,desc,note,svg:g.node()})
}
function el(tag,attrs){const obj=g.append(tag);for(const k in attrs)obj.attr(k,attrs[k]);return obj}
function txt(x,y,t,c=ink,s=15,a='middle',w=500){return el('text',{x,y,fill:c,'font-size':s,'text-anchor':a,'font-weight':w,'pointer-events':'none'}).text(t)}
function rect(x,y,width,height,fill){return el('rect',{x,y,width,height,fill})}
function dot(cx,cy,r,fill){return el('circle',{cx,cy,r,fill})}
function line(x1,y1,x2,y2,stroke=light,width=1,dash=''){return el('line',{x1,y1,x2,y2,stroke,'stroke-width':width,'stroke-dasharray':dash})}
function path(d,fill,stroke='none',width=1){return el('path',{d,fill,stroke,'stroke-width':width})}
function tip(s,msg,records=[]){
 const node=s.node()
 node.rows=records
 return s.attr('data-tip',msg).attr('data-hit',records.length?'yes':'no')
}
function bearing(p){
 return (Math.round(16*Math.atan2(p.p[0]-origin.p[0],origin.p[1]-p.p[1])/tau)+16)%16
}
function dimensions(h){
 g.attr('viewBox','0 0 720 '+h)
 g.select('rect').attr('height',h)
}
function ring(x,y,r){return dot(x,y,r,'none').attr('stroke',light).attr('stroke-dasharray','4 4')}
function legend(x,y,c,t){dot(x,y-5,5,c);txt(x+12,y,t,c,15,'start',600)}
function polar(a,r,cx=0,cy=0){return [cx+Math.sin(a)*r,cy-Math.cos(a)*r]}
function arc(cx,cy,a,b,r,R,c){return path(d3.arc()({startAngle:a,endAngle:b,innerRadius:r,outerRadius:R}),c).attr('transform','translate('+cx+','+cy+')')}
function two(){legend(14,24,blue,'游玩地点');legend(125,24,orange,'餐饮门店')}
const both=[P,M]
function cityCharts(){
add('空间','主城里的两种集聚','核密度等值线','以新街口为中心，找出赏游与餐饮各自聚集的街区。','全市 195 处游玩点与 195 家门店参与计算，图窗显示主城。两组用相同的 '+Math.round(bandwidth*1000)+' 米高斯带宽，各画自身峰值的 12%、30%、55%、80% 等值线。北向上。')
{
dimensions(572)
const scale=45,X=p=>334+(p.p[0]-origin.p[0])*scale,Y=p=>263+(p.p[1]-origin.p[1])*scale
const root=g
g=root.append('svg').attr('y',38).attr('width',720).attr('height',528).attr('overflow','hidden')
rect(0,0,720,528,'#f4f0e6')
for(const polygons of Object.values(bounds))for(const pts of polygons)path(d3.line()(pts.map(p=>[X({p}),Y({p})]))+'Z','none','#bcb7a7',1.3)
both.forEach((items,k)=>{
 const kde=d3.contourDensity().x(X).y(Y).size([720,528]).bandwidth(bandwidth*scale).cellSize(2).contours(items)
 for(const q of [.12,.3,.55,.8])tip(path(d3.geoPath()(kde(kde.max*q)),colors[k],colors[k],1.55).attr('fill-opacity',.075),['游玩','餐饮'][k]+'密度达本组峰值的 '+Math.round(q*100)+'%')
})
both.forEach((items,k)=>items.forEach(p=>{
 const x=X(p),y=Y(p)
 if(x>0&&x<720&&y>0&&y<528)tip((k?dot(x,y,4.3,orange):rect(x-3.3,y-3.3,6.6,6.6,blue).attr('transform','rotate(45 '+x+' '+y+')')).attr('stroke',bg),p.n+' · '+p.d,[p])
}))
for(const [id,dx,dy] of [['P020',-111,-12],['P010',-95,9],['P011',-95,-10],['P012',92,8],['P009',30,30],['P006',80,49],['P007',98,21]]){
 const p=P.find(q=>q.i===id),x=X(p),y=Y(p)
 line(x,y,x+dx,y+dy,ink).attr('pointer-events','none')
 txt(x+dx,y+dy+4,p.n.replace('遗址景区','').replace('景区',''),ink,14,dx<0?'end':'start',600).attr('stroke',bg).attr('stroke-width',4).attr('paint-order','stroke')
}
line(20,500,110,500,ink,3);txt(65,491,'2 km');txt(693,30,'北 ↑')
g=root;two();txt(707,24,'主城局部 · 带宽 '+Math.round(bandwidth*1000)+' 米',gray,14,'end')
}
add('空间','新街口以外，城向何处展开','方位玫瑰图','每个方位并列两个扇区，对照游玩与餐饮的分布方向。','中心取新街口 P020，排除中心点本身。按 16 方位，每个方位的两半分别对应 194 个游玩点、195 家门店。扇形面积与样本数成正比。')
{
 const dirs='北 北东北 东北 东东北 东 东东南 东南 南东南 南 南西南 西南 西西南 西 西西北 西北 北西北'.split(' ')
 const cx=360,cy=212
 const rows=both.map(arr=>d3.range(16).map(i=>arr.filter(p=>p!==origin&&bearing(p)===i).length))
 const r=v=>164*Math.sqrt(v/d3.max(rows.flat()))
 for(const v of [5,10,15,20,25,30].filter(v=>v<=d3.max(rows.flat())))ring(cx,cy,r(v))
 for(let j=0;j<16;j++){
  const a=tau*j/16
  const [x,y]=polar(a,170,cx,cy)
  line(cx,cy,x,y,light,1,'3 4')
  rows.forEach((row,i)=>{const start=a+(i-1)*tau/32
    tip(arc(cx,cy,start+.008,start+tau/32-.008,0,r(row[j]),colors[i]),dirs[j]+' · '+['游玩','餐饮'][i]+' '+row[j]+' / '+pct(row[j],194+i),both[i].filter(p=>p!==origin&&bearing(p)===j))})
  if(j%2===0){const [u,v]=polar(a,188,cx,cy);txt(u,v+5,dirs[j],ink,16)}
 }
 legend(12,35,blue,'游玩地点');legend(12,63,orange,'餐饮门店')
 rows.forEach((row,i)=>{let j=d3.maxIndex(row);txt(582,155+i*90,'最多 · '+dirs[j],colors[i],15,'start');txt(582,189+i*90,pct(row[j],194+i),colors[i],28,'start',650)})
}
add('距离','从市中心向外，谁更集中','累积分布阶梯图','以新街口为圆心，沿半径读出两类样本的累积占比。','两类各 195 个点位。曲线显示半径不超过横轴距离的点位比例，范围截到 25 公里。点击任一曲线附近读取该半径计数。')
{
const X=x=>64+24.8*x,Y=y=>365-3.13*y
two()
for(let k=0;k<=100;k+=20){line(64,Y(k),684,Y(k),light,1,'5 3');txt(53,Y(k)+5,k+'%',gray,14,'end')}
for(const k of [0,2,5,10,15,20,25]){txt(X(k),390,k,gray);if(k===2||k===5)line(X(k),48,X(k),366,gray,1,'3 4')}
txt(375,415,'距新街口直线距离（公里）',gray,14)
const vals=both.map(row=>row.map(p=>dist(origin,p)).sort(d3.ascending))
vals.forEach((v,j)=>{
 const pts=[[0,0],...v.filter(t=>t<=25).map((t,i)=>[t,(i+1)/195*100]),[25,d3.bisectRight(v,25)*100/195]]
 const curve=d3.line().x(p=>X(p[0])).y(p=>Y(p[1])).curve(d3.curveStepAfter)(pts)
 path(curve+'L684 365H64Z',colors[j]).attr('opacity',.09)
 path(curve,'none',colors[j],3)
 for(const k of [2,5,25]){
   const y=Y(100*d3.bisectRight(v,k)/195)
   dot(X(k),y,4,colors[j]);txt(X(k)+(k===25?-5:7),y+(j?-10:21),pct(d3.bisectRight(v,k),195),colors[j],14,k===25?'end':'start',650)
 }
})
for(let k=0;k<=100;k++)tip(rect(X(k/4)-3,45,6.25,321,'transparent'),k/4+' 公里以内\n'+vals.map((v,i)=>['游玩 ','餐饮 '][i]+d3.bisectRight(v,k/4)+' / 195').join('\n'),both.flat().filter(p=>dist(p,origin)<=k/4)).attr('data-radius',k/4)
}
}
function foodCharts(){
add('风味','一座城的餐桌','三列桑基图','从收录平台，到门店大类，再到门店所在区。','每一家门店分别计入一条来源至大类的带，以及一条大类至区县的带。16 家大类待核单列。悬停流带查看数量，带宽代表门店数。')
{
dimensions(572)
const stages=[f=>f.s.replace('大众点评必吃榜','点评必吃榜'),f=>f.cat.replace('门店','')||'待核',f=>['秦淮区','玄武区','鼓楼区','江宁区','建邺区','浦口区'].includes(f.d)?f.d:'其余五区']
const nodes=stages.map((fn,i)=>{
 const groups=d3.groups(F,fn).sort((a,b)=>b[1].length-a[1].length)
 const gap=(504-202*2.02)/(groups.length-1)
 let y=47
 return groups.map(([name,v],j)=>{const node={name,v,x:[131,351,574][i],y,h:v.length*2.02,c:[blue,green,gold,orange,'#a3523c','#789b92','#928169'][j],left:y,right:y};y+=node.h+gap;return node})
})
for(let i=0;i<2;i++)for(const a of nodes[i])for(const b of nodes[i+1]){
 const n=a.v.filter(p=>b.v.includes(p)).length
 if(!n)continue
 const h=n*2.02,x=a.x+13,y=b.x,k=(x+y)/2,l=a.right,r=b.left
 tip(path('M'+x+' '+l+'C'+k+' '+l+' '+k+' '+r+' '+y+' '+r+'v'+h+'C'+k+' '+(r+h)+' '+k+' '+(l+h)+' '+x+' '+(l+h)+'Z',i?a.c:b.c).attr('opacity',.35),a.name+' → '+b.name+' · '+n+' 家',a.v.filter(p=>b.v.includes(p))).classed('flow',true).attr('data-link',i?a.name:b.name)
 a.right+=h;b.left+=h
}
nodes.forEach((ns,i)=>{
 txt(ns[0].x+6,23,['样本来源','统一大类','行政区'][i],gray,16,'middle',600)
 ns.forEach(a=>{
 tip(rect(a.x,a.y,13,a.h,a.c),a.name+' · '+a.v.length+' 家',a.v).attr('data-link',i===1?a.name:null)
 txt(a.x+[-10,6,23][i],a.y+a.h/2+5,a.name+' '+a.v.length,ink,16,['end','middle','start'][i],600).attr('stroke',bg).attr('stroke-width',5).attr('paint-order','stroke')
 })
})
}
add('风味','南京餐桌的细分口味','矩形树图','面馆与中式餐馆各有 20 家，合计约占样本的五分之一。','面积对应门店数。保留原始细类名称，面积较小的细类省略标签，同数按原表次序。悬停查看门店数及其占比。')
{
const types=d3.rollups(F,v=>v.length,p=>p.typ||'未标细类').sort((a,b)=>b[1]-a[1])
const tree=d3.hierarchy({children:types.map(([name,n])=>({name,n}))}).sum(d=>d.n).sort((a,b)=>b.value-a.value)
d3.treemap().size([720,387]).paddingInner(3).round(true)(tree)
tree.leaves().forEach((d,i)=>{
 const {x0,x1,y0,y1,value}=d,w=x1-x0,h=y1-y0,x=(x1+x0)/2,y=(y1+y0)/2+23
 const n=d.data.name,c=['#ba5331','#c56b38','#b97d2a','#9b503b','#d39055','#af7045','#bf8766'][i%7]
 tip(rect(x0,y0+21,w,h,c),n+' · '+value+' 家 / '+pct(value,202),F.filter(p=>(p.typ||'未标细类')===n))
 const size=Math.min(23,w/(n.length+1),h/3)
 if(size<10)return
 txt(x,y,n,'white',size,'middle',600);txt(x,y+size+3,value+' 家'+(w>124?' · '+pct(value,202):''),'white',size*.85)
})
}
add('风味','各区的正餐与小吃','气泡矩阵','秦淮区有 26 家小吃门店，玄武区有 19 家。','圆面积随门店数变化。单元格为门店数，空白表示未收录。按区内样本总数从高到低排列，饮品甜品与其他餐饮分列。')
{
const cats=['正餐门店','小吃门店','饮品甜品门店','其他餐饮门店','']
const tone=[orange,gold,green,blue,'#8d7967']
cats.forEach((c,j)=>txt(175+j*100,25,c.replace('门店','')||'待核',tone[j],15,'middle',600))
txt(672,25,'合计',gray)
zones.forEach(({name,items,m},i)=>{
 const y=55+i*34
 line(10,y+17,706,y+17)
 txt(15,y+5,name,ink,15,'start')
 txt(672,y+5,m,ink,16,'middle',600)
 cats.forEach((c,j)=>{
  const n=items.filter(p=>F.includes(p)&&p.cat===c).length,x=175+j*100
  if(n){tip(dot(x-10,y,16*Math.sqrt(n/31),tone[j]),name+' · '+(c||'待核')+' '+n+' 家，占 '+pct(n,m),items.filter(p=>F.includes(p)&&p.cat===c));txt(x+13,y+5,n,ink,14,'start')}
 })
})
}
}
function pairCharts(){
add('空间','一公里内的跨区相遇','有向弦图','988 对景食关系中，228 对跨过了行政区界。','外圈蓝色标记游玩点所在区，橙色标记门店所在区。只显示跨区的配对，宽度对应配对数。将鼠标移到带上查看方向。')
{
const cross=pairs.filter(o=>o.p.d!==o.f.d),names=['秦淮区','玄武区','鼓楼区','雨花台区']
const matrix=d3.range(8).map(i=>d3.range(8).map(j=>i<4&&j>=4?cross.filter(o=>o.p.d===names[i]&&o.f.d===names[7-j]).length:0))
const chords=d3.chordDirected().padAngle(.045).sortSubgroups(d3.descending)(matrix)
dimensions(572)
const cx=360,cy=287
chords.forEach(d=>tip(path(d3.ribbonArrow().radius(218).headRadius(7)(d),[orange,blue,green,gold][d.source.index],bg,.7).attr('opacity',.62).attr('transform','translate(360,287)'),names[d.source.index]+'景点 → '+names[7-d.target.index]+'门店 · '+d.source.value+' 对',cross.filter(r=>r.p.d===names[d.source.index]&&r.f.d===names[7-d.target.index]).flatMap(r=>[r.p,r.f])).classed('flow',true).attr('data-link',d.source.index))
chords.groups.forEach((d,i)=>{
 const right=i<4,a=(d.startAngle+d.endAngle)/2,c=i<4?blue:orange
 tip(arc(cx,cy,d.startAngle,d.endAngle,222,237,c),names[right?i:7-i]+(right?'游玩点':'门店')+'所涉及的跨区配对 '+d.value+' 对',cross.filter(r=>right?r.p.d===names[i]:r.f.d===names[7-i]).flatMap(r=>[r.p,r.f])).attr('data-link',right?i:null)
 const [x,y]=polar(a,239,cx,cy)
 const yy=[97,258,452,540,540,451,250,95][i],xx=right?611:109
 path('M'+x+' '+y+'L'+xx+' '+yy,'none',c,1)
 txt(xx+(right?6:-6),yy+5,short(names[right?i:7-i])+' '+d.value,c,16,right?'start':'end',600)
})
legend(15,27,orange,'门店所在区');legend(565,27,blue,'景点所在区')
}
add('距离','两个方向，两段距离','双向蜂群图','景点找店的中位距离为 1.16 公里，门店找景点约为 545 米。','每颗圆点为一个起点，横向按对数距离定位，纵向排列只用于错开重叠。虚线表示 1 公里。悬停核对最近目标。')
{
const X=d3.scaleLog([.03,50],[50,675])
for(const x of [.05,.1,.25,.5,1,2,5,10,20,40]){
 line(X(x),42,X(x),376,x===1?ink:light,1,'4 4')
 txt(X(x),401,x<1?x*1000+'m':x+'km',gray,13)
}
both.forEach((arr,j)=>{
 const row=arr.map(p=>{const q=d3.least(both[1-j],q=>dist(p,q));return {p,q,d:dist(p,q)}}).sort((a,b)=>a.d-b.d)
 const y=128+183*j,c=colors[j],m=row[97].d
 txt(14,y-98,j?'门店 → 游玩地点':'游玩地点 → 门店',c,17,'start',650)
 txt(697,y-98,'中位数  '+(m<1?Math.round(m*1000)+' 米':m.toFixed(2)+' 公里'),c,16,'end')
 const used=[]
 row.forEach(({p,q,d})=>{
  const x=X(d),others=used.filter(o=>x-o.x<9)
  let a=0
  while(others.some(o=>Math.hypot(x-o.x,a-o.a)<8.65))a=a>0?-a:4.35-a
  used.push({x,a})
  tip(dot(x,y+a,4.1,c).attr('opacity',.84),p.n+' → '+q.n+'\n'+Math.round(1000*d)+' 米',[p,q])
 })
 line(X(m),y-61,X(m),y+61,ink,1.6)
})
}
add('距离','同样一公里，六处风景','等比例景点小地图','把六个地标放在同一尺度下，比较店铺数量和方位。','北向上，内圈 500 米，外圈 1 公里。中心菱形为景点代表点，圆点为逐家门店。小图间可能共享门店。')
{
;['P020','P012','P007','P024','P010','P006'].forEach((id,i)=>{
 const {p,fs}=near.find(r=>r.p.i===id),x=120+240*(i%3),y=109+200*Math.floor(i/3)
 const n=fs.filter(f=>dist(p,f)<=.5).length
 txt(x,y-81,p.n.replace('历史街区','').replace('遗址景区',''),ink,17,'middle',650)
 tip(dot(x,y,70,'#f3efe5').attr('stroke','#bebbad'),p.n+' · '+fs.length+' 家',[p,...fs])
 dot(x,y,35,'#dfeae8').attr('pointer-events','none').attr('stroke',green).attr('stroke-dasharray','3 3')
 line(x-70,y,x+70,y,'#b4c3b9');line(x,y-70,x,y+70,'#b4c3b9')
 fs.forEach(f=>{const a=x+70*(f.p[0]-p.p[0]),b=y+70*(f.p[1]-p.p[1]);line(x,y,a,b,'#c486613b')
 tip(dot(a,b,4.3,orange).attr('stroke',bg),f.n+' · '+Math.round(dist(p,f)*1000)+' 米',[f,p])})
 tip(rect(x-5,y-5,10,10,blue),p.n+' · 500 米内 '+n+' 家',[p,...fs.filter(f=>dist(f,p)<=.5)]).attr('transform','rotate(45 '+x+' '+y+')')
 txt(x,y+92,'500 m  ·  '+n+' 家      1 km  ·  '+fs.length+' 家',ink,14)
})
}
}
const notes=[
 ['76.4%','新街口 5 公里内有 149 家门店、87 个游玩地点，分别占 76.4% 和 44.6%。','点选方位或距离，联动查看范围内的地点。'],
 ['26 家','秦淮区收录 26 家小吃门店，占全市小吃样本的 36.6%。','点选色块、圆点或流带，核对同一批门店。'],
 ['23.1%','1 公里内共 988 对景食关联，228 对跨越行政区界。','点选弦带、蜂群点或地标圆盘，查看关联地点。']
]
const numbers=['一','二','三']
const abcs=['a','b','c']
const fullTitle=i=>subjects[i][0]+' · '+subjects[i][1]
function render(){
 plots.length=0
 chosen=null
 zoom=-1
 ;[cityCharts,foodCharts,pairCharts][subject]()
 const t=subjects[subject]
 atlas.innerHTML=`<header><strong>金陵四景</strong><nav>${subjects.map((a,i)=>`<button data-topic="${i}" aria-pressed="${subject===i}">${a[0]}<span> · ${a[1]}</span></button>`).join('')}</nav>
 <div><button id="toStats">数据明细</button><button id="exitAtlas">返回地图 ×</button></div></header>
 <main><div class="atPages">
 ${plots.map((p,i)=>`<section><div class="atTitle"><h2><i>${abcs[i]}</i>${t[2+i]}</h2>
 ${subject===0&&!i?`<label>带宽 <select id="aWidth" aria-label="核密度带宽">${[.4,.65,1].map(b=>`<option value="${b}" ${b===bandwidth?'selected':''}>${1000*b} 米</option>`).join('')}</select></label>`:''}
 <button data-max="${i}" title="放大图表" aria-label="放大${t[2+i]}">⤢</button></div>
 <div class="aPlot"></div>${i===0?`<div id="atInfo"></div>`:''}</section>`).join('')}
 </div>
 <footer><span>南京专题　闫石　 /　${subject===1?'202 家门店，含 16 家大类待核':'195 个游玩地点与 195 家门店 · 直线距离'}</span>
 <div><button id="aMethod">读图方法</button><button id="aExport">组图 SVG ↓</button><button id="aPNG">高清 PNG ↓</button></div></footer>
 <div id="aNotes" hidden>${plots.map((p,i)=>'<p><b>'+p.type+'</b>　'+p.note+'</p>').join('')}<p>2026 年 12 月南京样本 · 携程、高德、大众点评及南京文旅公开资料。空间分析剔除 7 家仅供街区定位的店。按局部平面直线距离计算，实际步行受路网限制。仅反映收录样本。区界 © OpenStreetMap contributors、Overture Maps，ODbL。</p></div></main>
 <div id="aPanel" hidden></div><div id="aTip" hidden></div>`
 plots.forEach((p,i)=>atlas.querySelectorAll('.aPlot')[i].append(p.svg))
 $('toStats').onclick=()=>{atlas.close();$('stats').openDetails()}
 $('exitAtlas').onclick=()=>atlas.close()
 if($('aWidth'))$('aWidth').onchange=e=>{bandwidth=+e.target.value;render()}
 $('aMethod').onclick=()=>{const el=$('aNotes');el.hidden=!el.hidden;if(!el.hidden)el.scrollIntoView({block:'end'})}
 $('aExport').onclick=()=>exportSheet(false)
 $('aPNG').onclick=()=>exportSheet(true)
 showInfo()
 atlas.scrollTop=0
}
function showInfo(){
 const [value,phrase,guide]=notes[subject]
 const info=$('atInfo')
 info.innerHTML=chosen?`<div><b>${esc(chosen.dataset.tip).replaceAll('\n',' · ')}</b><small>联动高亮包含相同地点的图形，图内数字保留原值。</small></div><button id="atlasMap">地图联动 ↗</button><button id="aOpen">查看地点 (${new Set(chosen.rows).size}) ↗</button><button data-reset>清除</button>`:
 `<div class="aMetric">${value}</div><div><b>${phrase}</b><small>${guide}</small></div>`
 if(chosen)$('atlasMap').onclick=()=>{const rows=[...new Set(chosen.rows)];atlas.close();groupFocus(rows)}
 if(chosen)$('aOpen').onclick=()=>showPlaces()
}
function highlight(node){
 const selectedRows=new Set(node?.rows)
 const filter=selectedRows.size>0
 for(const p of plots){
  p.svg.querySelectorAll('[data-hit=yes]').forEach(el=>{
    const match=filter&&el.rows.some(q=>selectedRows.has(q))
    el.classList.toggle('aMute',filter&&!match)
    el.classList.toggle('aLit',!!match&&el.classList.contains('flow'))
    el.classList.toggle('aOutline',el===node)
  })
 }
 const curve=atlas.querySelector('[data-radius]')
 if(curve){
   const svg=curve.ownerSVGElement
   svg.querySelector('.atRule')?.remove()
   if(filter){
    const r=node.dataset.radius??dist(node.rows[0],origin)
    if(r<=25)d3.select(svg).append('line').attr('class','atRule').attr('x1',64+24.8*r).attr('x2',64+24.8*r).attr('y1',42).attr('y2',366).attr('stroke',ink).attr('stroke-width',2).attr('pointer-events','none')
   }
 }
}
function showPlaces(){
 const rows=Array.from(new Set(chosen.rows))
 const pane=$('aPanel')
 pane.hidden=false
 pane.style.top=innerWidth<=800?'auto':(atlas.scrollTop+65)+'px'
 pane.innerHTML='<div class="atTitle"><h2>关联地点 · '+rows.length+'</h2><button data-dismiss>关闭 ×</button></div><p>'+esc(chosen.dataset.tip)+'</p><small>选择一处，在三维地图中定位</small>'+rows.map(p=>'<button class="aItem" data-locate="'+p.i+'">'+esc(p.n)+' ↗<small>'+p.d+' · '+(isF(p)?esc(p.typ)||'餐饮门店':'游玩地点')+(p.low?' · 街区参考':'')+'</small></button>').join('')
 pane.scrollTop=0
}
function locate(p){
 atlas.close();stop();close();places=food=true;strict=subject!==1
 zone='';mode='pair';range=1
 if(subject===2&&chosen.rows.length===2)range=Math.max(1,Math.ceil(dist(...chosen.rows)*10)/10)
 selected=null;update();choose(p)
}
function enlarge(i){
 zoom=i
 atlas.classList.toggle('atLarge',i>=0)
 atlas.querySelectorAll('section').forEach((s,j)=>{
   s.hidden=i>=0&&i!==j
   const b=s.querySelector('[data-max]')
   b.textContent=i===j?'恢复组图':'⤢'
   b.title=b.ariaLabel=i===j?'恢复组图':'放大'+subjects[subject][2+j]
 })
 atlas.scrollTop=0
}
atlas.onclick=e=>{
 const b=e.target.closest('button')
 if(b){
   const d=b.dataset
   if(d.topic!=null){subject=+d.topic;render()}
   if(d.max!=null)enlarge(zoom===+d.max?-1:+d.max)
   if(d.reset!=null){chosen=null;highlight(null);showInfo();$('aPanel').hidden=true}
   if(d.dismiss!=null)$('aPanel').hidden=true
   if(d.locate)locate(byId[d.locate])
   return
 }
 const hit=e.target.closest('[data-hit=yes]')
 if(!hit)return
 chosen=hit===chosen?null:hit
 $('aTip').hidden=true
 highlight(chosen);showInfo()
 if(chosen&&(innerWidth<=800||zoom>0))showPlaces()
}
let hovering
atlas.onpointermove=e=>{
 if(e.pointerType==='touch')return
 const hit=e.target.closest('[data-tip]'),pop=$('aTip')
 if(hovering!==hit){
  hovering=hit
  if(!chosen)highlight(hit?.rows.length?hit:null)
 }
 pop.hidden=!hit
 if(!hit)return
 const shared=chosen&&chosen!==hit&&hit.rows.length?new Set(hit.rows.filter(p=>chosen.rows.includes(p))).size:null
 pop.textContent=hit.dataset.tip+(shared===null?'':'\n与选中项共有 '+shared+' 个地点')
 const box=atlas.getBoundingClientRect()
 pop.style.left=Math.max(5,Math.min(box.width-pop.offsetWidth-8,e.clientX-box.left+12))+'px'
 pop.style.top=(atlas.scrollTop+Math.max(4,Math.min(box.height-pop.offsetHeight-10,e.clientY-box.top+15)))+'px'
}
atlas.onpointerleave=()=>{hovering=null;$('aTip').hidden=true;highlight(chosen)}
atlas.onscroll=()=>{$('aTip').hidden=true}
atlas.onkeydown=e=>{e.stopPropagation()
 if(e.target.tagName==='SELECT')return
 if(['ArrowRight','ArrowLeft'].includes(e.key)){
   subject=(subject+(e.key==='ArrowLeft'?2:1))%3;render()
 }
}
atlas.oncancel=e=>{
 if(!$('aPanel').hidden){e.preventDefault();$('aPanel').hidden=true}
 else if(zoom>=0){e.preventDefault();enlarge(-1)}
}
async function exportSheet(png){
 const root=d3.create('svg').attr('xmlns','http://www.w3.org/2000/svg').attr('width',1700).attr('height',1120).attr('font-family','PingFang SC, Microsoft YaHei, sans-serif')
 root.append('rect').attr('width',1700).attr('height',1120).attr('fill',bg)
 function label(x,y,str,size,c=ink,w=600){root.append('text').attr('x',x).attr('y',y).attr('font-size',size).attr('fill',c).attr('font-weight',w).text(str)}
 label(40,57,fullTitle(subject),36)
 plots.forEach((p,i)=>{
  const svg=p.svg.cloneNode(true),x=i?995:40,y=[121,121,610][i]
  svg.querySelectorAll('.atRule').forEach(el=>el.remove())
  d3.select(svg).attr('x',x).attr('y',y).attr('width',i?665:920).attr('height',i?392:731)
  label(x,y-10,abcs[i]+'   '+subjects[subject][i+2],24)
  root.node().append(svg)
 })
 label(40,910,notes[subject][1],23)
 label(40,950,['以新街口为原点，游玩地点在正东方向占比最高，门店在正北方向占比最高。','202 家中，正餐 111 家、小吃 71 家、其他餐饮 3 家、饮品甜品 1 家，待核 16 家。',plots[1].desc][subject],20,gray,400)
 label(40,990,['按直线距离计算，2 公里内有 25 个游玩地点和 82 家门店。','面馆与中式餐馆各 20 家。细类保留样本原始名称。','内圈 500 米，外圈 1 公里。大报恩寺周边的门店从 1 家增至 6 家。'][subject],20,gray,400)
 label(40,1070,'南京专题 · 闫石     /     '+atlas.querySelector('footer span').textContent.split(' /　').pop()+'     /     携程、高德、大众点评及南京文旅公开资料',18,gray)
 if(subject===0)label(40,1100,'区界 © OpenStreetMap contributors、Overture Maps · ODbL',16,gray)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(root.node())],{type:'image/svg+xml;charset=utf-8'}))
 const filename=subjects[subject][0]+'_'+subjects[subject][1]
 if(png){
   const image=new Image()
   image.src=a.href
   await image.decode()
   const canvas=document.createElement('canvas')
   canvas.width=3400
   canvas.height=2240
   canvas.getContext('2d').drawImage(image,0,0,3400,2240)
   URL.revokeObjectURL(a.href)
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
   a.href=URL.createObjectURL(blob)
 }
 a.download=filename+(png?'.png':'.svg')
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('insights').onclick=()=>{
 stop();if($('stats').open)$('stats').close()
 atlas.classList.remove('atLarge')
 render();atlas.showModal()
}
function routeAtlas(){
 const i=['#stats','#flavors','#links'].indexOf(location.hash)
 if(i>=0){subject=i;$('insights').click()}
 if(location.hash==='#details'&&atlas.open)atlas.close()
}
window.addEventListener('hashchange',routeAtlas)
routeAtlas()
})()
