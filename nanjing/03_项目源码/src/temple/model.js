const T=THREE,pi=Math.PI,A=pi/4,cos=Math.cos,sin=Math.sin,V=T.Vector3
const vec=(...p)=>new V(...p),clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>(t=clamp(t),t*t*(3-2*t))
let seed=9421;function rng(){seed=(seed*16807)%2147483647;return seed/2147483647}
const ivory=0xf2e7ce,red=0x9f3822,dark=0x40251a,oak=0x692c20,jade=0x14675a,leaf=0x3f9377,gold=0xe5a749,lemon=0xffda80,blue=0x16455c,steel=0x8ba6b2,ash=0x717b7e,ink=0x1b323c,stone=0xb4aa96
const white=new T.Color(),colorMap=new Map()
function col(c){if(!colorMap.has(c))colorMap.set(c,new T.Color(c));return colorMap.get(c)}
function mix(c,f){return white.copy(col(c)).multiplyScalar(f).getHex()}
let uv=[],skin=-1
function tex(k,x,y){uv.push(((k&1)+.006+.988*x)/2,((k>>1)+.006+.988*y)/2)}
function patch(c){return skin>=0?skin:c===oak||c===red||c===dark?2:c===ivory||c===stone?0:1}
let xyz=[],colors=[],idx=[],origin=[0,0,0],ang=0,cs=1,sn=0
function basis(a=0,x=0,y=0,z=0){ang=a;cs=cos(a);sn=sin(a);origin=[x,y,z]}
function vertex(x,y,z,c){let [i,j,k]=origin;xyz.push(i+x*cs+z*sn,j+y,k+z*cs-x*sn);let m=col(c);colors.push(m.r,m.g,m.b)}
function quad(a,b,c,d,paint,end=paint){let n=xyz.length/3,k=patch(paint)
 let x0=skin===0&&n%3?1:0,y0=skin===0&&n%5?1:0
 tex(k,x0,1-y0);tex(k,1-x0,1-y0);tex(k,1-x0,y0);tex(k,x0,y0)
 vertex(...a,paint);vertex(...b,paint);vertex(...c,end);vertex(...d,end);idx.push(n,n+1,n+2,n,n+2,n+3)}
function box(x,y,z,w,h,d,c){
 let a=x-w/2,b=x+w/2,u=y-h/2,v=y+h/2,t=z-d/2,s=z+d/2
 quad([a,u,s],[b,u,s],[b,v,s],[a,v,s],c);quad([b,u,t],[a,u,t],[a,v,t],[b,v,t],c)
 quad([a,u,t],[a,u,s],[a,v,s],[a,v,t],c);quad([b,u,s],[b,u,t],[b,v,t],[b,v,s],c)
 quad([a,v,s],[b,v,s],[b,v,t],[a,v,t],c);quad([a,u,t],[b,u,t],[b,u,s],[a,u,s],mix(c,.64))
}
function rod(p,q,r,c,sides=5,end=r){
 let a=vec(...p),b=vec(...q),d=b.clone().sub(a).normalize(),u=d.clone().cross(Math.abs(d.y)>.95?vec(1,0,0):vec(0,1,0)).normalize(),v=d.clone().cross(u),n=xyz.length/3
 for(let i=0;i<sides;i++){let t=2*pi*i/sides,h=u.clone().multiplyScalar(cos(t)).addScaledVector(v,sin(t));vertex(...a.clone().addScaledVector(h,r).toArray(),c);vertex(...b.clone().addScaledVector(h,end).toArray(),c)
 tex(patch(c),i/sides,1);tex(patch(c),i/sides,0);let j=n+i*2,k=n+(i+1)%sides*2;idx.push(j,k,j+1,j+1,k,k+1);if(i>0&&i<sides-1)idx.push(n,k,j,n+1,j+1,k+1)}
}
function cyl(y,h,r,c,rt=r,x=0,z=0,n=16){rod([x,y,z],[x,y+h,z],r,c,n,rt)}
function lathe(y,rows,c,x=0,z=0,n=20){for(let j=1;j<rows.length;j++){let [a,r]=rows[j-1],[b,s]=rows[j];cyl(y+a,b-a,r,c,s,x,z,n)}}
function batch(mat){let b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(xyz,3));b.setAttribute('color',new T.Float32BufferAttribute(colors,3));if(uv.length*3!==xyz.length*2)throw Error('UV count')
 b.setAttribute('uv',new T.Float32BufferAttribute(uv,2));uv=[];skin=-1;b.setIndex(idx);b.computeVertexNormals();xyz=[];colors=[];idx=[];basis();return new T.Mesh(b,mat)}
const material=(p={})=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.53,...p}),ceramic=material({roughness:.34,metalness:.09}),metal=material({metalness:.43,roughness:.25}),glass=material({transparent:true,opacity:.52,depthWrite:false,roughness:.12,metalness:.25}),earth=material({roughness:.93})
const templeMat=material({roughness:1,metalness:1})
ceramic.roughness=ceramic.metalness=1
function arch(y,z,r,h){
 for(let [j,c] of [gold,jade,lemon,red,blue,0x281e18].entries()){
 let rad=r*(1-.086*j),d=z+.02*j,xx=rad*.96
 quad([-rad,y,d],[rad,y,d],[rad,y+h,d],[-rad,y+h,d],c)
 for(let a=0;a<24;a++){let k=pi*a/24,t=k+pi/24;quad([0,y+h,d],[rad*cos(k),y+h+rad*sin(k),d],[rad*cos(t),y+h+rad*sin(t),d],[0,y+h,d],c)}
 }
 for(let i=-3;i<=3;i++){let x=i*r*.135;box(x,y+h*.5,z+.128,.042,h,.04,i?brass:gold)}
 for(let side of [-1,1]){
 for(let i=0;i<5;i++)box(side*r*.958,y+h*(i+.5)/5,z+.04,r*.09,h*.115,.1,i%2?jade:lemon)
 box(side*(r+.12),y+h/2,z,.18,h,.27,gold)
 box(side*(r+.1),y+h,z,.4,.22,.38,leaf)
 }
 for(let k=0;k<13;k++){
 let t=k*pi/12,st=sin(t),ct=cos(t),a=r*.78*ct,b=y+h+r*.78*st
 rod([a,b,z+.085],[a,b,z+.17],.08,k%2?leaf:gold,8,.037)
 rod([a,b,z+.105],[a+.123*ct,b+.123*st,z+.11],.045,k%2?gold:jade,5,.01)
 }
 for(let i=1;i<12;i++){let t=pi*i/12;box(r*.93*cos(t),y+h+r*.93*sin(t),z+.055,.105,.128,.09,i%2?red:lemon)}
}
const brass=0xc4843d
function bell(x,y,z,s=1){
 rod([x,y,z],[x,y-.38*s,z],.024*s,brass,4)
 lathe(y-.79*s,[[0,.205*s],[.09*s,.21*s],[.21*s,.14*s],[.36*s,.11*s],[.42*s,.035*s]],gold,x,z,9)
 rod([x,y-.78*s,z],[x,y-1.04*s,z],.025*s,brass,4)
 quad([x,y-.96*s,z],[x+.11*s,y-1.08*s,z],[x,y-1.31*s,z],[x-.11*s,y-1.08*s,z],brass)
}
function eave(y,f,j){
 const R=f+2.25-j*.044,last=j===8
 function p(u,v,offset=0){let r=(last?.62:f-.18)*(1-v)+R*v;return [u*r*Math.tan(A/2),y+(last?3.35:1.72)*(1-v)**1.78+.62*u**4*v**1.9+offset,r]}
 let N=24
 for(let i=0;i<N;i++){let a=i*2/N-1,b=a+2/N
 for(let k=0;k<5;k++){let v=k/5,w=v+.2
 let shade=mix(jade,.76+.44*rng())
 let e=w-.019
 quad(p(a,v),p(b,v),p(b,e,.019),p(a,e,.019),shade)
 quad(p(a,e,.019),p(b,e,.019),p(b,w,-.012),p(a,w,-.012),mix(shade,.48))
 rod(p(a,v),p(a,w),.088,i%6?jade:brass,7,.102)
 rod(p(a,v,-.23),p(a,w,-.23),.069,oak,5)
 }
 quad(p(a,1,-.28),p(b,1,-.28),p(b,1),p(a,1),oak)
 rod(p(a,1),p(b,1),.095,gold);rod(p(a,1,-.25),p(b,1,-.25),.054,brass)
 let [x,h,z]=p(a,1);rod([x,h,z],[x,h,z+.14],.113,brass,10)
 rod([x,h,z+.14],[x,h,z+.17],.086,jade,10)
 rod([x,h,z+.17],[x,h,z+.19],.042,lemon,6)
 let mid=p((a+b)/2,1)
 quad([mid[0]-.089,mid[1],z+.04],[mid[0],mid[1]-.14,z+.04],[mid[0]+.089,mid[1],z+.04],[mid[0],mid[1]+.04,z+.04],leaf)
 }
 for(let k=0;k<6;k++)rod(p(1,k/6,.09),p(1,(k+1)/6,.09),.14,gold,6)
 let [x,h,z]=p(1,1)
 rod([x,h,z],[x*1.04,h+.56,z*1.04],.19,gold,7,.042);bell(x,h-.12,z,.86)
 for(let i=1;i<=3;i++){let v=1-.057*i;let [x,t,z]=p(1,v,.15);cyl(t,.23,.11,gold,.055,x,z,6)}
}
function oldPanel(j){
 let f=8.25-j*.42,b=f*.414214,H=6.7
 const band=(y,h,d,c)=>box(0,y,f+d/2,2*(f+d)*.41422,h,d,c)
 quad([-b,0,f],[b,0,f],[b,H,f],[-b,H,f],0xa09481,0x746754)
 skin=0;for(let i=0;i<13;i++){
 let size=b/4
 for(let k=0;k<9;k++){
 let x=Math.max(-b,-b+(k-(i%2)*.5)*size),u=Math.min(b,-b+(k+1-(i%2)*.5)*size)
 if(u-x>.02)quad([x,.46+i*.345,f+.01],[u-.011,.46+i*.345,f+.01],[u-.011,.79+i*.345,f+.01],[x,.79+i*.345,f+.01],mix(ivory,(.83+rng()*.12)*(i>9?.55:i>7?.78:1)))}
 }
 skin=-1;band(.19,.38,.32,gold);band(.41,.12,.27,jade);band(4.69,.23,.18,leaf)
 arch(.49,f+.048,Math.min(b*.535,1.61),2.28)
 for(let side of [-1,1]){
 let x=side*(b-.14)
 box(x,2.56,f+.08,.24,4.35,.23,0xe9d8ac)
 for(let k of [0,1,2])box(x,1.48+1.07*k,f+.22,.16,.18,.08,gold)
 }
 band(4.95,.26,.35,red);band(5.22,.23,.48,blue)
 for(let k=-3;k<=3;k++){
 let x=k*b/3.55
 for(let m=0;m<3;m++){box(x,5.35+.195*m,f+.38+.23*m,.24+.17*m,.15,.75+.28*m,m%2?jade:brass)
 box(x,5.43+.195*m,f+.75+.365*m,.19,.115,.19,m%2?lemon:leaf)}
 }
 band(5.94,.18,1.32,oak);band(6.1,.17,1.51,red)
 eave(6.22,f,j)
 if(j<8){
 let r=f+.56
 for(let k=-4;k<=4;k++){let x=r*.4142*k/4;box(x,7.06,r,.083,.97,.09,ivory)}
 for(let y of [6.81,7.38])box(0,y,r,.8285*r,.1,.1,gold)
 }
}
function crown(modern){
 let y=modern?77.6:63.1,c=modern?steel:gold
 cyl(y-(modern?1.95:.68),modern?2.05:.78,modern?1.29:.95,modern?steel:gold,.94)
 cyl(y,10.98,.53,modern?ink:brass,.16)
 lathe(y,[[0,1.26],[.57,1.39],[1,.89],[1.26,1.28],[1.66,.63]],c)
 for(let j=0;j<9;j++){let q=1.23-.068*j;lathe(y+1.72+j*.73,[[0,q*.68],[.15,q],[.29,q],[.45,.42]],c)}
 lathe(y+8.12,[[0,.33],[.42,.86],[.62,.84],[.84,.35],[1.14,.65],[1.74,.46],[2,.15],[2.33,.27],[2.88,.015]],c)
 if(!modern)for(let j=0;j<8;j++){
 basis((j+.5)*A)
 for(let k=0;k<16;k++){
 let p=t=>[0,y+8.3-10.8*t-1.3*sin(pi*t),.55+7.089*t]
 rod(p(k/16),p((k+1)/16),.04,brass)
 if(k%2==1){let a=p(k/16);bell(...a,.58)}
 }}
 basis()
}
function modernPanel(j,phase){
 let f=8.8-j*.38,b=f*.414214,h=8,top=j===8
 if(phase===0){
 quad([-b,0,f-2],[b,0,f-2],[b,h,f-2],[-b,h,f-2],0x061826,0x1b435f)
 for(let x of [-1,1]){
 rod([x*b,0,f],[x*(b-.158),h,f-.38],.24,steel,8)
 rod([x*b,.6,f],[0,6.9,f-.36],.065,ash)
 }
 for(let y of [.14,6.92,7.7])box(0,y,f-.13,2*b,.19,.8,steel)
 for(let i=-4;i<=4;i++){let x=i*b/4;rod([x,0,f+.08],[x*.96,h,f-.3],.052,steel)}
 for(let y of [1.2,2.5,4,5.45])box(0,y,f-y*.047,b*2,.057,.15,ash)
 }else if(phase===1){
 for(let k=-6;k<=6;k++){
 let x=k*b/6
 rod([x,6.6,f-.22],[1.24*x,7,f+2.28],.067,steel)
 rod([x,6,f-.23],[1.24*x,7,f+2.28],.039,ash)
 }
 for(let y of [6.94,7.15,7.8])box(0,y,f+2.3,b*2.5,.072,.12,steel)
 for(let i=0;i<=5;i++)box(0,6.72+i*.058,f+.5*i,2*b+.36*i,.055,.075,ash)
 for(let x of [-1,1]){
 let z=f+2.28
 rod([b*x*1.24,0,z+.38],[b*x*1.24,8,z],.068,steel)
 for(let i=0;i<5;i++)rod([x*b,1.44*i,f],[x*b*1.24,1.44*i,z],.046,steel)
 }
 if(top)for(let i=0;i<8;i++){
 let r=f+1.54-i*.81,q=r-.81,y=7.65+i*.71
 quad([-r*.414,y,r],[r*.414,y,r],[q*.414,y+.71,q],[-q*.414,y+.71,q],0x1d3448,0x375873)
 box(0,y,r,r*.84,.095,.21,steel)
 rod([r*.414,y,r],[q*.414,y+.71,q],.082,steel)
 }
 }else{
 for(let i=0;i<8;i++){
 let x=b*(i/4-1),u=x+b*.25
 quad([x,0,f+.05],[u,0,f+.05],[u*.96,h,f-.33],[x*.96,h,f-.33],i%2?0x225671:0x15374f,0x336d90)
 }
 quad([-b,6.6,f],[b,6.6,f],[b*1.25,7,f+2.3],[-b*1.25,7,f+2.3],0xaecddd)
 for(let x of [-1,1])quad([x*b,0,f],[x*b*1.24,0,f+2.66],[x*b*1.24,8,f+2.28],[x*(b-.158),8,f-.38],0x8fc3d4)
 }}
function buildTower(mod){
 const root=new T.Group(),layers=[]
 for(let j=0;j<9;j++){
 let phases=[]
 for(let k=0;k<(mod?3:1);k++){
 let group=new T.Group
 for(let a=0;a<(mod?8:2);a++){basis(a*A);if(mod)modernPanel(j,k);else oldPanel(j)}
 let part=batch(!mod?ceramic:k==2?glass:metal)
 for(let i=0;i<(mod?1:4);i++){
 let m=part.clone();m.rotation.y=i*pi/2;group.add(m)
 }
 group.position.y=mod?j*8:j*6.65;phases.push(group);root.add(group)
 }
 layers.push(phases)
 }
 crown(mod);let peak=batch(metal);root.add(peak)
 root.scale.y=mod?93.157/88.6:78/74.1
 return {root,layers,peak}
}
