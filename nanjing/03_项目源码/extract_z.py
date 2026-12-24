import osmium,json,sys
rows=[]
for o in osmium.FileProcessor(sys.argv[1]).with_locations().with_filter(osmium.filter.KeyFilter('building','historic','tourism','name','highway','natural','landuse')):
 if o.is_node(): locs=[o.location]
 elif o.is_way():locs=o.nodes
 else:continue
 if not len(locs):continue
 q=locs[0]
 if not (118.829<q.lon<118.854 and 32.05<q.lat<32.071):continue
 rows.append([o.id,dict(o.tags),[[round((t.lon-118.78)*94360,2),round((32.04-t.lat)*111100,2)]for t in locs]])
json.dump(rows,open('zraw.json','w'),ensure_ascii=False)
