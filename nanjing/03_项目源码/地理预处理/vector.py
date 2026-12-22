import json,shapely as sh,numpy as np,pyarrow.parquet as pq
from PIL import Image,ImageDraw
import collections,glob
from pathlib import Path
images=[]
for prefix,W,H,x0,y0,X,Y in [('core',4096,4096,-16,-16,32,32),('all',2048,3072,-60,-80,120,180)]:
 layers=[Image.new('L',(W,H),0)for _ in range(4)]
 images.append((prefix,layers,[ImageDraw.Draw(a)for a in layers],W/X,H/Y,x0,y0,W,H))
def xy(x,y):return (x-118.78)*94.36,(32.04-y)*111.1
def plot(coords,i,c,w=0,inner=False):
 for k,(_,_,d,s,t,x0,y0,W,H) in enumerate(images):
  p=[((x-x0)*s,(y-y0)*t)for x,y in coords]
  if w:d[i].line(p,c,max(1,round(w*s/128)),joint='curve')
  else:d[i].polygon(p,0 if inner else c)
hydro=json.load(open('hydro.json'))
for kind,n,i,g in sorted(hydro,key=lambda u:0 if u[0]in ['water','green']else 1):
 p=g['coordinates']
 if kind in ['water','green']:
  for poly in p if g['type']=='MultiPolygon'else[p]:
   for j,r in enumerate(poly):plot([xy(*v)for v in r],0 if kind=='water'else 1,255,inner=j>0)
 elif kind!='bridge':
  plot([xy(*v)for v in p],0,255 if '秦淮'in n or kind=='river'else 117,5 if '秦淮'in n else (3 if kind=='river'else 1))
types={'motorway':(245,4),'trunk':(240,4),'primary':(195,3),'secondary':(151,2),'tertiary':(101,2),'residential':(66,1),'unclassified':(60,1),'service':(30,1),'footway':(22,1),'living_street':(47,1)}
t=pq.read_table('../五源采集/数据/05_交通线段.parquet',columns=['class','geometry'])
R=[(types[k],u)for k,u in zip(t['class'].to_pylist(),sh.from_wkb(t['geometry'].to_numpy()))if k in types]
for (c,w),u in sorted(R,key=lambda r:r[0]):plot([xy(*v[:2])for v in u.coords],2,c,w)
for kind,n,i,g in hydro:
 if kind=='bridge':plot([xy(*v)for v in g['coordinates']],2,185,2)
print('roads',len(R),flush=True)
segments=[]
stats=collections.Counter()
points=np.array([xy(*r['geometry']['coordinates']) for r in json.load(open(glob.glob('../门店补查/续查/南京坐标交付/07*')[0]))['features']])
cells=set((int(x//2)+i,int(y//2)+j) for x,y in points for i in [-1,0,1]for j in [-1,0,1])
for batch in pq.ParquetFile('../五源采集/数据/05_建筑.parquet').iter_batches(batch_size=40000,columns=['geometry','height','num_floors','is_underground']):
 g=sh.from_wkb(batch[0].to_numpy(zero_copy_only=False));p=sh.point_on_surface(g);x,y=xy(sh.get_x(p),sh.get_y(p));a=sh.area(g)*94360*111100;h=batch[1].to_numpy(zero_copy_only=False);fl=batch[2].to_numpy(zero_copy_only=False)
 core=(abs(x)<16)&(abs(y)<16);near=np.isin(np.floor(x/2)*1000+np.floor(y/2),[i*1000+j for i,j in cells])
 use=(core|near|(h>65))&(a>35)&(sh.get_type_id(g)==3)&~np.asarray(batch[3].fill_null(False).to_numpy(zero_copy_only=False))
 for j in np.where((a>100)&~core)[0]:
  images[1][2][3].point(((x[j]+60)*2048/120,(y[j]+80)*3072/180),min(220,60+int(a[j]**.5)*2))
 use&=(a>np.where((abs(x)<6)&(abs(y)<6),145,np.where(core,440,730)))|(h>=15)|(fl>=5)
 gg=sh.simplify(g[use],.000026,preserve_topology=True)
 for j,b in zip(np.where(use)[0],gg):
  if b.is_empty:continue
  r=[xy(*v[:2])for v in b.exterior.coords][:-1]
  if len(r)<3:continue
  if core[j]:plot(r,3,185)
  if a[j]>65000 or len(r)>100 or len(b.interiors)and a[j]>16000:continue
  value=h[j] if h[j]>0 else fl[j]*3.2 if fl[j]>0 else 0
  source=2 if h[j]>0 else 1 if fl[j]>0 else 0
  segments.append([round(x[j],5),round(y[j],5),round(float(value),1),source,round(a[j]),[round(v*1000)for z in r for v in z]])
  stats[source]+=1
print('buildings',stats,flush=True)
for prefix,im,*_ in images:
 for i,v in enumerate(im):v.save(prefix+str(i)+'.png')
json.dump(segments,open('foot.json','w'),separators=(',',':'))
json.dump([len(R),stats],open('counts.json','w'))
