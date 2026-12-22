"""从 data/comparison.js 和 data/atlas.js 区界 生成第六章插图。Python 3 + numpy + matplotlib，需安装中文字体。"""
from pathlib import Path
from collections import Counter
import json
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager as fm
from matplotlib.patches import Rectangle, Polygon
from matplotlib.collections import PatchCollection
from matplotlib import patheffects as pe

OUT = Path(__file__).resolve().parent
source = (OUT.parent / 'data/atlas.js').read_text(encoding='utf-8')
atlas = json.loads(source.split('window.ATLAS = ', 1)[1].strip().rstrip(';'))
cities = [next(c for c in atlas['cities'] if c['key'] == k) for k in ['hangzhou','nanjing','xuzhou']]
snapshot=json.loads((OUT.parent/'data/comparison.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))
for c in cities:
    c['records']=snapshot[c['key']]
    assert {r['district'] for r in c['records']} <= {f['properties']['name'] for f in c['geo']['features']}
ink, sub, grid, paper = '#172B35', '#526975', '#DCE4E5', '#FFFDF9'
blue, orange, teal, purple = '#246795', '#C65C30', '#247B79', '#735885'
fonts = {f.name for f in fm.fontManager.ttflist}
face = next(f for f in ['Hiragino Sans GB','Noto Sans CJK SC','Microsoft YaHei','Source Han Sans SC','SimHei','Arial Unicode MS'] if f in fonts)
plt.rcParams.update({'font.family':face,'text.color':ink,'svg.fonttype':'path','svg.hashsalt':'atlas-6',
                     'axes.unicode_minus':False,'axes.facecolor':paper,'figure.facecolor':paper})
def canvas(h):
    fig=plt.figure(figsize=(8,h/100))
    ax=fig.add_axes([0,0,1,1],xlim=(0,800),ylim=(h,0))
    ax.set_axis_off()
    return fig,ax
def label(ax,x,y,s,size=11,color=ink,align='left',strong=False):
    t=ax.text(x,y,s,ha=align,va='center',fontsize=size,color=color,zorder=10)
    if strong:t.set_path_effects([pe.withStroke(linewidth=.38,foreground=color)])
    return t
def rect(ax,x,y,w,h,color,**kwargs):
    ax.add_patch(Rectangle((x,y),w,h,fc=color,ec='none',**kwargs))
def line(ax,x,y,X,Y,c=grid,lw=.7,**kw):
    ax.plot([x,X],[y,Y],color=c,lw=lw,**kw)
def save(fig,name):
    for ext in ['svg','png']:
        fig.savefig(OUT/f'{name}.{ext}',dpi=300,facecolor=paper,metadata={'Date':None} if ext=='svg' else None)
    plt.close(fig)
def ribbon(ax,x0,x1,top,bot,endtop,endbot,c,alpha):
    u=np.linspace(0,1,120)
    t=u*u*(3-2*u)
    ax.fill_between(x0+u*(x1-x0),top+(endtop-top)*t,bot+(endbot-bot)*t,color=c,alpha=alpha,lw=0)

def analyse(c):
    assert not c.get('placeholder') and c['coordinate_system']=='GCJ-02'
    rs=c['records']
    p,f=[[r for r in rs if r['resource_type']==t] for t in ('play','food')]
    assert len(p)+len(f)==len(rs) and len({r['id'] for r in rs})==len(rs)
    assert all(r['district'] and r['standard_category'] and r['latitude'] and r['longitude'] for r in rs)
    pc,fc=[Counter(r['district'] for r in k) for k in (p,f)]
    gap={d:100*(pc[d]/len(p)-fc[d]/len(f)) for d in sorted(pc.keys()|fc.keys())}
    a,b=[np.radians([[r['longitude'],r['latitude']] for r in k if r['distance_ok']]) for k in (p,f)]
    dx,dy=np.moveaxis(a[:,None,:]-b[None,:,:],-1,0)
    d=12742.0176*np.arcsin(np.sqrt(np.sin(dy/2)**2+np.cos(a[:,1,None])*np.cos(b[:,1])*np.sin(dx/2)**2))
    c.update(p=p,f=f,pc=pc,fc=fc,gap=gap,tv=sum(map(abs,gap.values()))/2,dist=[d.min(1),d.min(0)])
    print(c['city'],len(p),len(f),round(c['tv'],2),[(round(float(np.median(v)),3),[int(sum(v<=t)) for t in (1,3,5)]) for v in c['dist']])
for c in cities:analyse(c)

def composition():
    fig,ax=canvas(457)
    unit=310/sum(len(c['records']) for c in cities)
    totals=[sum(len(c[k]) for c in cities) for k in ('p','f')]
    label(ax,16,23,'城市样本',11,sub)
    label(ax,236,23,'游玩与美食的记录数',11,sub,'center')
    label(ax,774,23,'三城合计',11,sub,'right')
    line(ax,16,43,782,43)
    # 城市块间留空。左侧标签独立排列，窄流带仍按原始记录数绘制。
    starts=[77+20*i+unit*sum(len(t['records']) for t in cities[:i]) for i in range(3)]
    ends=[72,427-totals[1]*unit]
    for i,(c,y) in enumerate(zip(cities,starts)):
        n=len(c['records'])
        lab=y+n*unit/2
        label(ax,16,lab-12,c['city'],15,ink,strong=True)
        label(ax,16,lab+13,f'{n:,} 条',10.6,sub)
        for j,(k,col) in enumerate(zip(('p','f'),(blue,orange))):
            count=len(c[k]);h=count*unit;end=ends[j]
            ribbon(ax,280,655,y,y+h,end,end+h,col,.47 if i!=1 else .62)
            rect(ax,271,y,9,h,col);rect(ax,655,end,9,h,col)
            label(ax,103,lab-14+j*28,['游玩','美食'][j],10.5,col)
            label(ax,187,lab-14+j*28,str(count),11.5,col,'right',True)
            label(ax,253,lab-14+j*28,f'{count/n:.1%}',11.5,col,'right',True)
            y+=h;ends[j]+=h
    for j,(col,typ) in enumerate([(blue,'游玩地点'),(orange,'美食门店')]):
        m=72+unit*totals[0]/2 if not j else 427-unit*totals[1]/2
        label(ax,681,m-14,typ,11.5,col,strong=True)
        label(ax,681,m+14,f'{totals[j]:,} 条',14,ink,strong=True)
    save(fig,'ch6-composition')

def profile():
    fig,ax=canvas(461)
    panels=[('p','游玩地点',['历史文化','自然景观','博物馆与展览','公园与休闲','商业与娱乐'],
             [blue,teal,'#9581AC','#8BB6AB','#D19D4E']),
            ('f','美食门店',['正餐门店','小吃门店','饮品甜品门店','其他餐饮门店','未分类'],
             ['#A34B2D','#DD8552','#E6B45B','#947E9B','#9CA9AD'])]
    for j,(k,title,cats,colors) in enumerate(panels):
        x=12+400*j
        label(ax,x+4,23,title,13,colors[0],strong=True)
        based=[Counter(r['standard_category'] for r in c[k]) for c in cities]
        bounds=[]
        for i,c in enumerate(cities):
            n=len(c[k]);xx=x+153+89*i
            label(ax,xx,56,c['city'],11.7,ink,'center',True)
            label(ax,xx,78,f'n={n}',9.8,sub,'center')
            vals=[based[i][a] for a in cats]
            assert sum(vals)==n
            b=99+np.cumsum([0]+vals)*153/n;bounds.append(b)
            for z,col in enumerate(colors):
                rect(ax,xx-18,b[z],36,b[z+1]-b[z],col)
                if i and not (j==1 and i==1 and z>=2):
                    prev=bounds[i-1]
                    ribbon(ax,xx-71,xx-18,prev[z],prev[z+1],b[z],b[z+1],col,.32)
        label(ax,x+6,152,'类别份额',10,sub)
        label(ax,x+6,176,'合计 100%',10,sub)
        for z,(cat,col) in enumerate(zip(cats,colors)):
            y=291+z*35
            line(ax,x+4,y-17,x+375,y-17)
            rect(ax,x+5,y-6,12,12,col)
            label(ax,x+24,y,cat.replace('门店',''),10.3)
            for i,c in enumerate(cities):
                skip=i==0 and j and z in (2,3)
                val=based[i][cat]/len(c[k])
                label(ax,x+153+89*i,y,'未单列' if skip else f'{val:.1%}',10.4,sub if skip else ink,'center',val==max(based[i].values())/len(c[k]))
    line(ax,399,10,399,445,'#E5DED4')
    save(fig,'ch6-profile')

def districts():
    fig,ax=canvas(514)
    label(ax,400,21,'美食份额较高       ←       0       →       游玩份额较高',11.3,sub,'center')
    for i,c in enumerate(cities):
        x=6+i*265
        label(ax,x+8,66,c['city'],14,ink,strong=True)
        label(ax,x+251,66,f"总变差  {c['tv']:.1f}%",10.5,sub,'right')
        line(ax,x+8,88,x+253,88)
        gap=sorted(c['gap'].items(),key=lambda kv:-kv[1]); zero=x+144
        for z in (-10,0,10):
            pos=zero+z*2.75
            line(ax,pos,123,pos,123+len(gap)*29,sub if z==0 else grid,.8 if z==0 else .5)
            label(ax,pos,106,str(z) if z<=0 else '+10',9.5,sub,'center')
        for j,(district,value) in enumerate(gap):
            y=137+j*29
            col=orange if value<0 else blue if value>0 else sub
            label(ax,x+7,y,district,9.8,ink)
            w=value*2.75
            rect(ax,zero+min(w,0),y-7,abs(w),14,col)
            label(ax,zero+w+(5 if w>=0 else -5),y,f'{value:+.1f}' if value else '0.0',9.6,col,'left' if w>=0 else 'right',True)
    save(fig,'ch6-districts')

def proximity():
    fig,ax=canvas(405)
    for x,col,txt in [(205,blue,'从游玩点找最近门店'),(424,orange,'从门店找最近游玩点')]:
        line(ax,x,21,x+30,21,col,2.6);label(ax,x+40,21,txt,11.2)
    for i,c in enumerate(cities):
        x=53+i*259
        label(ax,x,65,c['city'],13,ink,strong=True)
        label(ax,x+205,65,'起点 %d / %d'%tuple(map(len,c['dist'])),9.5,sub,'right')
        for v in [0,25,50,75,100]:
            y=263-1.72*v
            line(ax,x,y,x+205,y,grid,.65)
            if not i:label(ax,x-9,y,f'{v}%',9,sub,'right')
        for t in range(6):
            xx=x+t*41;label(ax,xx,280,str(t),9.6,sub,'center')
            if t in (1,3):line(ax,xx,91,xx,263,'#AEBEC0',.75,ls=(0,(2,3)))
        for v,col in zip(c['dist'],(blue,orange)):
            a=np.sort(v[v<=5]);xx=np.r_[0,a,5];yy=np.r_[0,np.arange(1,len(a)+1),len(a)]/len(v)
            ax.fill_between(x+xx*41,263,263-172*yy,step='post',alpha=.079,color=col,lw=0)
            ax.step(x+xx*41,263-172*yy,where='post',lw=1.6,c=col)
        for j,(v,col) in enumerate(zip(c['dist'],(blue,orange))):
            for a,t in enumerate((1,3,5)):
                if not j:label(ax,x+31+a*73,313,f'{t} 千米',9.8,sub,'center')
                label(ax,x+31+a*73,345+j*26,f'{np.mean(v<=t):.1%}',11.5,col,'center',True)
        line(ax,x,327,x+205,327)
    save(fig,'ch6-neighbors')


def maps():
    fig,outer=canvas(555)
    for i,c in enumerate(cities):
        x=8+265*i
        label(outer,x+3,21,c['city'],14,ink,strong=True)
        label(outer,x+254,21,f"游玩 {len(c['p'])}   美食 {len(c['f'])}",10.5,sub,'right')
        (s,w),(n,e)=c['core_bounds']
        for zoom in (False,True):
            ax=fig.add_axes([x/800,(61 if zoom else 315)/555,253/800,(205 if zoom else 202)/555])
            polys=[]
            for feat in c['geo']['features']:
                g=feat['geometry']
                for p in (g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]):
                    polys.append(Polygon(np.array(p[0])[:,:2],closed=True))
            ax.add_collection(PatchCollection(polys,facecolor='#F2EEE5',edgecolor='#ACBABB',linewidths=.58))
            inside=[]
            for typ,mark,col in [('f','D',orange),('p','o',blue)]:
                q=np.array([(r['longitude'],r['latitude']) for r in c[typ]])
                inside.append(sum(w<=lon<=e and s<=lat<=n for lon,lat in q))
                ax.scatter(*q.T,s=(14 if zoom else 5.8),marker=mark,c=col,alpha=.74,ec=paper,lw=.28,zorder=3)
            if zoom:
                ax.set(xlim=(w,e),ylim=(s,n))
            else:
                ax.autoscale_view();ax.margins(.065)
                ax.add_patch(Rectangle((w,s),e-w,n-s,ec=ink,ls=(0,(3,2)),fc='none',lw=.9,zorder=5))
            lat=np.mean(ax.get_ylim())
            cos=np.cos(np.radians(lat))
            ax.set_aspect(1/cos)
            ax.set_xticks([]);ax.set_yticks([])
            for spine in ax.spines.values():spine.set_visible(zoom);spine.set_color('#BBC9C9')
            km=5 if zoom else 20
            xx,yy=ax.get_xlim(),ax.get_ylim()
            L=km/(111.32*cos*np.ptp(xx))
            ax.add_patch(Rectangle((.02,.025),L+.067,.142,transform=ax.transAxes,fc=paper,ec='none',alpha=.93,zorder=6))
            ax.plot([.05,.05+L],[.055,.055],transform=ax.transAxes,color=ink,lw=1.3,zorder=7)
            ax.text(.045,.079,f'{km} km',transform=ax.transAxes,fontsize=8.7,zorder=7)
        label(outer,x+126,267,f'框内游玩 {inside[1]} 处    美食 {inside[0]} 家',10.5,sub,'center')
    for i in [267,532]:line(outer,i,5,i,501,'#E5DED4')
    outer.scatter([187],[529],marker='o',c=blue,s=35);label(outer,202,529,'游玩地点',10.7,blue)
    outer.scatter([330],[529],marker='D',c=orange,s=32);label(outer,345,529,'美食门店',10.7,orange)
    outer.add_patch(Rectangle((472,522),21,14,ec=ink,ls='--',fc='none'));label(outer,505,529,'下图放大范围',10.7)
    save(fig,'ch6-maps')

if __name__=='__main__':
    composition()
    profile()
    maps()
    districts()
    proximity()
