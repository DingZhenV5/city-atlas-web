#!/usr/bin/env python3
"""记录少量有独立公开证据的南京候选记录疑点，不更改原始主表。"""
from pathlib import Path
import csv,json
ROOT=Path(__file__).resolve().parent.parent
source=ROOT/'handoff/nanjing/public_sources/nanjing_poi.json'
doc=json.loads(source.read_text(encoding='utf-8')); records={r['id']:r for r in doc['records']}
uni=['nj:overture-55dc5f55-a4cc-40b1-b8bf-7938bdea3a5f','nj:overture-d0be8436-9c79-49e2-82f2-a8ee59c1f793']
rabe_wrong='nj:overture-a84f5d9f-556a-4200-ac98-135f515e998a'
rabe_keep='nj:overture-d6e28c5a-265e-492d-8b0a-e74bda86e610'
assert all(k in records for k in [*uni,rabe_wrong,rabe_keep])
assert all(records[k]['name']=='南京中醫藥大學' and records[k]['resource_type']=='food' and records[k]['original_category']=='chinese_restaurant' for k in uni)
meta=lambda r:{x['record_id'] for x in r.get('overture_sources',[]) if x.get('dataset')=='meta' and x.get('record_id')}
assert meta(records[uni[0]]) & meta(records[uni[1]])
assert meta(records[rabe_wrong]) & meta(records[rabe_keep])
assert records[rabe_wrong]['district']=='玄武区' and records[rabe_keep]['district']=='鼓楼区'
out=ROOT/'three_city_results';out.mkdir(exist_ok=True)
url_school='https://zs.njucm.edu.cn/2024/0527/c4168a127672/page.htm'
url_museum='https://wlj.nanjing.gov.cn/zwfw/bszlxz/202506/t20250619_5589508.html'
url_rabe='https://rabe.nju.edu.cn/'
rows=[]
for rid in uni:
 r=records[rid]
 rows.append({'id':rid,'name':r['name'],'resource_type':r['resource_type'],'original_category':r['original_category'],'district':r['district'],'longitude_wgs84':r['longitude'],'latitude_wgs84':r['latitude'],'evidence':'学校官方招生章程列明仙林校区为大学校区；两条记录的名称与上游 meta ID 相同。','suggestion':'建议从餐饮分析中排除，保留原始记录与排除日志','source_1':url_school,'source_2':''})
r=records[rabe_wrong]
rows.append({'id':rabe_wrong,'name':r['name'],'resource_type':r['resource_type'],'original_category':r['original_category'],'district':r['district'],'longitude_wgs84':r['longitude'],'latitude_wgs84':r['latitude'],'evidence':'两条 John Rabe House 记录共享同一上游 meta ID；市文旅局名录将南京大学拉贝与国际安全区纪念馆列为鼓楼区，馆方列出小粉桥1号。','suggestion':'建议复核并合并同源重复；暂不自行修改坐标','source_1':url_museum,'source_2':url_rabe})
p=out/'南京关键疑点_独立核对.csv'
with p.open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
text=f'''# 南京关键疑点：独立核对记录

核对日期：2026-12-04。对象为用户指定的南京公开来源候选主表。本次仅抽核 3 条被原补检标记的记录，**不代表对其余记录完成核验**。原始 JSON、现有网页和报告主分析均未修改。

## 两条大学记录被列为中餐馆

候选表中的 `{uni[0]}` 与 `{uni[1]}` 均名为“南京中醫藥大學”，均标为 `food` / `chinese_restaurant`，并具有同一上游 meta 记录 ID `567295206620930`。南京中医药大学[官方招生章程]({url_school})明确列出仙林校区为学校校区，地址为南京市栖霞区仙林大道 138 号。

**判断**：按项目“一个实体餐饮门店”的统计单位，这两条大学主体记录不宜计入餐厅；建议从餐饮统计排除并保留逐条日志。官方材料证明学校及校区身份；它本身不提供这两条 Overture 坐标的逐点校正结果。

## 拉贝故居的同源重复与区属

候选表中 `{rabe_wrong}`（玄武区）和 `{rabe_keep}`（鼓楼区）都叫 `John Rabe House`，并共享上游 meta 记录 ID `137141669640926`。[南京市文旅局博物馆名录]({url_museum})将“南京大学拉贝与国际安全区纪念馆”列在鼓楼区；[纪念馆官网]({url_rabe})列出广州路小粉桥 1 号地址。

**判断**：相同上游 ID 为同源重复提供强证据，玄武区记录与官方区属冲突；建议保留鼓楼区记录并复核实际坐标。区县字段和实体名称的匹配不能单独证明鼓楼区记录的经纬度已精确校准，因此本次未修改任何坐标。

## 对数量的影响

若仅对上述 3 条各排除 1 次，南京候选样本由 1,074 条变为 **1,071 条**：游玩 246→245，餐饮 828→826。该结果只是对这 3 条的独立核对演示，其他疑似重复、错位和未核记录仍在；不能称为最终清洗数据。完整主结果继续使用用户指定的 1,074 条，报告已有的“剔除全部 37 条疑似问题记录”属于另一种敏感性情景，二者不能混同。

机器可读记录见 `南京关键疑点_独立核对.csv`；原始资料见 `handoff/nanjing/public_sources/nanjing_poi.json` 和原补检表。
'''
(out/'南京关键疑点_独立核对.md').write_text(text,encoding='utf-8')
print('已生成 3 条独立复核记录；原始总数',len(records),'三条情景保留',len(records)-3)
