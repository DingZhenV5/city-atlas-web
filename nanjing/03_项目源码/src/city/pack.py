import base64,pathlib,json
P=pathlib.Path
def code(n):return P(n).read_text()
def enc(n):return base64.b64encode(P(n).read_bytes()).decode()
def make(pre=False):
 assets='const DATA='+code('city.json')+', DEM="'+enc('ground.bin')+'",BLOCK="'+enc('blocks.bin')+'",TILES='+json.dumps(['data:image/webp;base64,'+enc(n+'.webp')for n in ['all','core']])+';'
 js=assets+'const TEMPLE="'+enc('temple.html')+'";'+code('../../src/city/engine.js')+'\n/*'+code('../../src/city/D3-LICENSE.txt')+'*/\n'+code('../../src/city/d3.min.js')+';\n'+code('../../src/city/app.js').replace('/*EXPLORE*/',code('../../src/city/explore.js').replace('WALK_DATA',code('../../src/city/walk.json')).replace('TOWER_BINARY',enc('../../src/city/tower.glb')))+'\n'+code('../../src/city/stats.js')+'\n'+code('../../src/city/atlas.js')
 html=code('../../src/city/index.in').replace('</style>',code('../../src/city/stats.css')+code('../../src/city/atlas.css')+code('../../src/city/explore.css')+'</style>').replace('@@PDF@@',enc('Copernicus.pdf')).replace('/*THREE*/',code('three.min.js')).replace('/*APP*/',js).replace('@@NOTICE@@',code('NOTICE.txt')).replace('@@LICENSE@@',code('THREE-LICENSE.txt'))
 P('../金陵四景·城境.html').write_text(html)
make()
