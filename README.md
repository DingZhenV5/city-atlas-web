# 三城文旅资源可视化系统 · 完整交付包（杭州 南京 徐州）

本交付包将**「杭州正式数据交接与 136 店逐店细类复核包」**与**「三城交互可视化图册网页 + 静态报告制图系统」**完整合二为一，满足《杭州、南京、徐州文旅资源可视化｜四人分工与数据交接》方案中负责人 **A（杭州）** 与 **D（横向比较与合稿）** 的全部代码、数据、图表与文档交付要求。

---

## 一、目录结构一览

```text
city-atlas-web/
├── index.html                          # 交互式三城文旅图册网页（可直接双击离线打开）
├── css/style.css                       # 统一图册样式（暖纸色 #FCFAF5 / 游玩蓝 #286493 / 美食橙 #C65D2F）
├── js/
│   ├── core.js                         # 配色、距离/基尼计算、SVG 与 160mm/300dpi PNG 导出引擎
│   ├── charts.js                       # 11 类 D3 矢量图表组件（分面条形、区县对照、热力矩阵、三联地图、网络等）
│   └── app.js                          # 5 大章节视图路由、Leaflet 地图联动与方法页对账表
├── lib/                                # 本地打包的前端依赖（D3 v7、Leaflet 1.9.4，无需联网即可运行）
├── data/
│   ├── hangzhou_poi.json               # 【正式交付】杭州主表 JSON（257 条：游玩 122 + 美食 135，含 food_subcategory）
│   ├── hangzhou_routes.json            # 【正式交付】杭州路线网络 JSON（42 条路线、122 站点、92 边、14 共享站点）
│   ├── nanjing_poi.json                # 【占位样例】南京 JSON（is_sample: true，待 B 交付后替换）
│   ├── xuzhou_poi.json                 # 【占位样例】徐州 JSON（is_sample: true，待 C 交付后替换）
│   └── atlas.js                        # 网页离线数据包（由 scripts/build_data.py 自动打包生成）
├── handoff/hangzhou/                   # 杭州给 D 的正式交接与溯源审计文件夹
│   ├── hangzhou_metadata.md            # 按方案第 2 节规范撰写的完整数据交接说明
│   ├── README.md                       # 交接包简要说明
│   ├── hangzhou_poi.json               # 与 data/hangzhou_poi.json 一致
│   ├── category_mapping.csv            # 43 项原始类别 → 统一大类映射规则与计数
│   ├── district_counts.csv             # 12 个有记录区县筛选前后数量对账
│   ├── exclusions.csv                  # 32 条排除记录的原坐标系、原坐标精度与排除原因
│   ├── food_subcategory_review.csv     # 136 家美食门店 2026-11-29 逐店复核细类、菜品线索与判断说明
│   └── provenance.json                 # GitHub 提交 0ca6df2 与三个原始文件的 SHA-256 校验值
├── hangzhou_figures/                   # 【静态报告图】第 3 章杭州专题（每张图均含 .svg 与 300 dpi .png）
│   ├── fig_3_1_hangzhou_map.{svg,png}
│   ├── fig_3_2a_hangzhou_category_standard.{svg,png}
│   ├── fig_3_2b_hangzhou_category_subcat.{svg,png}
│   ├── fig_3_3_hangzhou_district.{svg,png}
│   ├── fig_3_4_hangzhou_route_network.{svg,png}
│   ├── fig_3_5_hangzhou_stop_matrix.{svg,png}
│   └── fig_3_6_hangzhou_food_subcat_heatmap.{svg,png}
├── compare_figures/                    # 【静态报告图】第 2 章方法 + 第 6 章横向比较（.svg 与 300 dpi .png）
│   ├── fig_2_1_hangzhou_filter_slope.{svg,png}
│   ├── fig_6_1_tri_composition.{svg,png}
│   ├── fig_6_2_category_heatmap_matrix.{svg,png}
│   ├── fig_6_3_tri_distribution_maps.{svg,png}
│   ├── fig_6_4_district_lorenz.{svg,png}
│   └── fig_6_5_nearest_food_distance.{svg,png}
├── report/
│   └── ch1_ch3_hangzhou_report.md      # 第 1 章研究问题 + 第 3 章杭州专题报告正文初稿（可直接合入报告）
├── scripts/
│   ├── build_data.py                   # 从交接文件与原始数据构建 data/atlas.js
│   ├── validate_handoff.py             # 供 D 验收三城 JSON 的自动化校验脚本（字段、枚举、坐标范围、对账）
│   └── plot_figures.py                 # 批量生成 hangzhou_figures/ 与 compare_figures/ 静态图的 Matplotlib 脚本
├── geo/                                # 杭州(330100)、南京(320100)、徐州(320300) DataV GCJ-02 区县边界
└── raw/                                # hangzhou-atlas@0ca6df2 原始 places.json / food.json / routes.json
```

---

## 二、快速使用指南

杭州专题页提供互动点位地图、分类图和美食品类筛选。区县卡展示游玩与美食样本份额差，可通过下拉框联动地图。页面下方收录路线共站弦图、路线美食邻近性阶梯图、双向最近邻和榜单品类差异。网页版图源位于 `hangzhou_figures/analysis/`，每张均可从网页下载 SVG 或 PNG。路线邻近性图可运行 `python scripts/plot_route_proximity.py` 重新生成。

### 1. 打开交互式图册网页
- **方式 A（免服务器，推荐）**：直接双击 `index.html` 在浏览器打开。所有数据已打包在 `data/atlas.js` 中，支持离线运行；每张图卡右上角均可一键导出带标题与题注的 **SVG** 或 **160 mm / 300 dpi PNG**。
- **方式 B（本地 HTTP 服务）**：
  ```bash
  python3 -m http.server 8765 --bind 127.0.0.1
  ```
  浏览器访问 `http://127.0.0.1:8765/`。

### 2. 验收与替换南京（B）、徐州（C）的真实数据
当负责人 B、C 交付 `nanjing_poi.json` 和 `xuzhou_poi.json` 后：

1. **第一步：运行校验脚本**
   ```bash
   python3 scripts/validate_handoff.py path/to/nanjing_poi.json path/to/xuzhou_poi.json
   ```
   脚本会自动检查顶层与记录必需字段、`nj:`/`xz:` ID 前缀、唯一性、`standard_category` 枚举及经纬度粗筛范围。
2. **第二步：替换文件并刷新全站与静态图**
   将通过校验的 `nanjing_poi.json`、`xuzhou_poi.json` 放入 `data/` 目录，修改 `scripts/build_data.py` 中的 `main()` 直接读取这两个文件（并将 `placeholder` 设为 `False`），然后依次运行：
   ```bash
   python3 scripts/build_data.py
   python3 scripts/plot_figures.py
   ```
   网页端与 `compare_figures/` 下的全部跨城对比图会自动更新为三城正式数据。
