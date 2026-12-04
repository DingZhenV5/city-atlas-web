#!/usr/bin/env python3
"""三城课程项目报告组内审阅稿；根据现有交接数据生成，不宣称数据已验收。"""
from pathlib import Path
import json
import csv
import hashlib
from collections import Counter
from docx import Document
from docx.shared import Cm, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'report'/'杭州南京徐州_文旅资源可视化研究报告.docx'
paths=[ROOT/'handoff/hangzhou/hangzhou_poi.json',ROOT/'handoff/nanjing/public_sources/nanjing_poi.json',ROOT/'handoff/xuzhou/xuzhou_poi.json']
hz,nj,xz=[json.loads(p.read_text(encoding='utf-8')) for p in paths]
assert [len(x['records']) for x in (hz,nj,xz)] == [257,1074,90]
for manifest in [ROOT/'three_city_results/输入版本与校验值.csv', ROOT/'stage_hz_xz/输入版本与校验值.csv']:
 with manifest.open(encoding='utf-8-sig',newline='') as f:
  for row in csv.DictReader(f):
   source=ROOT/row['path']
   if not source.is_file() or hashlib.sha256(source.read_bytes()).hexdigest()!=row['sha256']:
    raise ValueError(f'图表输入版本已变更，请重新运行出图脚本：{source}')
doc=Document();sec=doc.sections[0]
sec.page_width=Cm(21);sec.page_height=Cm(29.7)
sec.left_margin=Cm(2.5);sec.right_margin=Cm(2.5);sec.top_margin=Cm(2.1);sec.bottom_margin=Cm(2.1)
styles=doc.styles
for name in ['Normal','Title','Heading 1','Heading 2','Heading 3']:
 st=styles[name];st.font.name='Arial';st._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'),'SimHei')
 st.font.color.rgb=RGBColor.from_string('172B35')
styles['Normal'].font.size=Pt(10.5)
styles['Normal'].paragraph_format.line_spacing=1.25
styles['Normal'].paragraph_format.space_after=Pt(6)
for name,size in [('Title',20),('Heading 1',16),('Heading 2',12.5),('Heading 3',11)]:
 styles[name].font.size=Pt(size);styles[name].font.bold=True
 styles[name]._element.get_or_add_rPr().rFonts.set(qn('w:eastAsia'),'SimHei')
 styles[name].paragraph_format.keep_with_next=True
styles['Heading 1'].paragraph_format.space_before=Pt(13)
styles['Heading 2'].paragraph_format.space_before=Pt(9)
footer=sec.footer.paragraphs[0];footer.alignment=WD_ALIGN_PARAGRAPH.RIGHT
footer.add_run('组内审阅稿  ·  ')
fld=OxmlElement('w:fldSimple');fld.set(qn('w:instr'),'PAGE');footer._p.append(fld)

def para(text,style=None):
 p=doc.add_paragraph(style=style)
 p.add_run(text)
 return p

def heading(text,level=1): doc.add_heading(text,level)

def table(headers,rows):
 t=doc.add_table(rows=1, cols=len(headers));t.style='Table Grid';t.alignment=WD_TABLE_ALIGNMENT.CENTER
 for cell, text in zip(t.rows[0].cells,headers):
  cell.text=str(text);cell.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
  for run in cell.paragraphs[0].runs:run.bold=True
  shd=OxmlElement('w:shd');shd.set(qn('w:fill'),'E8EFF0');cell._tc.get_or_add_tcPr().append(shd)
 trPr=t.rows[0]._tr.get_or_add_trPr(); rpt=OxmlElement('w:tblHeader');rpt.set(qn('w:val'),'true');trPr.append(rpt)
 for row in rows:
  cells=t.add_row().cells
  for c,v in zip(cells,row):c.text=str(v);c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
 for row in t.rows:
  for cell in row.cells:
   for p in cell.paragraphs:
    p.paragraph_format.space_after=Pt(2)
    for run in p.runs:run.font.size=Pt(9)
 doc.add_paragraph().paragraph_format.space_after=Pt(0)
 return t

def figure(filename,caption,width=15.8):
 p=doc.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER
 p.paragraph_format.keep_with_next=True
 p.add_run().add_picture(str(ROOT/filename),width=Cm(width))
 c=doc.add_paragraph(caption);c.alignment=WD_ALIGN_PARAGRAPH.CENTER
 c.paragraph_format.space_after=Pt(7)
 for r in c.runs:r.font.size=Pt(8.5);r.font.color.rgb=RGBColor.from_string('50616A')

def cat(docu,typ):
 return Counter((r.get('standard_category') or '待核验') for r in docu['records'] if r['resource_type']==typ)
def district(docu): return Counter(r.get('district') or '未知' for r in docu['records'])



# 主结果采用用户指定南京候选主表，既有补检单独作为敏感性分析。
title_style=styles['Title']
for border in title_style.element.xpath('./w:pPr/w:pBdr/w:bottom'):
 border.set(qn('w:val'),'nil')
p=doc.add_paragraph(style='Title');p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.add_run('杭州、南京、徐州文旅资源可视化')
p=doc.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER;p.add_run('课程项目研究报告').bold=True
para('数据口径：南京使用项目仓库公开来源候选主表，保留全部 1,074 条，既有补检标记单独报告；部分点位存在疑似重复、错位和待核验情况。三城结果均描述各自收录的项目样本。')
heading('摘要',1)
para('本报告以杭州、南京和徐州的游玩地点与美食门店数据为对象，比较项目样本的资源构成、类别结构及空间分布。杭州交接主表 257 条，南京开放候选主表 1,074 条，徐州五区交接主表 90 条。三城数据来源、选点规则和覆盖范围不同，图表结果用于描述样本，不代表城市资源总体。杭州专题分析路线共享站点，南京专题展示餐饮原始类目的样本结构和区县分布，徐州专题复算特色地点周边 1 km 的已收录美食门店。南京既有补检提示部分记录疑似重复、错位或待核，研究同时给出剔除疑似问题记录的敏感性对账。')
para('关键词：信息可视化；文旅资源；游玩地点；餐饮门店；样本分布')
heading('第 1 章 研究问题与分析框架',1)
heading('1.1 研究问题',2)
para('三份项目样本中的游玩与美食资源，在类别结构、空间分布和空间关联上有哪些差异？报告先分别介绍各城市的样本来源与专题，再在统一大类和分母口径下对照资源构成、类别及点位分布。每张图同时说明来源、数量、空间范围和局限。')
heading('1.2 研究单位与解释范围',2)
para('游玩资源按可辨识的访问目的地计，美食资源按实体门店计。杭州为项目精选地点及榜单门店；南京来自开放平台候选地点；徐州覆盖五个市辖区的项目与榜单记录。它们不构成全量 POI 普查；未采样、缺失和样本内零记录应区分，不能根据榜单空白推断当地没有资源。')
heading('第 2 章 数据与方法',1)
heading('2.1 数据来源与范围',2)
table(['城市','来源与行政范围','游玩','美食','合计'],[['杭州','项目精选及美食榜单；12 个区县有记录','122','135','257'],['南京','Overture 开放候选点位；11 区行政筛选','246','828','1,074'],['徐州','原地图及高德榜单；五个市辖区','30','60','90']])
para('杭州采用项目固定版本 0ca6df2 及其交接包：153 条原游玩记录按坐标和统计单位筛至 122 条，136 条原美食记录排除 1 条身份存疑记录后保留 135 条。徐州交接包限定泉山、云龙、鼓楼、铜山和贾汪五区，排除美食街代表点。')
para('南京采用用户指定的 public_sources 目录中 Overture Places 2026-11-18.0 候选主表，下载日期为 2026-12-01。采集时间与逐店实地核验日期未知，区县依据点与 Overture 区界的空间匹配推定。主结果保持 1,074 条原样；候选记录不是已逐条核实的城市完整清单。')
heading('2.2 分类、比例与质量处理',2)
para('三城主表保留原始类别，并按地点用途或门店经营类型映射为统一类别。游玩包括自然景观、历史文化、博物馆与展览、公园与休闲及商业与娱乐等；美食包括正餐、小吃、饮品甜品及其他餐饮。资源构成分母是该城游玩与美食样本之和；类别比例分母是该城该资源类型的样本量。杭州原榜单未将饮品甜品和其他餐饮独立采样，比较图以斜纹标记。')
para('现有南京补检覆盖全部 246 条游玩记录与 101 条重点餐饮记录。其余 727 条餐饮未被该重点补检覆盖，并不表示无问题。补检结论是候选处置建议，未经逐条最终核定；正文图表基于原始候选主表，另列剔除疑似重复或排除标记后的敏感性对账，不将待核验一律视为错误。')
table(['类型','原表','可纳入','待核验','疑似重复','排除','补检未覆盖','敏感性保留'],[['游玩','246','43','173','30','0','0','216'],['美食','828','31','63','5','2','727','821']])
para('敏感性口径只临时去掉上表 30 条疑似重复游玩点和 7 条疑似重复或建议排除的餐饮记录，得到 1,037 条。其作用是检查某些结论对标记记录的依赖程度，不等于已完成全部去重或纠正；逐条理由和 ID 保存在补检对账文件。')
heading('2.3 坐标与空间分析',2)
para('静态图中，杭州和徐州使用 GCJ-02 点位与 DataV 区界；南京使用 WGS84 原始点位与同版 Overture WGS84 区界。各城市分别对齐，不将不同参考系的点与边界混用。网页为匹配 GCJ-02 底图，对南京点位采用近似转换并保留原始经纬度；该转换仅用于展示，不能修复来源点本身的错位。')
para('真实共同采集边界未获证明，不将行政区界视为完整采样边界。本报告使用类别份额、区县样本数量和点位图作描述，不计算声称覆盖完整的三城 1 km 网格集聚或双高关联。徐州特色点 1 km 结果按 GCJ-02 点位间 Haversine 近似直线距离计算，只统计交接表中的已收录门店。')
heading('第 3 章 杭州文旅资源专题',1)
heading('3.1 类别与区域',2)
para('杭州游玩样本中，历史文化 47 条（47/122，38.5%）、自然景观 27 条（22.1%）、博物馆与展览 22 条（18.0%）、商业与娱乐 14 条（11.5%）、公园与休闲 12 条（9.8%）。美食中正餐 83 家（83/135，61.5%）、小吃 52 家（38.5%）。西湖、上城、拱墅三区共有游玩样本 73 条（59.8%）和美食样本 62 条（45.9%）；建德市样本中无记录，但覆盖未知。')
figure('hangzhou_figures/fig_3_1_hangzhou_map.png','图 3-1  杭州游玩与美食样本分布。来源：杭州交接包。')
heading('3.2 多路线共享站点',2)
para('杭州路线数据包含 42 条路线、139 次站点引用和 122 个不同站点。按路线内相邻站点建立无向边并去重，得到 92 条边；14 个站点被两条及以上路线共享。九溪烟树、胡庆余堂和河坊街各出现在 3 条路线中。路线站点集与横向主表的 122 个游玩点是两组不同记录。')
heading('第 4 章 南京文旅资源专题',1)
heading('4.1 开放候选样本与类别',2)
para('南京候选主表包含 246 条游玩和 828 条餐饮记录，经过南京 11 区行政范围筛选。游玩中历史文化 107 条（43.5%），公园与休闲 69 条（28.0%）；餐饮统一大类中饮品甜品 325 条（39.3%），正餐 243 条（29.3%），其他餐饮 225 条（27.2%），小吃 35 条（4.2%）。这些数值反映开放平台的类目和所选样本，并非南京全市供给。')
heading('4.2 餐饮原始类目与区县',2)
para('南京候选表的 828 条餐饮记录分布于 44 个原始类目。coffee_shop 为 263 条（31.8%），fast_food_restaurant 为 223 条（26.9%），chinese_restaurant 为 90 条（10.9%）。原始平台类目并不等同于南京特色菜系；仅凭门店名称形成的鸭血粉丝、汤包等线索仍需逐店核验，不能据此给地方美食做完整排序。')
figure('three_city_results/图4-4_南京原始美食品类树图.png','图 4-1  南京候选餐饮样本的原始类目构成。矩形面积表示样本数，分母 n=828。')
para('按候选表的区县字段，秦淮区收录 169 条餐饮、玄武区 151 条、鼓楼区 124 条。图 4-2 以每个原始类目在全市候选表中的数量为分母，查看其中有多少分布在所列区县。例如 90 条中餐馆候选中，秦淮区 25 条（27.8%）、玄武区 23 条（25.6%）。区县按候选点空间匹配推定，个别坐标错位会影响结果。')
figure('three_city_results/图4-5_南京区县美食品类热力图.png','图 4-2  南京候选餐饮样本的区县与原始类目。格内为数量及占同类目样本比例。')
heading('4.3 已有补检和敏感性结果',2)
para('既有补检对全部游玩候选作了标记：43 条可纳入、173 条待核验、30 条疑似重复。对 101 条重点餐饮记录的标记为可纳入 31 条、待核验 63 条、疑似重复 5 条、建议排除 2 条；另有 727 条餐饮未覆盖。补检记录报告了跨区重复、位置偏差及大学误分类等问题，逐条理由仍需结合原始证据复核。')
para('若仅为敏感性分析剔除补检标记的 37 条疑似重复或建议排除记录，游玩由 246 降至 216 条、美食由 828 降至 821 条，合计 1,037 条；游玩占比由 22.9% 降至 20.8%。这不改变原始主表，也不证明余下记录均已验证。')
heading('第 5 章 徐州文旅资源专题',1)
heading('5.1 类别与区县',2)
para('徐州 30 条游玩样本中，自然景观 10 条（33.3%）、历史文化 8 条（26.7%）、公园与休闲 6 条（20.0%）。60 条美食样本中，正餐 32 家（53.3%）、小吃 26 家（43.3%）、饮品甜品 2 家（3.3%）。泉山、云龙、鼓楼三区合计 80 条，占徐州总样本 88.9%；这是三个行政区的合计，不等于已证明同一数值落在更小的老城区。')
figure('handoff/xuzhou/xuzhou_figures/fig5_2_xuzhou_categories.png','图 5-1  徐州交接样本的原始类别结构。游玩 n=30，美食 n=60。')
heading('5.2 特色地点周边的已收录门店',2)
para('以交接表中的 10 处特色点为中心，回龙窝周边 1 km 有 23 家已收录美食门店，彭城广场 19 家，快哉亭公园 17 家。对交接主表重新计算后，10 处地点的数量与组员提供的统计表一致。不同缓冲圈可能重叠，且榜单不代表全部实际门店；不能将各圈数量相加或推断完整配套。')
figure('stage_hz_xz/图5-4_徐州周边美食样本.png','图 5-2  徐州 10 处特色点 1 km 范围内的已收录美食样本。')
heading('第 6 章 三城横向比较',1)
heading('6.1 资源构成',2)
para('以各城市游玩和美食样本之和为分母：杭州游玩占 47.5%（122/257）、美食占 52.5%；南京候选表分别为 22.9%（246/1,074）和 77.1%；徐州分别为 33.3%（30/90）和 66.7%。三城来源、筛选范围与选点规则不同，比例不能解释为实际城市资源供给的构成。')
figure('three_city_results/图6-1_三城样本构成.png','图 6-1  三城游玩与美食样本构成。南京使用指定的开放候选主表。')
heading('6.2 统一类别结构',2)
para('以各城同类型样本为分母，历史文化在杭州游玩样本中占 38.5%（47/122）、南京候选样本中占 43.5%（107/246）、徐州占 26.7%（8/30）；徐州自然景观占 33.3%（10/30）。南京饮品甜品占其餐饮候选 39.3%（325/828），但杭州榜单没有独立采样这一类别，因此不能把杭州对应格解释为零，也不能直接推断城市消费偏好。')
figure('three_city_results/图6-2_三城类别结构.png','图 6-2  各统一类别占本城同类型样本的比例。斜纹表示杭州未单独采样。')
heading('6.3 空间分布与关联条件',2)
para('三联点位图统一使用游玩蓝圆、美食橙菱形。南京使用原始 WGS84 点和同坐标区界，杭州、徐州使用 GCJ-02 点和 DataV 区界。三个面板采用独立比例尺；南京候选点存在待核错位，图形仅展示数据记录，不能作为定位或导航依据。')
figure('three_city_results/图6-3_三城样本分布.png','图 6-3  三城已收录样本的点位分布，南京候选点部分待核。')
para('三城的实际共同采集边界未知，行政范围内同时有游玩与美食记录不能证明完整覆盖。故本报告不将区县空白当作全部资源缺失，也不报告声称覆盖完整的 1 km 网格集聚和双变量关系。若后续取得可核实的共同覆盖多边形，应先统一米制投影，再按固定网格原点和规则复算。')
heading('第 7 章 结论与局限',1)
para('当前项目样本中，杭州游玩记录的历史文化类别占比最高；南京开放候选餐饮以咖啡店和快餐店原始类目较多；徐州五区游玩样本中自然景观类别占比最高。杭州路线共享站点与徐州地点附近的收录门店展示了两种不同的关系可视化。以上结论均限于各自纳入样本，不代表城市总体。')
para('限制包括三城来源和行政范围不同、南京候选记录存在疑似重复与错位、真实采集覆盖未知，以及跨平台分类粒度不一致。后续应由南京数据负责人复核补检清单、确认候选口径及最终章节，必要时更正位置和去重；数据版本改变后重新运行校验、统计、网页构建与报告生成。')
heading('附录 A 数据来源与复现',1)
para('输入数据为 handoff/hangzhou/hangzhou_poi.json、handoff/nanjing/public_sources/nanjing_poi.json 和 handoff/xuzhou/xuzhou_poi.json。南京补检逐条标记、敏感性对账、三城统计表、图表及输入文件 SHA-256 位于 three_city_results/。运行 scripts/audit_nanjing.py、scripts/three_city_analysis.py 和 scripts/nanjing_figures.py 可复现对应结果。')
para('网页版本由 scripts/prepare_review_data.py 生成显示用数据，再由 scripts/build_data.py 构建。南京原始 WGS84 经纬度在网页数据中保留，转换后的坐标仅用于网页底图显示。徐州 1 km 表和图由 scripts/two_city_analysis.py 复算。')
heading('附录 B 数据与边界署名',1)
para('杭州项目固定版本：https://github.com/DingZhenV5/hangzhou-atlas/tree/0ca6df2 。徐州原地图：https://letianhu17.github.io/xuzhou-cityatlas/ 。南京点位来源为 Overture Maps Foundation Places，南京区界来源为 OpenStreetMap contributors 与 Overture Maps Foundation；逐条来源和 CDLA-Permissive-2.0、Apache-2.0、CC0-1.0、ODbL 1.0 等许可信息见南京原交接包及其 licenses 文件夹。')
para('南京候选交接与补检记录：https://github.com/DingZhenV5/city-atlas-web/tree/8d09037/handoff/nanjing 。杭州与徐州区界来自 DataV。各数据源的选点及核验说明见对应 metadata。')
OUT.parent.mkdir(exist_ok=True);doc.save(OUT);print(OUT)
