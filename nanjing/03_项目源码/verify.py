import math,json,collections
w,legs,_=json.load(open('next.json'));p={q['i']:q for q in json.load(open('jinling/city.json'))['pts']}
paths=json.load(open('paths.json'));budget=json.load(open('budget.json'))
def xy(k):return [v*1000 for v in p[k]['p']]
n=0
for i,(s,d,a) in w.items():
 for k,l in d.items():
  assert w[k][1][i]==l and l<=1200 and math.dist(xy(i),xy(k))<=l+.001
  if i[0]=='P' and k[0]=='F':assert budget[i][k]==l
for i,r in paths.items():
 for j,line in r.items():
  path=[xy(i),*line,xy(j)];length=sum(math.dist(a,b)for a,b in zip(path,path[1:]))
  assert abs(length-budget[i][j])<1.3,(i,j,length,budget[i][j])
  n+=1
print('validated',len(w),sum(len(d)for s,d,a in w.values()),n)
print('walk sample',collections.Counter(i[0] for i in w))
for m in [5,10,15]:
 counts=[(sum(l<=80*m for j,l in w[i][1].items() if j[0]=='F'),p[i]['n']) for i in w if i[0]=='P']
 print(m,sorted(counts,reverse=True)[:3])
print('route length',sum(math.dist(a,b) for leg in legs for a,b in zip(leg,leg[1:])))
