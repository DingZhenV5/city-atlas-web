from shapely.geometry import Polygon,Point
import json,math,itertools
b=json.load(open('qin.json'))['banks']
water=Polygon([(x,a)for x,a,c in b]+[(x,c)for x,a,c in b[::-1]])
m=n=h=999
for t in range(720):
 boats=[]
 for i in [1.98,3.55,5.77]:
  a=t*math.pi/360+i
  x=57+37*math.cos(a);z=-6+12*math.sin(a)
  r=math.atan2(12*math.cos(a),-37*math.sin(a))
  hull=Polygon([(x+u*math.cos(r)-v*math.sin(r),z+u*math.sin(r)+v*math.cos(r))for u,v in [(-6.6,-1.9),(6.6,-1.9),(6.6,1.9),(-6.6,1.9)]])
  m=min(m,hull.distance(water.boundary))
  assert water.contains(hull)
  boats.append(hull)
  h=min(h,*[hull.distance(Point(*p)) for p in [(23,14),(31,-21),(57,-30)]])
 for a,c in itertools.combinations(boats,2):n=min(n,a.distance(c))
print('720 steps, clearance bank/boat/camera',m,n,h)
assert n>0
