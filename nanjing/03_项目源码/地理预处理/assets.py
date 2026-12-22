from PIL import Image
import json,glob,csv,shapely as sh,base64,math
for key in ['core','all']:
 im=Image.open(key+'.png')
 im.save(key+'.webp',quality=90 if key=='core'else 80,method=4)
 im.resize((900,int(900*im.height/im.width))).save(key+'small.webp',quality=84)
def xy(x,y):return [round((x-118.78)*94.36,4),round((32.04-y)*111.1,4)]
districts={}
for r in json.load(open('../五源采集/数据/南京区界.geojson'))['features']:
 geom=sh.geometry.shape(r['geometry']).simplify(.00055)
 districts[r['properties']['names']['primary']]=[[xy(*p[:2])for p in g.exterior.coords]for g in sh.get_parts(geom)]
pts=[]
for name in ['03','02']:
 for a in csv.DictReader(open(glob.glob('../门店补查/续查/南京坐标交付/'+name+'*.csv')[0],encoding='utf-8-sig')):
  if a['结果']!='A':continue
  x,y=map(float,[a['WGS84经度'],a['WGS84纬度']])
  pts.append(dict(i=a['编号'],n=a['名称'],d=a['落区'],s=a['来源'],u=a['坐标依据'],a=a['取点地址'],typ=a.get('南京细类',''),cat=a.get('统一大类',''),p=xy(x,y),lng=x,lat=y,low=a['位置用途']=='街区参考',g=[a['GCJ02经度'],a['GCJ02纬度']]))
assert len(set(p['i']for p in pts))==397
print([(p['n'],p['p'])for p in pts if p['i']in ['P002','P003','P007','P009','P010','P011','P012','P020','P023','P024','P025','P028']or '长江大桥'in p['n']])
print([(p['n'],p['p']) for p in pts if '紫峰'in p['n']])
json.dump(dict(pts=pts,dists=districts,grid=json.load(open('grid.json'))),open('city.json','w'),ensure_ascii=False,separators=(',',':'))
