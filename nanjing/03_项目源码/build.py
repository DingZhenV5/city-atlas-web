import base64
import os,sys,subprocess,shutil
from pathlib import Path as P
root=P(__file__).resolve().parent
g=root/'src/city'
pub=root/'dist/jinling'
pub.mkdir(parents=True,exist_ok=True)
for k in ['all.webp','core.webp','ground.bin','blocks.bin','city.json','three.min.js','THREE-LICENSE.txt','NOTICE.txt','Copernicus.pdf']:
 shutil.copyfile(root/'jinling'/k,pub/k)
subprocess.run([sys.executable,'build.py'],cwd=root/'src/temple',check=True)
def read(n):
 text=(g/n).read_text()
 if n=='explore.js':return text.replace('WALK_DATA',read('walk.json')).replace('TOWER_BINARY',base64.b64encode((g/'tower.glb').read_bytes()).decode())
 if n=='index.in':return text.replace('</style>',read('stats.css')+read('atlas.css')+read('explore.css')+'</style>')
 if n=='app.js':return '/*'+read('D3-LICENSE.txt')+'*/\n'+read('d3.min.js')+';\n'+text.replace('/*EXPLORE*/',read('explore.js'))+'\n'+read('stats.js')+'\n'+read('atlas.js')
 return text
html=read('index.in').replace('data:application/pdf;base64,@@PDF@@','./Copernicus.pdf').replace('@@NOTICE@@',(pub/'NOTICE.txt').read_text()).replace('@@LICENSE@@',(pub/'THREE-LICENSE.txt').read_text()).replace('<script>/*THREE*/</script><script>/*APP*/</script>','<script src="./three.min.js"></script><script src="./map.js?v=nj397grove"></script>').replace('</head>','<link rel="preload" as="image" href="./all.webp"><link rel="preload" as="image" href="./core.webp"><link rel="icon" href="data:,"></head>')
(pub/'index.html').write_text(html)
js="""async function loadFile(file){
 const r=await fetch(file)
 if(!r.ok)throw Error(file+' '+r.status)
 return file.endsWith('.json')?r.json():r.arrayBuffer()
}
async function init(){
 const [DATA,DEM,BLOCK]=await Promise.all(['city.json','ground.bin','blocks.bin'].map(loadFile))
 const TILES=['all.webp','core.webp']
"""+read('engine.js').replace('unpack(DEM).buffer','DEM').replace('unpack(BLOCK)','new Uint8Array(BLOCK)')+read('app.js').replace("$('inside').srcdoc=new TextDecoder().decode(unpack(TEMPLE))","$('inside').src='./temple.html'").replace("$('inside').removeAttribute('srcdoc')","$('inside').src='about:blank'").replace('场景未能加载，请尝试用新版 Chrome 打开','场景加载失败，请检查网络后刷新')+"""
}
init().catch(e=>{document.getElementById('loading').textContent='地图下载失败，请检查网络后刷新';console.error(e)})
"""
(pub/'map.js').write_text(js)
subprocess.run([sys.executable,str(g/'pack.py')],cwd=pub,check=True)
offline=root.parent/'02_网页与录屏'
for folder in (pub,pub.parent):
 shutil.copytree(offline/'tiles',folder/'tiles',dirs_exist_ok=True)
 shutil.copy2(offline/'照片与许可.html',folder)
print('已输出至', pub.parent)
