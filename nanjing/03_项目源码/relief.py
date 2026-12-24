import rasterio,json,numpy as np
from rasterio.windows import from_bounds
f=rasterio.open('terrain.tif')
w=from_bounds(118.809,32.032,118.875,32.098,f.transform).round_offsets().round_lengths()
h=f.read(1,window=w);aff=f.window_transform(w)
print(f.res,h.min(),h.max())
d={str(i):[t.get('name',''),v] for i,t,v in json.load(open('zraw.json')) if i in [12345226894,483693967,1334432181,1334432182,380923042,380923041,743687351,859643765,1434634313]}
for x,z in [(6444,-2709),(5154,-2290)]:
 print([round(next(f.sample([(118.78+x/94360,32.04-(z+j)/111100)]))[0]) for j in [-500,-250,-150,-100,-50,0,30,50,100,150,200,250,300,400,500,600]])
json.dump(dict(h=np.rint(h*10).astype(int).tolist(),x=(aff.c+aff.a*.5-118.78)*94360,z=(32.04-aff.f-aff.e*.5)*111100,dx=aff.a*94360,dz=-aff.e*111100,osm=d),open('relief.json','w'),ensure_ascii=False,separators=(',',':'))
