import osmium,json,sys
out=open('ways.ndjson','w')
for w in osmium.FileProcessor(sys.argv[1]).with_locations().with_filter(osmium.filter.EntityFilter(osmium.osm.WAY)):
 t=w.tags;h=t.get('highway')
 if not h and t.get('historic')!='citywalls' and '奥体中心' not in t.get('name',''):continue
 if len(w.nodes)<2:continue
 l=w.nodes[0].location
 if not l.valid() or not(118.3<l.lon<119.35 and 31.2<l.lat<32.65):continue
 a=[[p.ref,round((p.lon-118.78)*94360),round((32.04-p.lat)*111100)] for p in w.nodes if p.location.valid()]
 if not h:
  if t.get('historic')=='citywalls':print(json.dumps(['wall',a]),file=out)
  elif '体育场' in t.get('name',''):print(t.get('name'),a[0])
 elif h in 'primary secondary tertiary primary_link secondary_link tertiary_link unclassified residential service living_street pedestrian path footway steps track'.split() and t.get('foot') not in ['no','private'] and t.get('access') not in ['private','no'] and t.get('area')!='yes' and t.get('sidewalk')!='separate':print(json.dumps([h,a]),file=out)
