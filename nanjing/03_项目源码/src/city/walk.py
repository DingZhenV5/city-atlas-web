import math,json,heapq,collections,base64
from pathlib import Path
G=collections.defaultdict(dict);xy={};walls=[]
for line in open('ways.ndjson'):
 h,a=json.loads(line)
 if h=='wall':
  if a and abs(a[0][1])<6000 and abs(a[0][2])<6500:walls.append([p[1:] for p in a])
  continue
 for i,x,y in a:xy[i]=(x,y)
 for (i,*u),(j,*v) in zip(a,a[1:]):
  G[i][j]=G[j][i]=math.dist(u,v)
# exclude very small disconnected subgraphs
grid=collections.defaultdict(list);seen=set()
for i in G:
 if i in seen:continue
 q=[i];seen.add(i)
 for j in q:
  for k in G[j]:
   if k not in seen:q.append(k);seen.add(k)
 if len(q)>40:
  for k in q:
   x,y=xy[k];grid[x//200,y//200].append(k)
pts={p['i']:[round(c*1000) for c in p['p']] for p in json.load(open('jinling/city.json'))['pts'] if not p['low']}
pts['metro']=[-745,3529]
def snap(p):
 x,y=p
 return min([(math.dist(p,xy[k]),k) for a in (-1,0,1) for b in (-1,0,1) for k in grid[x//200+a,y//200+b]] or [(9999,0)])
sn={i:snap(p) for i,p in pts.items()}
def solve(i,limit):
 d,k=sn[i];ds={k:d};prev={};heap=[(d,k)]
 while heap:
  u,j=heapq.heappop(heap)
  if u!=ds[j]:continue
  for v,w in G[j].items():
   if u+w<ds.get(v,limit):
    ds[v]=u+w;prev[v]=j;heapq.heappush(heap,(u+w,v))
 return ds,prev
out={}
for i,(s,k) in sn.items():
 if s>150 or i=='metro':continue
 ds,_=solve(i,1201)
 if len(ds)<3:continue
 reach={j:math.ceil(ds[v]+d) for j,(d,v) in sn.items() if j not in (i,'metro') and d<=150 and ds.get(v,9999)+d<=1200}
 a,b=pts[i];cells=bytearray([255]*65*65)
 for j,u in ds.items():
  x,y=xy[j]
  for v,w in G[j].items():
   if v in ds and v<j:continue
   m=max(1,math.ceil(w/25))
   for t in range(m+1):
    r=t/m;cost=min(u+r*w,ds.get(v,9999)+(1-r)*w)
    if cost>1200:continue
    X=round((x+(xy[v][0]-x)*r-a)/40)+32;Y=round((y+(xy[v][1]-y)*r-b)/40)+32
    for dx,dy in [(0,0),(0,1),(1,0),(-1,0),(0,-1)]:
     idx=(Y+dy)*65+X+dx;cells[idx]=min(cells[idx],math.ceil((cost+40*abs(dx+dy))/8))
 out[i]=[round(s),reach,base64.b64encode(cells).decode()]
legs=[]
for i,j in zip(['metro','P010','P028','P024','P007'],['P010','P028','P024','P007','P023']):
 ds,prev=solve(i,6000);k=sn[j][1];print(i,sn[i],j,sn[j],ds.get(k))
 assert k in ds,'route disconnected'
 path=[xy[k]]
 while k in prev:k=prev[k];path.append(xy[k])
 legs.append(path[::-1])
print(len(G),len(out),len(walls))
Path(__file__).with_name('walk.json').write_text(json.dumps([out,legs,walls],separators=(',',':')))
