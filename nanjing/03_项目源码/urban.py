import struct,base64,math,collections,re
from pathlib import Path as P
c=collections.Counter();tiles=collections.defaultdict(list)
for f in sorted(P('tiles').glob('*_*.js')):
 if not re.fullmatch(r'-?\d+_-?\d+',f.stem):continue
 x,z=map(int,f.stem.split('_'))
 if max(abs(x),abs(z))>9:continue
 b=base64.b64decode(f.read_text().split("'")[3]);o=0
 while o<len(b):
  n,u,v,h=struct.unpack_from('<BiiH',b,o)
  end=o+19+4*(n-1)
  if h>=180:
   for k in [18,24,30,40,50,60,80,100]:
    if h>=10*k:c[k]+=1
   tiles[f.stem].append((h,b[o:end]))
  o=end
print(c,len(tiles))
print([(k,len(v),sum(h>=350 for h,_ in v))for k,v in tiles.items() if k in ('-1_-1','0_0','-1_-2','0_-1')])
import json
out=collections.defaultdict(bytearray);idx={}
for key,values in tiles.items():
 x,z=map(int,key.split('_'))
 for h,b in values:
  if h<(320 if math.hypot(x+.5,z+.5)<4.5 else 480):continue
  id='u%d_%d'%(x//3,z//3)
  out[id]+=b;idx[id]=idx.get(id,0)+1
for id,b in out.items():P('tiles/'+id+'.js').write_text("window.njTile('%s','%s')"%(id,base64.b64encode(b).decode()))
P('urban.json').write_text(json.dumps(idx))
print(len(idx),sum(idx.values()),max(idx.values()))
