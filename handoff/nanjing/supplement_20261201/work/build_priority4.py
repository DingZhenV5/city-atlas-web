# -*- coding: utf-8 -*-
import json, io, contextlib, collections

BASE='/Users/yanshi/信息管理学院/课程作业/可视化/city-atlas-web/handoff/nanjing'
OUT=BASE+'/supplement_20261201'
# reuse analyze.py globals (norm, aliases, plays, off, dist) without its prints
g={}
with contextlib.redirect_stdout(io.StringIO()):
    exec(open('analyze.py').read(), g)
norm=g['norm']; aliases=g['aliases']; plays=g['plays']; off=g['off']; dist=g['dist']

SCENIC_URL='https://wlj.nanjing.gov.cn/zwfw/bszlxz/202601/t20260121_5773976.html'
MUSEUM_URL='https://wlj.nanjing.gov.cn/zwfw/bszlxz/202506/t20250619_5589508.html'
CHECKED='2026-12-01'

sc_by_name={s['name']:s for s in off['scenic']}
mu_by_name={m['name']:m for m in off['museums']}

# wiki evidence (skip disambiguation pages)
wiki={}
for f in ['wiki_evidence.json','wiki_evidence2.json']:
    try:
        d=json.load(open(f))
        for k,v in d.items():
            lead=v.get('lead','') or ''
            if '可以指' in lead or '消歧义' in lead or '消歧義' in lead:
                continue
            wiki[norm(k)]=v
    except FileNotFoundError:
        pass

def official_matches(r):
    n=norm(r['name']); hits=[]
    for m in off['museums']:
        k=norm(m['name'])
        if k and (k in n or n in k) and min(len(k),len(n))>=4:
            hits.append(('museum',m['name']))
    for s in off['scenic']:
        k=norm(s['name'])
        if k and (k in n or n in k) and min(len(k),len(n))>=4:
            hits.append(('scenic',s['name']))
    for sname,als in aliases.items():
        for a in als:
            an=norm(a)
            if an and an in n and len(an)>=3:
                hits.append(('scenic-alias',sname)); break
    # dedup keep order
    seen=set(); out=[]
    for h in hits:
        if h not in seen: seen.add(h); out.append(h)
    return out

# ---- manual overrides keyed by play index ----
# fields: status, entity_unit, reason, keep (index of retained record), reject_match (bool), extra_evidence
OV={
 4:{'status':'疑似重复','entity_unit':'纪念馆本体','keep':137,
    'reason':'与鼓楼区 John Rabe House(idx137) 同实体，Overture 置信度完全相同(0.7921813726)为同源重复；官方博物馆名录「南京大学拉贝与国际安全区纪念馆」属鼓楼区，本条玄武区区属错位。保留鼓楼条。'},
 137:{'status':'可纳入','entity_unit':'纪念馆本体',
    'reason':'拉贝故居，官方名录区属鼓楼区，坐标(118.77827,32.05246)位于南京大学鼓楼校区小粉园一带，与官方一致。'},
 9:{'status':'可纳入','entity_unit':'博物馆本体',
    'reason':'南京博物院，官方名录玄武区中山东路321号，坐标(118.82001,32.0426)一致。'},
 139:{'status':'疑似重复','entity_unit':'博物馆本体','keep':9,
    'reason':'与玄武区 Nanjing Museum(idx9) 同名；本条鼓楼区坐标(118.76598,32.04978)与老门东(idx138)、Ink.j Gallery(idx134)三点重合于118.767,32.05异常聚集点，距真实院址约5公里，区属与坐标均错位。保留玄武条。'},
 149:{'status':'疑似重复','entity_unit':'博物馆本体','keep':9,
    'reason':'南京博物院鼓楼区条，坐标(118.767,32.05)与老门东鼓楼条完全重合(0米)，属异常坐标聚集；官方院址在玄武区中山东路321号。保留玄武条idx9。'},
 138:{'status':'疑似重复','entity_unit':'历史文化街区本体','keep':68,
    'reason':'老门东鼓楼区条，坐标(118.767,32.05)与南京博物院鼓楼条重合(0米)；老门东实际位于秦淮区( idx68 坐标118.78231,32.0139)。区属与坐标错位，保留秦淮条。'},
 134:{'status':'待核验','entity_unit':'画廊/展馆',
    'reason':'Ink.j Gallery 坐标(118.76713,32.04998)与老门东、南京博物院鼓楼条重合于异常聚集点(12米内)，坐标不可信，需重新定位并确认场馆实体。'},
 10:{'status':'可纳入','entity_unit':'景区本体（总统府）',
    'reason':'官方「南京中国近代史遗址博物馆（总统府景区）」玄武区长江路292号，坐标(118.79222,32.04528)一致。'},
 11:{'status':'疑似重复','entity_unit':'总统府内子点（煦园）','keep':10,
    'reason':'Xu Garden 即煦园，位于总统府院内，与总统府本体相距29米，不单独售票；与繁简条idx53同实体。归入总统府本体。'},
 53:{'status':'疑似重复','entity_unit':'总统府内子点（煦园）','keep':10,
    'reason':'煦園与 Xu Garden(idx11) 同实体（繁简异名），同在总统府院内(距本体21米)，归入总统府本体。'},
 47:{'status':'可纳入','entity_unit':'博物馆本体',
    'reason':'江宁织造博物馆，官方名录玄武区，坐标(118.79402,32.04449)位于长江路一带，与官方一致。'},
 48:{'status':'疑似重复','entity_unit':'博物馆本体','keep':47,
    'reason':'与江宁织造博物馆(idx47)同实体中英异名，相距453米；官方名录仅一条。保留idx47。'},
 49:{'status':'疑似重复','entity_unit':'博物馆本体','keep':47,
    'reason':'江寧織造博物館繁简条，与idx48坐标重合(11米)，同实体。保留idx47。'},
 12:{'status':'疑似重复','entity_unit':'公园本体','keep':54,
    'reason':'Xuanwu Lake Park|玄武湖公园 与玄武湖公园(idx54)同实体中英异名，同区相距886米（公园范围大）。官方玄武湖景区玄武区。保留idx54。'},
 54:{'status':'可纳入','entity_unit':'公园本体',
    'reason':'玄武湖公园，官方「玄武湖景区」玄武区玄武巷1号，坐标(118.77911,32.07281)位于湖域，一致。'},
 169:{'status':'疑似重复','entity_unit':'公园本体','keep':54,
    'reason':'玄武湖公园鼓楼区条，同名跨区相距2296米；官方名录区属玄武区。疑为西侧入口点位或区属错位，保留玄武条；若确为独立入口需另证。'},
 60:{'status':'可纳入','entity_unit':'景区本体（钟山风景名胜区）',
    'reason':'官方「钟山风景名胜区-中山陵园风景区」AAAAA 玄武区中山门外石象路7号，本条为景区本体。'},
 59:{'status':'疑似重复','entity_unit':'景区本体','keep':60,
    'reason':'钟山风景区 Zhongshan Mountain Scenic Area 与钟山风景名胜区(idx60)同景区异名，相距900米。保留idx60。'},
 13:{'status':'疑似重复','entity_unit':'景区本体','keep':60,
    'reason':'Zhongshan Mountain National Park 与钟山风景名胜区(idx60)同景区，相距1393米。保留idx60。'},
 14:{'status':'可纳入','entity_unit':'可独立访问子点（中山陵）',
    'reason':'Zhongshan Tomb 即中山陵，钟山景区内可独立访问子点（免费预约），坐标(118.84827,32.06442)与中山陵位置一致。'},
 27:{'status':'疑似重复','entity_unit':'可独立访问子点（中山陵）','keep':14,
    'reason':'南京紫金山中山陵与 Zhongshan Tomb(idx14) 同指中山陵，坐标偏东约1.3公里(118.86078,32.05988)，疑紫金山其他点位误标。保留idx14。'},
 206:{'status':'待核验','entity_unit':'山体/景区',
    'reason':'鍾山栖霞区条(118.89267,32.06875)，钟山主体在玄武区，本条位于东麓栖霞区境内，需确认是否独立子点或区属错位。'},
 58:{'status':'可纳入','entity_unit':'可独立访问子点（美龄宫）',
    'reason':'美龄宫（小红山官邸旧址），钟山景区内可独立访问子点，坐标(118.84153,32.0476)与小红山位置一致。'},
 2:{'status':'可纳入','entity_unit':'动物园本体',
    'reason':'官方「红山森林动物园」AAAA 玄武区和燕路168号，坐标(118.79826,32.0941)一致。'},
 57:{'status':'疑似重复','entity_unit':'动物园本体','keep':2,
    'reason':'紅山動物園繁简条，与 Hongshan Forest Zoo(idx2) 同实体同区相距约190米。保留idx2。'},
 22:{'status':'可纳入','entity_unit':'博物馆本体',
    'reason':'官方「南京古生物博物馆」玄武区，坐标(118.79054,32.06207)位于北京东路39号一带，一致；注意与古鸡鸣寺(idx23)坐标仅22米，需复核两者相对位置。'},
 23:{'status':'待核验','entity_unit':'寺庙本体',
    'reason':'南京古雞鳴寺坐标(118.79051,32.06226)与南京古生物博物馆(idx22)重合(22米)；古鸡鸣寺实际寺址在鸡鸣寺路1号，应在博物馆东北约150米，坐标需复核。'},
 67:{'status':'可纳入','entity_unit':'可独立访问子点/同址（江南贡院·科举博物馆）',
    'reason':'Jiangnan Examination Hall 江南贡院，秦淮区坐标(118.79038,32.0219)与贡院遗址一致；与中国科举博物馆(idx79)同址（博物馆建于贡院遗址）。'},
 220:{'status':'疑似重复','entity_unit':'博物馆本体','keep':67,
    'reason':'Jiangnan Examination Hall 江宁区条，与秦淮条(idx67) Overture 置信度完全相同(0.7984227538)为同源重复，相距9140米，区属与坐标严重错位。保留秦淮条。'},
 79:{'status':'可纳入','entity_unit':'博物馆本体',
    'reason':'中國科舉博物館，官方「南京中国科举博物馆」秦淮区，坐标(118.78548,32.02291)位于贡院遗址一带，一致。'},
 73:{'status':'疑似重复','entity_unit':'景区本体（夫子庙）','keep':85,
    'reason':'Nanjing Fuzimiao 与南京夫子庙(idx85)坐标完全重合(0米,118.789,32.0205)，同实体中英异名。保留idx85。'},
 85:{'status':'可纳入','entity_unit':'景区本体（夫子庙—秦淮风光带）',
    'reason':'南京夫子庙，官方「夫子庙—秦淮风光带景区」AAAAA 秦淮区贡院西街53号，坐标(118.789,32.0205)一致。'},
 97:{'status':'疑似重复','entity_unit':'景区本体','keep':85,
    'reason':'夫子庙泛称条，置信度低(0.627)，坐标(118.78387,32.02243)偏离夫子庙本体约500米，疑景区内其他点位误标。保留idx85。'},
 98:{'status':'待核验','entity_unit':'广场/子点',
    'reason':'孔夫子廟 public_plaza，坐标(118.78392,32.02178)位于夫子庙景区西侧，可能为景区内广场子点，需确认是否独立统计单位。'},
 93:{'status':'可纳入','entity_unit':'景区本体（大报恩寺遗址公园）',
    'reason':'官方「大报恩寺遗址公园景区」AAAA 秦淮区雨花路1号，坐标(118.77904,32.01119)一致。'},
 92:{'status':'疑似重复','entity_unit':'景区本体','keep':93,
    'reason':'大報恩寺繁简条，与大报恩寺(idx93)同区相距296米，疑同一景区不同点位。保留idx93。'},
 66:{'status':'可纳入','entity_unit':'可独立访问子点（大报恩塔）',
    'reason':'Grand Baoen Pagoda 大报恩塔，大报恩寺遗址公园内可独立访问子点，坐标(118.77655,32.01149)位于遗址公园内。'},
 70:{'status':'疑似重复','entity_unit':'可独立访问子点（瓷塔）','keep':93,
    'reason':'Menara Porselen Nanjing（马来语「南京瓷塔」）即大报恩寺琉璃塔，与大报恩寺(idx93)相距120米同址，外语异名重复。保留idx93。'},
 140:{'status':'疑似重复','entity_unit':'可独立访问子点（瓷塔）','keep':93,
    'reason':'Porcelain Tower of Nanjing 鼓楼区条，坐标(118.73022,32.08035)与大報恩寺鼓楼条(idx159)完全重合(0米)，距真实遗址约8.7公里，区属与坐标错位。保留秦淮本体idx93。'},
 159:{'status':'疑似重复','entity_unit':'景区本体','keep':93,
    'reason':'大報恩寺鼓楼区条，坐标(118.73022,32.08035)与 Porcelain Tower(idx140)重合，距真实遗址约8.7公里，错位。保留秦淮本体idx93。'},
 86:{'status':'可纳入','entity_unit':'博物馆/景区本体（南京市博物馆·朝天宫）',
    'reason':'官方「南京市博物馆（朝天宫景区）」AAAA 秦淮区朝天宫4号，坐标(118.77058,32.03719)一致，置信度0.968。'},
 104:{'status':'疑似重复','entity_unit':'景区本体','keep':86,
    'reason':'朝天宮 Chao Tian Palace 与南京市博物館(idx86)同址（朝天宫即南京市博物馆所在），相距约200米。保留idx86。'},
 96:{'status':'可纳入','entity_unit':'博物馆本体（太平天国历史博物馆）',
    'reason':'官方「太平天国历史博物馆」秦淮区，坐标(118.77985,32.02256)位于瞻园内，一致。'},
 95:{'status':'疑似重复','entity_unit':'博物馆本体','keep':96,
    'reason':'太平天国历史陈列馆与太平天國歷史博物館(idx96)同址异名（均在瞻园内，相距约40米）。保留idx96。'},
 113:{'status':'可纳入','entity_unit':'园林本体（瞻园）',
    'reason':'瞻園，坐标(118.77995,32.02297)与太平天国历史博物馆同院址（博物馆设于瞻园内），为园林本体，与博物馆非重复而是同址不同统计单位。'},
 87:{'status':'可纳入','entity_unit':'博物馆本体（南京市民俗博物馆·甘熙宅第）',
    'reason':'官方「南京市民俗博物馆」秦淮区，坐标(118.7765,32.02763)位于甘熙宅第一带，一致。'},
 108:{'status':'疑似重复','entity_unit':'博物馆本体','keep':87,
    'reason':'民俗博物馆泛称条，置信度低(0.610)，与南京市民俗博物馆(idx87)同区相距518米，疑同实体误配。保留idx87。'},
 81:{'status':'待核验','entity_unit':'博物馆本体',
    'reason':'六朝博物館官方名录属玄武区（长江路302号，总统府旁），本条秦淮区坐标(118.81438,32.02538)与月牙湖公園(idx103)重合(18米)，距真实馆址约3公里，区属与坐标均错位，需重新定位。'},
 102:{'status':'可纳入','entity_unit':'公园本体',
    'reason':'月牙湖公园秦淮区，坐标(118.82171,32.03009)位于月牙湖一带，位置合理（未匹配官方名录）。'},
 103:{'status':'疑似重复','entity_unit':'公园本体','keep':102,
    'reason':'月牙湖公園繁简条，坐标(118.81424,32.02528)与六朝博物館(idx81)错位点重合(18米)，偏离月牙湖本体约883米。保留idx102。'},
 80:{'status':'可纳入','entity_unit':'独立历史城门（明城墙中山门）','reject_match':True,
    'reason':'中山门为明城墙独立城门，坐标(118.82207,32.04064)与中山门位置一致，位于玄武/秦淮交界；原别名匹配「钟山风景名胜区」为误配，已剔除。区属交界需人工确认。'},
 38:{'status':'待核验','entity_unit':'剧院/场馆','reject_match':True,
    'reason':'文化艺术中心名称泛化，玄武区坐标(118.78291,32.0464)，无法确认具体场馆；原匹配「溧水白马如意文化艺术中心（周园）」为误配（周园在溧水区），已剔除。'},
 163:{'status':'待核验','entity_unit':'景区本体（栖霞山）',
    'reason':'栖霞山官方「栖霞山风景区」AAAA 栖霞区栖霞街88号（约118.96,32.15），本条鼓楼区坐标(118.77865,32.07502)落在玄武湖/红山附近，偏差约20公里，区属与坐标严重错位，需重新定位。'},
 175:{'status':'可纳入','entity_unit':'景区本体（阅江楼）',
    'reason':'官方「阅江楼景区」AAAA 鼓楼区建宁路202号，坐标(118.741,32.0963)位于狮子山，一致。（维基「阅江楼」为消歧义页，改用官方名录地址。）'},
 154:{'status':'可纳入','entity_unit':'纪念馆本体（静海寺）',
    'reason':'官方「南京静海寺纪念馆」鼓楼区，坐标(118.74962,32.09503)位于阅江楼附近静海寺，一致。'},
 162:{'status':'可纳入','entity_unit':'遗址公园本体（宝船厂）',
    'reason':'官方「宝船厂遗址景区」AAA 鼓楼区漓江路57号，坐标(118.72921,32.06363)一致。'},
 152:{'status':'可纳入','entity_unit':'遗址公园本体（石头城）',
    'reason':'官方「石头城遗址公园」AAA 鼓楼区石头城路1号，坐标(118.74736,32.0529)一致。'},
 153:{'status':'疑似重复','entity_unit':'遗址公园本体','keep':152,
    'reason':'南京石頭城与石头城遗址公园(idx152)同实体繁简异名，相距约190米。保留idx152。'},
 168:{'status':'待核验','entity_unit':'混合名称',
    'reason':'清凉山石头城名称混合「清凉山」与「石头城」两个相邻但独立实体，坐标(118.755,32.05194)介于两园之间，需拆分确认归属。'},
 167:{'status':'可纳入','entity_unit':'公园本体（清凉山）',
    'reason':'官方「清凉山—国防园景区」AAA 鼓楼区虎踞北路87号，清凉山公园坐标(118.75633,32.05077)一致。'},
 141:{'status':'疑似重复','entity_unit':'公园本体','keep':167,
    'reason':'Qingliang Park (Nanjing) 与清凉山公园(idx167)同实体中英异名，相距约130米。保留idx167。'},
 150:{'status':'可纳入','entity_unit':'可独立访问子点（国防园）',
    'reason':'南京国防园，官方「清凉山—国防园景区」组成部分，坐标(118.74931,32.05761)位于虎踞北路国防园，与清凉山为同景区不同园区。'},
 146:{'status':'可纳入','entity_unit':'公园本体（乌龙潭）',
    'reason':'官方「乌龙潭公园」AAA 鼓楼区广州215-1号，坐标(118.75995,32.04706)一致。'},
 215:{'status':'可纳入','entity_unit':'景区本体（雨花台）',
    'reason':'官方「雨花台风景区」AAAA 雨花台区雨花路215号，坐标(118.7752,31.99963)一致。'},
 216:{'status':'疑似重复','entity_unit':'景区本体','keep':215,
    'reason':'雨花台风景区 Rain Flower Terrace Scenic Area 与雨花台風景區(idx215)同景区中英异名，相距约500米。保留idx215。'},
 210:{'status':'疑似重复','entity_unit':'景区本体','keep':215,
    'reason':'南京雨花台与雨花台風景區(idx215)同实体，相距约65米。保留idx215。'},
 214:{'status':'可纳入','entity_unit':'可独立访问子点（烈士纪念碑）',
    'reason':'雨花台烈士纪念碑，雨花台风景区内可独立访问子点，坐标(118.7795,32.00112)位于纪念碑广场，一致。'},
 221:{'status':'可纳入','entity_unit':'景区本体（牛首山）',
    'reason':'官方「牛首山文化旅游区」AAAA 江宁区宁丹大道18号，Niushou Mountain Park 坐标(118.7542,31.91011)一致。'},
 225:{'status':'可纳入','entity_unit':'可独立访问子点（佛顶宫）',
    'reason':'佛頂宮江宁区条，牛首山景区内可独立访问子点，坐标(118.73609,31.91458)位于牛首山，官方牛首山属江宁区。'},
 209:{'status':'疑似重复','entity_unit':'可独立访问子点（佛顶宫）','keep':225,
    'reason':'佛頂宮雨花台区条，与江宁条(idx225)相距148米，位于区界附近；官方牛首山文化旅游区属江宁区。保留江宁条。'},
 226:{'status':'可纳入','entity_unit':'可独立访问子点（佛顶寺）',
    'reason':'佛顶寺，牛首山景区内可独立访问子点，江宁区坐标(118.74599,31.91187)位于牛首山一带。'},
 218:{'status':'可纳入','entity_unit':'景区本体（方山）',
    'reason':'官方「方山风景区」AAA 江宁区诚信大道2211号，坐标(118.87198,31.90317)一致。'},
 223:{'status':'可纳入','entity_unit':'景区本体（阳山碑材）',
    'reason':'官方「南京市明文化村（阳山碑材）景区」AAAA 江宁区汤山街道，坐标(119.0,32.0675)位于汤山阳山，一致。'},
 227:{'status':'可纳入','entity_unit':'博物馆本体',
    'reason':'官方「南京市江宁区博物馆」江宁区，坐标(118.83937,31.95062)一致。'},
 231:{'status':'可纳入','entity_unit':'景区本体（大塘金香草谷）',
    'reason':'官方「大塘金香草谷」AAA 江宁区谷里街道正方中路520号，坐标(118.72526,31.85199)一致。'},
 241:{'status':'可纳入','entity_unit':'景区本体（金牛湖）',
    'reason':'官方「金牛湖景区」AAAA 六合区金牛湖街道，坐标(118.96678,32.47214)一致。'},
 243:{'status':'可纳入','entity_unit':'景区本体（天生桥）',
    'reason':'官方「天生桥景区」AAAA 溧水区天生桥大道500号，坐标(118.99809,31.64257)一致。'},
 182:{'status':'可纳入','entity_unit':'森林公园本体（老山）',
    'reason':'官方「老山森林公园景区」AAA 浦口区黄山岭路90号，坐标(118.64087,32.08215)一致。'},
 190:{'status':'可纳入','entity_unit':'纪念馆本体（求雨山）',
    'reason':'官方「求雨山文化名人纪念馆」AAA 浦口区江浦街道雨山路1号，坐标(118.61408,32.05832)一致。景区名录属浦口区，博物馆名录同一馆列江北新区（浦口/江北新区管理范围重叠），以景区名录浦口区为准。'},
 45:{'status':'可纳入','entity_unit':'纪念馆本体（梅园新村）',
    'reason':'官方「梅园新村纪念馆」AAAA 玄武区汉府街18-1号（博物馆名录「中国共产党代表团梅园新村纪念馆」），坐标一致。'},
 194:{'status':'待核验','entity_unit':'桥梁（基础设施）',
    'reason':'Fourth Nanjing Yangtze Bridge（长江四桥）坐标(118.93983,32.17527)与四桥位置一致，但桥梁是否属游玩点需口径确认；与南京长江第五大桥(idx200)坐标完全重合。'},
 200:{'status':'待核验','entity_unit':'桥梁（基础设施）',
    'reason':'南京长江第五大桥实际位于江宁/浦口交界（约118.63,32.03），本条栖霞区坐标(118.93983,32.17527)与长江四桥(idx194)完全重合(0米)，错位约30公里，需重新定位；桥梁是否属游玩点需口径确认。'},
}

records=[]
status_count=collections.Counter()
for i,r in enumerate(plays):
    matches=official_matches(r)
    ov=OV.get(i,{})
    reject=ov.get('reject_match',False)
    if reject: matches=[]
    # official info: prefer a match whose district agrees with the record
    def match_district(kind,name):
        if kind=='museum': return mu_by_name.get(name,{}).get('district')
        return sc_by_name.get(name,{}).get('district')
    chosen=None
    if matches:
        chosen=matches[0]
        for kind,name in matches:
            if match_district(kind,name)==r['district']:
                chosen=(kind,name); break
    off_kind=off_name=off_addr=off_district=off_grade=None
    if chosen:
        kind,name=chosen
        off_kind=kind; off_name=name
        if kind=='museum':
            m=mu_by_name.get(name,{})
            off_district=m.get('district')
        else:
            s=sc_by_name.get(name,{})
            off_addr=s.get('address'); off_district=s.get('district'); off_grade=s.get('grade')
    # decide status
    if 'status' in ov:
        status=ov['status']
    elif matches:
        status='可纳入' if off_district==r['district'] else '待核验'
    else:
        status='待核验'
    reason=ov.get('reason')
    if reason is None:
        if matches and status=='可纳入':
            reason=f'匹配官方名录「{off_name}」，区属{off_district}与记录一致。'
        elif matches and status=='待核验':
            reason=f'匹配官方名录「{off_name}」但官方区属{off_district}与记录{r["district"]}不一致，需核坐标/区属。'
        else:
            reason='未匹配官方景区/博物馆名录；本轮优先核对重点景区与场馆，该点未做逐点外部核验，名称与坐标待第二来源确认。'
    entity_unit=ov.get('entity_unit')
    if entity_unit is None:
        entity_unit='景区本体' if matches else '待确认'
    # evidence urls
    ev=[]
    if matches:
        if off_kind=='museum': ev.append(MUSEUM_URL)
        else: ev.append(SCENIC_URL)
    w=wiki.get(norm(r['name']))
    wiki_url=None
    if w and w.get('url'):
        wiki_url=w['url']; ev.append(w['url'])
    keep=ov.get('keep')
    keep_id=plays[keep]['id'] if keep is not None else None
    rec={
      'id':r['id'],
      'play_index':i,
      'resource_type':'play',
      'name':r['name'],
      'district':r['district'],
      'original_category':r['original_category'],
      'standard_category':r.get('standard_category'),
      'longitude':r['longitude'],
      'latitude':r['latitude'],
      'coordinate_system':'WGS84',
      'overture_confidence':r.get('overture_confidence'),
      'official_list':off_kind,
      'official_name':off_name,
      'official_address':off_addr,
      'official_district':off_district,
      'official_grade':off_grade,
      'entity_unit':entity_unit,
      'status':status,
      'reason':reason,
      'duplicate_keep_id':keep_id,
      'evidence_urls':ev,
      'wiki_url':wiki_url,
      'searched_sources':['Overture Places 2026-11-18.0','南京市文旅局等级景区名录（截至2026年8月）','南京市博物馆名录（截至2026年8月）'] + (['中文维基百科'] if wiki_url else []),
      'checked_at':CHECKED,
    }
    records.append(rec)
    status_count[status]+=1

# absence findings (major official scenic spots with NO play record)
absence=[
 {'official_name':'侵华日军南京大屠杀遇难同胞纪念馆','official_district':'建邺区','note':'主表无任何含「大屠杀/屠殺/Massacre」的游玩记录，重要AAAA景区缺失。'},
 {'official_name':'高淳老街历史文化景区','official_district':'高淳区','note':'主表无「高淳老街」记录。'},
 {'official_name':'高淳国际慢城','official_district':'高淳区','note':'主表无「慢城」记录。'},
 {'official_name':'游子山休闲旅游区','official_district':'高淳区','note':'主表无「游子山」记录。'},
 {'official_name':'汤山紫清湖旅游区','official_district':'江宁区','note':'主表无「紫清湖」记录。'},
 {'official_name':'南京直立人化石遗址博物馆','official_district':'江宁区','note':'主表无「猿人/直立人」记录。'},
 {'official_name':'浦口火车站（近代建筑遗存）','official_district':'浦口区','note':'主表无「浦口/Pukou」游玩记录（非等级景区名录条目，但为重要历史地标）。'},
]

meta={
 'task':'优先级4 游玩点官方名称/位置/统计单位核对',
 'generated_at':CHECKED,
 'coordinate_system':'WGS84',
 'play_record_count':len(plays),
 'official_lists':{
   'scenic':{'count':len(off['scenic']),'snapshot':'截至2026年8月','published':'2026-01-16','url':SCENIC_URL,'fields':['序号','景区名称','等级','地址','所在区','评定文号'],'note':'含江北新区1条（南钢文化旅游区）'},
   'museum':{'count':len(off['museums']),'snapshot':'截至2026年8月','published':'2025-10-16','url':MUSEUM_URL,'fields':['序号','博物馆名称','所在区'],'note':'无地址字段；序号43重复（南京金陵文化博物馆/南京麻凡艺术馆），序号70缺号（69后接71），按原表保留'},
 },
 'status_counts':dict(status_count),
 'method':'繁简归一+别名映射匹配官方名录；同区同名/跨区同名组与≤30米同坐标碰撞筛查；重点景区逐条人工判定（景区本体/可独立访问子点/入口设施）；维基证据仅用于非消歧义条目，地址以官方名录为准。',
 'caveats':[
   '官方名录匹配为名称包含/别名匹配，存在误配（已剔除文化艺术中心→周园、中山门→钟山两例），其余匹配仍需人工抽查。',
   'Overture 置信度完全相同的同名记录判为同源重复（拉贝故居4/137、江南贡院67/220）。',
   '鼓楼区118.767,32.05为异常坐标聚集点（老门东/南京博物院/Ink.j Gallery三点重合），相关记录坐标不可信。',
   '未匹配官方名录的约180条默认「待核验」，本轮未逐点外部核验，非否定其有效性。',
   '维基「阅江楼」等条目为消歧义页，已跳过，改用官方名录地址。',
 ],
 'absence_findings':absence,
}

json.dump({'metadata':meta,'records':records}, open(OUT+'/priority4_play_verification.json','w'), ensure_ascii=False, indent=2)
print('records:',len(records))
print('status:',dict(status_count))
print('official matched:',sum(1 for r in records if r['official_name']))
print('wiki used:',sum(1 for r in records if r['wiki_url']))
print('overrides applied:',len(OV))