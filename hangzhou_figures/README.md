# 杭州第三章 · HTML 整合说明

**保留图 3.1 到 3.10 全部十张。** 三城网站已经接好杭州页，直接打开根目录的 [index.html](../index.html#hangzhou) 并选择「杭州」。无需逐张插入图片。

[下载杭州独立 HTML](https://github.com/DingZhenV5/city-atlas-web/raw/refs/heads/main/hangzhou_figures/interactive/hangzhou.html) 后用浏览器打开即可核对效果。高德底图需要联网。

## 最终顺序与静态插图

| 图号 | 主题 | 报告插图 |
| --- | --- | --- |
| 3.1 | 区县游玩与美食份额差 | [SVG](interactive/3-1.svg) |
| 3.2 | 就餐半径与覆盖率 | [SVG](interactive/3-2.svg) |
| 3.3 | 西湖周边游玩与餐饮热点 | [SVG](interactive/3-3.svg) |
| 3.4 | 游玩类型与最近一餐 | [SVG](interactive/3-4.svg) |
| 3.5 | 餐饮风味与店名词云 | [SVG](interactive/3-5.svg) |
| 3.6 | 区县类别构成 | [SVG](interactive/3-6.svg) |
| 3.7 | 景点与周边餐厅 | 高德交互地图，按需截屏 |
| 3.8 | 游览路线共站图 | [SVG](interactive/3-8.svg) |
| 3.9 | 空间聚类与西湖片区细分 | [SVG](interactive/3-9.svg) |
| 3.10 | 各类游玩点就餐距离分布 | [SVG](interactive/3-10.svg) |

## 哪些文件需要保留

- 当前页面由 [js/hz.js](../js/hz.js) 绘制，配合 [数据快照](../data/hz_chapter.js) 和 [专题样式](../css/hz.css)。整合时保留入口页的 #hz 容器、依赖加载顺序和 [js/app.js](../js/app.js) 中的 openHangzhou 调用。第三章含 211 个游玩点、244 家门店、42 条路线。
- [interactive](interactive/) 中的 SVG 用于报告或预览。替换 SVG 不会更新网页交互。更新代码或数据后，在仓库根目录运行 `python scripts/hz_standalone.py hangzhou_figures/interactive/hangzhou.html` 重建独立页。
- 本目录根部的 `fig_3_*` 与 [analysis](analysis/) 是历史图。旧模板和报告仍有引用，保留原路径，不在新页面重复插入。
