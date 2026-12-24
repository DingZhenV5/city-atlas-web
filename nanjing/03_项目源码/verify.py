import os
from pathlib import Path
os.chdir(Path(__file__).resolve().parent/'jinling')
import csv,glob,json,collections,math,struct
from pathlib import Path as P
ds=json.load(open('city.json'))
p=ds['pts']
geo=json.load(open(glob.glob('../../04_研究数据/01_点位与核验/07*')[0]))['features']
assert len(p)==len(geo)==397
assert sorted((t['lng'],t['lat']) for t in p)==sorted(tuple(t['geometry']['coordinates'][:2])for t in geo)
s=[t for t in p if t['i'].startswith('P')];f=[t for t in p if t['i'].startswith('F')]
assert len(s)==195 and len(f)==202
for strict in [False,True]:
 r=[[b for b in f if (not strict or not b['low']) and math.dist(a['p'],b['p'])<=1] for a in s]
 print(strict, sum(bool(v) for v in r),sum(map(len,r)),len(r[next(i for i,t in enumerate(s) if t['i']=='P010')]))
 if strict:assert sum(bool(v) for v in r)==87 and sum(map(len,r))==988
i=0;raw=P('blocks.bin').read_bytes();cnt=collections.Counter()
while i<len(raw):
 n,typ=raw[i:i+2];cnt[typ]+=1
 assert n>=3 and typ<3
 i+=14+4*(n-1)
print(cnt)
assert i==len(raw) and cnt=={2:10095,1:1970,0:87797}
assert P('ground.bin').stat().st_size==math.prod(map(len,ds['grid']))*2
print('OK')
source={q['id']:q for q in geo}
assert all((t['lng'],t['lat'])==tuple(source[t['i']]['geometry']['coordinates'][:2]) for t in p)
pairs=set((a['i'],b['i'])for a,m in zip(s,r) for b in m)
prior={(d['景点编号'],d['门店编号'])for d in csv.DictReader(open(glob.glob('../../04_研究数据/01_点位与核验/13*')[0],encoding='utf-8-sig'))}
assert prior==pairs
print('988 pairs matched')
import base64
walk,legs,walls=json.load(open('../src/city/walk.json'))
assert len(walk)==367 and len(legs)==5 and all(a[-1]==b[0] for a,b in zip(legs,legs[1:]))
assert not set(walk).intersection(q['i'] for q in p if q['low'])
for i,(gap,reach,cells) in walk.items():
 assert gap<=150 and len(base64.b64decode(cells))==65**2
 for j,d in reach.items():
  assert i!=j and 0<=d<=1200 and walk[j][1].get(i)==d
print(len(walk),'origins',round(sum(math.dist(a,b) for l in legs for a,b in zip(l,l[1:]))),'m')
