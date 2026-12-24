 float lakeAtten=0.;
 if(naturalNJ>.5 && wet>.5 && far<14. && uv.x>0. && uv.x<3.2 && uv.y> -5.5 && uv.y< -2.3){
  vec2 pk=(uv-vec2(0.,-5.5))/3.2;
  vec4 zone=texture2D(xuanLake,pk);
  if(zone.a>.001){
   float wetP=zone.r;
   float rough=texture2D(stoneD,uv*45.).r;
   float detail=texture2D(stoneD,uv*9.).g;
   vec3 v=normalize(cameraPosition-wp);
   float wave=texture2D(stoneD,uv*vec2(31.,135.)+tm*.004).r;
   vec3 normalLake=normalize(vec3(.09*(rough-.5),1.,.09*(wave-.5)));
   float sheen=pow(max(dot(reflect(-v,normalLake),dayDir),0.),135.);
   vec3 blue=mix(vec3(.027,.113,.156),vec3(.106,.372,.403),sun);
   float shallows=1.-texture2D(xuanLake,pk,4.).g;
   blue+=vec3(.09,.17,.112)*shallows*sun;
   blue+=vec3(.023,.047,.04)*(sin(uv.x*9.+uv.y*15.+3.*detail+1.8*sin(uv.x*11.))*.21+rough-.5)*sun;
   blue+=vec3(.08,.18,.135)*(1.-zone.g)*.55;
   blue+=vec3(.52,.52,.51)*pow(1.-max(v.y,0.),3.)*sun;
   blue+=vec3(.67,.79,.78)*pow(max(0.,wave-.38),3.)*.53;
   blue+=((wave-.48)*.094+(detail-.5)*.08)*(.4+.6*sun);
   blue+=vec3(1.,.82,.52)*sheen*sun;
   vec3 land=mix(vec3(.045,.11,.118),vec3(.28,.46,.266),sun)*(.71+.49*rough+.19*detail);
   land=mix(land,c,.27);
   vec3 lakeColor=mix(land,blue,wetP);
   lakeColor=mix(lakeColor,mix(vec3(.54,.38,.20),vec3(.84,.77,.61),sun),zone.b*.98*roads);
   lakeAtten=zone.a*wetP;
   c=mix(c,lakeColor,zone.a*(1.-smoothstep(10.,14.,far)));
  }
 }
