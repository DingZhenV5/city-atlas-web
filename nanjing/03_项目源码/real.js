const naturalSwitch=$('naturalSwitch')
function realisticNJ(){
 U.naturalNJ.value=+(naturalSwitch.checked&&!lab.mode&&mode==='poi'&&U.trial.value<1.5&&!inspectGround)
 njSky.visible=!!U.naturalNJ.value&&view.pitch<.40
}
naturalSwitch.onchange=()=>{stamp=lastDepth='';dirty=1}
$('riverLens').onclick=()=>{
 stop();close();markersNJ();selected=null;mode='poi';slot=-1;build=true;inspectGround=false
 focusModel=true;$('newGeo').checked=true;cbSet(1);naturalSwitch.checked=true
 hour=17.12;update()
 go({x:-.145,z:-2.62,lift:.135,dist:2.48,pitch:.145,angle:2.17},980)
}
$('roofLens').onclick=()=>{
 stop();close();markersNJ();selected=null;mode='poi';slot=-1;build=true;inspectGround=false
 focusModel=true;$('newGeo').checked=true;cbSet(1);naturalSwitch.checked=true
 hour=15.1;update()
 go({x:.095,z:-.26,lift:.068,dist:1.06,pitch:.40,angle:-.48},980)
}
