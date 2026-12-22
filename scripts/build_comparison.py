"""Build the comparison snapshot without overwriting any city handoff."""
from pathlib import Path
import csv,json,collections
root=Path(__file__).resolve().parents[1]
data=root/'data'
hz=json.loads((data/'hz_chapter.js').read_text(encoding='utf8').split('=',1)[1].strip().rstrip(';'))['doc']['records']
xz=json.loads((data/'xuzhou_comparison.json').read_bytes())['records']
nj=[]
# Editorial mapping by primary function, based on the named POIs of e9bcb7a.
groups={
'自然景观':[1,3,11,23,53,55,72,75,76,77,86,92,101,116,118,122,124,135,148,150,153,174],
'博物馆与展览':[6,13,14,17,19,22,27,29,47,48,50,67,68,69,78,85,87,102,105,108,113,120,123,128,130,137,139,141,156,158,160,162,163,167,170,207],
'公园与休闲':[5,16,30,33,39,46,49,51,54,62,64,66,73,79,81,83,95,97,98,99,103,104,106,109,110,112,114,119,121,125,131,132,136,142,155,161,164,165,166,168,175,179,180,182,183,184,185,186,187,188,189,190,191,192,193],
'商业与娱乐':[20,31,32,38,56,57,58,100,111,117,133,140,157,181,194],
'历史文化':[2,4,7,8,9,10,12,15,18,21,24,25,26,28,34,35,36,37,40,41,42,43,44,45,52,59,60,61,63,65,70,71,74,80,82,84,88,89,90,91,93,94,96,107,115,126,127,129,134,138,143,144,145,146,147,149,151,152,154,159,169,171,172,173,176,177,178]}
mapping={f'P{i:03}':k for k,ids in groups.items() for i in ids}
assert len(mapping)==sum(map(len,groups.values()))==195
source=next((root/'nanjing/04_研究数据').rglob('08_*GCJ02.csv'))
with source.open(encoding='utf-8-sig') as f:
 for r in csv.DictReader(f):
  assert r['crs']=='GCJ-02'
  play=r['kind']=='景点'
  nj.append(dict(id=r['id'],name=r['name'],district=r['district'],resource_type='play' if play else 'food',
    standard_category=mapping[r['id']] if play else r['category'] or '未分类',
    longitude=float(r['lng']),latitude=float(r['lat']),distance_ok=r['use']!='街区参考'))
out={}
for key,rows in [('hangzhou',hz),('nanjing',nj),('xuzhou',xz)]:
 out[key]=[{k:r[k] for k in ('id','name','district','resource_type','standard_category','longitude','latitude')}|{'distance_ok':r.get('distance_ok',True)} for r in rows]
 assert len({r['id'] for r in rows})==len(rows)
 print(key,len(rows),collections.Counter(r['standard_category'] for r in rows))
(data/'comparison.js').write_text('window.COMPARE_POI='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
with (data/'comparison.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['城市','编号','名称','区县','类型','比较分类','GCJ02经度','GCJ02纬度','纳入距离计算'])
 for key,rows in out.items():
  for row in rows:w.writerow([key,*row.values()])

