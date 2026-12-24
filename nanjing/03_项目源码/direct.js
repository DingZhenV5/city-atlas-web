// Local axes in metres. Keep the map's depth buffer and projection.
function siteAt(i){
 const cache=siteAt.cache??=[]
 return cache[i]??=i?mountSite(i===2):riverSite()
}
function focusSite(id){
 if(!R||planar||mode!=='poi'||lab.mode)return false
 if(id==="P010"){baoPose();return true}
 const i=({P007:0,P008:0,P023:0,P009:1,P090:1,P002:2,P169:2})[id]
 if(id==='P011'){go({x:1.34,z:-3.84,pitch:1.05,angle:-.25,dist:5.8},980);return true}
 if(id==='P003'){go({x:5.8,z:-2.24,dist:2.42,pitch:.68,angle:0},1100);return true}
 if(i===undefined)return false
 const {theta,ox,oz,base}=siteAt(i),c=Math.cos(theta),s=Math.sin(theta)
 const [u,v,h,d,b,a]=i===0?[53,-12,4,.097,.405,-1.15]:i===2?[0,16,12,.151,.38,.37]:id==='P090'?[0,238,-51,.122,.36,0]:[0,22,6,.155,.36,.13]
 const x=(ox+c*u+s*v)/1000,z=(oz+c*v-s*u)/1000
 go({x,z,angle:theta+a,pitch:b,dist:d*(mobile?1.38:1),lift:(base+h)/1000-(i?(base+siteAt(i).ground(u,v))/1000:alt(x,z)*exag)},1150)
 return true
}
function renderSites(t){
 const masks=U.sites.value,active=[]
 for(let i=0;i<3;i++){
 const mask=masks[i];mask.set(0,0,0,0)
 if(!build||mode!=='poi'||lab.mode||exag!==1||view.dist>(i?3.8:2.1))continue
 if(Math.hypot(view.x-[.44,6.44,5.15][i],view.z-[2.04,-2.71,-2.29][i])>view.dist*1.65+(i?.86:.38))continue
 const site=siteAt(i),{theta,ox,oz}=site
 mask.set(ox,oz,Math.cos(theta),-Math.sin(theta))
 active.push(site)
 }
 R.render(scene,cam)
 for(const site of active){
 const {sc,theta,ox,oz,base}=site,c=site.camera??=cam.clone()
 const inv=site.inv??=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-theta)
 c.copy(cam);c.position.multiplyScalar(1000).sub(new T.Vector3(ox,base,oz)).applyQuaternion(inv)
 c.quaternion.premultiply(inv);c.near*=1000;c.far*=1000;c.updateProjectionMatrix();c.updateMatrixWorld()
 site.prepare(c,t)
 R.autoClear=false
 try{R.render(sc,c)}finally{R.autoClear=true}
 }
}
function siteHeight(x,z){
 const raw=alt(x,z)*exag
 if(planar||!build||lab.mode||mode!=='poi'||exag!==1||view.dist>1)return raw
 for(let i=1;i<=2;i++){
 if(Math.hypot(x-(i===1?6.44:5.15),z-(i===1?-2.71:-2.29))>.82)continue
 const {theta,ground,ox,oz,base}=siteAt(i),a=x*1000-ox,b=z*1000-oz,c=Math.cos(theta),s=Math.sin(theta),u=c*a-s*b,v=s*a+c*b
 const w=clamp(Math.min(225-Math.abs(u),v+235,618-v)/70,0,1)*clamp((1-view.dist)/.45,0,1)
 if(w)return mix(raw,(base+ground(u,v))/1000,w)
 }
 return raw
}
