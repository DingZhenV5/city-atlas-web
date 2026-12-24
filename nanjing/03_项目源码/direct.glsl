uniform vec4 sites[3];
vec2 siteLocal(vec2 p,vec4 q){
 vec2 d=p*1000.-q.xy;
 return vec2(dot(d,q.zw),dot(d,vec2(-q.w,q.z)));
}
float siteBorder(vec2 p){return length((p-vec2(0.,185.))/vec2(270.,468.))+.034*sin(p.x*.052+p.y*.04)+.019*cos(p.y*.085);}
bool inSite(vec2 p){
 if(sites[0].x>0. && all(lessThan(abs(siteLocal(p,sites[0])-vec2(49.,0.)), vec2(180.9,89.9))))return true;
 for(int i=1;i<3;i++)if(sites[i].x>0. && siteBorder(siteLocal(p,sites[i]))<.89)return true;
 return false;
}
