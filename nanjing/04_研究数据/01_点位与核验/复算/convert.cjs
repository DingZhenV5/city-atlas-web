const c=require('./coord.cjs'),fs=require('fs')
const data=JSON.parse(fs.readFileSync(0,'utf8'))
function one([x,y,t]){
 let [g,h]=t==='BD09'?c.bd09togcj02(x,y):[+x,+y]
 let [a,b]=c.gcj02towgs84(g,h)
 for(let i=0;i<4;i++){let [m,n]=c.wgs84togcj02(a,b);a+=g-m;b+=h-n}
 let coords=[g,h,a,b].map(v=>+v.toFixed(7))
 let [m,n]=c.wgs84togcj02(...coords.slice(2))
 if(t==='BD09')[m,n]=c.gcj02tobd09(m,n)
 let residual=Math.hypot((m-x)*94360,(n-y)*111100)
 return [...coords,+residual.toFixed(4)]
}
console.log(JSON.stringify(data.map(one)))
