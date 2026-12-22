from base import *
import subprocess
def convert(l):return json.loads(subprocess.check_output(['node','convert.cjs'],input=json.dumps(l).encode()))
bfile=Path('区界.geojson')
polys={}
for f in json.load(open(bfile))['features']:
 g=f['geometry']
 polys[f['properties']['names']['primary']]=[g['coordinates']] if g['type']=='Polygon' else g['coordinates']
def ring(x,y,r):
 z=False
 for p,q in zip(r,r[1:]):
  if (p[1]>y)!=(q[1]>y) and x<p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]):z=not z
 return z
def where(x,y):
 return next((k for k,v in polys.items()for p in v if ring(x,y,p[0])and not any(ring(x,y,h)for h in p[1:])),'')
P={}
for k,a in spots.items():
 if a['经度']:
  assert a['坐标系']=='BD09'
  P[k]=[a['经度'],a['纬度'],'BD09',a['网址'],'携程景点卡片',a['地址或区']]
 else:
  q=next((q for q in load('spot') if q['k']==k and q['name']==a['名称']and q['addr'].startswith('南京市')and len(q['lon'])>=9),None)
  if not q:continue
  assert (q['id']==a['平台ID'] if a['平台ID'] else a['地址或区'] and a['地址或区'][:4]in q['addr']),k
  P[k]=[q['lon'],q['lat'],'GCJ-02',q['url'],'高德同ID'if a['平台ID']else '高德全名与原地址线索',q['addr']]
if __name__=='__main__':
 from select2 import selected
 d={**P,**{k:[v['经度'],v['纬度'],'GCJ-02'] for k,v in selected.items()}}
 for k,(g,h,x,y,r)in zip(d,convert([q[:3]for q in d.values()])):
  w=where(x,y)
  if not w or (k in food and (food[k]['地址区县']or food[k]['区县候选']) not in ('',w))or k=='P010':print(k,(food.get(k)or spots.get(k))['名称'],w,(food.get(k)or {}).get('地址区县'),g,h,r)
