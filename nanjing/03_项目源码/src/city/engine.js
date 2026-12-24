const $=id=>document.getElementById(id),T=THREE,{grid:[gx,gz],pts,dists}=DATA, PI=Math.PI, clamp=(v,l,h)=>Math.min(h,Math.max(l,v)),mix=(a,b,r)=>a+(b-a)*r
function unpack(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
const elev=new Uint16Array(unpack(DEM).buffer),nx=gx.length,nz=gz.length
function cell(arr,x){let i=0,j=arr.length-1;while(j-i>1){let m=(i+j)>>1;if(arr[m]>x)j=m;else i=m}return [i,clamp((x-arr[i])/(arr[j]-arr[i]),0,1)]}
function alt(x,z){const [i,u]=cell(gx,x),[j,v]=cell(gz,z),k=j*nx+i;return mix(mix(elev[k],elev[k+1],u),mix(elev[k+nx],elev[k+nx+1],u),v)/10000}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(37,1,.025,400),ray=new T.Raycaster(),map=$('view'),overlay=$('marks'),ctx=overlay.getContext('2d')
let R=null
try{R=new T.WebGLRenderer({canvas:map,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})}catch(e){document.body.classList.add('fallback')}
let mobile=matchMedia('(max-width:820px)').matches
let W,H,dpr,dirty=1,flight=null,mode='poi',selected=null,night=true,exag=3.4,build=true,unknown=true,water=true,road=true,places=true,food=true,strict=false,border=false,annotations=true,zone='',hover=null,rotate=false,auto=false,stops=[],hits=[],pointer=[],rAF,focusNow='',clusters=[],points=[],curves=[],range=.5,ready=false,white=.22
const view={x:-.35,z:-.68,dist:mobile?23:14.6,angle:-.245,pitch:.485}
const v3=new T.Vector3()
const U={dusk:{value:0},az:{value:0},gain:{value:exag},sun:{value:0},tm:{value:0},wet:{value:1},roads:{value:1},far:{value:view.dist},showLow:{value:1},allMap:{value:null},coreMap:{value:null},density:{value:0}}
const header=`uniform float dusk,az,sun,tm,wet,roads,gain,far,showLow,density;
 varying vec3 wp;
 float noise2(vec2 q){vec3 r=fract(q.xyx*.1031);r+=dot(r,r.yzx+33.33);return fract((r.x+r.y)*r.z);}
 vec3 haze(vec3 c){
 float depth=distance(cameraPosition,wp)/far;
 float mist=.66*smoothstep(1.04,2.1,depth)+.36*smoothstep(1.35,2.9,depth);
 vec3 fog=mix(vec3(.083,.196,.245),vec3(.88,.91,.863),sun);
 vec3 sight=normalize(wp-cameraPosition);
 float glow=pow(max(0.,dot(sight,normalize(vec3(.79,-.09,-.57)))),9.);
 fog=mix(fog,vec3(.53,.36,.45)+vec3(.72,.40,.095)*glow,dusk*.9);
 c+=vec3(.09,.035,.008)*glow*dusk;

 c=mix(c,c*vec3(1.25,.89,.68)+vec3(.12,.041,.01),dusk*.57);
 vec3 shade=mix(c*(1.-density*.27),fog,clamp(mist,0.,1.));
 float edge=smoothstep(0.,12.,min(60.-abs(wp.x),min(96.-wp.z,wp.z+80.)));
 return mix(mix(vec3(.08,.19,.24),vec3(.87,.902,.86),sun),shade,edge);
 }`
function initLand(){
 const p=new Float32Array(nx*nz*3),idx=new Uint32Array((nx-1)*(nz-1)*6)
 let j=0
 for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){
  let k=z*nx+x;p[3*k]=gx[x];p[3*k+1]=elev[k]/10000;p[3*k+2]=gz[z]
  if(x>0&&z>0){idx[j++]=k-nx-1;idx[j++]=k-1;idx[j++]=k;idx[j++]=k;idx[j++]=k-nx;idx[j++]=k-nx-1}}
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.BufferAttribute(p,3));geom.setIndex(new T.BufferAttribute(idx,1))
 const mat=new T.ShaderMaterial({uniforms:U,vertexShader:header+`
 varying float h;
 void main(){h=position.y;wp=position;wp.y*=gain;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
 fragmentShader:header+`
 varying float h;
 uniform sampler2D coreMap,allMap;
 void main(){
 vec2 uv=wp.xz;
 vec4 a=texture2D(allMap,(uv+vec2(60.,80.))/vec2(120.,180.));
 vec4 b=texture2D(coreMap,uv/32.+.5);
 vec4 data=mix(b,a,smoothstep(15.1,16.,max(abs(uv.x),abs(uv.y))));
 float slope=(data.r-.46)*1.85,green=1.-smoothstep(.26,.56,data.a),blocks=smoothstep(.6,.95,data.a);
 float hill=smoothstep(.017,.24,h),mount=smoothstep(.06,.45,h);
 float tree=clamp(green*.76+hill,0.,1.);
 float grain=noise2(floor(uv*85.))-.5;
 float band=1.-smoothstep(.0,.07,abs(fract(h*25.)-.5));
 vec3 jade=mix(vec3(.053,.122,.162),vec3(.08,.304,.291),tree)+vec3(.19,.18,.105)*mount;
 vec3 ink=mix(vec3(.72,.74,.68),vec3(.265,.49,.393),tree)+vec3(.14,.155,.085)*mount;
 vec3 c=mix(jade,ink,sun);
 c+=slope*(.8+.48*az)*mix(vec3(.13,.23,.22),vec3(.29,.31,.30),sun)+grain*(.028+.052*tree)+vec3(.08,.13,.12)*hill*band;
 c+=blocks*mix(vec3(.105,.113,.14),vec3(-.13,-.126,-.096),sun);
 float w=wet*smoothstep(.18,.69,data.g);
 float rim=wet*max(0.,1.-abs(data.g-.57)*2.1);
 float waves=.5+.5*sin(uv.x*46.+uv.y*51.+2.*sin(uv.x*19.+uv.y*13.)+grain*3.2+tm*1.45);
 vec3 river=mix(vec3(.027,.286,.37),vec3(.13,.48,.564),sun);
 river+=vec3(.12,.22,.22)*(1.-smoothstep(.7,1.05,data.g));
 river+=vec3(.024,.062,.07)*(waves*.64+grain+sin(uv.y*4.8+uv.x*1.6)*.27);
 float ripple=pow(waves,9.)*(.4+.6*noise2(floor(uv*120.+tm)));
 float qin=1.-smoothstep(.9,2.6,length(uv-vec2(.27,2.4)));
 river+=vec3(.34,.21,.082)*(qin*(1.-sun)+dusk)*(.4+ripple)+vec3(.064,.12,.13)*ripple;
river+=dusk*vec3(.53,.29,.09)*(.19+.81*ripple)*pow(max(0.,dot(normalize(wp-cameraPosition),normalize(vec3(.79,-.28,-.57)))),23.);
 c=mix(c,river,w);c+=rim*vec3(.104,.252,.246);
 float r=data.b*roads*.78;
 c=mix(c, mix(vec3(1.,.71,.34),vec3(.995,.944,.784),sun),smoothstep(.05,.98,r)*(.74-.27*w));
 c+=vec3(.16,.075,.02)*sqrt(r)*(1.-sun);
 c+=r*mix(vec3(.215,.122,.032),vec3(.06,.052,.028),sun);
 gl_FragColor=vec4(haze(max(vec3(.01),c)),1.);
 }`})
 const tile=new T.Mesh(geom,mat);tile.frustumCulled=false;scene.add(tile)
}
const buildingMat=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:header+`
attribute vec4 facade; varying vec4 f;varying float amt;
void main(){ f=facade;wp=position;float base=f.x;
 amt=clamp((38.-far)/16.,0.,1.)*(f.w<0.?showLow:1.);
 wp.y=base*gain+(wp.y-base)*amt*min(3.25,.23+.77*gain);
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`,fragmentShader:header+`
 varying vec4 f;varying float amt;
 void main(){
 if(amt<.05)discard;
 float seed=abs(f.w),roof=step(1.1,f.y),side=clamp(f.y,0.,1.);
 vec3 cold=mix(vec3(.086,.162,.205),vec3(.27,.419,.478),side)*(.79+.27*seed);
 vec3 warm=mix(vec3(.31,.37,.40),vec3(.875,.82,.706),side);
 vec3 c=mix(cold,warm,sun)*(.62+.48*f.z+.23*az*(f.z-.49));
 if(roof>.5){c=mix(vec3(.21,.36,.42)+.12*seed,vec3(.925,.893,.775)+seed*.055,sun);}
 else if(far<28.){
 vec2 uv=vec2((wp.x+wp.z)*232.+seed*357.,(wp.y-gain*f.x)*151.);
 float v=noise2(floor(uv));
 float rect=smoothstep(.10,.22,fract(uv.x))*(1.-smoothstep(.79,.9,fract(uv.x)))*smoothstep(.12,.34,fract(uv.y))*(1.-smoothstep(.63,.87,fract(uv.y)));
 float storey=noise2(vec2(seed*251.,floor(uv.y)));
 float light=step(.72+seed*.16,v*.65+.35*storey)*rect;
 float glass=step(.46,seed);
 float shine=pow(max(0.,1.-abs(side-.68)*2.8),3.);
 float crown=smoothstep(.965,.996,f.z);
 vec3 sky=mix(vec3(.027,.087,.16),vec3(.21,.48,.58),side);
 c=mix(c,sky*(.55+.65*f.z),glass*.65*(1.-.55*sun));
 c+=dusk*vec3(.62,.25,.09)*shine*(.1+.9*f.z)*(.45+.55*glass);
 c+=vec3(.048,.078,.107)*rect*glass;
 c+=crown*mix(vec3(.18,.29,.35),vec3(.89,.52,.17),step(.71,seed))*.57;
 c*=.77+.23*smoothstep(.0,.25,f.z);
 c+=mix(mix(vec3(1.,.62,.24),vec3(.55,.9,1.),step(.82,seed))*light*1.38,-vec3(.15)*rect,sun);
 c+=vec3(.05,.11,.14)*smoothstep(.96,1.,f.z);
 }
 gl_FragColor=vec4(haze(c),1.);}`})
const blocks=[]
function collect(){
 const a=unpack(BLOCK),r=new DataView(a.buffer),bins=new Map()
 for(let i=0;i<a.length;){
 let n=a[i],x=r.getInt32(i+2,true)*.001,z=r.getInt32(i+6,true)*.001,key=Math.floor(x/2)+','+Math.floor(z/2)
 if(!bins.has(key))bins.set(key,{x:Math.floor(x/2)*2+1,z:Math.floor(z/2)*2+1,items:[]})
 bins.get(key).items.push(i);i+=14+(n-1)*4}
 blocks.push(...bins.values())
 return function(batch){
 let pos=[],attrs=[],ix=[]
 for(const i of batch.items){
 let n=a[i],type=a[i+1],x=r.getInt32(i+2,true),z=r.getInt32(i+6,true),h=r.getUint16(i+10,true)*.0001,base=r.getUint16(i+12,true)*.0001
 let seed=(.01+((i*13)%211)/220)*(type?1:-1),ring=[new T.Vector2(x*.001,z*.001)]
 for(let j=0;j<n-1;j++)ring.push(new T.Vector2((x+r.getInt16(i+14+4*j,true))*.001,(z+r.getInt16(i+16+4*j,true))*.001))
 if(sites.some(([,a,b,,r])=>r&&Math.hypot(a-x*.001,b-z*.001)<r))continue
 let idx=pos.length/3,roof=base+h,bot=base-.009
 for(let p of ring){pos.push(p.x,roof,p.y);attrs.push(base,1.5,1,seed)}
 for(let face of T.ShapeUtils.triangulateShape(ring,[]))ix.push(idx+face[0],idx+face[1],idx+face[2])
 let sign=T.ShapeUtils.isClockWise(ring)?1:-1
 for(let j=0;j<ring.length;j++){
 let p=ring[j],q=ring[(j+1)%ring.length],dx=q.x-p.x,dz=q.y-p.y
 let br=.49+.47*sign*(.85*dz-.5*dx)/(Math.hypot(dx,dz)||1)
 let m=pos.length/3;pos.push(p.x,bot,p.y,q.x,bot,q.y,q.x,roof,q.y,p.x,roof,p.y)
 attrs.push(base,br,0,seed,base,br,0,seed,base,br,1,seed,base,br,1,seed)
 ix.push(m,m+1,m+2,m,m+2,m+3)
 }}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('facade',new T.Float32BufferAttribute(attrs,4));geo.setIndex(ix)
 let model=new T.Mesh(geo,buildingMat);batch.mesh=model;scene.add(model);dirty=1
 }}
let construct,loading=false
function visibility(){
 if(!R||!construct)return
 let next=null,near=1e5
 for(let b of blocks){
 let d=Math.hypot(b.x-view.x,b.z-view.z),show=build&&view.dist<37&&d<view.dist*.94+1.85
 if(b.mesh)b.mesh.visible=show
 else if(show&&d<near){near=d;next=b}}
 if(next&&!loading){
 loading=true;setTimeout(()=>{construct(next);loading=false;visibility()},12)
 }}
function project(x,z,y=0){
 if(planar)return [W/2+(x-view.x)*scale2D(),focusY()+(z-view.z)*scale2D()]
 let q=v3.set(x,alt(x,z)*exag+y,z).project(cam)
 return q.z<1&&q.z>-1?[(q.x+1)*W/2,(1-q.y)*H/2]:[-1e5,-1e5]
}
function setup(){
 const {angle:a,dist:d,pitch:b,x,z}=view,h=alt(x,z)*exag
 cam.position.set(x+d*Math.sin(a)*Math.cos(b),h+d*Math.sin(b),z+d*Math.cos(a)*Math.cos(b))
 if(R&&W<=820&&panel==='detail')cam.setViewOffset(W,H,0,H*.121,W,H);
 else if(cam.view?.enabled)cam.clearViewOffset()
 cam.near=Math.max(d*.002,.0008);cam.far=Math.max(d*3,65);cam.updateProjectionMatrix()
 cam.lookAt(x,h,z);cam.updateMatrixWorld()
 U.far.value=d;U.gain.value=exag;U.roads.value=+road;U.wet.value=+water;U.showLow.value=+unknown;U.density.value=mode==='hex'?1:0
 $('north').style.transform='rotate('+(-a)+'rad)'
}
function resize(){W=innerWidth;H=innerHeight;mobile=W<=820;dpr=Math.min(devicePixelRatio,1.65);cam.aspect=W/H
 if(R){R.setPixelRatio(Math.min(devicePixelRatio,1.4));R.setSize(W,H,false)}
 overlay.width=W*dpr;overlay.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);dirty=1}
