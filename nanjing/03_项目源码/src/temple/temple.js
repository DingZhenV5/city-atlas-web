// Local frame: +Z points west, +X south. Layout distances between buildings are illustrative.
const axis=[
 ['山门',0,145,10,'由西向东入寺，山门外观依同类寺院示意。','文献位置 · 形制推测'],
 ['香水河桥',0,120,2,'石桥跨过南北走向的香水河。两岸分置御碑亭，过桥后沿御道入寺。','北区发掘 · 桥与河道'],
 ['天王殿',0,87,14,'五开间，前接御道。台基平面参照公开资料，约 28.2 × 17.6 米。','台基尺度 · 屋顶推测'],
 ['大殿',0,42.62,23,'大殿居塔前。借用文献折算的长、深、高约 53.1、36.23、22.67 米确定主体体量。','文献尺度 · 重檐推测'],
 ['琉璃塔',0,0,78,'塔在大殿以东，八面九层。近看白釉面砖与青绿瓦垄，塔基下另有宋代长干寺地宫。','北区发掘 · 高约 78 米'],
 ['观音殿',0,-38,14,'遗址位于塔基东侧。模型以三开间台基组织殿身，两侧配殿采用对称示意。','北区发掘 · 上部推测'],
 ['法堂',0,-78,13,'北区主轴的东端。画廊沿两侧延伸，围合出一座后院。','北区发掘 · 廊长推测'],
 ['御碑亭',21,120,10,'桥两侧分别设置永乐、宣德御碑亭。碑体、石座和攒尖顶的细节为示意。','北区发掘 · 形制推测'],
 ['南区院落',94,38,11,'南区用僧房和附属殿宇表达寺院的生活空间。这里仅画出部分院落，具体排布缺少精确依据。','功能分区 · 位置推测']
]
function buildTemple(webFoliage=false){
 const root=new T.Group,ground=-2.58,cache=new Map(),tile=0x485856,wall=0xb05635,paint=0x873223
 root.name='大报恩寺 · 院落示意'
 function add(name,x,z,a,key,build,mat=templeMat){
 let o=cache.get(key)
 if(!o){basis();build();o=batch(mat);cache.set(key,o)}
 let m=o.clone();m.name=name;m.position.set(x,ground,z);m.rotation.y=a;root.add(m);return m
 }
 function roof(W,D,y,h,c,quality=1,point=false){
 let w=W*.5,d=D*.5,r=point?0:Math.max(0,w-d*.8),up=Math.min(.95,d*.15),brim=.18
 for(let side=0;side<4;side++){
 function pt(u,v,dy=0){
 let wide=side%2===0
 let x=wide?u*(r+(w-r)*v):r+(w-r)*v,z=wide?d*v:u*d*v
 if(side>1){x=-x;z=-z}
 return [x,y+dy+h*(1-v)**1.74+up*Math.abs(u)**5*v**1.6,z]
 }
 let n=quality?(side%2?6:10):4,m=quality?5:3
 for(let j=0;j<n;j++){
 let a=2*j/n-1,b=2*(j+1)/n-1
 skin=3
 for(let k=0;k<m;k++){
 let v=k/m,t=(k+1)/m
 quad(pt(a,v),pt(b,v),pt(b,t),pt(a,t),mix(c,.85+rng()*.21))
 }
 skin=-1
 rod(pt(a,1),pt(b,1),brim,quality?brass:dark,5)
 rod(pt(a,1,-.23),pt(b,1,-.23),.14,oak,4)
 quad(pt(a,1,-.12),pt(b,1,-.12),pt(b,1,-.4),pt(a,1,-.4),paint)
 }
 if(quality){
 let rows=Math.max(10,Math.round((side%2?D:W)/.39))
 for(let i=0;i<rows;i++){
 let u=i*2/rows-1
 for(let k=0;k<5;k++)rod(pt(u,k/5,.02),pt(u,(k+1)/5,.02),.059,mix(c,1.32),4)
 let [x,b,z]=pt(u,1,-.08)
 rod([x,b,z],[x+(side%2?.245*Math.sign(x):0),b,z+(side%2?0:.245*Math.sign(z))],.095,brass,6)
 }}
 if(side%2===0)for(let s of [-1,1]){
 for(let i=0;i<6;i++)rod(pt(s,i/6,.1),pt(s,(i+1)/6,.1),quality?.23:.13,mix(c,1.53),6)
 let e=pt(s,1,.1)
 rod(e,[e[0]*1.018,e[1]+.62,e[2]*1.04],.23,brass,6,.04)
 if(quality)for(let j=1;j<6;j++){let [x,u,z]=pt(s,1-.042*j,.28);cyl(u,.34,.118,j%2?gold:brass,.065,x,z,6)}
 }
 }
 if(r>0){
 box(0,y+h+.14,0,r*2+.4,.43,.47,mix(c,1.6))
 box(0,y+h+.42,0,r*2+.3,.14,.32,brass)
 for(let s of [-1,1])rod([r*s,y+h,0],[(r+.33)*s,y+h+(quality?1.23:.67),0],.31,brass,7,.106)
 }else lathe(y+h,[[0,.46],[.42,.19],[.66,.28],[1,.04]],gold)
 }
 function hall(name,x,z,W,D,H,bays,a=0,kind='hall'){
 let big=kind==='grand',small=kind==='cell',open=kind==='pavilion',gate=kind==='gate'
 add(name,x,z,a,[W,D,H,bays,kind].join('/'),()=>{
 let f=D/2-.7,span=(W-1.6)/bays,base=big?2.85:small?.42:1.1,top=H*(big?.49:.66),color=big?0x977338:open?0x46695d:tile
 box(0,base*.5,0,W,base,D,0xa59a83)
 box(0,base-.07,0,W+.52,.22,D+.58,0xe5d7b9)
 if(!small)for(let s of [-1,1]){
 let steps=Math.round(base/.18)
 for(let j=0;j<steps;j++)box(0,(j+.5)*base/steps,s*(D/2+(steps-j)*.37),W*(big?.39:.47),base/steps,.52,stone)
 if(big)for(let side of [-1,1]){
 for(let j=0;j<=9;j++){let x=side*(11+j*1.65);box(x,base+.57,s*D/2,.18,1.18,.18,ivory);cyl(base+1.1,.19,.16,stone,.09,x,s*D/2,6)}
 for(let h of [.33,.91])box(18.45*side,base+h,s*D/2,15,.12,.14,ivory)
 }
 }
 if(!small){
 for(let k=0;k<Math.floor(W/.56);k++){
 let x=(k+.5)*.56-W*.5
 for(let side of [-1,1])rod([x,top-.27,side*f],[x,top-.23,side*(D/2+1.26)],.091,dark,5)
 }
 }
 if(open){
 box(0,base+.47,0,3.5,.94,2.3,0x605d52);box(0,base+2.7,0,2.2,3.8,.67,0x534e42)
 cyl(base+4.52,.46,1.18,stone,.55,0,0,8)
 }else if(gate){
 for(let s of [-1,1])box(s*W*.36,top*.5,0,W*.235,top,D*.64,paint)
 }else box(0,(base+top)/2,0,W-2.3,top-base,D-3.2,small?0xd7c9af:0x68382a)
 for(let s of [-1,1]){
 for(let k=0;k<=bays;k++){
 let x=(k-bays/2)*span
 cyl(base,top-base,.22+(big?.24:0),paint,.19+(big?.18:0),x,s*f,8)
 cyl(base,.37,big?.66:.37,stone,big?.48:.28,x,s*f,8)
 if(!small){
 for(let j=0;j<3;j++)box(x,top-1.22+.28*j,s*(f+.3*j),.56+j*.41,.22,1.22+j*.52,j%2?brass:jade)
 }
 if(!small){
 for(let t of [-1,1]){
 rod([x,top-1.75,s*f],[x+t*.83,top-.82,s*f],.098,paint,6)
 box(x+t*.34,top-1.18,s*(f+.49),.13,.22,.25,brass)
 }
 box(x,top-.39,s*(f+1.18),.27,.26,.32,0x346359)
 }
 if(k===bays||open||gate)continue
 let mid=x+span/2,u=top-base-1.12
 box(mid,base+u*.5,s*(f-.85),span*.83,u,.16,dark)
 box(mid,base+u*.62,s*(f-.728),span*.76,u*.52,.06,0xb28c5a)
 for(let j=-4;j<=4;j++)box(mid+span*j*.091,base+u*.62,s*(f-.67),.083,u*.58,.065,oak)
 for(let j=0;j<4;j++)box(mid,base+u*(.35+j*.18),s*(f-.65),span*.81,.089,.07,oak)
 box(mid,base+u*.17,s*(f-.68),span*.77,u*.31,.11,paint)
 if(!small){
 for(let k of [-1,1]){
 let a=mid+k*span*.19
 box(a,base+u*.17,s*(f-.614),span*.31,u*.25,.061,oak)
 box(a,base+u*.17,s*(f-.576),span*.28,u*.22,.044,paint)
 for(let j=0;j<4;j++){
 let px=a+k*(j-1.5)*span*.074,py=base+u*.78
 for(let b of [-1,1])rod([px-.156,py,s*(f-.58)],[px,py+b*.22,s*(f-.58)],.022,oak,4)
 for(let b of [-1,1])rod([px+.156,py,s*(f-.58)],[px,py+b*.22,s*(f-.58)],.022,oak,4)
 }
 }
 box(mid,base+u*.48,s*(f-.53),.12,u*.92,.15,red)
 for(let j of [-1,1])rod([mid+j*.16,base+1.37,s*(f-.57)],[mid+j*.16,base+1.37,s*(f-.43)],.087,brass,9)
 }
 }
 for(let j=1;j<4;j++)cyl(base,top-base,.22,paint,.19,(W/2-.8)*s,f*(j/2-1),8)
 if(!small&&!gate&&!open){
 let sx=W/2-1.15,b=top-base,sp=(D-3.64)/4
 for(let j=0;j<4;j++){
 let z=(j-1.5)*sp
 box(s*(sx+.06),base+.55*b,z,.15,b*.52,.83*sp,oak)
 box(s*(sx+.167),base+.56*b,z,.08,b*.423,.74*sp,0xb28c5a)
 for(let m=-4;m<=4;m++)box(s*(sx+.23),base+.56*b,z+sp*m*.084,.087,b*.44,.072,dark)
 for(let m=-2;m<=2;m++)box(s*(sx+.23),base+b*(.56+.099*m),z,.093,.075,.768*sp,dark)
 }
 box(s*(W/2-.8),top-.49,0,.62,.58,D,0x234539)
 for(let j=0;j<24;j++)rod([s*(W/2-.72),top-.36,(j/24-.5)*D],[s*(W/2+1.25),top-.27,(j/24-.5)*D],.076,oak,5)
 }
 box(0,top-.53,s*f,W,.53,.54,0x264f4a);box(0,top-.18,s*f,W+.7,.17,.83,brass)
 }
 box(0,top-.1,0,W+.64,.34,D+.8,oak)
 if(big){
 roof(W+4,D+4,top,4,color)
 box(0,top+2.47,0,W-8,5,D-8,paint)
 for(let s of [-1,1])for(let k=-5;k<=5;k++)box(k*3.82,top+3.55,s*(D/2-4),3.28,2.6,.25,dark)
 roof(W-3,D-3,top+4.7,H-top-4.7,color)
 }else roof(W+2.9,D+2.8,top,H-top,color,!small,open)
 })
 }
 hall('山门',0,145,24,11,10,5,0,'gate')
 hall('天王殿',0,87,28.2,17.6,14,5)
 hall('大殿',0,42.62,53.1,36.23,22.67,9,0,'grand')
 hall('观音殿',0,-38,22,16,14,3)
 hall('法堂',0,-78,31,15,13,5)
 for(let s of [-1,1]){
 hall(s===1?'永乐御碑亭':'宣德御碑亭',s*21,120,9,9,9,2,0,'pavilion')
 hall(s>0?'伽蓝殿（方位示意）':'祖师殿（方位示意）',s*36,-38,17,11,10,3,-s*pi/2)
 hall('配殿',s*46,42,24,11,10,5,-s*pi/2)
 hall('配殿',s*46,86,20,10,9,5,-s*pi/2)
 for(let j=0;j<6;j++)hall('南区僧房 · 推测',94+s*20,122-39*j,27,8,7,7,-s*pi/2,'cell')
 }
 for(let j=0;j<4;j++)hall('南区附属殿 · 推测',94,93-j*53,22,11,10,5)
 for(let s of [-1,1])for(let j=0;j<8;j++)
 add('画廊',s*57,126-30*j,pi/2,'gallery',()=>{
 box(0,.16,0,30,.32,4.1,stone)
 for(let k=-5;k<5;k++)for(let side of [-1,1])cyl(.3,3.4,.136,paint,.115,k*3,side*1.62,6)
 for(let side of [-1,1]){box(0,3.61,side*1.62,30,.38,.32,oak)
 skin=3;for(let j=-3;j<3;j++)quad([5*j,4.79,0],[5*j+5,4.79,0],[5*j+5,3.72,side*2.4],[5*j,3.72,side*2.4],tile)
 skin=-1}
 box(0,4.8,0,30,.22,.28,tile)
 })
 add('院墙、分院及地面',0,0,0,'land',()=>{
 box(0,-.224,160,22,.44,13,0xa99b83)
 box(32,-2.65,19,228,4,292,0x596744)
 for(let [x,z,w,d] of [[32,15,191,207],[32,139,191,35.2],[32,-97,191,6]]){
 box(x,-.27,z,w,.5,d,0x8a826c)
 }
 for(let x of [-64,64,124]){box(x,1.63,26,.73,3.26,256,wall);box(x,3.32,26,1.21,.35,256,ink)}
 for(let z of [-102,154])for(let [x,w] of [[-36,56],[66,116]]){
 box(x,1.63,z,w,3.26,.73,wall);box(x,3.32,z,w,.35,1.21,ink)}
 for(let i=-18;i<=22;i++)for(let j=-7;j<=7;j++){
 let x=j*7,z=i*5
 if(Math.hypot(x,z)>18&&!(Math.abs(x)<27&&z>26&&z<60))box(x,.007,z,6.96,.07,4.965,mix(0xa7a393,.88+rng()*.13))
 }
 for(let j=-94;j<118;j++)if(Math.abs(j)>18){
 box(0,.057,j,2.55,.066,.985,mix(0xd6cbb3,.84+rng()*.14))
 for(let s of [-1,1])box(1.46*s,.063,j,.34,.079,.976,0x827965)
 }
 for(let s of [-1,1]){box(s*34,.085,32,2.1,.03,141,stone);box(0,.09,-57*s,99,.05,2.14,stone)}
 for(let z of [-86,-28,26,77,128])box(94,.055,z,58,.14,2.45,stone)
 box(94,.034,20,2.1,.1,240,stone)
 },earth)
 add('香水河与桥',0,120,0,'bridge',()=>{
 box(21,-.43,0,170,.12,3.24,0x45736f)
 for(let s of [-1,1]){box(21,-.18,1.8*s,170,.67,.55,stone)
 box(21,0,3.2*s,170,.17,2.55,0xb5a88a)}
 for(let i=-8;i<=8;i++){
 let z=i*.55,y=.79-.035*i*i*.33
 box(0,y-.23,z,4.8,.5,.56,0xccc2aa)
 for(let s of [-1,1]){
 if(i%2===0){box(2.24*s,y+.58,z,.21,1.25,.21,ivory);cyl(y+1.19,.27,.18,ivory,.07,2.24*s,z,8)}
 if(i<8)for(let dy of [.44,1])rod([2.24*s,y+dy,z],[2.24*s,.79-.01155*(i+1)**2+dy,z+.55],.065,ivory)
 }}
 })
 add('塔院台基',0,0,0,'platform',()=>{
 cyl(-.24,1.12,15.4,0x8f826f,15.4,0,0,8)
 for(let j=0;j<8;j++)cyl(.88+.2125*j,.213,14.3-j*.26,j%2?stone:0xb7ac95,14.3-j*.26,0,0,8)
 for(let k=0;k<8;k++){
 basis(k*A)
 for(let j=0;j<13;j++)box(0,.1+j*.193,18.2-j*.48,5,.21,.55,stone)
 for(let s of [-1,1]){
 for(let j=0;j<5;j++){let x=s*(2.62+j*.54);box(x,3.01,11.6,.156,1.06,.156,ivory);cyl(3.52,.18,.15,ivory,.04,x,11.6,7)}
 for(let u of [2.87,3.35])box(3.75*s,u,11.6,2.27,.1,.14,ivory)
 }}
 })
 function tree(x,z){
 if(z>148&&Math.abs(x)<23)return;let tips=[],id=Math.floor(rng()*5),m=add('庭树',x,z,rng()*pi*2,'tree'+id,()=>{
 let c=[0x627434,0x446338,0x868137,0xbb5726,0x315437][id]
 let pine=id===1||id===4
 let path=t=>[.32*sin(t*5)*t,t*8.3,.37*sin(6*t+1)*t]
 for(let k=0;k<7;k++)rod(path(k/7),path((k+1)/7),.29-k*.035,0x483327,7,.255-k*.035)
 for(let k=0;k<6;k++){let a=k*1.047;rod([0,.67,0],[cos(a)*.8,.025,sin(a)*.8],.158,0x533b2b,5,.048)}
 for(let k=0;k<14;k++){
 let t=.25+.047*k,a=k*2.4+id,r=(pine?2.86-2.38*t:2.07*sin(t*3.15))*(.77+.42*rng())
 let tip=[r*cos(a),8.3*t+(pine?.55:1.37),r*sin(a)]
 let bend=[tip[0]*.56,8.3*t+.43,tip[2]*.56]
 rod(path(t),bend,.11,0x4c382a,5,.066);rod(bend,tip,.071,0x523c30,5,.028)
 for(let j=-1;j<=1;j++){
 let u=tip[0]+.58*j*sin(a),v=tip[2]-.58*j*cos(a),h=tip[1]+rng()*.47
 rod(bend,[u,h,v],.048,0x604334,4,.019)
 let R=(pine?1.16:1.05)*(.66+rng()*.41),rise=pine?.43:.81
 tips.push({u,h,v,R,rise,c,pine})
 if(webFoliage){for(let d=0;d<7;d++)rng();continue}
 for(let i=0;i<7;i++){
 let vtx=q=>[u+R*cos(q*2*pi/7),h+sin(5*q+2*k)*.17,v+R*sin(q*2*pi/7)]
 quad(vtx(i),[u,h+rise,v],vtx((i+1)%7),[u,h-.29,v],mix(c,.52+rng()*.71))
 }
 }
 }
 },earth);if(tips.length)m.geometry.userData.tips=tips;m.scale.setScalar(.69+rng()*.59)
 }
 add('院内植栽与石灯 · 示意',0,0,0,'plants',()=>{
 for(let s of [-1,1]){
 for(let [x,z,r] of [[37,5,9],[39,-16,8],[41,67,6],[23,80,7],[23,101,5],[25,136,5],[21,-74,6],[110,-9,3],[115,51,3]]){
 let cx=x>64?94+s*10:x*s
 box(cx,.14,z,7,.17,r*1.76,stone)
 box(cx,.235,z,6.56,.16,r*1.76-.44,0x697547)
 for(let j=0;j<11;j++){
 let a=cx+2.42*cos(j*2.4),b=z+(r*.8-1)*sin(j*2.4)
 let rad=.63+.51*rng()
 cyl(.29,.48,rad*.69,0x394e32,rad,a,b,8);cyl(.77,.59*rad,rad,mix(0x566d3f,.82+rng()*.4),rad*.38,a,b,8)
 }
 }
 for(let z of [-62,-54,-23,67,73,100,108,113,129,134]){
 let x=4.28*s
 cyl(.08,.26,.62,stone,.44,x,z,8);cyl(.3,1.35,.24,0xb0aa99,.17,x,z,8)
 cyl(1.55,.29,.25,stone,.52,x,z,8);box(x,2.17,z,.61,.74,.61,0xddb573)
 for(let a of [-1,1])for(let b of [-1,1])box(x+a*.31,2.17,z+b*.31,.084,.78,.084,stone)
 cyl(2.55,.39,.68,0x78766a,.12,x,z,8);cyl(2.93,.22,.15,stone,.05,x,z,8)
 }
 }
 },earth)
 for(let i=0;i<125;i++){
 let s=i%2?1:-1;tree((s>0?127:-67)+s*rng()*8,-108+rng()*266)
 tree(-65+rng()*196,(s>0?157:-107)+s*rng()*6)
 }
 for(let s of [-1,1]){
 for(let z of [-85,-70,-55,-22,-12,0,12,27,60,72,102,133])tree(s*(38+rng()*4),z)
 for(let z of [-67,-47,-23,5,69,86,100,133])tree(s*(20+rng()*5),z)
 for(let z of [-78,-45,-26,10,26,55,70,112,135])tree(94+s*9,z)
 }
 return root
}
