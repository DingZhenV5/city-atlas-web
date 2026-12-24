from pathlib import Path as P
import re,base64,json
s=P('src/city')
def code(n):
 f=P('jinling')/n
 return (f if f.exists() else s/n).read_text()
def enc(n):return base64.b64encode((P('jinling')/n).read_bytes()).decode()
def replace(text,a,b):
 assert a in text,a
 return text.replace(a,b,1)
e=code('engine.js').replace('if(R&&W<=820&&panel===','if(R&&W<=820&&lab.mode)cam.setViewOffset(W,H,0,H*.099,W,H);else if(R&&W<=820&&panel===')
e=e.replace('uniform float richNJ;', 'uniform float study;uniform float richNJ;').replace('richNJ:{value:1}','study:{value:0},richNJ:{value:1}')
e=replace(e,' gl_FragColor=vec4(mix(haze(max(vec3(.01),c))',''' if(study>.0){
 float y=dot(c,vec3(.26,.62,.12));
 vec3 base=mix(vec3(.025,.085,.127),vec3(.21,.32,.36),y);
 base+=data.b*vec3(.077,.11,.10)+green*vec3(.0,.041,.022);
 c=mix(base,vec3(.046,.245,.315),w);
 }
 gl_FragColor=vec4(mix(haze(max(vec3(.01),c))''')
e=e.replace('float mist=.66*','float mist=(study>.5?.24:.66)*')
a=code('app.js').replace('367 个起点支持','368 个接入点（173 个景点、195 家门店）支持').replace('进入探索可切换时刻','密度山脉使用高斯核估计全体样本在主城范围内的分布，带宽可调。景食网络按直线距离配对，流光不表示客流。步行对照以景点为起点，按同一批可接入门店计算直线与路网覆盖。最近路段接入包含两端距离，可能穿越障碍，未补造地下连接。进入探索可切换时刻')
a=replace(a,'cbSet(1)\nstart()',P('lab.js').read_text().replace('BUDGET_NJ',P('budget.json').read_text()).replace('ROUTES_NJ',P('paths.json').read_text())+'\ncbSet(1)\nstart()')
a=replace(a,' if(panel===\'tour\'){inkTour();return}'," if(lab.mode){inkStudy();return}\n if(panel==='tour'){inkTour();return}")
a=replace(a,'  if(cbPick(e.clientX','  if(lab.mode){pickStudy(e.clientX,e.clientY);return}\n  if(cbPick(e.clientX')
a=replace(a,' if(t<animUntil)dirty=1',' tickStudy(t);if(t<animUntil)dirty=1')
a=replace(a,'traceSun();updateGlass();R.render(scene,cam)','traceSun();updateGlass();R.render(scene,cam)')
a=replace(a,' if(changed)overlayDraw()', ' if(changed||lab.mode)overlayDraw()')
a=replace(a,' if(!dirty&&(planar',' if(lab.mode&&!dirty&&!flight&&!planar)return; if(!dirty&&(planar')
a=replace(a,'function setScene(i,manual=true){','function setScene(i,manual=true){if(lab.mode)leaveStudy()')
a=replace(a,'function setPlan(value){','function setPlan(value){if(lab.mode)leaveStudy()')
a=replace(a,'g.h=(.08+1.32*a)','g.h=(.035+.82*a)')
a=replace(a,'new T.ShaderMaterial({side:T.DoubleSide,vertexShader:\'attribute vec3 color;',"""new T.ShaderMaterial({transparent:true,side:T.FrontSide,vertexShader:'attribute vec3 color;""").replace('vec4(c,1.);}\'}));scene.add(mesh)','vec4(c,.81);}\'}));scene.add(mesh)')
a=a.replace('transparent:true,side:T.FrontSide,vertexShader:', 'transparent:true,side:T.DoubleSide,vertexShader:')
a=replace(a,'/*EXPLORE*/',code('explore.js').replace('WALK_DATA',P('next.json').read_text()).replace('TOWER_BINARY',base64.b64encode((s/'tower.glb').read_bytes()).decode()))
# Delay the seven satellite and surface maps until after the interactive base map.
start=a.index(' const [land,center]=');end=a.index(' if(R&&!planar){slot',start)
textures=re.findall("texture\\('([^']+)'\\)",a[start:end]);assert len(textures)==7
for i,t in enumerate(textures):P(f'assets/t{i}.js').write_text(f'loadLayerNJ({i},"{t}")')
a=a[:start]+""" U.satellite.value=U.sharp.value=0
 U.orbital.value=U.highA.value=U.contactMap.value=a;U.closeup.value=U.highB.value=U.highC.value=U.groundAtlas.value=b
 requestAnimationFrame(()=>requestAnimationFrame(()=>loadSetNJ([0,1])))
 """+a[end:]
a=replace(a,'function focusFrame(){','function focusFrame(){if(view.dist<4.6)loadSetNJ([2,3,4,5,6]);')
a=replace(a,'U.detailOn.value=+','U.detailOn.value=+landNJ.has(3)*+landNJ.has(2)*+')
a=a.replace(' C.setLineDash([4,4]);path(d3.range(85)'," if(lab.mode==='walk'){C.restore();return} C.setLineDash([4,4]);path(d3.range(85)")
a=replace(a,'const [walks,legs,walls]',"""const landNJ=new Set(),pendingNJ=new Set()
function loadSetNJ(ids){
 for(const i of ids)if(!pendingNJ.has(i)){
 pendingNJ.add(i);const el=document.createElement('script');el.src='assets/t'+i+'.js';el.onload=()=>el.remove();el.onerror=()=>tip('未载入影像，请保留 assets 目录');document.head.append(el)
 }}
window.loadLayerNJ=async(i,url)=>{
 const tex=await texture(url)
 if(i===3&&R)tex.anisotropy=Math.min(8,R.capabilities.getMaxAnisotropy())
 U[['orbital','closeup','contactMap','groundAtlas','highA','highB','highC'][i]].value=tex
 landNJ.add(i);dirty=1
}
const [walks,legs,walls]""")
a=replace(a,'function focusFrame(){',"""function focusFrame(){
 U.satellite.value=+(landNJ.has(0)&&landNJ.has(1)&&$('sat').checked)
 U.sharp.value=+(landNJ.has(4)&&landNJ.has(5)&&landNJ.has(6)&&$('sharp').checked)
""")
a=a.replace("let panel=''","let hexLift=.82;let panel=''").replace("(.035+.82*a)","(.035+hexLift*a)").replace(" $('indicator').value=metric", """ if(!planar){
 $('legend').insertAdjacentHTML('beforeend','<label style="display:block;margin-top:6px">柱高 <select id="hexLift"><option value="0">贴地</option><option value=".82">轻量立体</option><option value="1.32">高柱</option></select></label>')
 $('hexLift').selectedIndex=[0,.82,1.32].indexOf(hexLift)
 $('hexLift').onchange=e=>{hexLift=+e.target.value;update()}}
 $('indicator').value=metric""").replace("['景食网络','link',allLinks]", "['景食网络','link',()=>switchStudy('arcs')]")
from real import adapt
e,a=adapt(e,a)
e=replace(e,'uniform sampler2D groundAtlas,stoneD;', 'uniform sampler2D xuanLake,groundAtlas,stoneD;')
e=replace(e,' if(detailOn>.5',P('park.glsl').read_text()+' if(detailOn>.5')
e=replace(e,'sun*occlusion(wp));float edge=', 'sun*occlusion(wp)*(1.-lakeAtten*.82));float edge=')
a=replace(a,'setup();realisticNJ()', 'setup();realisticNJ();lakeFrame()')
a=replace(a,'if(lab.mode){inkStudy();return}', 'if(parkState.active){parkInk();return} if(lab.mode){inkStudy();return}')
a=replace(a,'(p.n+p.i+p.a+p.typ+p.cat)',"(p.n+p.i+p.a+p.typ+p.cat+(p.i==='P011'?'玄武湖公园':''))")

e=e.replace('uniform float richNJ;',P('direct.glsl').read_text()+'uniform float richNJ;')
for mark in ['vec2 uv=wp.xz;', 'float seed=abs(f.w)']:
 e=replace(e,mark,'if(inSite(wp.xz))discard;'+mark)
a=replace(a,'traceSun();updateGlass();R.render(scene,cam)','traceSun();updateGlass();renderSites(t)')
a=replace(a,' go({x:p.p[0],z:p.p[1],pitch:.76',' if(focusSite(p.i))return; go({x:p.p[0],z:p.p[1],pitch:.76')
a=replace(a,'update();go({x,z,dist,angle,pitch},manual?', "update();if(manual&&focusSite(({4:'P009',5:'P007'})[i]))return;go({x,z,dist,angle,pitch},manual?")
a=replace(a,'function setScene(i,manual=true){','function setScene(i,manual=true){if(parkState.active)exitLake(false);')
e=replace(e,'const U={','const U={sites:{value:[new T.Vector4(),new T.Vector4(),new T.Vector4()]},')
e=replace(e,'h=alt(x,z)*exag+(view.lift','h=siteHeight(x,z)+(view.lift')
assets='const DATA='+code('city.json')+', DEM="'+enc('ground.bin')+'",BLOCK="",TILES='+json.dumps(['data:image/webp;base64,'+enc(n+'.webp')for n in ['all','core']])+';'
assert 'unpack(BLOCK)' not in e+a
P('assets/temple.js').write_text('window.showTempleNJ("'+enc('temple.html')+'")')
a=a[:a.index('function showEra(){')]+P('bao.js').read_text()+a[a.index("$('lakeBtn').onclick="):]
a=a[:a.index(" if($('enter'))")]+""" if($('enter'))$('enter').onclick=()=>openBao()
"""+a[a.index("\n}",a.index(" if($('enter'))")):]
a=replace(a,"if(i===6){selected=byId.P010;mode='pair';places=food=true;range=1}", "if(i===6&&manual&&!planar){places=food=true;build=true;update();baoPose();return}")
a=replace(a,"if(planar){\n   view.pitch","if(planar){baoBar.hidden=true;\n   view.pitch")
a=replace(a,'function pointAt(p){return project', '''function pointAt(p){
 if(!planar&&oldTemple&&view.dist<.52&&p.i==='P010'){
  const q=project(...p.p,.045)
  q[0]-=Math.min(W*.19,Math.max(67,H*.029/view.dist))
  return q
 }
 return project''')
js=assets+e+'\n/*'+code('D3-LICENSE.txt')+'*/\n'+code('d3.min.js')+';\n'+a+'\n'+code('stats.js')+'\n'+code('atlas.js')+'\n'+P('pure.js').read_text()+'\n'+P('park.js').read_text().replace('PARK_SOURCE',P('park.json').read_text())
js+='\n'+P('qin.js').read_text().replace('QIN_DATA',P('qin.json').read_text())
js+='\n'+P('zhong.js').read_text().replace('RELIEF_DATA',P('relief.json').read_text())
js+='\n'+P('direct.js').read_text()
html=code('index.in').replace('</style>',code('stats.css')+code('atlas.css')+code('explore.css')+P('lab.css').read_text()+P('pure.css').read_text()+P('park.css').read_text()+P('qin.css').read_text()+P('zhong.css').read_text()+P('bao.css').read_text()+'</style>').replace('@@PDF@@',enc('Copernicus.pdf')).replace('/*THREE*/',code('three.min.js')).replace('/*APP*/',js).replace('@@NOTICE@@',code('NOTICE.txt')).replace('@@LICENSE@@',code('THREE-LICENSE.txt'))
P('金陵四景·主图.html').write_text(html)
web=html.replace('<script>'+code('three.min.js')+'</script>','<script src="./three.min.js"></script>').replace('<script>'+js+'</script>','<script src="./map.js?v=bao397v1"></script>')
assert len(web)<350000 and 'bao397v1' in web
P('jinling/index.html').write_text(web)
P('jinling/map.js').write_text(js)
