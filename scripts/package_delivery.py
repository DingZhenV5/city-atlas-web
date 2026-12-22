#!/usr/bin/env python3
"""打包三城比较、报告、数据和复现材料，不包含视频及旧占位图。"""
from pathlib import Path
import csv,hashlib,io,zipfile
ROOT=Path(__file__).resolve().parent.parent
DEST=ROOT.parent/'三城文旅资源可视化_交付包.zip'
if DEST.exists():
 raise FileExistsError(f'交付包已存在，请先备份或改名：{DEST}')
roots=['nanjing','README.md','index.html','css','js','lib','data','geo','raw','handoff','scripts','hangzhou_figures','three_city_results']
files=[]
for name in roots:
 p=ROOT/name
 if p.is_file():files.append(p)
 elif p.is_dir():files.extend(x for x in p.rglob('*') if x.is_file() and x.name!='.DS_Store' and not {'dist','南京坐标交付'}.intersection(x.parts) and '__pycache__' not in x.parts and x.suffix!='.pyc')
for name in ['杭州南京徐州_文旅资源可视化研究报告.docx','杭州南京徐州_文旅资源可视化研究报告.pdf']:
 files.append(ROOT/'report'/name)
for name in ['图5-4_徐州周边美食样本.png','图5-4_徐州周边美食样本.svg','表5-4_徐州特色点1公里样本数.csv','输入版本与校验值.csv']:
 files.append(ROOT/'stage_hz_xz'/name)
for p in (ROOT/'compare_figures').glob('*'):
 if p.is_file():files.append(p)
files=sorted(p for p in set(files)
             if p.suffix.lower() not in {'.mp4', '.mov', '.m4v'}
             and 'slide_frames' not in p.parts
             and 'video' not in p.name.lower()
             and '视频' not in p.name)
manifest=[]
with zipfile.ZipFile(DEST,'x',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in files:
  rel=p.relative_to(ROOT).as_posix();z.write(p,rel)
  manifest.append({'文件':rel,'字节':p.stat().st_size,'SHA256':hashlib.sha256(p.read_bytes()).hexdigest()})
 buf=io.StringIO(newline='');w=csv.DictWriter(buf,fieldnames=['文件','字节','SHA256']);w.writeheader();w.writerows(manifest)
 z.writestr('交付文件校验.csv',buf.getvalue().encode('utf-8-sig'))
with zipfile.ZipFile(DEST) as z:
 bad=z.testzip()
 if bad:raise RuntimeError(f'压缩包校验失败: {bad}')
 print('交付包',DEST,'文件数',len(files),'字节数',DEST.stat().st_size)
