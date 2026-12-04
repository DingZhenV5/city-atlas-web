#!/usr/bin/env python3
"""生成网页审阅数据：南京 WGS84→GCJ-02，徐州沿用 GCJ-02。

来源交接文件不改动；输出显式标记 pending，供本地核对，不等于组员验收。
转换采用常见的 GCJ-02 近似算法，仅用于地图显示；保留原始经纬度。
"""
import json
import argparse
import math
from pathlib import Path

ROOT=Path(__file__).resolve().parent.parent
A=6378245.0
EE=0.00669342162296594323

def wgs84_to_gcj02(lon,lat):
    if not (72.004 <= lon <= 137.8347 and .8293 <= lat <= 55.8271):
        return lon,lat
    x,y=lon-105.,lat-35.
    dlat=(-100+2*x+3*y+.2*y*y+.1*x*y+.2*math.sqrt(abs(x))
          +(20*math.sin(6*x*math.pi)+20*math.sin(2*x*math.pi))*2/3
          +(20*math.sin(y*math.pi)+40*math.sin(y/3*math.pi))*2/3
          +(160*math.sin(y/12*math.pi)+320*math.sin(y*math.pi/30))*2/3)
    dlon=(300+x+2*y+.1*x*x+.1*x*y+.1*math.sqrt(abs(x))
          +(20*math.sin(6*x*math.pi)+20*math.sin(2*x*math.pi))*2/3
          +(20*math.sin(x*math.pi)+40*math.sin(x/3*math.pi))*2/3
          +(150*math.sin(x/12*math.pi)+300*math.sin(x/30*math.pi))*2/3)
    rad=math.radians(lat); magic=1-EE*math.sin(rad)**2; sm=math.sqrt(magic)
    dlat=(dlat*180)/((A*(1-EE))/(magic*sm)*math.pi)
    dlon=(dlon*180)/(A/sm*math.cos(rad)*math.pi)
    return lon+dlon,lat+dlat

def prepare(source, target, city, force=False):
    doc=json.loads(source.read_text(encoding='utf-8'))
    if doc.get('city')!=city or doc.get('is_sample'):
        raise ValueError(f'{source} 非预期城市或为样例')
    old=doc['coordinate_system']
    if old not in ('WGS84','GCJ-02'):
        raise ValueError(f'坐标系不支持: {old}')
    checks={}
    if city=='南京':
        folder=ROOT/'handoff/nanjing/supplement_20261201'
        play=json.loads((folder/'priority4_play_verification.json').read_text(encoding='utf-8'))['records']
        food=json.loads((folder/'priority3_verification.json').read_text(encoding='utf-8'))
        checks={r['id']:r for r in play}
        checks.update({r['original_id']:r for r in food})
    for rec in doc['records']:
        if city=='南京':
            review=checks.get(rec['id'])
            rec['quality_status']=review.get('status') if review else '补检未覆盖'
            rec['quality_reason']=review.get('reason','') if review else ''
            rec['quality_reviewed_at']=review.get('checked_at') if review else None
        x,y=rec.get('longitude'),rec.get('latitude')
        if (x is None)!=(y is None): raise ValueError(f"坐标不完整: {rec.get('id')}")
        if x is not None and old=='WGS84':
            rec['source_longitude_wgs84']=x;rec['source_latitude_wgs84']=y
            rec['longitude'],rec['latitude']=[round(v,8) for v in wgs84_to_gcj02(float(x),float(y))]
    doc['source_coordinate_system']=old
    doc['coordinate_system']='GCJ-02'
    if old == 'WGS84':
        doc['study_scope'] = doc.get('study_scope','').replace('制图采用 WGS84。', '原始点位为 WGS84，网页显示转换为 GCJ-02。')
    doc['review_status']='pending' if city=='南京' else 'provided'
    doc['source_note']=('用户指定的 Overture 2026-11-18 候选主表；原 WGS84，网页显示用近似转换；重复和错位待复核' if city=='南京'
        else '徐州五区交接样本：高德榜单及人工整理；用户提供的 90 条数据')
    doc['review_note']='原始候选主表保留 1,074 条；已有补检指出疑似重复、错位及其他待核记录，地图位置不宜直接作为导航依据。' if city=='南京' else '徐州五区交接数据；实际采集覆盖范围未知。'
    doc['coordinate_conversion']='WGS84→GCJ-02 常见近似算法，保留逐点原坐标，仅用于网页对齐；非测量级精度' if old=='WGS84' else '无转换：沿用交接文件 GCJ-02 坐标'
    payload=json.dumps(doc,ensure_ascii=False,indent=2)+'\n'
    if target.exists() and target.read_text(encoding='utf-8') != payload:
        existing=json.loads(target.read_text(encoding='utf-8'))
        if not existing.get('is_sample') and not force:
            raise FileExistsError(f'{target} 已有非样例数据；核对备份后加 --force 才会覆盖')
    target.write_text(payload,encoding='utf-8')
    print(city,len(doc['records']),old,'→ GCJ-02', doc['review_status'])

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--include-nanjing',action='store_true',help='兼容参数：默认已准备南京数据')
    parser.add_argument('--two-cities',action='store_true',help='仅准备徐州交接数据')
    parser.add_argument('--force',action='store_true',help='允许覆盖已有的非样例网页数据')
    args=parser.parse_args()
    if not args.two_cities:
        prepare(ROOT/'handoff/nanjing/public_sources/nanjing_poi.json',ROOT/'data/nanjing_poi.json','南京',args.force)
    prepare(ROOT/'handoff/xuzhou/xuzhou_poi.json',ROOT/'data/xuzhou_poi.json','徐州',args.force)
