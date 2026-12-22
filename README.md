# 杭州 · 南京 · 徐州｜三城文旅资源可视化图册

来到一座城市，可以去哪里玩，沿途又能吃到什么？图册把游玩地点、特色餐厅和游览路线放在同一张地图上，并从区县分布、品类构成和就餐距离三个角度比较三座城市。

**[下载交付包](https://github.com/DingZhenV5/city-atlas-web/raw/refs/heads/main/三城文旅资源可视化_交付包.zip)** · [下载杭州、横向比较与南京插图包](https://github.com/DingZhenV5/city-atlas-web/raw/refs/heads/main/atlas-figures.zip) · [研究报告](report/杭州南京徐州_文旅资源可视化研究报告.pdf) · [三城比较图](compare_figures/) · [杭州去哪儿地图](https://dingzhenv5.github.io/hangzhou-atlas/)

解压交付包后，用浏览器打开根目录的 `index.html`。请保留同级资源目录。图表和点位可离线浏览，高德底图与外部来源链接需要联网。

[![西湖周边的游玩与餐饮热点](hangzhou_figures/interactive/3-3.svg)](hangzhou_figures/interactive/3-3.svg)

## 南京专题 · 金陵四景

[打开三维地图](https://ys-do-better.github.io/nanjing/jinling/) · [九张交互统计图](https://ys-do-better.github.io/nanjing/jinling/#stats) · [南京专题目录与复算说明](nanjing/) · [下载图表](nanjing/02_网页与录屏/三组专题图/)

解压交付包后打开首页“南京”即可使用新版专题。专题收录 195 个游玩地点、202 家门店，另附 42 条公开路线。第六章使用同一批点位。历史版南京开放样本入口为 `index.html#nanjing-compare`。

[![南京景食交织](nanjing/02_网页与录屏/三组专题图/03_景食交织_空间关联.png)](nanjing/02_网页与录屏/三组专题图/03_景食交织_空间关联.svg)

## 杭州专题 · 山水与烟火

杭州专题覆盖 13 个区县，共 211 个游玩点、244 家门店和 42 条路线。[查看专题插图](hangzhou_figures/interactive/) 或在图 3.7 搜索地点。地图之外的九张图都能从网页导出 PNG 和 SVG。

| 图号 | 探索内容 |
| --- | --- |
| 3.1–3.3 | 比较区县份额，调整就餐半径，切换西湖热点图的核密度带宽 |
| 3.4–3.6 | 从游玩类型追踪最近一餐，按榜单筛选风味，按区县比较类别构成 |
| 3.7–3.8 | 在地图查看附近餐厅，点击共站图中的站名切换线路 |
| 3.9–3.10 | 选中聚类片区查看地点，沿山脊图移动指针并点击锁定最近门店 |

[![杭州路线共站图](hangzhou_figures/interactive/3-8.svg)](hangzhou_figures/interactive/3-8.svg)

## 数据版本

第六章共 1,005 个点位。[三城比较明细](data/comparison.csv) 记录原编号、类别、区县、坐标及是否纳入距离计算。现有 Word、PDF 与徐州第五章保留早期交接版本。

| 数据来源 | 游玩 | 美食 | 合计 |
| --- | ---: | ---: | ---: |
| [杭州专题](data/hz_chapter.js) | 211 | 244 | 455 |
| [南京金陵四景](nanjing/04_研究数据/01_点位与核验/) | 195 | 202 | 397 |
| [徐州十区县市](data/xuzhou_comparison.json) | 59 | 94 | 153 |

距离采用球面直线距离。图 3.9 先以 800 米、至少 5 个点进行全市 DBSCAN 聚类，再以 600 米、至少 6 个点细分西湖周边的 82 个点。两级统计包含相同地点，不能相加。

## 四人协作

以 [main](https://github.com/DingZhenV5/city-atlas-web/tree/main) 为共同版本。旧分支 `hqk-comparison-report` 的图册更新已并入主线。已有本地修改时先提交或暂存，再同步。

```bash
git switch main
git pull --ff-only origin main
```

小改动可直接提交到主线。多人同时改入口页或公共脚本时，建议从最新主线开短期分支，通过 PR 合并。提交前打开三个城市和横向比较页，核对数据、图号、交互和导出结果。更新图册后，在干净的项目副本中运行 `python scripts/package_delivery.py`，核验上一级目录生成的交付包后替换仓库内同名文件。

## 文件与复现

- [杭州专题代码](js/hz.js) 和 [专题样式](css/hz.css) 独立维护。运行 `python scripts/hz_standalone.py hangzhou.html` 可从仓库快照生成杭州单页。重新采集后才需要运行 `python scripts/hz_chapter.py 审查目录`，该目录需包含对应版本的 `hangzhou_poi.json` 和 `inputs/routes.json`。
- [第六章制图说明](compare_figures/README.md) 列出五张比较图的指标和生成命令。
- [Word 报告](report/杭州南京徐州_文旅资源可视化研究报告.docx) 与 PDF 保留原报告版本。
- [交接资料](handoff/) 保存各城市的采集说明与来源信息。[三城分析结果](three_city_results/) 保存统计表、输入校验值及南京补检记录。

### 早期交接数据核查（报告版）

南京采用开放候选表，保留 1,074 条记录。南京 246 条游玩和 101 条餐饮记录有既有补检标记；其余 727 条餐饮未在该重点补检中覆盖。

三城主结果保留南京原表。敏感性表仅临时去掉补检标记的 30 条疑似重复游玩点和 7 条疑似重复或建议排除的餐饮记录，得到 1,037 条；这不代表其余记录均已核实。南京原点为 WGS84，静态图使用其同版 WGS84 区界；网页显示副本转换为 GCJ-02，并保留原始坐标。转换只解决坐标参考匹配，不能修正原始点位错位。

另对 3 条关键疑点进行了独立来源抽核：2 条“南京中医药大学”餐饮记录，以及 1 条与另一记录共用上游 ID 的拉贝故居记录。证据和建议见 `three_city_results/南京关键疑点_独立核对.md` 与同名 CSV；该抽核不代表其余记录均已验证，也不改变主分析。

共同采集覆盖范围未知，行政边界不等同于完整采样边界。徐州 1 km 图只统计交接表内的美食样本，不代表附近全部门店；不同缓冲圈可能重叠。

### 三城统计与报告

统计和图表依赖 Matplotlib、NumPy；地图边界简化脚本还依赖 Shapely，Word 报告依赖 python-docx。

```bash
python scripts/audit_nanjing.py
python scripts/verify_nanjing_key_records.py
python scripts/prepare_review_data.py
python scripts/validate_handoff.py data/hangzhou_poi.json data/nanjing_poi.json data/xuzhou_poi.json
python scripts/build_data.py
python scripts/three_city_analysis.py
python scripts/nanjing_figures.py
python scripts/two_city_analysis.py
python scripts/build_three_city_report.py
```

`prepare_review_data.py` 不修改交接原件；若网页数据已存在且与即将生成的非样例内容不同，脚本会中止，只有备份并核对后使用 `--force` 才覆盖。`build_data.py` 只读南京与徐州网页数据，默认构建三城，`--two-cities` 可构建先前阶段版。`--require-confirmed` 会拒绝未标记为已确认的数据；南京目前仍是候选数据。

当前比较页使用 `compare_figures/ch6-*`。更新三城数据后运行 `python compare_figures/chapter6.py` 并核对统计表和报告。

## 署名

杭州源项目及固定版本：<https://github.com/DingZhenV5/hangzhou-atlas/tree/0ca6df2>。徐州原地图：<https://letianhu17.github.io/xuzhou-cityatlas/>。南京点位：Overture Maps Foundation Places；南京区界：© OpenStreetMap contributors, Overture Maps Foundation。逐条来源与 CDLA-Permissive-2.0、Apache-2.0、CC0-1.0 及 ODbL 1.0 等许可信息见南京交接包 `licenses/` 和各记录的来源字段；杭州、徐州边界来自 DataV。
