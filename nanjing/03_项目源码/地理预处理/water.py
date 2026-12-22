import osmium as os,shapely as s,json,collections
wkb=os.geom.WKBFactory()
box=s.box(118.29,31.18,119.32,32.7)
objs=[];bad=0
for o in os.FileProcessor('../街区研究/raw/jiangsu-261216.osm.pbf').with_locations().with_areas(os.filter.KeyFilter('natural','waterway','leisure','landuse')).with_filter(os.filter.KeyFilter('natural','waterway','leisure','landuse','bridge')):
 if o.is_node():continue
 t=o.tags;kind=''
 if o.is_area():
  if t.get('natural')=='water'or t.get('waterway')=='riverbank' or t.get('landuse')=='reservoir':kind='water'
  elif t.get('natural')in ('wood','scrub','grassland')or t.get('leisure')in ('park','garden','golf_course')or t.get('landuse')in ('forest','grass','meadow'):kind='green'
 elif o.is_way():
  if t.get('waterway')in ('river','canal','stream'):kind=t.get('waterway')
  elif t.get('bridge')and t.get('highway'):kind='bridge'
 if not kind:continue
 try:
  g=s.from_wkb(bytes.fromhex(wkb.create_multipolygon(o) if o.is_area() else wkb.create_linestring(o)))
  if not box.intersects(g):continue
  if o.is_area()and g.area<.00000012:continue
  name=t.get('name:zh')or t.get('name','')
  objs.append([kind,name,str(o.id),s.geometry.mapping(g.simplify(.000025))])
 except Exception:bad+=1
print(collections.Counter(a[0]for a in objs),bad)
print(collections.Counter(a[0]+a[1]for a in objs if '长江'in a[1]or '秦淮'in a[1]).most_common(20))
json.dump(objs,open('hydro.json','w'),ensure_ascii=False)
