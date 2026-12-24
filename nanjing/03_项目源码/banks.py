import sys,json,math
from shapely.geometry import Polygon,LineString,box
def loc(p):
 a,b=p[-2:];x=(a-118.78)*94360-391;z=(32.04-b)*111100-2077
 return [round(.787*x-.617*z,2),round(.617*x+.787*z,2)]
d=json.load(open('qinraw.json'))
def geo(id):return [loc(a) for k,i,t,p in d if i==id and k=="w" for a in p]
river=Polygon(geo(155904658)).buffer(0)
banks=[]
for x in range(-132,231,2):
 line=river.intersection(LineString([(x,-55),(x,55)]))
 if line.is_empty: print(x,river.bounds);break
 banks.append([x,round(line.bounds[1],2),round(line.bounds[3],2)])
houses=[]
for k,i,t,p in d:
 if k!='w' or 'building' not in t or len(p)<4:continue
 a=Polygon(list(map(loc,p))).buffer(0)
 if a.is_empty or a.area<28:continue
 x,z=a.centroid.coords[0]
 if -145<x<260 and 33<abs(z)<140:
  l,u,r,v=a.bounds;houses.append([round(x,1),round(z,1),round(min(36,r-l)*.81,1),round(min(25,v-u)*.79,1),i])
print(len(houses),geo(105436061),geo(371535526))
json.dump(dict(banks=banks,houses=houses,bridge=geo(105436061),hall=geo(371535526)),open('qin.json','w'),separators=(',',':'))
