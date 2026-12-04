#!/usr/bin/env python3
"""南京开放候选样本：原始餐饮类目的树图和区县热力图。"""
from collections import Counter
import csv,json
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle
from matplotlib import font_manager
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'three_city_results';OUT.mkdir(exist_ok=True)
doc=json.loads((ROOT/'handoff/nanjing/public_sources/nanjing_poi.json').read_text(encoding='utf-8'))
foods=[r for r in doc['records'] if r['resource_type']=='food']
counts=Counter(r.get('original_category') or '未分类' for r in foods)
top=counts.most_common(7); topnames={k for k,n in top}; other=len(foods)-sum(n for k,n in top)
labels={'coffee_shop':'咖啡店','fast_food_restaurant':'快餐店','chinese_restaurant':'中餐馆',
 'restaurant':'餐厅','italian_restaurant':'意大利餐厅','pizza_restaurant':'披萨店',
 'bubble_tea_shop':'奶茶店','cafe':'咖啡馆'}
fontnames={f.name for f in font_manager.fontManager.ttflist}
plt.rcParams.update({'font.family':'sans-serif','font.sans-serif':[x for x in ['Hiragino Sans GB','Arial Unicode MS','Heiti TC'] if x in fontnames]+['DejaVu Sans'], 'axes.unicode_minus':False,'svg.fonttype':'path','figure.facecolor':'#FCFAF5','savefig.facecolor':'#FCFAF5','text.color':'#172B35','axes.facecolor':'#FCFAF5'})
PAPER='#FCFAF5';INK='#172B35';SUB='#50616A'
def save(fig,name):
 fig.savefig(OUT/(name+'.png'),dpi=300,facecolor=PAPER)
 svg=OUT/(name+'.svg');fig.savefig(svg,facecolor=PAPER)
 svg.write_text('\n'.join(line.rstrip() for line in svg.read_text(encoding='utf-8').splitlines())+'\n',encoding='utf-8')
 plt.close(fig)
# Slice rectangles keep area proportional to count and give room to label each top category.
fig,ax=plt.subplots(figsize=(8.5,4.5));fig.text(.045,.96,'南京美食候选样本的原始类目',fontsize=15,weight='bold',va='top');fig.text(.045,.885,'矩形面积表示样本数；显示前三类及其余类目',fontsize=9,color=SUB)
# Use two balanced rows, each rectangle's area exactly n / 828 of total area.
treemap_top=top[:3];treemap_other=len(foods)-sum(n for _,n in treemap_top)
groups=[treemap_top[:2],[treemap_top[2],('其他原始类目',treemap_other)]];palette=['#9B4321','#C65D2F','#D47A4B','#8EADB6'];y=0
for group in groups:
 total=sum(n for _,n in group);h=total/len(foods);x=0
 for k,n in group:
  w=n/total;idx=([k for k,_ in treemap_top]+['其他原始类目']).index(k);col=palette[idx]
  ax.add_patch(Rectangle((x,y),w,h,facecolor=col,edgecolor=PAPER,linewidth=3))
  name=labels.get(k,k);fsize=8.6 if w<.18 else 10
  ax.text(x+w/2,y+h/2,f'{name}\n{n} 家\n{n/len(foods):.1%}',ha='center',va='center',fontsize=fsize,color='white' if idx<3 else INK,weight='bold')
  x+=w
 y+=h
ax.set_xlim(0,1);ax.set_ylim(0,1);ax.axis('off')
fig.text(.045,.03,'注：平台类目不等同于南京特色菜系；部分候选门店仍需核验。分母 n=828。',fontsize=8,color=SUB)
fig.subplots_adjust(left=.045,right=.965,top=.78,bottom=.12);save(fig,'图4-4_南京原始美食品类树图')

cats=[k for k,n in top[:6]];dists=[d for d,n in Counter(r.get('district') or '未知' for r in foods).most_common(7)]
lookup=Counter((r.get('district') or '未知',r.get('original_category') or '未分类') for r in foods)
rows=[{'区县':d,'原始类目':c,'中文说明':labels.get(c,c),'计数':lookup[d,c],'该类目总数':counts[c],'占该类目比例':lookup[d,c]/counts[c]} for d in dists for c in cats]
with (OUT/'表4-5_南京区县美食类目.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
fig,ax=plt.subplots(figsize=(8.8,5.4));fig.text(.045,.96,'南京餐饮类目的区县分布',fontsize=15,weight='bold',va='top');fig.text(.045,.9,'格内为样本数，颜色为该区占此类目南京样本的比例',fontsize=9,color=SUB)
mat=[[lookup[d,c]/counts[c] for c in cats] for d in dists]
im=ax.imshow(mat,cmap='Oranges',vmin=0,vmax=.40,aspect='auto')
for i,d in enumerate(dists):
 for j,c in enumerate(cats):
  n=lookup[d,c];v=mat[i][j];ax.text(j,i,f'{n}\n{v:.0%}',ha='center',va='center',fontsize=8,color='white' if v>.24 else INK)
ax.set_yticks(range(len(dists)),dists);ax.set_xticks(range(len(cats)),[labels.get(c,c) for c in cats],rotation=20,ha='right',fontsize=8)
ax.tick_params(length=0);[s.set_visible(False) for s in ax.spines.values()]
fig.subplots_adjust(left=.13,right=.93,top=.80,bottom=.24)
cax=fig.add_axes([.25,.12,.46,.025]);cb=fig.colorbar(im,cax=cax,orientation='horizontal');cb.set_label('占该原始类目样本的比例',fontsize=8);cb.ax.tick_params(labelsize=8)
fig.text(.045,.025,'注：展示门店样本数前 7 的区县与前 6 的原始类目；分母为各类目在南京的全部样本数。',fontsize=8,color=SUB)
save(fig,'图4-5_南京区县美食品类热力图')
print('南京餐饮样本',len(foods),'类目',len(counts),'前七',top,'其他',other)
