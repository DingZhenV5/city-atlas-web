import json
from shapely.geometry import Polygon,LineString
d=json.load(open('local.json'))
def area(id):return next(p for k,i,t,p in d if k=='a' and i==id)
park=area(62354287)
lake=area(2138994)
land=Polygon(park[0]).buffer(0)
islands=[]
for k,i,t,p in d:
 if k=='a' and t.get('name') in ['环洲','樱洲','梁洲','翠洲','菱洲']:
  x,y=Polygon(p[0]).representative_point().coords[0]
  islands.append([t['name'],round(x),round(y),p[0]])
paths=[]
for k,i,t,p in d:
 if k!='w' or t.get('highway') not in ('footway','cycleway','path','pedestrian','service','steps','living_street','track') or t.get('tunnel') or t.get('access') in ('private','no'):continue
 line=LineString(p).intersection(land)
 for part in getattr(line,'geoms',[line]):
  if part.geom_type=='LineString' and part.length>2:paths.append([int('bridge'in t),t.get('name','') if 'bridge'in t else '',[[round(x),round(y)]for x,y in part.coords]])
print(len(paths),sum(v[0]for v in paths))
json.dump(dict(park=park,lake=lake,islands=islands,paths=paths),open('park.json','w'),ensure_ascii=False,separators=(',',':'))
