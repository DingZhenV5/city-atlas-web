// Outside lamp pairs and the two lowest lamps are an interpretive arrangement.
let nightWanted=true,nightMix=1,lightingFrame=0
const dim={value:1},burn={value:1},lampSet=new T.Group
halls.add(lampSet)
let lights=[],shapes=[],gilt=new T.MeshBasicMaterial({color:0xffc267}),darkSky=$('sky')
function fixture(x,y,z,r,row){
 lathe(y-r*1.1,[[0,r*.72],[r*.18,r*1.03],[r*.31,r*.87]],brass,x,z,8)
 cyl(y+r*.76,r*.19,r,brass,.52*r,x,z,8)
 cyl(y+r*.97,r*.39,r*.28,bronze,.16*r,x,z,6)
 for(let i=0;i<4;i++){
 let a=i*pi/2
 cyl(y-.82*r,r*1.66,.024,bronze,.021,x+.87*r*sin(a),z+.87*r*cos(a),4)
 }
 lights.push({x,y,z,r,row})
}
const bronze=0x65391a
for(let j=0;j<9;j++){
 for(let k=0;k<8;k++)for(let s of [-1,1]){
 let a=k*A,f=8.25-j*.42,x=s*f*.252,z=f+.99,y=(j*6.65+4.21)*78/74.1
 let X=x*cos(a)+z*sin(a),Z=z*cos(a)-x*sin(a)
 fixture(X,y,Z,.254,j);cyl(y+.26,1.47,.027,bronze,.028,X,Z,5)
 }
}
for(let x of [-3.52,3.52]){fixture(x,1.84,9.16,.31,0);cyl(.03,1.57,.092,brass,.055,x,9.16,8)}
let towerCount=lights.length
let frames=batch(earth);lampSet.add(frames)
for(let s of [-1,1])for(let z of [-62,-54,-23,67,73,100,108,113,129,134])
 lights.push({x:s*4.28,y:-.41,z,r:.37,row:-1})
for(let [z,w,d,top,bays] of [[145,24,11,6.6,5],[87,28.2,17.6,9.24,5],[42.62,53.1,36.23,11.108,9],[-38,22,16,9.24,3],[-78,31,15,8.58,5]]){
 for(let s of [-1,1])for(let k=0;k<bays;k++){
 let x=(k-(bays-1)/2)*(w-1.6)/bays,h=top-4.64,f=z+s*(d/2+.36)
 fixture(x,h,f,.34,-1)
 cyl(h+.35,1.47,.026,bronze,.023,x,f,5)
 }
}
lampSet.add(batch(earth))
let wick=new T.InstancedMesh(new T.SphereGeometry(1,10,7),gilt,lights.length)
let flareGeo=new T.InstancedBufferGeometry()
flareGeo.copy(new T.PlaneGeometry(1,1))
flareGeo.setAttribute('originLamp',new T.InstancedBufferAttribute(new Float32Array(lights.flatMap(o=>[o.x,o.y,o.z,o.r])),4))
flareGeo.setAttribute('levelLamp',new T.InstancedBufferAttribute(new Float32Array(lights.map(o=>o.row)),1))
flareGeo.instanceCount=lights.length
let flare=new T.Mesh(flareGeo,new T.ShaderMaterial({
 uniforms:{power:burn},transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`attribute vec4 originLamp;
 attribute float levelLamp;
 varying vec2 at;
 varying float intensity;
 uniform float power;
 void main(){
 vec4 q=modelViewMatrix*vec4(originLamp.xyz,1.);
 float r=originLamp.w;
 intensity=levelLamp<0.?power:smoothstep(0.,.19,power-levelLamp*.099);
 at=uv-.5;
 q.xy+=position.xy*r*clamp(-q.z*.085,8.,21.);q.z+=r*1.4;
 gl_Position=projectionMatrix*q;
 }`,
 fragmentShader:`varying vec2 at;varying float intensity;
 void main(){float d=length(at);float f=(exp(-d*8.)*.62+exp(-d*23.)+.68*exp(-d*d*680.))*(1.-smoothstep(.3,.5,d));
 gl_FragColor=vec4(1.,.44,.12,f*intensity);}`
}))
wick.frustumCulled=flare.frustumCulled=false
lampSet.add(wick,flare)
let lastGlow=-1
function flame(power){
 burn.value=power
 if(lastGlow===power)return
 lastGlow=power
 lights.forEach(({x,y,z,r,row},i)=>{
 let glow=row<0?power:ease((power-row*.099)/.19)
 mover.position.set(x,y,z);mover.rotation.set(0,0,0)
 mover.scale.set(r*.84,r*1.05,r*.84);mover.updateMatrix();wick.setMatrixAt(i,mover.matrix)
 wick.setColorAt(i,new T.Color(0x473323).lerp(new T.Color(0xfff7cd),glow))
 })
 wick.instanceMatrix.needsUpdate=true;wick.instanceColor.needsUpdate=true
}
function decorate(m,kind){
 m.customProgramCacheKey=()=>kind
 m.onBeforeCompile=shader=>{
 shader.uniforms.lightTime=burn
 shader.uniforms.nightTime=dim
 shader.vertexShader='varying vec3 worldAt;\n'+shader.vertexShader.replace('#include <project_vertex>',`
 vec4 localAt=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 localAt=instanceMatrix*localAt;
 #endif
 worldAt=(modelMatrix*localAt).xyz;
 #include <project_vertex>`)
 let source=kind==='tower'?`
 float level=clamp(floor(worldAt.y/7.),0.,8.);
 float intensity=smoothstep(0.,.19,lightTime-level*.099);
 float a=mod(atan(worldAt.x,worldAt.z)+.39269908,.78539816)-.39269908;
 float radius=length(worldAt.xz);
 float f=8.25-level*.42;
 vec3 local=vec3(abs(sin(a)*radius),worldAt.y-level*7.0,cos(a)*radius);
 vec3 delta=local-vec3(f*.252,4.43,f+.99);
 float pool=4.4/(1.+dot(delta,delta)*1.7);
 float portal=(1.-smoothstep(.61,.81,local.x))*(1.-smoothstep(2.75,3.7,local.y)) * smoothstep(.42,.63,local.y);
 outgoingLight+=intensity*(diffuseColor.rgb*vec3(1.,.41,.076)*(pool+.089)+vec3(.7,.19,.02)*portal*.63);
 `:kind==='temple'?`
 float windowMask=1.-smoothstep(.002,.033,distance(vColor.rgb,vec3(.445,.262,.102)));
 outgoingLight+=vec3(1.,.344,.064)*lightTime*windowMask*(.46+.18*cos(worldAt.x*1.6));
 outgoingLight+=vec3(.68,.19,.055)*lightTime*.29*diffuseColor.rgb;
 `:`
 if(worldAt.y<.21){
 vec2 dx=vec2(abs(worldAt.x)-4.28,worldAt.z);
 float lampZ=min(min(abs(dx.y-100.),abs(dx.y-108.)),min(abs(dx.y-113.),abs(dx.y-129.)));
 lampZ=min(lampZ,min(abs(dx.y-134.),min(abs(dx.y-67.),abs(dx.y-73.))));
 float dist2=dx.x*dx.x+lampZ*lampZ;
 outgoingLight+=vec3(1.,.40,.085)*lightTime*diffuseColor.rgb*(2.6/(3.+dist2)+.95*exp(-abs(length(worldAt.xz)-10.)*.23));
 if(worldAt.y< -2.41 && worldAt.y> -2.68){
 vec2 p=worldAt.xz*vec2(.81,1.72);
 p.x+=step(1.,mod(floor(p.y),2.))*.5;
 vec2 e=abs(fract(p)-.5);
 float grit=fract(sin(dot(floor(p),vec2(37.,78.)))*4381.);
 float joint=1.-smoothstep(.005,.023,.5-max(e.x,e.y));
 outgoingLight*=.87+.13*grit-.31*joint*(1.-smoothstep(23.,88.,distance(cameraPosition,worldAt)));
 }
 }`
 shader.fragmentShader='varying vec3 worldAt;uniform float lightTime;uniform float nightTime;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',source+'\n#include <opaque_fragment>')
 }
}
decorate(ceramic,'tower');decorate(templeMat,'temple');decorate(earth,'ground')
function skyArt(){
 let c=darkSky.getContext('2d')
 let g=c.createLinearGradient(0,0,0,900)
 ;[[0,'#050d23'],[.45,'#142d50'],[.72,'#48546b'],[1,'#18212d']].forEach(([t,x])=>g.addColorStop(t,x))
 c.fillStyle=g;c.fillRect(0,0,1800,900)
 for(let i=0;i<670;i++){let x=rng()*1800,y=rng()*610,r=rng()*1.28
 c.fillStyle='rgba(247,242,217,'+rng()*.83+')';c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()}
 for(let i=0;i<3;i++){
 c.beginPath();c.moveTo(0,900)
 for(let x=0;x<=1800;x+=3)c.lineTo(x,603+i*76+32*sin(i*3+x*.012)+29*cos(x*.005)+9*sin(x*.024)+rng()*4)
 c.lineTo(1800,900);c.fillStyle=['#283b54','#192d45','#102135'][i];c.fill()
 }
}
skyArt()
const originalFog=col(0xe7d5b8),nightFog=col(0x142b4c)
function evening(enabled,inside){
 let f=enabled?nightMix:0
 dim.value=f;lampSet.visible=enabled
 flame(f)
 darkSky.style.opacity=f
 document.querySelector('main').style.setProperty('--moon',f)
 scene.fog.color.copy(originalFog).lerp(nightFog,f)
 sun.color.copy(col(0xffe0a8)).lerp(col(0x829fdb),f);sun.intensity=2.45-1.81*f
 rim.color.copy(col(0xffc783)).lerp(col(0x95c6ff),f);rim.intensity=2.3-1.35*f
 fill.color.copy(col(0xfffaff)).lerp(col(0x819bdd),f)
 fill.groundColor.copy(col(0xc7a58c)).lerp(col(0x44375a),f)
 fill.intensity=1.73-1.12*f
 for(let m of [ceramic,templeMat])m.envMapIntensity=.63-.57*f
 old.peak.material.envMapIntensity=.56-.38*f
 earth.envMapIntensity=1-.94*f
 $('dusk').textContent=nightWanted&&enabled?'☀ 日景':'☾ 燃灯'
 $('relight').hidden=!enabled||!nightWanted
 if(inside)scene.fog.density=f>.3?.006:.004
}
function changeTime(want,replay=false){
 cancelAnimationFrame(lightingFrame)
 nightWanted=want
 let start=performance.now(),from=replay?0:nightMix
 let animate=ms=>{
 let v=clamp((ms-start)/(replay?4500:1300))
 nightMix=from+(Number(want)-from)*ease(v);draw()
 if(v<1)lightingFrame=requestAnimationFrame(animate)
 }
 lightingFrame=requestAnimationFrame(animate)
}
// In the walk-through, sky directions stay fixed as the viewer turns.
const dome=new T.Mesh(new T.SphereGeometry(640,40,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 uniforms:{night:dim},
 vertexShader:`varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 ray;
 uniform float night;
 float hash(vec3 c){return fract(sin(dot(c,vec3(21.21,35.32,61.75)))*1257.4);}
 void main(){
 vec3 p=normalize(ray);
 float y=max(0.,p.y);
 vec3 evening=mix(vec3(.32,.36,.44),vec3(.027,.061,.138),smoothstep(0.,.71,y));
 vec3 morning=mix(vec3(.98,.867,.677),vec3(.21,.44,.61),smoothstep(0.,.8,y));
 vec3 grid=p*160.;
 float star=step(.985,hash(floor(grid)))*(1.-smoothstep(.018,.145,length(fract(grid)-.5)));
 vec3 base=mix(morning,evening,night)+night*star*.76;
 float r=distance(p,normalize(vec3(-.72,.64,-.44)));
 base+=vec3(1.,.89,.61)*(.19*exp(-r*12.)+.82*(1.-smoothstep(.041,.043,r)));
 gl_FragColor=vec4(base,1.);
 }`
}))
dome.renderOrder=-20;scene.add(dome)
