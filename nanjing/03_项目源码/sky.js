const njSky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{sun:U.sun,dusk:U.dusk,dayDir:U.dayDir},depthTest:false,depthWrite:false,
 vertexShader:`varying vec3 rayNJ;
 void main(){
 rayNJ=vec3(position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.)*mat3(viewMatrix);
 gl_Position=vec4(position.xy,1.,1.);}`,
 fragmentShader:`uniform float sun,dusk;uniform vec3 dayDir;varying vec3 rayNJ;
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.13,78.25)))*4523.7);}
 float noiseSky(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){
 vec3 d=normalize(rayNJ);
 float h=max(d.y,0.);
 float glow=pow(max(0.,dot(d,normalize(vec3(.79,-.09,-.57)))),9.);
 vec3 horizon=mix(vec3(.065,.12,.195),vec3(.73,.836,.89),sun)+dusk*vec3(.24,.084,-.013)*(.42+.58*glow);
 vec3 sky=mix(horizon,mix(vec3(.012,.026,.076),vec3(.23,.51,.74),sun),1.-exp(-5.8*h));
 vec2 uv=d.xz/(h+.055)*vec2(1.4,2.3);
 float cloud=noiseSky(uv)*.55+noiseSky(uv*2.02)*.26+noiseSky(uv*4.4)*.13+noiseSky(uv*9.)*.06;
 sky=mix(sky,vec3(.99,.976,.94),smoothstep(.44,.79,cloud)*smoothstep(-.025,.095,h)*sun*.72);
 float a=max(dot(dayDir,d),0.);
 sky+=vec3(1.,.72,.41)*sun*(.24*pow(a,16.)+.39*pow(a,190.)+smoothstep(.99995,.99998,a)) *smoothstep(.0,.05,h);
 gl_FragColor=vec4(sky,1.);}`
}))
njSky.renderOrder=-1000;njSky.frustumCulled=false;scene.add(njSky)
