# 金陵四景 · 城境｜项目说明

南京专题　闫石

[线上地图](https://ys-do-better.github.io/nanjing/jinling/) · [对应发布提交](https://github.com/ys-do-better/nanjing/commit/d68a9cb2e229c06393fc5493385e3e3a8e6a8346)

## 二维与三维切换

[二维景食地图](https://ys-do-better.github.io/nanjing/jinling/#2d) · [三维沙盘](https://ys-do-better.github.io/nanjing/jinling/#3d) · [原版金陵漫游](https://ys-do-better.github.io/nanjing/)

在地图右侧点 2D 或 3D。两种视图共用 397 个点位、地图中心、缩放距离、筛选、选择与周边半径。二维图固定北向上，空心橙点为仅供街区展示的门店。三维模式需要 WebGL。两种主视图可离线演示。

在二维视图右上角点“金陵漫游”进入原版在线地图。原版的高德底图、推荐游线、个人标记与攻略单独运行，需联网，数据和地图中心独立。点“返回景食地图”恢复当前分析。

## 打开与修改

解压整个目录。在「02_网页与录屏」双击「金陵四景·城境.html」即可演示。支持 WebGL 的桌面 Chrome 可查看完整场景。

以下命令在「03_项目源码」下运行。已附渲染数据和贴图，重建网页只需要 Python 3.9 或以上版本。

```sh
python3 build.py
python3 verify.py
```

- build.py 读取 src/city、src/temple 的源码和 jinling 的运行资源，生成 dist/jinling 公网目录和 dist/金陵四景·城境.html 离线单文件。重复执行会更新 dist，不修改原有交付文件。
- verify.py 将已发布目录 jinling 中的点位、建筑分块及关联统计和「04_研究数据」核对。需保留同级目录结构。
- jinling 保存实际发布的 12 个文件。可运行 `python3 -m http.server 8000 --bind 127.0.0.1`，在浏览器访问 http://127.0.0.1:8000/jinling/ 或查看重建后的 http://127.0.0.1:8000/dist/jinling/ 。按 Ctrl+C 停止服务。分文件版使用 fetch 读取数据，请用本地 HTTP 服务访问。
- src/city 里的 index.in 控制排版，engine.js 绘制地形和建筑，app.js 管理交互和统计。src/temple 包含大报恩寺场景、时间轴、燃灯、漫游与模型导出脚本。模型复现还需要 Node.js，详见「05_三维模型/使用说明.md」。
- 复算点位请在「04_研究数据/01_点位与核验/复算」目录中按运行说明执行。结果写入新的子目录。门店记录与坐标数量不同，同址异店保留各自编号。

## 三组交互专题

[金陵城势](https://ys-do-better.github.io/nanjing/jinling/#stats) · [金陵百味](https://ys-do-better.github.io/nanjing/jinling/#flavors) · [景食交织](https://ys-do-better.github.io/nanjing/jinling/#links)

src/city/atlas.js 与 atlas.css 管理九张专题图、同组地点高亮、地图定位和 PNG、SVG 导出。构建脚本嵌入 D3，许可在 src/city/D3-LICENSE.txt。数据直接取自沙盘点位。点选图形时，含相同地点的标记会一同高亮，原始图值不变。再点一次或点清除取消选择。

空间格局以新街口 P020 为中心，方位统计排除中心自身，累积曲线包含中心。核密度带宽可选 400、650、1000 米，等值线分别按各组峰值计算。餐饮结构保留来源细类和待核门店。空间关联使用 1 公里内的 988 对关系，其中 228 对跨行政区。蜂群图各有 195 个起点，六处地标图允许同一门店出现在多个圈内。

## 数据明细

[直接打开四张图](https://ys-do-better.github.io/nanjing/jinling/#details)。从统计专题右上角进入数据明细。src/city/stats.js 使用地图的同一份点位数组计算，stats.css 控制排版。每张图都可导出 CSV，点选地点可回到三维地图。

- 行政区对比按两类样本各自在全市的比例比较，份额差为游玩减餐饮。总变差距离约 19.7%。
- 餐饮品类保留 16 家大类待核门店，可切换数量与区内占比。
- 最近邻距离按两个方向各 195 个起点计算，使用对数距离的高斯核密度图，带宽为 0.16。导出包含两个方向的全部配对，阈值仅控制画面计数与清单。
- 景点覆盖允许跨区匹配，包含零覆盖景点。区县和搜索词只筛选景点，导出按当前半径、搜索词和区县生成。500 米覆盖 62 个景点、87 家门店、243 对，1 公里覆盖 87 个景点、145 家门店、988 对。
- 前两图保留全市样本，后两图排除 7 家街区参考门店。距离取局部平面直线距离。统计窗口使用独立筛选，关闭后可继续操作地图。

## 底图与授权

已附处理好的高程网格、建筑轮廓、水系和道路纹理。地理预处理目录另存 water.py、vector.py、bake.py、assets.py，按此顺序记录原始底图制作过程。运行这些上游脚本需恢复原项目相对路径及 PBF、Parquet、行政区 GeoJSON、四幅 Copernicus 高程 TIFF 和原始坐标交付目录，依赖 osmium、Shapely 2、PyArrow、NumPy、SciPy、Pillow。交付包未重复附上大型上游地理原库，重建网页无需这些原库。

© OpenStreetMap contributors · Overture Maps · Copernicus DEM。署名和许可见 jinling/NOTICE.txt、Copernicus.pdf 与 THREE-LICENSE.txt。部署时只更新站点的 jinling 子目录并保留许可。课堂证据、候选表与小组材料单独保管。
