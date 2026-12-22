// Branch sprays are rendered as intersecting alpha-cut planes around a solid 3D canopy.
let sprig=document.createElement('canvas');sprig.width=sprig.height=256
let pen=sprig.getContext('2d')
function twig(x,y,r,a,level){
 let u=x+r*cos(a),v=y+r*sin(a)
 pen.beginPath();pen.moveTo(x,y);pen.lineTo(u,v);pen.lineWidth=.66+level*.72;pen.strokeStyle='#5a4928';pen.stroke()
 if(level)for(let side of [-1,1])twig(u,v,r*(.57+.22*rng()),a+side*(.35+rng()*.52),level-1)
 else for(let i=0;i<13;i++){
 let q=a+rng()*4-2,l=3+rng()*23
 pen.beginPath();pen.ellipse(u+cos(q)*l,v+sin(q)*l,6+6*rng(),2.7+3*rng(),q,0,pi*2)
 let b=171+Math.floor(83*rng())
 pen.fillStyle='rgb('+b+','+b+','+Math.floor(b*.81)+')';pen.fill()
 }
}
for(let k=0;k<7;k++)twig(128,140,27,k*.90,3)
const sprigMap=new T.CanvasTexture(sprig);sprigMap.colorSpace=T.SRGBColorSpace
const leaves=new T.MeshLambertMaterial({map:sprigMap,alphaTest:.46,side:T.DoubleSide})
for(let [geom,matrices]of treeSets){
 let tips=geom.userData.tips
 let planes=new T.InstancedMesh(new T.PlaneGeometry(1,1),leaves,matrices.length*tips.length*4),index=0
 for(let m of matrices)for(let {u,h,v,R,rise,c,pine}of tips){
 let angle=rng()*pi
 for(let i=0;i<4;i++){
 let theta=angle+i*pi/2,span=R*(2.27+.55*rng())
 mover.position.set(u+.28*cos(theta),h+rise*.39+.2*rng(),v+.28*sin(theta))
 mover.rotation.set(i<2?-.3:.92+i*.17,theta,rng()*.6-.3,'YXZ')
 mover.scale.set(span,span*(pine?.64:.98),1);mover.updateMatrix()
 planes.setMatrixAt(index,new T.Matrix4().multiplyMatrices(m,mover.matrix))
 planes.setColorAt(index++,col(c).clone().multiplyScalar(.86+.21*(h-3)+.25*rng()))
 }}
 planes.receiveShadow=planes.castShadow=true;halls.add(planes)
}
// Irregular clumps of grass around the planting beds.
basis()
for(let s of [-1,1])for(let [x,z,r] of [[37,5,9],[39,-16,8],[41,67,6],[23,80,7],[23,101,5],[25,136,5],[21,-74,6]]){
 for(let i=0;i<210;i++){
 let a=x*s+(rng()-.5)*6.19,b=z+(rng()-.5)*1.61*r
 for(let j=-1;j<2;j++){
 let h=.17+rng()*.44,u=a+j*.12
 quad([u-.033,-2.28,b],[u+.033,-2.28,b],[u+j*.16+.011,-2.28+h,b+.05],[u+j*.16,-2.28+h,b+.05],0x485c29,0xa8ab50)
 }
 }}
let grass=batch(earth);grass.receiveShadow=true;halls.add(grass)
// Contemporary interpretive name boards for orientation.
for(let [name,z,y,w]of [['大報恩寺',151.18,2.91,3.57],['天王殿',96.52,5.18,3.91],['大雄寶殿',61.45,6.82,4.86],['觀音殿',-29.4,5.13,3.41],['法堂',-69.86,4.51,3.28]]){
 let p=document.createElement('canvas');p.width=768;p.height=244
 let b=p.getContext('2d')
 b.fillStyle='#101e1f';b.fillRect(0,0,768,244)
 for(let x of [3,16,25]){
 b.strokeStyle=x===16?'#805127':'#d59e54';b.lineWidth=x===16?9:4;b.strokeRect(x,x,768-x*2,244-x*2)}
 b.fillStyle='#ffdc8c';b.textAlign='center';b.textBaseline='middle'
 b.font='bold 140px "Songti SC",serif'
 let chars=[...name].reverse()
 chars.forEach((c,i)=>b.fillText(c,384+(i-(chars.length-1)/2)*157,128))
 let tx=new T.CanvasTexture(p);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
 let board=new T.Mesh(new T.PlaneGeometry(w,w*.318),new T.MeshBasicMaterial({map:tx}))
 board.position.set(0,y,z);halls.add(board)
}
