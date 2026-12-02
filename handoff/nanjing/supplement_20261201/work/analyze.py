# -*- coding: utf-8 -*-
import json, re, collections, math

BASE='/Users/yanshi/信息管理学院/课程作业/可视化/city-atlas-web/handoff/nanjing'
d=json.load(open(BASE+'/public_sources/nanjing_poi.json'))
plays=[r for r in d['records'] if r['resource_type']=='play']
off=json.load(open(BASE+'/public_sources/nanjing_official_lists.json'))

print('== absence check across ALL records ==')
for kw in ['大屠杀','屠殺','Massacre','浦口','Pukou','朝天','阅江楼','閱江樓','栖霞山','汤山','湯山','紫清湖','猿人','高淳老街','慢城','游子山','烈士纪念馆','烈士紀念館','明孝陵博物','织造','織造','梅园','梅園','牛首','佛顶','佛頂','红山','紅山','玄武湖','中山陵','钟山','鍾山','紫金山']:
    hits=[(r['name'],r['district'],r['resource_type']) for r in d['records'] if kw.lower() in r['name'].lower()]
    print(kw,'->',hits if hits else 'NONE')

# small trad->simp map covering chars in this dataset
pairs='門门 園园 館馆 書书 畫画 鐘钟 鍾钟 靈灵 雞鸡 鳴鸣 舊旧 蹟迹 跡迹 宮宫 觀观 廟庙 壇坛 樓楼 閣阁 齋斋 莊庄 嚴严 禪禅 龍龙 鳳凤 龜龟 馬马 鳥鸟 魚鱼 風风 雲云 電电 國国 學学 區区 縣县 鎮镇 鄉乡 裏里 裡里 東东 長长 短 新 舊旧 來来 語语 說说 讀读 寫写 聽听 見见 聞闻 識识 學学 問问 題题 難难 對对 錯错 美 善 惡恶 真 虛虚 實实 動动 靜静 開开 閉闭 關关 離离 別别 團团 圓圆 滿满 餘余 遺遗 傳传 記记 歷历 歲岁 時时 號号 數数 碼码 計计 術术 藝艺 樂乐 劇剧 影 視视 頻频 圖图 詩诗 詞词 章 節节 卷 冊册 頁页 張张 紙纸 筆笔 墨 硯砚 燈灯 燭烛 線线 陰阴 陽阳 晝昼 夜 晨 昏 朝 暮 春 夏 秋 冬 季 溫温 度 冷 熱热 暖 涼凉 乾干 濕湿 燥 潤润 滑 澀涩 軟软 硬 輕轻 重 厚 薄 寬宽 窄 粗 細细 疏 密 鬆松 緊紧 緩缓 急 快 慢 遲迟 速 遠远 近 深 淺浅 清 澈 濁浊 污 髒脏 淨净 潔洁 純纯 雜杂 亂乱 秩 序 規规 則则 律 法 制 政 策 方 針针 劃划 略 謀谋 智 愚 賢贤 聖圣 神 仙 佛 道 儒 釋释 耶 回 教 宗 派 系 戶户 窗 房 舍 宅 院 落 庭 廊 廡庑 殿 堂 室 屋 頂顶 牆墙 壁 磚砖 瓦 石 砂 泥 土 塵尘 埃 煙烟 霧雾 氣气 味 香 甜 苦 辣 酸 鹹咸 淡 鮮鲜 腥 羶膻 臊 臭 芬 芳 馨 呼 吸 喘 息 咳 嗽 噴喷 嚏 涕 淚泪 汗 血 脈脉 絡络 筋 骨 肌 膚肤 毛 髮发 鬚须 眉 眼 睛 耳 鼻 喉 舌 牙 齒齿 唇 吻 頰颊 腮 頸颈 項项 肩 背 胸 腹 腰 腿 膝 腳脚 趾 指 甲 掌 拳 臂 肘 腕 踝 蹠跖 蹣蹒 跚 跼局 躓踬 蹲 踞 跳 躍跃 奔 跑 行 走 站 立 坐 臥卧 躺 睡 醒 覺觉 夢梦 幻 想 思 念 憶忆 忘 懷怀 戀恋 愛爱 情 誼谊 友 恨 仇 怨 怒 哀 喜 悲 歡欢 欣 鼓 舞 振 奮奋 激 感 慨 嘆叹 惋 惜 憐怜 憫悯 同 慈 悲 仁 義义 禮礼 信 忠 孝 節节 廉 恥耻 勇 怯 剛刚 柔 強强 弱 勝胜 敗败 興兴 衰 存 亡 生 死 命 運运 福 禍祸 吉 凶 悔 吝 得 失 成 榮荣 辱 貴贵 賤贱 貧贫 富 窮穷 通 達达 官 人 平 民 百 姓 黎 民 眾众 萬万 物 天 地 宇 宙 乾 坤 五 行 八 卦 九 十 方 四 象 兩两 儀仪 元 初 始 終终 結结 循 環环 往 復复 返 歸归 回 去'
pairs+=' 華华 紀纪 織织 漢汉 濟济 蘇苏 寧宁 際际 陳陈 孫孙 吳吴 鄭郑 蔣蒋 楊杨 趙赵 黃黄 盧卢 鐵铁 雙双 靜静 顧顾 飛飞 駐驻 體体 麗丽 點点 齊齐 寶宝 貢贡 舉举 橋桥 濱滨 島岛 嶺岭 崗岗 巖岩 峽峡 車车 軌轨 輪轮 覽览 親亲 觸触 訊讯 討讨 訓训 託托 訪访 設设 許许 訴诉 診诊 註注 証证 評评 詢询 試试 話话 該该 詳详 誌志 認认 誕诞 誠诚 誤误 課课 調调 談谈 請请 論论 諸诸 諾诺 謂谓 講讲 譜谱 譯译 議议 護护 變变 讓让 總总 績绩 緒绪 續续 維维 綱纲 網网 綢绸 綠绿 緘缄 緝缉 緞缎 締缔 緣缘 編编 緬缅 緯纬 練练 緻致 縛缚 縣县 縫缝 縮缩 縱纵 縷缕 繁 繃绷 繆缪 繕缮 繚缭 繞绕 繡绣 繩绳 繪绘 繫系 繭茧 繳缴 繹绎 繼继 繽缤 纏缠 纓缨 纖纤 纜缆 達达 遺遗 遼辽 選选 邁迈 邊边 邏逻 郵邮 鄰邻 醫医 釀酿 釋释 釐厘 釘钉 針针 釣钓 鈔钞 鈴铃 鈞钧 鉤钩 銀银 銅铜 銜衔 銷销 鋁铝 鋒锋 鋼钢 錄录 錢钱 錦锦 錨锚 錫锡 錯错 錶表 鍊炼 鍋锅 鍛锻 鍵键 鍾钟 鎔镕 鎖锁 鎮镇 鏡镜 鏢镖 鐘钟 鐮镰 鐵铁 鑄铸 鑑鉴 鑒鉴 長长 門门 閂闩 閃闪 閉闭 開开 閏闰 閑闲 間间 閔闵 閘闸 閣阁 閥阀 閨闺 閩闽 閫阃 閬阆 閭闾 閱阅 閶阊 閹阉 閻阎 閼阏 閽阍 閾阈 閿阌 闃阒 闆板 闇暗 闈闱 闊阔 闋阕 闌阑 闐阗 闔阖 闕阙 闖闯 關关 闞阚 闡阐 闢辟 闥闼 陘陉 陝陕 陣阵 陰阴 陳陈 陸陆 陽阳 隊队 階阶 際际 隨随 險险 隱隐 隴陇 隸隶 隻只 雋隽 雖虽 雙双 雛雏 雜杂 離离 難难 雲云 電电 霧雾 靂雳 靄霭 靈灵 靜静 響响 頁页 頂顶 項项 順顺 須须 頌颂 預预 頑顽 頒颁 頓顿 頗颇 領领 頜颌 頡颉 頤颐 頦颏 頭头 頰颊 頸颈 頹颓 頻频 顆颗 題题 額额 顎颚 顏颜 顓颛 願愿 顙颡 顛颠 類类 顥颢 顧顾 顫颤 顯显 顰颦 顱颅 顴颧 風风 颯飒 颱台 颳刮 颶飓 飄飘 飆飙 飛飞 飢饥 飩饨 飪饪 飫饫 飭饬 飯饭 飲饮 飴饴 飼饲 飽饱 飾饰 餃饺 餅饼 餉饷 養养 餌饵 餐 餒馁 餓饿 餘余 餚肴 餛馄 餞饯 餡馅 館馆 餵喂 餾馏 餿馊 饃馍 饅馒 饈馐 饉馑 饋馈 饌馔 饑饥 饒饶 饗飨 饜餍 饞馋 馬马 馭驭 馮冯 馱驮 馳驰 馴驯 駁驳 駐驻 駑驽 駒驹 駔驵 駕驾 駘骀 駙驸 駛驶 駝驼 駟驷 駢骈 駭骇 駱骆 駿骏 騁骋 騎骑 騏骐 騖骛 騙骗 騫骞 騰腾 騷骚 騾骡 驀蓦 驁骜 驂骖 驃骠 驅驱 驊骅 驍骁 驕骄 驗验 驚惊 驛驿 驟骤 驢驴 驤骧 驥骥 驪骊 骨 骯肮 髒脏 體体 髖髋 髮发 鬍胡 鬚须 鬢鬓 鬥斗 鬧闹 鬨哄 鬱郁 鬼 魁 魂 魄 魅 魏 魔 魚鱼 魷鱿 魯鲁 魴鲂 魷鱿 鮑鲍 鮒鲋 鮐鲐 鮭鲑 鮮鲜 鯀鲧 鯁鲠 鯉鲤 鯊鲨 鯔鲻 鯖鲭 鯗鲞 鯛鲷 鯡鲱 鯢鲵 鯤鲲 鯧鲳 鯨鲸 鯪鲮 鯫鲰 鯰鲶 鯽鲫 鯿鳊 鰈鲽 鰉鳇 鰍鳅 鰒鳆 鰓鳃 鰜鳒 鰣鲥 鰥鳏 鰨鳎 鰩鳐 鰭鳍 鰱鲢 鰲鳌 鰳鳓 鰵鳘 鰷鲦 鰹鲣 鰻鳗 鰼鳛 鰾鳔 鱈鳕 鱉鳖 鱒鳟 鱔鳝 鱖鳜 鱗鳞 鱘鲟 鱝鲼 鱟鲎 鱠鲙 鱣鳣 鱤鳡 鱧鳢 鱨鲿 鱭鲚 鱮鱮 鱷鳄 鱸鲈 鱺鲡 鳥鸟 鳧凫 鳩鸠 鳲鸤 鳳凤 鳴鸣 鳶鸢 鳷鳷 鴆鸩 鴇鸨 鴉鸦 鴒鸰 鴕鸵 鴛鸳 鴝鸲 鴞鸮 鴟鸱 鴣鸪 鴦鸯 鴨鸭 鴯鸸 鴰鸹 鴿鸽 鵂鸺 鵃鸼 鵑鹃 鵒鹆 鵓鹁 鵜鹈 鵝鹅 鵠鹄 鵡鹉 鵪鹌 鵬鹏 鵯鹎 鵲鹊 鵷鹓 鵾鹍 鶇鸫 鶉鹑 鶊鹒 鶓鹋 鶖鹙 鶘鹕 鶚鹗 鶡鹖 鶥鹛 鶩鹜 鶯莺 鶱骞 鶴鹤 鶺鹡 鶻鹘 鶼鹣 鶿鹚 鷂鹞 鷓鹧 鷗鸥 鷙鸷 鷚鹨 鷥鸶 鷦鹪 鷯鹩 鷰燕 鷲鹫 鷳鹇 鷴鹇 鷸鹬 鷹鹰 鷺鹭 鸇鹯 鸌鹱 鸕鸬 鸚鹦 鸛鹳 鸝鹂 鸞鸾 鹵卤 鹹咸 鹼碱 鹽盐 麗丽 麥麦 麩麸 麴曲 麵面 黃黄 黌黉 點点 黨党 黲黪 黴霉 黶黡 黷黩 黽黾 黿鼋 鼉鼍 齊齐 齋斋 齏齑 齒齿 齔龀 齙龅 齜龇 齟龃 齠龆 齡龄 齣出 齦龈 齧啮 齪龊 齬龉 齲龋 齶腭 齷龌 龍龙 龐庞 龔龚 龕龛 龜龟'
t2s={}
for p in pairs.split():
    if len(p)==2 and p[0]!=p[1]:
        t2s[p[0]]=p[1]
def simp(s):
    return ''.join(t2s.get(c,c) for c in s)
def norm(s):
    s=simp(s)
    s=re.sub(r'[\s·・\-—–|,，。.()（）\'"“”]+','',s)
    return s.lower()

aliases={
 '钟山风景名胜区-中山陵园风景区':['中山陵','钟山','紫金山','zhongshan','中山陵园'],
 '夫子庙—秦淮风光带景区':['夫子庙','fuzimiao','孔夫子庙'],
 '南京中国近代史遗址博物馆（总统府景区）':['总统府','presidentialpalace','煦园','xugarden'],
 '南京市博物馆（朝天宫景区）':['南京市博物馆','朝天宫','chaotianpalace'],
 '南京博物院':['南京博物院','nanjingmuseum'],
 '栖霞山风景区':['栖霞山'],
 '红山森林动物园':['红山森林动物园','红山动物园','hongshanforestzoo'],
 '玄武湖景区':['玄武湖','xuanwulake'],
 '阅江楼景区':['阅江楼'],
 '雨花台风景区':['雨花台','rainflowerterrace'],
 '南京市明文化村（阳山碑材）景区':['阳山碑材','yangshanquarry'],
 '牛首山文化旅游区':['牛首山','niushoumountain'],
 '大报恩寺遗址公园景区':['大报恩寺','porcelaintower','menaraporselen','grandbaoen'],
 '乌龙潭公园':['乌龙潭','wulongtan'],
 '石头城遗址公园':['石头城','stonecity'],
 '清凉山—国防园景区':['清凉山','qingliangpark','国防园'],
 '宝船厂遗址景区':['宝船','shipyardheritage'],
 '老山森林公园景区':['老山','laoshan'],
 '方山风景区':['方山','fangshan'],
 '金牛湖景区':['金牛湖','jinniulake'],
 '溧水白马如意文化艺术中心（周园）':['周园'],
 '天生桥景区':['天生桥'],
 '梅园新村纪念馆':['梅园新村'],
 '求雨山文化名人纪念馆':['求雨山'],
 '大塘金香草谷':['大塘金'],
}
mnames={norm(m['name']):m['name'] for m in off['museums']}
snames={norm(s['name']):s['name'] for s in off['scenic']}
print()
print('== fuzzy/alias official match candidates ==')
matched=[]
for i,r in enumerate(plays):
    n=norm(r['name'])
    hits=set()
    for k,v in mnames.items():
        if k and (k in n or n in k) and min(len(k),len(n))>=4: hits.add(('museum',v))
    for k,v in snames.items():
        if k and (k in n or n in k) and min(len(k),len(n))>=4: hits.add(('scenic',v))
    for sname,als in aliases.items():
        for a in als:
            an=norm(a)
            if an and an in n and len(an)>=3:
                hits.add(('scenic-alias',sname)); break
    if hits:
        matched.append((i,r['name'],r['district'],sorted(hits)))
for m in matched: print(m)
print('total candidates:',len(matched))

def dist(a,b):
    dx=(a['longitude']-b['longitude'])*math.cos(math.radians(32))*111320
    dy=(a['latitude']-b['latitude'])*110540
    return math.hypot(dx,dy)
print()
print('== near-name groups (normalized name equal or containment, any district) ==')
groups=collections.defaultdict(list)
for i,r in enumerate(plays):
    groups[norm(r['name'])].append(i)
for k,v in groups.items():
    if len(v)>1:
        print('EXACT-NORM:',k,[(i,plays[i]['name'],plays[i]['district'],round(dist(plays[v[0]],plays[i]))) for i in v])
print()
print('== same-coordinate collisions (<=30m, different normalized names) ==')
for i in range(len(plays)):
    for j in range(i+1,len(plays)):
        if norm(plays[i]['name'])!=norm(plays[j]['name']):
            dd=dist(plays[i],plays[j])
            if dd<=30:
                print(round(dd),plays[i]['name'],'|',plays[j]['name'],'|',plays[i]['district'],plays[j]['district'])