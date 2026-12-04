#!/usr/bin/env python3
"""对用户指定的南京主表合并已有补检标签，不修改原始记录。"""
import csv, json
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parent.parent
BASE=ROOT/'handoff/nanjing'
source=BASE/'public_sources/nanjing_poi.json'
pcheck=BASE/'supplement_20261201/priority4_play_verification.json'
fcheck=BASE/'supplement_20261201/priority3_verification.json'
out=ROOT/'three_city_results';out.mkdir(exist_ok=True)
doc=json.loads(source.read_text(encoding='utf-8'))
play=json.loads(pcheck.read_text(encoding='utf-8'))['records']
food=json.loads(fcheck.read_text(encoding='utf-8'))
index={r['id']:r for r in doc['records']}
checks={}
for typ,seq,key in [('play',play,'id'),('food',food,'original_id')]:
 for record in seq:
  rid=record[key]
  if rid not in index or index[rid]['resource_type']!=typ or rid in checks:
   raise ValueError(f'补检记录不匹配或重复: {rid}')
  checks[rid]=record
rows=[]
for r in doc['records']:
 check=checks.get(r['id'])
 rows.append({'id':r['id'],'name':r['name'],'resource_type':r['resource_type'],
              'district':r.get('district') or '', 'status':check.get('status') if check else '未覆盖',
              'reason':check.get('reason','') if check else '',
              'duplicate_keep_id':check.get('duplicate_keep_id') or '' if check else '',
              'reviewed_at':check.get('checked_at') or '' if check else ''})
with (out/'南京补检标记_保留原始主表.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
flags={r['id'] for r in rows if r['status'] in ('疑似重复','排除')}
result=[]
for typ in ('play','food'):
 subset=[r for r in doc['records'] if r['resource_type']==typ]
 statuses=Counter(r['status'] for r in rows if r['resource_type']==typ)
 result.append({'类型':typ,'原主表':len(subset),'疑似重复':statuses['疑似重复'],'排除标记':statuses['排除'],
                '待核验':statuses['待核验'],'可纳入':statuses['可纳入'],'补检未覆盖':statuses['未覆盖'],
                '剔除疑似重复和排除标记后':sum(r['id'] not in flags for r in subset)})
with (out/'南京补检敏感性对账.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=list(result[0]));w.writeheader();w.writerows(result)
print('原始主表',len(doc['records']),'补检覆盖',len(checks),'有疑似重复或排除标记',len(flags))
for r in result: print(r)
