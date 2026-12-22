// Original physically based material atlas. Linear normal and packed roughness/metal channels.
const fs=require('fs'),z=require('zlib'),n=512,w=n*2,cl=x=>Math.min(1,Math.max(0,x))
let seed=1104,rand=()=>((seed=seed*16807%2147483647)/2147483647)
let noise=Float32Array.from({length:65536},rand)
function value(x,y){
 let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b
 u*=u*(3-2*u);v*=v*(3-2*v)
 let f=(i,j)=>noise[(i&255)+256*(j&255)]
 return (1-v)*((1-u)*f(a,b)+u*f(a+1,b))+v*((1-u)*f(a,b+1)+u*f(a+1,b+1))
}
let heights=new Float32Array(w*w),maps=[0,1,2].map(()=>Buffer.alloc((3*w+1)*w))
function rgb(m,i,r,g,b){
 let j=i*3+1+Math.floor(i/w);for(let x of [r,g,b])maps[m][j++]=Math.round(cl(x)*255)
}
let seeds=Array.from({length:4},()=>Array.from({length:92},()=>[rand()*n,rand()*n]))
function craze(x,y,kind){
 let a=1e9,b=1e9
 for(let p of seeds[kind]){let d=(x-p[0])**2+(y-p[1])**2;if(d<a){b=a;a=d}else if(d<b)b=d}
 return cl(1-(Math.sqrt(b)-Math.sqrt(a))*.71)
}
for(let y=0;y<w;y++)for(let x=0;x<w;x++){
 let i=y*w+x,u=x%n,v=y%n,k=Math.floor(x/n)+Math.floor(y/n)*2
 let a=value(u/92,v/98),b=value(u/32,v/30),c=value(u/8,v/10),d=value(u/3,v/3),f=rand()-.5,base=(a-.5)*.11+(b-.5)*.06+(c-.5)*.05
 let edge=Math.min(u,v,n-1-u,n-1-v),h,r,color,stain=0
 if(k<2){
 let crack=craze(u+7*b+3*c+1.3*d,v+7*a+3*d,k)*cl(.55+b-c)
 let pool=cl((.9-a-b*.44)*2),rim=cl(1-edge/15)
 let pits=cl((d*.6+f*.25+c*.4-.9)*9)
 color=(k?.94:.97)+base*(k?1.5:.64)+f*.024-pits*.24-crack*(k?.24:.14)-pool*(k?.09:.02)-rim*.15
 stain=.04*pool+.14*crack;h=base*3+d*.043-crack*.18-pits*.21-rim**2*1.5
 r=(k?.19:.27)+.135*c+f*.04+crack*.35+pits*.32
 }else if(k===2){
 let grain=value(u/2+a*12+b*1.4,v/75)
 h=grain*.23+c*.14; color=.8+grain*.19+base+f*.05; r=.42+.26*grain
 }else{
 let span=u/32%1,lip=cl((Math.abs(span-.5)-.26)/.24),rib=Math.sin(lip*Math.PI/2)
 let seam=cl((v%128-119)/9)
 h=2.78*rib+base-seam*.5;color=.82+rib*.15+base-seam*.28+f*.033;r=.42+.12*c
 }
 rgb(0,i,color,color-stain*.6,color-stain)
 rgb(1,i,1,r,k<2?.035:.005)
 heights[i]=h
}
for(let y=0;y<w;y++)for(let x=0;x<w;x++){
 let i=y*w+x,a=(heights[i-1]-heights[i+1])||0,b=(heights[i+w]-heights[i-w])||0
 if(x%n<2||x%n>n-3||y%n<2||y%n>n-3)a=b=0
 let len=2*Math.hypot(a,b,1);rgb(2,i,.5+a/len,.5+b/len,.5+1/len)
}
function num(n){let b=Buffer.alloc(4);b.writeUInt32BE(n>>>0);return b}
function chunk(type,buf){
 let data=Buffer.concat([Buffer.from(type),buf]),crc=-1
 for(let i of data){crc^=i;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
 return Buffer.concat([num(buf.length),data,num(~crc)])
}
maps.forEach((m,i)=>fs.writeFileSync(['glaze','surface','normal'][i]+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([num(w),num(w),Buffer.from([8,2,0,0,0])])),chunk('IDAT',z.deflateSync(m)),chunk('IEND',Buffer.alloc(0))])))
