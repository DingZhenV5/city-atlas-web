import osmium,json,sys
p=osmium.FileProcessor(sys.argv[1]).with_locations().with_areas(osmium.filter.TagFilter(('natural','water'),('waterway','riverbank'))).with_filter(osmium.filter.KeyFilter('waterway','natural','building','bridge','historic','man_made','tourism'))
rows=[]
def loc(q):return [q.lon,q.lat]
def keep(p):return 118.781<p[0]<118.789 and 32.019<p[1]<32.025
for o in p:
 if o.is_area():
  for r in o.outer_rings():
   coords=[loc(t) for t in r]
   if any(map(keep,coords)):rows.append(['a',o.orig_id(),dict(o.tags),coords])
 elif o.is_way():
  if any(k in o.tags for k in ['waterway','natural','building','bridge','historic','man_made','tourism']):
   if len(o.nodes) and o.nodes[0].location.valid() and (keep(loc(o.nodes[0])) or 'waterway' in o.tags or o.tags.get('natural')=='water'):
    coords=[loc(t) for t in o.nodes if t.location.valid()]
    if any(map(keep,coords)):rows.append(['w',o.id,dict(o.tags),coords])
json.dump(rows,open('qinraw.json','w'),ensure_ascii=False)
