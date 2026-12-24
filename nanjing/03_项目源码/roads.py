import json,math,collections
from pathlib import Path as P
segs=collections.defaultdict(list)
sites=set()
for p in json.load(open('jinling/city.json'))['pts']:
 if p['i'].startswith('P'):
  x,z=p['p']
  for i in range(math.floor(x)-2,math.floor(x)+3):
   for j in range(math.floor(z)-2,math.floor(z)+3):sites.add((i,j))
for s in open('ways.ndjson'):
 h,a=json.loads(s)
 if h=='wall':continue
 for (_,x,z),(_,u,v) in zip(a,a[1:]):
  tile=((x+u)//2000,(z+v)//2000)
  if tile in sites:segs[tile].extend([int(h.split('_')[0] in ('primary','secondary','tertiary')),x,z,u,v])
P('assets/streets.js').write_text('window.labRoads='+json.dumps({str(x)+','+str(z):l for (x,z),l in segs.items()},separators=(',',':')))
