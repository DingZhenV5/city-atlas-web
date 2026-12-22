from pathlib import Path
import csv,math,json,glob,re,collections,statistics as st,unicodedata
def read(p):
 return list(csv.DictReader(open(glob.glob(p)[0],encoding='utf-8-sig')))
def save(p,rr):
 with open(p,'w',encoding='utf-8-sig',newline='') as g:
  w=csv.DictWriter(g,fieldnames=list(rr[0]));w.writeheader();w.writerows(rr)
def load(p):return json.load(open(p+'.json'))
def records(p):return [json.loads(l)for l in Path(p+'.jsonl').read_text().splitlines()if l.strip()]if Path(p+'.jsonl').exists()else []
def norm(s):return re.sub(r'[^a-z0-9\u4e00-\u9fff]','',unicodedata.normalize('NFKC',s).lower())
food={a['编号']:a for a in read('上轮.csv')}
spots={a['编号']:a for a in read('景点.csv')}
dp={a['门店']:a['页面距离']for a in read('距离.csv')}
def km(k):
 a=dp[food[k]['名称']];v=float(re.search(r'[0-9.]+',a)[0]);return v if 'km' in a else v/1000
def dist(x,y,a,b):return math.hypot((float(x)-float(a))*94.36,(float(y)-float(b))*111.1)
def bdgc(lon,lat):
 x,y=float(lon)-.0065,float(lat)-.006
 z=math.hypot(x,y)-.00002*math.sin(y*math.pi*3000/180)
 t=math.atan2(y,x)-.000003*math.cos(x*math.pi*3000/180)
 return round(z*math.cos(t),7),round(z*math.sin(t),7)
anchors=[(k,float(a['经度']),float(a['纬度'])) for k,a in food.items() if a['来源']=='大众点评必吃榜' and a['匹配等级']=='A']
def fit():
 x,y=118.797,32.06
 for s in [.0005,.00005,.000005]:
  x,y=min(((x+i*s,y+j*s)for i in range(-10,11)for j in range(-10,11)),key=lambda q:sum((dist(*q,a,b)-km(k))**2 for k,a,b in anchors))
 return x,y
center=fit()
def err(k,x,y):return round((dist(x,y,*center)-km(k))*1000) if k<'F065' else ''
if __name__=='__main__':
 print(center,[(k,err(k,x,y))for k,x,y in anchors])
 print('候选',[(k,err(k,a['经度'],a['纬度']))for k,a in food.items()if a['用途']=='候选'])
 for q in records('ctres')+records('rtres'):
  if q.get('row'):
   a=q['row'];k=q['k'];print(k,food[k]['名称'][:9],a[2][:12],a[3][:15],err(k,a[4]['lon'],a[4]['lat']))
 for a in load('携程证据').values():
  print(a['name'][:6],round(dist(*bdgc(a['bd']['lon'],a['bd']['lat']),a['gd']['lon'],a['gd']['lat'])*1000,2))
