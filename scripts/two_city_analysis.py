#!/usr/bin/env python3
"""从交接文件生成有版本标记的三城比较预览，不改动主表。

南京使用 WGS84 候选样本和对应 WGS84 边界，杭州、徐州使用 GCJ-02。
在候选数据和城市专题由负责人确认之前，输出只作为内部审阅稿。
"""
from __future__ import annotations
import csv
import hashlib
import json
import math
from collections import Counter
from pathlib import Path

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Patch, Polygon, Rectangle
from matplotlib.collections import PatchCollection
from matplotlib.lines import Line2D
from matplotlib import font_manager

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'stage_hz_xz'
OUT.mkdir(exist_ok=True)
INPUTS = [
    ('杭州', ROOT / 'handoff/hangzhou/hangzhou_poi.json', ROOT / 'geo/330100.json', '杭州交接数据'),
    ('徐州', ROOT / 'handoff/xuzhou/xuzhou_poi.json', ROOT / 'geo/320300.json', '用户提供的徐州交接数据'),
]
PLAY = ['自然景观', '历史文化', '博物馆与展览', '公园与休闲', '商业与娱乐', '其他', '待核验']
FOOD = ['正餐门店', '小吃门店', '饮品甜品门店', '其他餐饮门店', '待核验']
BLUE, ORANGE, INK, MUTED, PAPER, GRID = '#286493', '#C65D2F', '#172B35', '#50616A', '#FCFAF5', '#DDE4E5'
FONTS = {f.name for f in font_manager.fontManager.ttflist}
plt.rcParams.update({'font.sans-serif': [x for x in ['Hiragino Sans GB', 'Arial Unicode MS', 'Heiti TC'] if x in FONTS] + ['DejaVu Sans'],
    'font.family':'sans-serif','axes.unicode_minus':False,'svg.fonttype':'path','figure.facecolor':PAPER,
    'axes.facecolor':PAPER,'savefig.facecolor':PAPER,'text.color':INK,'axes.labelcolor':INK,
    'xtick.color':MUTED,'ytick.color':INK,'font.size':9})


def load(path):
    return json.loads(path.read_text(encoding='utf-8'))

def write_csv(name, rows, fields):
    with (OUT / name).open('w', encoding='utf-8-sig', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)

def save(fig, name):
    fig.savefig(OUT / f'{name}.png', dpi=300, facecolor=PAPER)
    svg = OUT / f'{name}.svg'
    fig.savefig(svg, facecolor=PAPER)
    svg.write_text('\n'.join(line.rstrip() for line in svg.read_text(encoding='utf-8').splitlines())+'\n',encoding='utf-8')
    plt.close(fig)

cities = []
manifest = []
for city, path, geo_path, review in INPUTS:
    doc = load(path)
    assert doc['city'] == city
    records = doc['records']
    assert all(x.get('resource_type') in ('play','food') for x in records)
    ids = [x['id'] for x in records]
    assert len(ids) == len(set(ids))
    cities.append((city, doc, load(geo_path), review))
    for role, item in [('data',path),('boundary',geo_path)]:
        manifest.append({'city':city,'role':role,'path':str(item.relative_to(ROOT)),
                         'sha256':hashlib.sha256(item.read_bytes()).hexdigest(),
                         'coordinate_system':doc['coordinate_system'], 'review_status':review})
write_csv('输入版本与校验值.csv', manifest, ['city','role','path','sha256','coordinate_system','review_status'])

rows = []
catrows = []
districtrows = []
for city, doc, _, status in cities:
    rs = doc['records']
    for typ, cats in [('play',PLAY),('food',FOOD)]:
        sub = [r for r in rs if r['resource_type'] == typ]
        counts = Counter(r.get('standard_category') or '待核验' for r in sub)
        assert sum(counts.values()) == len(sub)
        coords = sum(r.get('longitude') is not None and r.get('latitude') is not None for r in sub)
        rows.append({'城市':city,'类型':typ,'条数':len(sub),'占本城总样本比例':len(sub)/len(rs),
                     '有坐标数':coords,'区县未知数':sum(not r.get('district') for r in sub),'状态':status})
        for cat in cats:
            catrows.append({'城市':city,'类型':typ,'统一类别':cat,'条数':counts[cat],
                            '分母':len(sub),'占比':counts[cat]/len(sub) if sub else None,
                            '解释':'样本未覆盖该分类，不能判断总体' if city=='杭州' and typ=='food' and cat in ('饮品甜品门店','其他餐饮门店') else '样本内计数'})
        for district, n in sorted(Counter(r.get('district') or '未知' for r in sub).items()):
            districtrows.append({'城市':city,'类型':typ,'区县':district,'条数':n,'分母':len(sub),'本类型样本占比':n/len(sub) if sub else None})
write_csv('表6-1_三城资源构成.csv',rows,['城市','类型','条数','占本城总样本比例','有坐标数','区县未知数','状态'])
write_csv('表6-2_统一类别结构.csv',catrows,['城市','类型','统一类别','条数','分母','占比','解释'])
write_csv('表6-3_区县样本分布.csv',districtrows,['城市','类型','区县','条数','分母','本类型样本占比'])

# Composition: sample and source warnings are part of each figure, not only the report.
fig, ax = plt.subplots(figsize=(7.8, 3.5))
fig.text(.07,.96,'杭州与徐州的游玩、美食样本构成',fontsize=15,weight='bold',va='top')
fig.text(.07,.865,'杭州项目样本与徐州五区交接样本',fontsize=9,color=MUTED)
for i,(city,doc,_,_) in enumerate(cities):
    cnt=Counter(r['resource_type'] for r in doc['records']); p=cnt['play']; f=cnt['food']; t=p+f
    y=len(cities)-1-i
    ax.barh(y,p/t,color=BLUE,height=.50)
    ax.barh(y,f/t,left=p/t,color=ORANGE,height=.50)
    ax.text(p/t/2,y,f'游玩  {p}  |  {p/t:.1%}',color='white',ha='center',va='center',fontsize=9,weight='bold')
    ax.text(p/t+f/t/2,y,f'美食  {f}  |  {f/t:.1%}',color='white',ha='center',va='center',fontsize=9,weight='bold')
ax.set_yticks(list(reversed(range(len(cities)))),[city for city,_,_,_ in cities]);ax.set_xlim(0,1)
ax.set_xticks([0,.25,.5,.75,1],['0%','25%','50%','75%','100%'])
ax.set_xlabel('占本城游玩和美食样本总数的比例');ax.tick_params(axis='y',length=0)
ax.axvline(.5,color=INK,alpha=.4,ls='--',lw=.8)
for sp in ax.spines.values():sp.set_visible(False)
fig.text(.07,.045,'注：比例反映已收录样本，两地来源、区域范围与选点规则不同。',fontsize=8,color=MUTED)
fig.subplots_adjust(left=.13,right=.96,top=.76,bottom=.23)
save(fig,'图6-1_杭州徐州资源构成')

# Use one common colour scale, separating non-sampled categories from observed zero counts.
fig, axes = plt.subplots(1,2,figsize=(8.8,5.1),gridspec_kw={'width_ratios':[1.05,1]})
fig.text(.04,.97,'杭州与徐州样本的统一类别构成',fontsize=15,weight='bold',va='top')
fig.text(.04,.895,'颜色表示该城相应资源类型样本中的占比',fontsize=9,color=MUTED)
for ax,typ,cats,title in [(axes[0],'play',PLAY,'游玩类别'),(axes[1],'food',FOOD,'美食类别')]:
    matrix=[]
    for cat in cats:
        row=[]
        for city, doc, _, _ in cities:
            vals=[r for r in doc['records'] if r['resource_type']==typ]
            row.append(sum((r.get('standard_category') or '待核验')==cat for r in vals)/len(vals) if vals else float('nan'))
        matrix.append(row)
    im=ax.imshow(matrix,cmap='Blues',vmin=0,vmax=1,aspect='auto')
    for i,cat in enumerate(cats):
        for j,(city,doc,_,_) in enumerate(cities):
            gap=city=='杭州' and typ=='food' and cat in ('饮品甜品门店','其他餐饮门店')
            if gap:
                ax.add_patch(Rectangle((j-.5,i-.5),1,1,facecolor='#E5E8E7',edgecolor='#AEBEC0',hatch='///'))
                ax.text(j,i,'未采样',ha='center',va='center',fontsize=8,color=MUTED)
            else:
                v=matrix[i][j];ax.text(j,i,f'{v:.1%}',ha='center',va='center',fontsize=8.5,color='white' if v>.53 else INK)
    ax.set_title(title,loc='left',fontsize=10,weight='bold',pad=10)
    ax.set_xticks(range(len(cities)),[city for city,_,_,_ in cities]);ax.set_yticks(range(len(cats)),cats)
    ax.tick_params(length=0);[sp.set_visible(False) for sp in ax.spines.values()]
fig.subplots_adjust(left=.16,right=.98,top=.79,bottom=.25,wspace=.72)
cax=fig.add_axes([.29,.14,.45,.025])
cb=fig.colorbar(im,cax=cax,orientation='horizontal')
cb.set_label('占该城同类型样本的比例',fontsize=8,labelpad=1)
cb.ax.tick_params(labelsize=8,pad=1)
fig.text(.04,.025,'注：每格分母为本城该资源类型总数；零值表示样本内无记录，不代表城市实际为零。',fontsize=8,color=MUTED)
save(fig,'图6-2_杭州徐州类别构成')

# Different reference systems are kept within their own panel; no coordinate transformation is implied.
fig, axes=plt.subplots(1,2,figsize=(8.4,4.6))
fig.text(.04,.97,'杭州与徐州的游玩、美食样本分布',fontsize=15,weight='bold',va='top')
fig.text(.04,.9,'蓝色为游玩点、橙色为美食门店，两地地图比例尺不同',fontsize=9,color=MUTED)
for ax,(city,doc,geo,_) in zip(axes,cities):
    patches=[]; names=set(r.get('district') for r in doc['records'] if r.get('district'))
    for feat in geo['features']:
        props=feat.get('properties',{});name=props.get('name') or props.get('names',{}).get('primary')
        if city=='徐州' and name not in names: continue
        geom=feat['geometry']; polys=geom['coordinates'] if geom['type']=='MultiPolygon' else [geom['coordinates']]
        for poly in polys:
            if poly and poly[0]: patches.append(Polygon(poly[0],closed=True))
    ax.add_collection(PatchCollection(patches,facecolor='#F1EEE7',edgecolor='#AEBEC0',linewidth=.5,zorder=1))
    for typ,col,mark,label in [('play',BLUE,'o','游玩'),('food',ORANGE,'D','美食')]:
        p=[r for r in doc['records'] if r['resource_type']==typ and r.get('longitude') is not None and r.get('latitude') is not None]
        ax.scatter([r['longitude'] for r in p],[r['latitude'] for r in p],c=col,marker=mark,s=9,alpha=.72,edgecolor='white',linewidth=.15,zorder=3,label=label)
    ax.autoscale_view();xmin,xmax=ax.get_xlim();ymin,ymax=ax.get_ylim()
    lat=(ymin+ymax)/2;ax.set_aspect(1/math.cos(math.radians(lat)))
    km=20 if city!='徐州' else 10;dlon=km/(111.32*math.cos(math.radians(lat)))
    if dlon>(xmax-xmin)*.35: km=5;dlon=km/(111.32*math.cos(math.radians(lat)))
    x=xmin+.07*(xmax-xmin); y=ymin+.06*(ymax-ymin)
    ax.plot([x,x+dlon],[y,y],color=INK,lw=2);ax.text(x+dlon/2,y+(ymax-ymin)*.03,f'{km} km',ha='center',fontsize=7)
    p=sum(r['resource_type']=='play' and r.get('longitude') is not None and r.get('latitude') is not None for r in doc['records']); f=sum(r['resource_type']=='food' and r.get('longitude') is not None and r.get('latitude') is not None for r in doc['records'])
    ax.set_title(f'{city}  游玩 {p} / 美食 {f}\n{doc["coordinate_system"]}',loc='left',fontsize=9,weight='bold')
    ax.set_xticks([]);ax.set_yticks([]);[sp.set_visible(False) for sp in ax.spines.values()]
fig.legend(handles=[Line2D([],[],marker='o',color='none',markerfacecolor=BLUE,markeredgecolor=BLUE,label='游玩'),Line2D([],[],marker='D',color='none',markerfacecolor=ORANGE,markeredgecolor=ORANGE,label='美食')],loc='lower left',bbox_to_anchor=(.04,.09),ncol=2,frameon=False,fontsize=8)
fig.text(.04,.025,'注：点位为 GCJ-02，区界为 DataV 数据；徐州范围为五个市辖区。',fontsize=8,color=MUTED)
fig.subplots_adjust(left=.035,right=.985,top=.79,bottom=.21,wspace=.16)
save(fig,'图6-3_杭州徐州点位分布')
print('输出:',OUT)
for city,doc,_,_ in cities:
 print(city, len(doc['records']), dict(Counter(r['resource_type'] for r in doc['records'])), doc['coordinate_system'])

# 徐州 10 个特色点：复算收录门店内的近邻，不推断全部门店或覆盖完整性。
def haversine_m(a,b):
    p1,p2=map(math.radians,(a['latitude'],b['latitude']))
    dp=p2-p1;dl=math.radians(b['longitude']-a['longitude'])
    z=math.sin(dp/2)**2+math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2
    return 2*6371008.8*math.asin(math.sqrt(z))
xzdoc=cities[1][1]; byid={r['id']:r for r in xzdoc['records']}; xfood=[r for r in xzdoc['records'] if r['resource_type']=='food' and r.get('latitude') is not None and r.get('longitude') is not None]
with (ROOT/'handoff/xuzhou/xuzhou_figures/xuzhou_1km_nearby_food.csv').open(encoding='utf-8-sig',newline='') as f: features=list(csv.DictReader(f))
nearrows=[]
for item in features:
    r=byid[item['id']];near=[x for x in xfood if haversine_m(r,x)<=1000]
    counts=Counter(x.get('standard_category') or '待核验' for x in near)
    nearrows.append({'id':r['id'],'名称':r['name'],'区县':r.get('district'),'1km内样本数':len(near),
       **{k:counts.get(k,0) for k in ['正餐门店','小吃门店','饮品甜品门店','其他餐饮门店','待核验']}})
nearrows.sort(key=lambda r:-r['1km内样本数'])
write_csv('表5-4_徐州特色点1公里样本数.csv',nearrows,['id','名称','区县','1km内样本数','正餐门店','小吃门店','饮品甜品门店','其他餐饮门店','待核验'])
fig,ax=plt.subplots(figsize=(7.8,5.2))
fig.text(.06,.965,'徐州特色点周边的已收录美食门店',fontsize=15,weight='bold',va='top')
fig.text(.06,.89,'以所选文旅点为圆心，统计 1 km 直线距离内的门店样本',fontsize=9,color=MUTED)
catcolors=[('正餐门店','#A44A22'),('小吃门店',ORANGE),('饮品甜品门店','#E9A477'),('其他餐饮门店','#E8BC9C'),('待核验','#AEBEC0')]
for i,r in enumerate(nearrows):
    y=len(nearrows)-1-i;start=0
    for cat,color in catcolors:
        n=r[cat]
        if n: ax.barh(y,n,left=start,color=color,height=.66);start+=n
    ax.text(start+.35,y,str(start),va='center',fontsize=8.5,color=INK)
ax.set_yticks(list(reversed(range(len(nearrows)))),[r['名称'] for r in nearrows],fontsize=8.5)
ax.set_xlim(0,max(r['1km内样本数'] for r in nearrows)+3);ax.set_xlabel('收录门店数（家）');ax.tick_params(axis='y',length=0)
ax.xaxis.grid(True,color=GRID);ax.set_axisbelow(True)
for s in ax.spines.values():s.set_visible(False)
fig.legend(handles=[Patch(facecolor=c,label=n.replace('门店','')) for n,c in catcolors[:3]],loc='lower left',bbox_to_anchor=(.15,.095),frameon=False,ncol=3,fontsize=8)
fig.text(.06,.025,'注：仅统计交接样本，不代表周边门店总量；不同圆可能重叠，不能相加。',fontsize=8,color=MUTED)
fig.subplots_adjust(left=.25,right=.94,top=.80,bottom=.21)
save(fig,'图5-4_徐州周边美食样本')
