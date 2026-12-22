from select2 import *
def upgrade(k,why,link):
 selected[k].update(等级='A',核查=why,辅助链接=link)
for k,w in [('F019','阿胜海鲜小馆，长虹路虹悦后街与城市吧百度标点换算相差不足2米'),('F202','同名分店，城市吧大石桥街店与携程相距约3米。2号与4号仍有分歧，仅作街区定位')]:
 a=next(a for a in records('c8') if a['k']==k)
 assert dist(a['lon'],a['lat'],selected[k]['经度'],selected[k]['纬度'])<.005
 upgrade(k,w,a['url'])
upgrade('F073','茶南店，携程与报道均为兆园22幢64号102室，高德写76号，仅作街区定位','https://www.sohu.com/a/961987997_121124624')
upgrade('F090','张都堂巷夏记早点，店名、街巷与早餐品种相符','https://www.sina.cn/news/detail/5311115613705103.html')
upgrade('F114','高德与Trip同名同为竹山路272号，携程同ID另写254、256号，仅作街区定位','https://tw.trip.com/restaurant/china/nanjing/detail/restaurant-122679769/')
a=load('verified')[0]
assert a['id']==food['F139']['原平台ID']
link=selected.pop('F139')['坐标来源']
take('F139',a['name'],a['lon'],a['lat'],a['addr'],a['url'],'与高德榜单同ID、同分店及门牌，携程候选相距约19米',link=link,typ=a['cat'])
for a in records('v360'):
 if a['k']=='F153'and a.get('lon'):
  take('F153',a['name'],a['lon'],a['lat'],a['addr'],a['url'],'360坐标系未明，坐标仅供候选核验','B')
upgrade('F189','溧水区同名，报道与携程均为分龙岗西路37-5号','https://m.sohu.com/a/282745700_349975/')
upgrade('F087','本地宝正文确认三元巷，城市吧同店坐标与携程差约1米。大石坝街属于页面其他店','https://nj.bendibao.com/wangdian/dian/4014372.shtm')
upgrade('F135','原高德ID、红利面馆及秦淮区相同，张公桥小区店现标朝天宫店。取该ID现址，仅作街区定位','https://www.amap.com/ranking/nanjing/shop/320104')
