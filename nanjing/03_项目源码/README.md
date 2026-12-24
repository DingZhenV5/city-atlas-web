主图版在源码目录运行 python3 verify.py 和 python3 build.py。构建会更新同级 02_网页与录屏 的城境入口和 jinling 网页。发布 jinling 时须一并复制 02_网页与录屏 的 assets、tiles 与照片许可。三城包内先在南京目录运行 python3 restore.py 还原去重资源。

# 本地重建

当前目录运行 Python 3.10 以上版本。请保留所有文件在同一层。ways.ndjson 为本项目已提取的 OSM 道路节点序列，以米计。src/city 为上一版地图的输入文件，make.py 在内存中加入本版的界面、数据和渲染逻辑。

1. python3 route.py 重算投影、分段、最短路、等时范围和站间路径，生成 next.json、paths.json 和 budget.json。
2. python3 roads.py 生成 assets/streets.js。assets 目录已随包提供。
3. python3 verify.py 核对距离对称性与 1,401 条门店路径的折线长度。
4. 运行 python3 urban.py 从 tiles 中筛选主城中远景数据，再运行 python3 make.py 输出「金陵四景·主图.html」。保留 assets、tiles 和照片署名文件。src/city 下的旧 pack.py 不用于新版打包。
5. 交互代码见 lab.js，样式见 lab.css，轻简导航见 pure.js 和 pure.css。原分析版测试见 perf2.log，轻简版 Chrome 短测结果见 pureperf.log，每组依次为每秒帧回调、帧间隔中位数、P90、最大值和场景绘制调用次数。单位为毫秒，不代表所有设备渲染帧率。测试为 M4、1360 × 800、每视图 120 次合成滚轮操作。

路网为 © OpenStreetMap contributors，按 ODbL 1.0 提供。其他来源见阅读说明和地标说明。

玄武湖数据已内嵌，构建无需联网。可选的地理数据重提取需要 osmium 和 shapely。用 python3 extractlake.py 江苏快照路径 生成 local.json，然后 python3 selectlake.py 生成 park.json，之后 python3 make.py。湖区本地坐标采用全图同一原点和比例。© OpenStreetMap contributors，ODbL 1.0。https://www.openstreetmap.org/copyright

秦淮专题的 qin.json 已随包提供，常规重建只需运行 python3 make.py。如需重提取，在装有 osmium 和 shapely 的 Python 环境中运行 python3 extractqin.py jiangsu-261216.osm.pbf，再运行 python3 banks.py 和 python3 verifyboats.py。动画轨迹改变后请同步更新校验参数。

钟山近景直接读取 relief.json 并内嵌到 HTML。运行 python3 make.py 不需另取原始地形。如需更新，在有 rasterio、numpy、osmium 的环境运行 python3 extract_z.py jiangsu-261216.osm.pbf，下载 https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N32_00_E118_00_DEM/Copernicus_DSM_COG_10_N32_00_E118_00_DEM.tif 保存为 terrain.tif，再依次运行 python3 relief.py 和 python3 make.py。mount.log 为桌面 Chrome 及模拟手机尺寸测试。
