from confirm import *
from geo import *
D=Path('南京坐标交付');D.mkdir(exist_ok=True)
def saveas(n,r):save(D/(n+'.csv'),r)
def make():
 rows=[]
 for k,r in sorted(food.items()):
  a=selected.get(k,{})
  grade=a.get('等级','合并'if k in merged else '未定位')
  reason=a.get('核查',r['判定'])
  if k in merged:reason={'F038':'上海路南秀村14-1号相同，约6米，合并至F072','F109':'高德新街口店与点评长白街店均为长白街508号，合并至F003'}[k]
  if k=='F070':reason='原ID已指向烽火匠烧烤，与F244重合，百串烧烤旧址待核'
  if grade=='未定位'and reason=='无匹配详情':reason='未找到可核实的同分店坐标'
  src=a.get('坐标来源','')
  crs=('未确认'if 'map.360.cn'in src else 'GCJ-02')if src else ''
  x,y=a.get('经度',''),a.get('纬度','')
  use=grade=='A'
  link=a.get('辅助链接','')
  if k=='F109':link='https://ranks.amap.com/recommend/sichuan_restaurant-Nanjing-tourist'
  level='街区参考'if k in ('F202','F073','F114','F010','F093','F138','F135')else '门店参考'
  rows.append(dict(编号=k,名称=r['名称'],来源=r['来源'],来源ID=r['原平台ID'],原表地址=r['原地址'],原表链接=r['原始链接'],统一大类=r['统一大类'],南京细类=r['南京细类'],前期分类依据=r['分类依据'],上轮等级=r['用途'],结果=grade,归并至=merged.get(k,''),位置用途=level if use else '不纳入主图',取点名称=a.get('核实名',''),取点地址=a.get('取点地址',''),核查说明=reason,原经度=x,原纬度=y,原坐标系=crs,坐标依据=src,辅助依据=link,本轮平台类别=a.get('补查平台类别',''),点评距市中心=dp.get(r['名称'],''),距离差米=err(k,x,y)if x and k<'F065'else '',新增主图='是' if use and r['用途']!='主图' else '',核查日期='2026-12-19'))
 return rows
F=make()
S=[]
for k,a in spots.items():
 x,y,t,url,n,ad=P.get(k,['','','','','未获可信点位',a['地址或区']])
 S.append(dict(编号=k,名称=a['名称'],来源=a['来源'],来源ID=a['平台ID'],原表地址=a['地址或区'],原表链接=a['网址'],原经度=x,原纬度=y,原坐标系=t,取点地址=ad,核查说明=n,坐标依据=url,结果='A'if x else '未定位',位置用途='景点代表点' if x else '不纳入主图',核查日期='2026-12-19'))
pts=[a for a in F+S if a['结果']=='A']
gt=convert([[a['原经度'],a['原纬度'],a['原坐标系']]for a in pts])
for a in F+S:
 a.update(GCJ02经度='',GCJ02纬度='',WGS84经度='',WGS84纬度='',落区='',往返差米='')
for a,(g,h,x,y,e) in zip(pts,gt):
 w=where(x,y)
 assert w and e<2 and a['坐标依据'].startswith('http'),(a['编号'],e,w)
 a.update(GCJ02经度=g,GCJ02纬度=h,WGS84经度=x,WGS84纬度=y,落区=w,往返差米=e)
 if a['编号'].startswith('F'):
  b=food[a['编号']];assert (b['地址区县'] or b['区县候选']) in ('',w),a['编号']
main=[a for a in F if a['结果']=='A']
assert len(F)==262 and len(S)==214 and len({a['编号']for a in F+S})==476
assert len(set(a['坐标依据']for a in main))==len(main)
assert all(a['结果']=='A' or not a['WGS84经度'] for a in F+S)
assert all(next(a['结果']for a in F if a['编号']==k)=='A' for k in merged.values())
saveas('01_门店全表',F);saveas('02_去重主图门店',main);saveas('03_景点全表',S)
saveas('04_待核与历史门店',[a for a in F if a['结果']not in ['A','合并']])
saveas('05_新增门店',[a for a in main if a['新增主图']])
saveas('06_缺坐标景点',[a for a in S if a['结果']!='A'])
def attr(a):return dict(id=a['编号'],name=a['名称'],kind='门店' if a['编号'][0]=='F' else '景点',source=a['来源'],district=a['落区'],use=a['位置用途'],category=a.get('统一大类',''),url=a['坐标依据'])
(D/'07_门店景点_WGS84.geojson').write_text(json.dumps(dict(type='FeatureCollection',features=[dict(type='Feature',id=a['编号'],geometry=dict(type='Point',coordinates=[a['WGS84经度'],a['WGS84纬度']]),properties=attr(a))for a in pts]),ensure_ascii=False))
saveas('08_门店景点_GCJ02',[dict(**attr(a),lng=a['GCJ02经度'],lat=a['GCJ02纬度'],crs='GCJ-02')for a in pts])
sums=[]
for v in ['全部','大众点评必吃榜','高德榜单','高德搜索','携程餐厅']:
 sub=[a for a in F if v=='全部'or v==a['来源']]
 sums.append(dict(来源=v,原始=len(sub),上轮主图=sum(a['上轮等级']=='主图' for a in sub),从缺坐标补入=sum(a['上轮等级']=='暂不上图'and a['结果']=='A'for a in sub),从候选补入=sum(a['上轮等级']=='候选'and a['结果']=='A'for a in sub),**{q:sum(a['结果']==q for a in sub)for q in ['A','B','合并','历史','未定位']}))
saveas('09_覆盖率',sums)
check={}
for a in list(load('携程证据').values())+[dict(id=m['row'][0],name=m['row'][2],bd=m['row'][5],gd=m['row'][4],url=m['url'])for m in log if m.get('row') and m['url']in {x['坐标依据']for x in main}]:
 if not a['bd']or not a['gd']:continue
 x,y=a['bd']['lon'],a['bd']['lat'];g,h=bdgc(x,y)
 check[str(a['id'])]=dict(名称=a['name'],BD经度=x,BD纬度=y,高德经度=a['gd']['lon'],高德纬度=a['gd']['lat'],转换经度=g,转换纬度=h,差米=round(dist(g,h,a['gd']['lon'],a['gd']['lat'])*1000,3),链接=a['url'])
saveas('10_坐标字段对照',list(check.values()))
print(sums[0],len(P),len(check),max(a['差米']for a in check.values()),max(a['往返差米']for a in pts),sum(a['位置用途']=='街区参考'for a in main))
print('P010',sorted((round(dist(a['WGS84经度'],a['WGS84纬度'],S[9]['WGS84经度'],S[9]['WGS84纬度'])*1000),a['名称'])for a in main)[:4])
pairs=[]
for a in main:
 for b in main:
  if a['编号']>=b['编号']:continue
  m=dist(a['WGS84经度'],a['WGS84纬度'],b['WGS84经度'],b['WGS84纬度'])*1000
  if m<25:pairs.append(dict(编号甲=a['编号'],名称甲=a['名称'],地址甲=a['取点地址'],编号乙=b['编号'],名称乙=b['名称'],地址乙=b['取点地址'],距离米=round(m,1),判定='不同店名，保留原坐标'))
saveas('11_近邻复核',pairs)
ev=[]
for a in F:
 if a['上轮等级'] not in ['暂不上图','候选']:continue
 k=a['编号']
 for q in log:
  if q['k']!=k or not q.get('row'):continue
  r=q['row']
  if q['url']!=a['坐标依据'] and not (norm(r[2])[:2] in norm(a['名称']) or norm(a['名称'])[:2]in norm(r[2])):continue
  ev.append(dict(编号=k,平台='携程',候选名=r[2],平台标识=r[0],地址=r[3],原经度=r[4]['lon'],原纬度=r[4]['lat'],坐标系='GCJ-02',链接=q['url'],采用='是' if a['坐标依据']==q['url']and a['结果']=='A'else '否'))
 for q in records('c8')+records('v360'):
  if q['k']!=k or 'lon'not in q or norm(a['名称'])[:2]not in norm(q['title']):continue
  ev.append(dict(编号=k,平台='城市吧'if 'bdlon'in q else '360地图',候选名=q.get('name',q['title'].split(']')[0].strip('[')),平台标识='',地址=q.get('addr',''),原经度=q.get('bdlon',q['lon']),原纬度=q.get('bdlat',q['lat']),坐标系='BD09' if 'bdlon'in q else '未确认',链接=q['url'],采用='交叉比对'))
 for q in load('nm')+load('dp')+load('verified'):
  if q['k']!=k or not (q['id']==a['来源ID']or norm(q['name'])==norm(a['名称'])):continue
  ok=len(q['lon'])>=9 and len(q['lat'])>=8
  ev.append(dict(编号=k,平台='高德',候选名=q['name'],平台标识=q['id'],地址=q['addr'],原经度=q['lon'] if ok else '',原纬度=q['lat'] if ok else '',坐标系='GCJ-02' if ok else '粗略坐标未录入',链接=q['url'],采用='是' if a['坐标依据']==q['url']and a['结果']=='A'and ok else '否'))
saveas('12_续查分店证据',ev)
(D/'南京景食坐标合图.html').write_text(Path('page.html').read_text().replace('DATAHERE',json.dumps([pts,polys],ensure_ascii=False,separators=(',',':')).replace('</','<\\/')))
print('strict, same, cat',sum(a['位置用途']=='门店参考'for a in main),len({(a['WGS84经度'],a['WGS84纬度'])for a in main}),sum(bool(a['统一大类'])for a in main))
near=[]
for a in S:
 if a['结果']!='A':continue
 for b in main:
  if b['位置用途']!='门店参考':continue
  d=dist(a['WGS84经度'],a['WGS84纬度'],b['WGS84经度'],b['WGS84纬度'])
  if d<=1:
   near.append(dict(景点编号=a['编号'],景点=a['名称'],门店编号=b['编号'],门店=b['名称'],近似直线米=round(d*1000,1),范围='500米内' if d<=.5 else '500米至1公里',统一大类=b['统一大类']))
near.sort(key=lambda a:(a['景点编号'],a['近似直线米']))
saveas('13_景点周边1公里_排除街区参考',near)
print('near',len(near),len(set(a['景点编号']for a in near)))
