import osmium,sys,json
p=osmium.FileProcessor(sys.argv[1]).with_locations().with_areas(osmium.filter.TagFilter(('natural','water'),('leisure','park'),('place','island'),('place','islet')))
def xy(o):return [round((o.lon-118.78)*94360),round((32.04-o.lat)*111100)]
def keep(v):return -60<v[0]<3100 and -5600<v[1]<-2250
data=[]
for o in p:
 if o.is_node():
  if 'name' in o.tags and keep(xy(o.location)):data.append(['n',o.id,dict(o.tags),xy(o.location)])
 elif o.is_way():
  if not any(k in o.tags for k in ['highway','natural','place','leisure','bridge','name']):continue
  if len(o.nodes) and o.nodes[0].location.valid() and keep(xy(o.nodes[0].location)):data.append(['w',o.id,dict(o.tags),[xy(q.location) for q in o.nodes]])
 elif o.is_area():
  for r in o.outer_rings():
   line=[xy(q.location) for q in r]
   if any(map(keep,line)):data.append(['a',o.orig_id(),dict(o.tags),[line]+[[xy(q.location) for q in h] for h in o.inner_rings(r)]])
json.dump(data,open('local.json','w'),ensure_ascii=False)
