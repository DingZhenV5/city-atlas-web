 if(naturalNJ>.5 && study<.5 && far<27.){
  float lum=dot(c,vec3(.23,.65,.12));
  c=mix(vec3(lum),c,.83)*vec3(.94,1.,1.02);
  c+=vec3(-.028,.032,.024)*green*sun;
  if(far<3.5){
   vec2 pNJ=uv*1000.;
   float detail=texture2D(stoneD,pNJ/13.).r-.5;
   float pathNJ=smoothstep(.32,.84,data.b)*roads*(1.-w);
   float fadeNJ=1.-smoothstep(1.2,3.5,far);
   c=mix(c,vec3(.29,.313,.32)+detail*.16,pathNJ*fadeNJ*sun*.82);
   c+=detail*.12*fadeNJ*(1.-w)*sun;
  }
  float lake=smoothstep(.27,.80,data.g)*wet;
  if(lake>.0){
   vec2 meter=uv*1000.;
   float freq=sin(dot(meter,vec2(.35,.71))+tm*.62+sin(meter.y*.42)*2.3+sin(meter.x*.15)*3.1);
   float r1=texture2D(stoneD,uv*vec2(37.,106.)+tm*.003).r;
   float r2=texture2D(stoneD,uv*vec2(7.,32.)-tm*.004).r;
   vec3 eyeNJ=normalize(cameraPosition-wp);
   float fres=pow(1.-clamp(eyeNJ.y,0.,1.),3.);
   vec3 normalNJ=normalize(vec3(.048*(r2-.42),1.,.06*(r1-.43)+.014*freq));
   float glint=pow(max(dot(reflect(-eyeNJ,normalNJ),dayDir),0.),122.);
   vec3 deep=mix(vec3(.032,.123,.178),vec3(.135,.355,.394),sun);
   vec3 skyNJ=mix(vec3(.10,.16,.23),vec3(.70,.83,.87),sun);
   skyNJ=mix(skyNJ,vec3(1.,.68,.37),dusk*.58);
   vec3 waterNJ=mix(deep,skyNJ,.09+.84*fres)+(.21*r1+.18*r2-.19)*(.46+.56*sun);
   waterNJ+=vec3(1.,.85,.54)*glint*(.39+.78*r1)*sun;
   waterNJ+=max(0.,freq)*.028*(1.-smoothstep(.4,4.,far));
   c=mix(c,waterNJ,lake*.86*(1.-smoothstep(19.,27.,far)));
  }
 }
