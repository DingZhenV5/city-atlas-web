# 三城文旅资源可视化图册

本工作区在项目 `8d09037` 的基础上接入杭州、南京和徐州交接数据，提供交互网页、三城比较图、报告及视频。南京采用用户指定的 `handoff/nanjing/public_sources/` 开放候选主表，原样保留 1,074 条。补检指出疑似重复、错位和待核记录，图表只描述该候选样本，不作为精确定位或城市资源全量的依据。

## 主要文件

- `index.html`：离线交互图册。浏览器可直接打开；高德在线底图需要网络，选择“仅区界”可离线查看。可按城市、区县、类别筛选，导出 PNG/SVG；南京点位详情显示已有补检标记。
- `report/杭州南京徐州_文旅资源可视化研究报告.docx`：报告 Word 版；同名 PDF 为排版预览。
- `three_city_results/`：南京专题图、三城比较图、统计表、输入文件 SHA-256、南京逐条补检标记及敏感性对账、系统配音的作品介绍视频和讲稿。视频为幻灯片讲解，未录制实际网页操作。
- `handoff/hangzhou/`：杭州交接数据与说明。`handoff/nanjing/public_sources/`：南京开放候选主表、说明、区界与许可；`handoff/nanjing/supplement_20261201/`：既有补检文件。`handoff/xuzhou/`：徐州五区交接数据及城市专题。
- `stage_hz_xz/`：先前制作的杭州、徐州阶段图和徐州特色点 1 km 统计表，完整三城报告仍引用其中的徐州图。
- 汇报演示文稿保存在 Spaces，可在那里查看和导出 PPTX。地图数据点和比较图表保留可编辑对象。

## 数据口径

杭州主表含游玩 122 条、美食 135 条；南京候选表含游玩 246 条、美食 828 条；徐州五区主表含游玩 30 条、美食 60 条。各城来源、区域与选点规则不同，比例只描述各自样本。南京 246 条游玩和 101 条餐饮记录有既有补检标记；其余 727 条餐饮未在该重点补检中覆盖。

三城主结果保留南京原表。敏感性表仅临时去掉补检标记的 30 条疑似重复游玩点和 7 条疑似重复或建议排除的餐饮记录，得到 1,037 条；这不代表其余记录均已核实。南京原点为 WGS84，静态图使用其同版 WGS84 区界；网页显示副本转换为 GCJ-02，并保留原始坐标。转换只解决坐标参考匹配，不能修正原始点位错位。

另对 3 条关键疑点进行了独立来源抽核：2 条“南京中医药大学”餐饮记录，以及 1 条与另一记录共用上游 ID 的拉贝故居记录。证据和建议见 `three_city_results/南京关键疑点_独立核对.md` 与同名 CSV；该抽核不代表其余记录均已验证，也不改变主分析。

共同采集覆盖范围未知，行政边界不等同于完整采样边界。徐州 1 km 图只统计交接表内的美食样本，不代表附近全部门店；不同缓冲圈可能重叠。

## 复现

本机按用户要求使用 `/Users/whizi/process/.venv/bin/python3.14`。统计和图表依赖 Matplotlib、NumPy；地图边界简化脚本还依赖 Shapely，Word 报告依赖 python-docx。

```bash
/Users/whizi/process/.venv/bin/python3.14 scripts/audit_nanjing.py
/Users/whizi/process/.venv/bin/python3.14 scripts/verify_nanjing_key_records.py
/Users/whizi/process/.venv/bin/python3.14 scripts/prepare_review_data.py
/Users/whizi/process/.venv/bin/python3.14 scripts/validate_handoff.py data/hangzhou_poi.json data/nanjing_poi.json data/xuzhou_poi.json
/Users/whizi/process/.venv/bin/python3.14 scripts/build_data.py
/Users/whizi/process/.venv/bin/python3.14 scripts/three_city_analysis.py
/Users/whizi/process/.venv/bin/python3.14 scripts/nanjing_figures.py
/Users/whizi/process/.venv/bin/python3.14 scripts/two_city_analysis.py
/Users/whizi/process/.venv/bin/python3.14 scripts/build_three_city_report.py
```

`prepare_review_data.py` 不修改交接原件；若网页数据已存在且与即将生成的非样例内容不同，脚本会中止，只有备份并核对后使用 `--force` 才覆盖。`build_data.py` 只读南京与徐州网页数据，默认构建三城，`--two-cities` 可构建先前阶段版。`--require-confirmed` 会拒绝未标记为已确认的数据；南京目前仍是候选数据。

原版 `scripts/plot_figures.py` 写死了样例数字；现在它调用 `three_city_analysis.py` 和 `nanjing_figures.py` 生成当前图表，并同步 `compare_figures/` 中的图 6.1—6.3。旧版基于占位数据的其他比较图被保存在 `compare_figures/旧占位图_仅作参考/`，不能用于提交。报告脚本会核对图表输入 SHA-256，数据变化后应先更新统计图及报告，再同步演示和视频。

视频重建使用 `scripts/build_three_city_video.py`、`three_city_results/slide_frames/`、macOS `say` 和 FFmpeg。若编辑了 Spaces 演示文稿，先重新渲染并更新九张帧图，再重建视频。

## 署名

杭州源项目及固定版本：<https://github.com/DingZhenV5/hangzhou-atlas/tree/0ca6df2>。徐州原地图：<https://letianhu17.github.io/xuzhou-cityatlas/>。南京点位：Overture Maps Foundation Places；南京区界：© OpenStreetMap contributors, Overture Maps Foundation。逐条来源与 CDLA-Permissive-2.0、Apache-2.0、CC0-1.0 及 ODbL 1.0 等许可信息见南京交接包 `licenses/` 和各记录的来源字段；杭州、徐州边界来自 DataV。
