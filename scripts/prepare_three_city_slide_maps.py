#!/usr/bin/env python3
"""生成三城行政区界及可编辑点位的演示文稿布局坐标。"""
import json,math
from pathlib import Path
from shapely.geometry import shape, mapping
ROOT=Path(__file__).resolve().parent.parent
out=ROOT/'three_city_results';out.mkdir(exist_ok=True)
configs=[('hangzhou','geo/330100.json','handoff/hangzhou/hangzhou_poi.json',None),('nanjing','handoff/nanjing/public_sources/nanjing_districts_wgs84.geojson','handoff/nanjing/public_sources/nanjing_poi.json',None),('xuzhou','geo/320300.json','handoff/xuzhou/xuzhou_poi.json',{'泉山区','云龙区','鼓楼区','铜山区','贾汪区'})]
for key,geo_path,data_path,districts in configs:
 geo=json.loads((ROOT/geo_path).read_text());doc=json.loads((ROOT/data_path).read_text())
 def name(f):
  p=f.get('properties',{});return p.get('name') or p.get('names',{}).get('primary')
 fs=[f for f in geo['features'] if districts is None or name(f) in districts]
 # 报告地图使用原始边界；幻灯片只为可读性和性能简化边界，点位不简化。
 fs=[{**f,'geometry':mapping(shape(f['geometry']).simplify(0.001,preserve_topology=True))} for f in fs]
 def rings(f):
  g=f['geometry'];polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
  return [ring for poly in polys for ring in poly[:1]]
 lat=sum(r['latitude'] for r in doc['records'])/len(doc['records']);cos=math.cos(math.radians(lat))
 pts=[(x*cos,y) for f in fs for ring in rings(f) for x,y,*_ in ring]
 xmin,xmax=min(x for x,y in pts),max(x for x,y in pts);ymin,ymax=min(y for x,y in pts),max(y for x,y in pts)
 W,H=350,390;scale=min((W-24)/(xmax-xmin),(H-24)/(ymax-ymin));ox=(W-(xmax-xmin)*scale)/2;oy=(H-(ymax-ymin)*scale)/2
 def xy(lon,lat):return (round(ox+(lon*cos-xmin)*scale,2),round(H-oy-(lat-ymin)*scale,2))
 paths=[]
 for f in fs:
  for ring in rings(f):
   p=[xy(x,y) for x,y,*_ in ring];paths.append('M'+' '.join(f'{x},{y}' if i==0 else f'L{x},{y}' for i,(x,y) in enumerate(p))+' Z')
 svg='<svg xmlns="http://www.w3.org/2000/svg" width="350" height="390" viewBox="0 0 350 390">'+''.join('<path d="'+p+'" fill="#F1EEE7" stroke="#AEBEC0" stroke-width="0.65"/>' for p in paths)+'</svg>'
 (out/f'{key}_boundary.svg').write_text(svg,encoding='utf-8')
 markers=[{'type':r['resource_type'],'x':xy(r['longitude'],r['latitude'])[0],'y':xy(r['longitude'],r['latitude'])[1]} for r in doc['records'] if r.get('longitude') is not None and r.get('latitude') is not None]
 (out/f'{key}_markers.json').write_text(json.dumps(markers,ensure_ascii=False),encoding='utf-8');print(key,len(markers))
