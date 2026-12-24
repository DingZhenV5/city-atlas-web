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
pts={p['i']:[c*1000 for c in p['p']] for p in json.load(open('jinling/city.json'))['pts'] if not p['low']}
pts['metro']=[-745,3529]
def snap(p):
 x,y=p
 return min([(math.dist(p,xy[k]),k) for a in (-1,0,1) for b in (-1,0,1) for k in grid[x//200+a,y//200+b]] or [(9999,0)])
# Project onto closest eligible segment and split once at all projected positions
segments=collections.defaultdict(list)
valid={i for ids in grid.values()for i in ids}
for i in valid:
 for j in G[i]:
  if j<=i:continue
  (x,y),(X,Y)=xy[i],xy[j]
  for a in range(min(x,X)//200,max(x,X)//200+1):
   for b in range(min(y,Y)//200,max(y,Y)//200+1):segments[a,b].append((i,j))
def match(x,y,i,j):
 (a,b),(c,d)=xy[i],xy[j];u=c-a;v=d-b
 t=max(0,min(1,((x-a)*u+(y-b)*v)/max(1,u*u+v*v)))
 X,Y=a+t*u,b+t*v
 return math.hypot(X-x,Y-y),i,j,t,(X,Y)
sn={};splits=collections.defaultdict(dict);routes={};budget={}
for id,(x,y) in pts.items():
 s,i,j,t,p=min((match(x,y,i,j)for a in (-1,0,1)for b in (-1,0,1)for i,j in segments[x//200+a,y//200+b]),default=(9999,0,0,0,None))
 if s>150:sn[id]=9999,0;continue
 if t==0:k=i
 elif t==1:k=j
 else:
  k=splits[i,j].setdefault(t,-1-len(xy))
  xy[k]=p
 sn[id]=(s,k)
for (i,j),cuts in splits.items():
 del G[i][j],G[j][i]
 chain=[i]+[cuts[t] for t in sorted(cuts)]+[j]
 for a,b in zip(chain,chain[1:]):G[a][b]=G[b][a]=math.dist(xy[a],xy[b])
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
 ds,prev=solve(i,1201)
 if len(ds)<3:continue
 reach={j:math.ceil(ds[v]+d) for j,(d,v) in sn.items() if j not in (i,'metro') and d<=150 and ds.get(v,9999)+d<=1200}
 if i[0]=='P':
  routes[i]={}
  costs,prev=solve(i,5001)
  budget[i]={f:math.ceil(costs[j]+s) for f,(s,j) in sn.items() if f[0]=='F' and j in costs and s<=150 and costs[j]+s<=5000 and math.dist(pts[i],pts[f])<=1200}
  for f in budget[i]:
   if f[0]!='F':continue
   j=sn[f][1];line=[]
   while True:
    line.append([round(x,2) for x in xy[j]])
    if j not in prev:break
    j=prev[j]
   routes[i][f]=line[::-1]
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
Path('next.json').write_text(json.dumps([out,legs,walls],separators=(',',':')))

Path('budget.json').write_text(json.dumps(budget,separators=(',',':')))
Path('paths.json').write_text(json.dumps(routes,separators=(',',':')))
for f in ['src/city/walk.json','next.json']:
 a=json.load(open(f))[0]
 print(f,len(a),sum(len(v[1])for v in a.values()),sum(v[1].get(i)!=a[i][1].get(k)for k,v in a.items() for i in v[1]))
 for k in ['P020','P010']:
  print(k,a[k][0],sum(d<=800 for i,d in a[k][1].items() if i.startswith('F')))
