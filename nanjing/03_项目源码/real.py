from pathlib import Path as P
def change(text,x,y):
 assert x in text,x
 return text.replace(x,y,1)
def adapt(e,a):
 e=change(e,'richNJ:{value:1}','cityLOD:{value:0},naturalNJ:{value:1},richNJ:{value:1}')
 e=change(e,'uniform float richNJ;', 'uniform float cityLOD;uniform float naturalNJ;uniform float richNJ;')
 e=change(e,'let demand=new Set()', 'Object.assign(indexLOD,'+P('urban.json').read_text()+')\nlet demand=new Set()')
 e=change(e,'let key=[x.toFixed','const urban=level===1&&U.naturalNJ.value>.5&&d<23&&Math.max(Math.abs(x),Math.abs(z))<16;U.cityLOD.value=+urban;let key=[urban,U.naturalNJ.value,x.toFixed')
 e=change(e,'if(build&&level===2)',"""if(build&&urban){
   for(const id in indexLOD)if(id[0]==='u'){
    const [u,v]=id.slice(1).split('_').map(Number),r=Math.hypot((u+.5)*6-x,(v+.5)*6-z)
    if(r<Math.min(20,d*1.26+4))want.push([id,r])
   }
  }else if(build&&level===2)""")
 e=change(e,"lodTitle=build?", "lodTitle=urban&&build?'主城重点建筑':build?")
 e=change(e,"const msg=U.satellite.value&&level","const msg=urban&&build?lodTitle+' · '+shown.toLocaleString()+' 栋':U.satellite.value&&level")
 e=change(e,'if((satellite>.5&&far>=8.&&trial<1.5)','if((satellite>.5&&far>=8.&&trial<1.5&&(cityLOD<.5))')
 e=change(e,'view.dist>=7.9','view.dist>=(U.naturalNJ.value&&!mobile?18:7.9)')
 e=change(e,'if(nice>.5&&trial>.5','if(naturalNJ<.5&&nice>.5&&trial>.5')
 e=change(e,' gl_FragColor=vec4(haze(c),1.);}',P('surface.glsl').read_text()+' gl_FragColor=vec4(haze(c),1.);}')
 e=change(e,' if(detailOn>.5',P('light.glsl').read_text()+' if(detailOn>.5')
 e=change(e,' vec3 shade=mix(c*',''' if(naturalNJ>.5){
  float km=distance(cameraPosition,wp);
  mist=.075*min(km,1.)+.41*smoothstep(.88,2.2,depth)+.54*smoothstep(1.38,3.1,depth)+.17*smoothstep(2.,16.,km);
  fog=mix(vec3(.065,.12,.195),vec3(.73,.836,.89),sun);
  fog+=dusk*vec3(.24,.084,-.013)*(.42+.58*glow);
  c=mix(c,c*vec3(.89,.98,1.05),.51);
 }
 vec3 shade=mix(c*''')
 a=change(a,'setup()\n if(R){environment()', 'setup();realisticNJ()\n if(R){environment()')
 a=change(a,'<section hidden><h2>实拍立面</h2>', '''<section hidden><div class="shotNJ"><button id="riverLens">湖畔远眺</button><button id="roofLens">新街口</button><label><input type="checkbox" checked id="naturalSwitch">写实</label></div><h2>实拍立面</h2>''')
 a=change(a,'to.pitch=clamp(to.pitch,.31','to.pitch=clamp(to.pitch,next.lift?.11:.31')
 a=change(a,"'地标光影 ＋'","'写实镜头 ＋'").replace('地标光影 ＋','写实镜头 ＋')
 a=change(a,"cbSet(1)\nstart()",P('sky.js').read_text()+P('real.js').read_text()+"\ncbSet(1)\nstart()")
 a=a.replace('dy*.006,.31','dy*.006,U.naturalNJ.value?.12:.31')
 e=change(e,'return mix(mix(vec3(.08,.19,.24)', 'if(naturalNJ>.5)return mix(fog,shade,edge);return mix(mix(vec3(.08,.19,.24)')
 return e,a
