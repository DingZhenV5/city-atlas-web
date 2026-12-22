from base import *
orig=read('上轮证据.csv')
selected={}
log=records('ctres')+records('rtres')+records('otherres')+records('thirdres')
def take(k,n,x,y,ad,u,why,grade='A',link='',typ=''):
 assert k not in selected,k
 assert 118.3<float(x)<119.4 and 31.2<float(y)<32.7
 selected[k]=dict(核实名=n,取点地址=ad,经度=float(x),纬度=float(y),坐标来源=u,核查=why,等级=grade,辅助链接=link,补查平台类别=typ)
def ct(k,i,why,grade='A',link=''):
 q=next(x for x in log if x['id']==str(i) and 'row'in x)
 a=q['row'];take(k,a[2],a[4]['lon'],a[4]['lat'],a[3],q['url'],why,grade,link,'|'.join(a[6]))
def amap(k,why,grade='A',link=''):
 a=next(a for a in load('nm')+load('dp') if a['k']==k and (a['id']==food[k]['原平台ID'] or (not food[k]['原平台ID']and norm(a['name']).startswith(norm(food[k]['名称'])))) and len(a['lon'])>=9)
 take(k,a['name'],a['lon'],a['lat'],a['addr'],a['url'],why,grade,link,a['cat'])
def adlink(k,part):return next(a['url']for a in load('ads')if a['k']==k and part in a['url'])
for k,a in food.items():
 if a['用途']=='主图':
  take(k,a['点位对应店名'],a['经度'],a['纬度'],a['核验地址或线索'],a['坐标来源'],a['判定'],link=a['携程详情']if a['携程详情']!=a['坐标来源']else a['高德类别依据'])
 elif a['用途']=='候选':
  assert abs(err(k,a['经度'],a['纬度']))<=100 and norm(a['点位对应店名'])==norm(a['名称'])
  b=next((q for q in log if q.get('row') and norm(q['row'][2])==norm(a['名称'])and q['url']!=a['坐标来源']and dist(*[q['row'][4][t]for t in ['lon','lat']],a['经度'],a['纬度'])<.1),{})
  take(k,a['点位对应店名'],a['经度'],a['纬度'],a['核验地址或线索'],a['坐标来源'],'南京分店全名、具体地址与点评距离相符',link=b.get('url')or a['原始链接'])
for q in log:
 k=q['k'];b=q.get('row');a=food[k]
 if k<'F065'and k not in selected and b and norm(a['名称'])==norm(b[2]) and '（'in a['名称']and abs(err(k,b[4]['lon'],b[4]['lat']))<=110 and b[3]:
  ct(k,q['id'],'南京分店全名、具体地址与点评距离相符',link=a['原始链接'])
ct('F010',8585005,'调鼎居淮扬菜，石鼓路218号与高德推荐相合，另有220号写法',link=adlink('F010','ranks.amap'))
ct('F012',11250828,'炼油厂片区纬四路石油三村，主体名与点评距离相符',link=food['F012']['原始链接'])
ct('F019',118844065,'同名虹悦后街，距市中心差125米，楼栋待核','B',adlink('F019','city8'))
amap('F022','高德与360地图均指渊声巷11号，点评距市中心差145米',link=adlink('F022','360.cn'))
ct('F024',15489057,'狮子桥店全名及云南北路28号交叉佐证，距离差153米',link='https://www.qingzhen.com/4280.html')
amap('F045','与携程同名同址，点评距离相符',link=next(a['url']for a in log if a['k']=='F045'))
amap('F054','装修提示，保留位置','历史')
for k,i,why in [
 (69,131049712,'老门东边营7号，与原高德ID同址'),(71,5094593,'夫子庙胖鱼头，点评同店大石坝街28号'),(75,136237603,'同名同分店，高德同ID点距约19米，类别冲突按携程日料核对'),(78,25039909,'新街口直营店简称，丰富路203号'),(82,79042802,'分店全名、1912街区10号楼及榜单片区一致'),(88,5089834,'秦虹南路总店，32至36号覆盖原高德门牌'),(93,26635814,'滕家面馆，和燕路与高德原ID街道及粗坐标吻合'),(94,127690621,'完整分店、中央路201号与商场一致'),(100,122746099,'同高德ID及白马生活广场506号，现名香山湖南京菜'),(111,25726217,'完整分店与秦虹路乔虹苑地址一致'),(112,15389999,'致和新村16幢，与途牛同名同址'),(123,77858249,'杨将军巷网巾市小区23号与原高德门牌一致'),(124,5090000,'狮子桥步行街湖北路92号，与原ID一致'),(131,118860809,'繁简与简称，红庙小区6号楼'),(133,189847,'同店升州路139号，与原ID一致'),(138,15476852,'双喜牛肉板筋面，殷高巷总店与携程殷高巷分店相符'),(149,459064,'四卫头35号与原门店名一致'),(151,25663125,'鼓楼江西路2-1号，同名同址资料佐证'),(154,41954623,'五塘臭干店，鼓楼幕盛路与榜单区县、店名吻合'),(163,5102375,'金尧路分店名及街道与原ID相符'),(171,136243751,'同名雨花西路35号，两源点差约3米，高德分类冲突按携程小吃核对'),(176,30992662,'天印大道999号，携程别名明月新寓店'),(178,36965001,'江宁上元大街707号，同名与当地报道地址一致'),(233,136232499,'龙蟠路108号金陵STYLE负一层B101，与同址高德点相符，业态待核'),(250,136237782,'弘阳广场B1馆4层，大桥北路与楼层一致')]:
 k=f'F{k:03d}'
 link={71:'https://www.dianping.com/shop/19419305/photos/album',78:'https://www.zaoseo.com/place/2720',100:'https://m.map.360.cn/?new=1&pid=a2be7be3f58c3a25&src=pc_shenbian',112:'https://m.tuniu.com/restaurant/3659406/',151:'https://jt.dushiquan.net/nanjing/station_4/zb/1.html',178:'https://www.sohu.com/a/933115442_99937685'}.get(int(k[1:]),food[k]['高德类别依据'] or food[k]['原始链接'])
 ct(k,i,why,link=link)
take('F099','香山湖渔家大院(新浦路店)','118.643894','32.058658','扬子组新浦路城南新村123号','https://www.yyxbj.com/jingdian/city/nanjing/B0H63D8WEH.html','相同高德ID与分店名，公开页标明 GCJ-02',link=food['F099']['原始链接'])
amap('F105','名称调整，同一高德ID、将军大道129号及千岛湖鱼头主营一致',link='https://nanjing.city8.com/cater/8ah3zp79jkrjbef723')
for k in ['F092','F116','F144']:amap(k,'原高德ID已更名或提示暂停营业，仅留位置','历史')
ct('F115',426386,'文体西街139-15，原店名已变','历史',food['F115']['原始链接'])
for k,i,w in [(73,15398019,'同为茶南兆园但门牌不同'),(87,15382362,'三元巷和大石坝街同名候选'),(90,11586911,'仅同名，榜单缺门牌'),(114,122679769,'竹山路门牌不同'),(139,5095780,'西武学园门牌待核'),(157,11256451,'同区近似店名'),(181,118859716,'江宁同名，分店待核'),(187,11151537,'青年路与宏泰花苑分店待核'),(189,11082848,'溧水同名，分店待核'),(202,421195,'大石桥2号与4号不一致'),(211,57312099,'丹凤街10-3与10-7不一致')]:ct(f'F{k:03d}',i,w,'B')
amap('F135','同ID但分店名称变更，地址待核','B')
merged={'F038':'F072','F109':'F003'}
if __name__=='__main__':
 print(collections.Counter(b['等级']for b in selected.values()))
 print('缺',','.join(k[1:]for k in food if k not in selected and k not in merged))
 for k,a in selected.items():
  for j,b in selected.items():
   if k<j and dist(a['经度'],a['纬度'],b['经度'],b['纬度'])<.018:print(k,j,a['核实名'][:7],b['核实名'][:7])
