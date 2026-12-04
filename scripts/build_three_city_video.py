#!/usr/bin/env python3
"""将已审阅的幻灯片画面和系统中文配音合成为课程项目介绍视频。"""
from pathlib import Path
import subprocess
ROOT=Path(__file__).resolve().parent.parent
RENDER=ROOT/'three_city_results'/'slide_frames'
BUILD=Path('/tmp/hqk-three-city-video');BUILD.mkdir(exist_ok=True)
OUT=ROOT/'three_city_results';OUT.mkdir(exist_ok=True)
texts=[
'大家好。本次介绍杭州、南京和徐州的文旅资源可视化。我们利用游玩地点和美食门店样本，观察资源构成、空间分布，以及样本内的关联。南京采用开放候选数据，部分记录仍需核验。',
'杭州交接样本共二百五十七条，南京开放候选主表一千零七十四条，徐州五区交接样本九十条。三城的来源、采集范围和选点方式不同，结果只能解释各自收录的项目样本。',
'地图中，蓝色圆点表示游玩地点，橙色菱形表示美食门店。三个面板采用不同的地图尺度。南京部分候选点位存在待核和错位情况，图中位置不能作为导航依据。',
'以各城游玩和美食样本总数为分母，杭州游玩占百分之四十七点五，南京候选集为百分之二十二点九，徐州为百分之三十三点三。这些比例描述项目样本，不是城市全部资源的实际构成。',
'观察游玩样本的统一类别，历史文化在杭州、南京候选和徐州分别占百分之三十八点五、四十三点五和二十六点七。自然景观分别占百分之二十二点一、一点六和三十三点三。来源和分类规则都会影响这些结果。',
'杭州特色专题考察路线共享站点。四十二条路线引用一百二十二个不同站点，其中十四个被至少两条路线共享。九溪烟树、胡庆余堂和河坊街各出现在三条路线中。',
'南京开放候选表有八百二十八条餐饮记录，其中咖啡店类目二百六十三条，快餐店二百二十三条，中餐馆九十条。已有补检覆盖三百四十七条记录，其中三十七条标为疑似重复或建议排除。平台类目不等同于南京特色菜系。',
'徐州专题以十处文旅地点为中心，计算一点零公里内已收录的美食门店。回龙窝周边有二十三家样本门店，彭城广场十九家，快哉亭公园十七家。缓冲圈可能重叠，数据不代表附近全部门店。',
'交互图册支持城市切换、按区县和类别筛选、查看地点来源及补检信息，并导出图表。由于三城来源和覆盖不同，南京候选记录还有待核情况，所有结论都应保留样本口径。谢谢。'
]
(OUT/'三城项目介绍视频讲稿.md').write_text('# 三城文旅资源可视化介绍视频讲稿\n\n'+'\n\n'.join(f'## 第 {i} 页\n\n{x}' for i,x in enumerate(texts,1))+'\n',encoding='utf-8')
parts=[]
for i,text in enumerate(texts,1):
 frame=RENDER/f'slide-{i}.png';audio=BUILD/f'voice-{i:02}.aiff';clip=BUILD/f'clip-{i:02}.mp4';txt=BUILD/f'text-{i:02}.txt'
 if not frame.exists():raise FileNotFoundError(frame)
 txt.write_text(text,encoding='utf-8')
 subprocess.run(['say','-v','Tingting','-r','190','-f',str(txt),'-o',str(audio)],check=True)
 sec=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(audio)],text=True).strip())+1.2
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-loop','1','-framerate','24','-i',str(frame),'-i',str(audio),'-t',str(sec),'-vf','scale=1280:720,format=yuv420p','-af','apad','-c:v','libx264','-preset','ultrafast','-crf','25','-c:a','aac','-ar','44100','-ac','2','-movflags','+faststart',str(clip)],check=True)
 parts.append(clip);print(f'第 {i} 页完成 {sec:.1f} 秒',flush=True)
listing=BUILD/'concat.txt';listing.write_text(''.join(f"file '{p}'\n" for p in parts),encoding='utf-8')
video=OUT/'三城文旅资源可视化_作品介绍_系统配音.mp4'
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','0','-i',str(listing),'-c','copy','-movflags','+faststart',str(video)],check=True)
print('输出',video,flush=True)
