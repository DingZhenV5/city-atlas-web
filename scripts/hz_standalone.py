"""Write the standalone HTML after the data build. The map tiles are optional."""
from pathlib import Path
import sys,json,re
from build_data import load_geo
root=Path(__file__).resolve().parents[1]
read=lambda p:(root/p).read_text(encoding='utf-8-sig')
def script(s):
    return '<script>'+re.sub(r'</script',r'<\\/script',s,flags=re.I)+'</script>'
meta='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>杭州 · 山水与烟火</title>'
css='<style>'+'\n'.join(read(p) for p in ['lib/leaflet.css','css/style.css','css/hz.css'])+'</style>'
body='<body><main><section id="hz" class="view on"></section></main>'
boot="window.ATLAS={cities:[{key:'hangzhou',city:'杭州',records:HZ_BOOK.doc.records,geo:"+json.dumps(load_geo(330100),ensure_ascii=False,separators=(',',':'))+"}]};"
js=''.join(script(read(p)) for p in ['lib/d3.min.js','lib/leaflet.js','data/hz_chapter.js'])+script(boot)+script(read('js/core.js'))+script(read('js/hz.js'))+script('openHangzhou()')
Path(sys.argv[1]).write_text(meta+css+body+js+'</body></html>',encoding='utf8')
