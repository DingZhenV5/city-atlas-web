"""Build the isolated Hangzhou chapter. Usage: python scripts/hz_chapter.py <audit folder>"""
from pathlib import Path
import json,sys
d=Path(sys.argv[1])
out=Path(__file__).resolve().parents[1]/'data'
doc=json.loads((d/'hangzhou_poi.json').read_bytes())
r=json.loads((d/'inputs/routes.json').read_bytes())
doc['records']=[x for x in doc['records'] if x['id']!='hz:food-amap-b0kra76qrs']
doc['study_scope']='杭州13区县，游玩211处、美食244家。按地点ID计数。'
ids={x['id'] for x in doc['records']}
assert len(ids)==455 and len(r)==42
routes=[]
for x in r:
    row={k:x[k] for k in ('id','order','name','type','duration','distance','region','difficulty','path','summary')}
    row['stops']=['hz:'+k for k in x['stops']]
    assert set(row['stops'])<=ids
    routes.append(row)
(out/'hz_chapter.js').write_text('window.HZ_BOOK='+json.dumps(dict(doc=doc,routes=routes),ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
