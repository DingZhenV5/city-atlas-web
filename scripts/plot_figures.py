#!/usr/bin/env python3
"""
三城文旅图册 · 静态报告图批量生成脚本（Matplotlib 版）

严格遵循 city-atlas-figure-style 制图规范：
  - 画布：暖纸色 #FCFAF5，正文与标题：墨色 #172B35，次要标签：#50616A
  - 游玩：水蓝 #286493（圆点 / 左或上），美食：橙红 #C65D2F（菱形 / 右或下）
  - 缺测 / 未采样 / 覆盖未知：浅灰 #E5E8E7 加斜纹 hatch
  - 输出：SVG（转轮廓 path）+ 300 dpi PNG
  - 目录：hangzhou_figures/（第 3 章杭州专题）与 compare_figures/（第 2 章方法 + 第 6 章横向比较）
"""
import json
import math
from collections import Counter
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.collections import PatchCollection
from matplotlib import font_manager

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
GEO = ROOT / "geo"
HZ_OUT = ROOT / "hangzhou_figures"
CMP_OUT = ROOT / "compare_figures"
HZ_OUT.mkdir(exist_ok=True)
CMP_OUT.mkdir(exist_ok=True)

PAPER = "#FCFAF5"
INK = "#172B35"
SUB = "#50616A"
PLAY = "#286493"
FOOD = "#C65D2F"
GRID = "#DDE4E5"
BORDER = "#AEBEC0"
NA_BG = "#E5E8E7"

PLAY_CATS = ["自然景观", "历史文化", "博物馆与展览", "公园与休闲", "商业与娱乐", "其他"]
FOOD_CATS = ["正餐门店", "小吃门店", "饮品甜品门店", "其他餐饮门店"]


def setup_style():
    avail = {f.name for f in font_manager.fontManager.ttflist}
    candidates = [
        "Noto Sans CJK SC", "Source Han Sans SC", "PingFang SC", "PingFang HK",
        "Hiragino Sans GB", "Heiti TC", "STHeiti", "Arial Unicode MS", "Microsoft YaHei",
    ]
    chosen = [c for c in candidates if c in avail] + ["DejaVu Sans"]
    plt.rcParams.update({
        "figure.facecolor": PAPER,
        "savefig.facecolor": PAPER,
        "savefig.dpi": 300,
        "savefig.bbox": "tight",
        "savefig.pad_inches": 0.14,
        "axes.facecolor": PAPER,
        "axes.edgecolor": BORDER,
        "axes.labelcolor": SUB,
        "axes.spines.top": False,
        "axes.spines.right": False,
        "axes.grid": True,
        "axes.axisbelow": True,
        "grid.color": GRID,
        "grid.linewidth": 0.6,
        "text.color": INK,
        "xtick.color": SUB,
        "ytick.color": SUB,
        "xtick.labelsize": 8.5,
        "ytick.labelsize": 9,
        "legend.frameon": False,
        "legend.fontsize": 8.5,
        "font.family": "sans-serif",
        "font.sans-serif": chosen,
        "axes.unicode_minus": False,
        "svg.fonttype": "path",
    })


def save_fig(fig, out_dir: Path, stem: str, title: str, subtitle: str, caption: str):
    fh = fig.get_figheight()
    y_sub = 1.0 + 0.06 / fh
    y_ttl = y_sub + 0.22 / fh
    y_cap = -0.14 / fh
    fig.text(0.01, y_ttl, title, fontsize=13, fontweight="bold", color=INK, ha="left", va="bottom")
    fig.text(0.01, y_sub, subtitle, fontsize=9, color=SUB, ha="left", va="bottom")
    fig.text(0.01, y_cap, caption, fontsize=7.8, color=SUB, ha="left", va="top")
    fig.savefig(out_dir / f"{stem}.png", dpi=300)
    fig.savefig(out_dir / f"{stem}.svg")
    plt.close(fig)
    print(f"  saved {out_dir.name}/{stem}.{{png,svg}}")


def draw_geojson(ax, geo, facecolor="#F6F3EC", edgecolor=BORDER, lw=0.6):
    patches = []
    for feat in geo["features"]:
        geom = feat["geometry"]
        polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
        for poly in polys:
            ext = poly[0]
            patches.append(mpatches.Polygon(ext, closed=True))
    pc = PatchCollection(patches, facecolor=facecolor, edgecolor=edgecolor, linewidths=lw, zorder=1)
    ax.add_collection(pc)


def haversine(a, b):
    R = 6371008.8
    k = math.pi / 180
    dlat = (b[1] - a[1]) * k
    dlng = (b[0] - a[0]) * k
    s = math.sin(dlat / 2) ** 2 + math.cos(a[1] * k) * math.cos(b[1] * k) * math.sin(dlng / 2) ** 2
    return 2 * R * math.asin(math.sqrt(s))


def gini(vals):
    n = len(vals)
    m = sum(vals) / n if n else 0
    if not m:
        return 0
    return sum(abs(a - b) for a in vals for b in vals) / (2 * n * n * m)


# ==================== 第 3 章 杭州专题图 ====================
def plot_hangzhou(hz, routes, geo_hz):
    recs = hz["records"]
    play = [r for r in recs if r["resource_type"] == "play"]
    food = [r for r in recs if r["resource_type"] == "food"]

    # 3.1 总体分布图（全市 + 主城放大双面板）
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(7.6, 3.9), gridspec_kw={"width_ratios": [1, 1.15]})
    for ax, extent, ttl in [
        (ax1, (118.35, 120.75, 29.18, 30.56), "a. 杭州市域全境"),
        (ax2, (120.02, 120.30, 30.15, 30.36), "b. 主城核心区放大（西湖—上城—拱墅）"),
    ]:
        draw_geojson(ax, geo_hz)
        ax.scatter([r["longitude"] for r in play], [r["latitude"] for r in play],
                   s=18 if ax is ax1 else 26, c=PLAY, marker="o", alpha=0.82, edgecolors="white", linewidths=0.4, label=f"游玩 (n={len(play)})", zorder=3)
        ax.scatter([r["longitude"] for r in food], [r["latitude"] for r in food],
                   s=18 if ax is ax1 else 26, c=FOOD, marker="D", alpha=0.82, edgecolors="white", linewidths=0.4, label=f"美食 (n={len(food)})", zorder=4)
        ax.set_xlim(extent[0], extent[1])
        ax.set_ylim(extent[2], extent[3])
        ax.set_aspect(1.15)
        ax.set_xticks([])
        ax.set_yticks([])
        for sp in ax.spines.values():
            sp.set_visible(True)
            sp.set_color(BORDER)
        ax.set_title(ttl, loc="left", fontsize=9.5, fontweight="bold", color=INK, pad=6)
        if ax is ax2:
            for feat in geo_hz["features"]:
                cx, cy = feat["properties"].get("centroid") or feat["properties"].get("center") or (0, 0)
                if extent[0] < cx < extent[1] and extent[2] < cy < extent[3]:
                    ax.text(cx, cy, feat["properties"]["name"], fontsize=7.5, color=SUB, ha="center", va="center", zorder=2)
    ax1.legend(loc="lower left", frameon=True, facecolor=PAPER, edgecolor=BORDER)
    fig.tight_layout()
    save_fig(
        fig, HZ_OUT, "fig_3_1_hangzhou_map",
        "图 3.1  杭州游玩与美食样本高度集聚于西湖—上城—拱墅核心片区",
        "左：市域全境（13 区县）；右：主城核心区放大｜游玩蓝圆点（n=122），美食橙菱形（n=135）",
        "数据版本：hangzhou-atlas@0ca6df2｜坐标系：GCJ-02（全部 257 条记录均有有效坐标）｜边界来源：阿里 DataV GeoAtlas",
    )

    # 3.2a 类别结构图（统一大类）
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(7.4, 3.2), gridspec_kw={"width_ratios": [1.1, 1]})
    p_cnt = Counter(r["standard_category"] for r in play)
    p_items = sorted([(c, p_cnt[c]) for c in PLAY_CATS if p_cnt[c] > 0], key=lambda x: x[1])
    y1 = range(len(p_items))
    shares1 = [v / len(play) * 100 for _, v in p_items]
    ax1.barh(y1, shares1, color=PLAY, height=0.58)
    ax1.set_yticks(y1)
    ax1.set_yticklabels([k for k, _ in p_items])
    ax1.set_xlim(0, 52)
    ax1.spines["left"].set_visible(False)
    ax1.grid(axis="y")
    ax1.set_title(f"游玩统一大类（分母 n = {len(play)}）", loc="left", fontsize=10, fontweight="bold")
    for i, (_, v) in enumerate(p_items):
        s = v / len(play) * 100
        ax1.text(s + 0.8, i, f"{s:.1f}% ({v})", va="center", fontsize=8.5, color=INK)

    f_cnt = Counter(r["standard_category"] for r in food)
    f_rows = [("未采样：其他餐饮门店", 0, True), ("未采样：饮品甜品门店", 0, True),
              ("小吃门店", f_cnt["小吃门店"], False), ("正餐门店", f_cnt["正餐门店"], False)]
    y2 = range(len(f_rows))
    for i, (lbl, v, is_na) in enumerate(f_rows):
        if is_na:
            ax2.barh(i, 12, color=NA_BG, edgecolor=BORDER, hatch="///", height=0.58)
            ax2.text(13, i, "来源未单列", va="center", fontsize=8, color=SUB)
        else:
            s = v / len(food) * 100
            ax2.barh(i, s, color=FOOD, height=0.58)
            ax2.text(s + 1.0, i, f"{s:.1f}% ({v})", va="center", fontsize=8.5, color=INK)
    ax2.set_yticks(y2)
    ax2.set_yticklabels([r[0].replace("未采样：", "") for r in f_rows])
    ax2.set_xlim(0, 78)
    ax2.spines["left"].set_visible(False)
    ax2.grid(axis="y")
    ax2.set_title(f"美食统一大类（分母 n = {len(food)}）", loc="left", fontsize=10, fontweight="bold")
    fig.tight_layout()
    save_fig(
        fig, HZ_OUT, "fig_3_2a_hangzhou_category_standard",
        "图 3.2a  杭州游玩以历史文化（38.5%）与自然景观（22.1%）为主，美食正餐占 61.5%",
        "按统一大类统计；比例 = 类别条数 ÷ 本城该资源类型样本量",
        "口径：杭州主表（游玩 n=122，美食 n=135）。原美食榜单仅分正餐与小吃，饮品甜品与其他餐饮标灰斜纹「未单列」（不可视为 0）。",
    )

    # 3.2b 类别结构图（游玩原始细类 Top 10 + 美食 11 个逐店复核细类）
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(7.6, 3.9))
    po = Counter(r["original_category"] for r in play).most_common(10)[::-1]
    ax1.barh(range(len(po)), [v / len(play) * 100 for _, v in po], color=PLAY, height=0.62)
    ax1.set_yticks(range(len(po)))
    ax1.set_yticklabels([k for k, _ in po])
    ax1.set_xlim(0, 23)
    ax1.spines["left"].set_visible(False)
    ax1.grid(axis="y")
    ax1.set_title("游玩原始类别前 10（共 40 类，n = 122）", loc="left", fontsize=9.8, fontweight="bold")
    for i, (_, v) in enumerate(po):
        s = v / len(play) * 100
        ax1.text(s + 0.4, i, f"{s:.1f}% ({v})", va="center", fontsize=8, color=INK)

    fs = Counter(r.get("food_subcategory") or "待核实" for r in food).most_common()[::-1]
    ax2.barh(range(len(fs)), [v / len(food) * 100 for _, v in fs], color=FOOD, height=0.62)
    ax2.set_yticks(range(len(fs)))
    ax2.set_yticklabels([k for k, _ in fs])
    ax2.set_xlim(0, 26)
    ax2.spines["left"].set_visible(False)
    ax2.grid(axis="y")
    ax2.set_title("美食逐店复核细分类（共 11 类，n = 135）", loc="left", fontsize=9.8, fontweight="bold")
    for i, (_, v) in enumerate(fs):
        s = v / len(food) * 100
        ax2.text(s + 0.4, i, f"{s:.1f}% ({v})", va="center", fontsize=8, color=INK)
    fig.tight_layout()
    save_fig(
        fig, HZ_OUT, "fig_3_2b_hangzhou_category_subcat",
        "图 3.2b  美食经逐店复核拆分为 11 个细类：面食米粉（19.3%）、早点与家常土菜（各 14.1%）居前三",
        "左：游玩原始类别 Top 10（其余 30 类共 36 处）；右：2026-11-29 逐店复核的 11 个美食细分类",
        "口径：结合门店名称、榜单推荐菜品及高德 POI 逐店复核（如店名带「小吃」但实为现炒家常菜的门店归入家常与土菜）。",
    )

    # 3.3 区县分布图
    p_d = Counter(r["district"] for r in play)
    f_d = Counter(r["district"] for r in food)
    all_d = [f["properties"]["name"] for f in geo_hz["features"]]
    d_rows = sorted(all_d, key=lambda d: (p_d[d] + f_d[d] > 0, p_d[d] + f_d[d]))
    fig, ax = plt.subplots(figsize=(7.2, 4.4))
    for i, d in enumerate(d_rows):
        pv, fv = p_d[d], f_d[d]
        if pv + fv == 0:
            ax.barh(i, 38, height=0.65, color=NA_BG, edgecolor=BORDER, hatch="///")
            ax.text(1.0, i, "两类均无记录 · 覆盖未知", va="center", fontsize=8, color=SUB)
        else:
            ax.barh(i + 0.17, pv, height=0.32, color=PLAY, label="游玩" if i == len(d_rows) - 1 else "")
            ax.barh(i - 0.17, fv, height=0.32, color=FOOD, label="美食" if i == len(d_rows) - 1 else "")
            ax.text(pv + 0.5, i + 0.17, f"{pv} ({pv / len(play) * 100:.1f}%)", va="center", fontsize=7.8, color=PLAY)
            ax.text(fv + 0.5, i - 0.17, f"{fv} ({fv / len(food) * 100:.1f}%)", va="center", fontsize=7.8, color=FOOD)
    ax.set_yticks(range(len(d_rows)))
    ax.set_yticklabels(d_rows)
    ax.set_xlim(0, 45)
    ax.spines["left"].set_visible(False)
    ax.grid(axis="y")
    ax.legend(loc="lower right")
    fig.tight_layout()
    save_fig(
        fig, HZ_OUT, "fig_3_3_hangzhou_district",
        "图 3.3  西湖、上城、拱墅三区汇聚全市 59.8% 的游玩点与 45.9% 的美食门店",
        "按区县样本总量排序；条端标注「条数（占本城该类型比例）」，无记录区县单列灰斜纹",
        "口径：杭州市 13 个区县（市），12 个区县有记录；建德市无记录，因无法从来源区分真实为 0 与未覆盖，标为覆盖未知。",
    )

    # 3.4 路线站点空间网络图
    fig, ax = plt.subplots(figsize=(7.2, 4.6))
    draw_geojson(ax, geo_hz)
    nmap = {n["id"]: n for n in routes["nodes"]}
    for a, b in routes["edges"]:
        na, nb = nmap[a], nmap[b]
        ax.plot([na["lng"], nb["lng"]], [na["lat"], nb["lat"]], color="#7E949A", lw=1.0, alpha=0.65, zorder=2)
    single = [n for n in routes["nodes"] if n["routes"] == 1]
    shared = [n for n in routes["nodes"] if n["routes"] >= 2]
    ax.scatter([n["lng"] for n in single], [n["lat"] for n in single], s=18, c="white", edgecolors=PLAY, linewidths=0.9, label="单线站点 (108 处)", zorder=3)
    for k, col, sz, lbl in [(2, PLAY, 52, "2 条路线共享 (11 处)"), (3, INK, 95, "3 条路线共享 (3 处)")]:
        sub = [n for n in shared if n["routes"] == k]
        ax.scatter([n["lng"] for n in sub], [n["lat"] for n in sub], s=sz, c=col, edgecolors="white", linewidths=0.9, label=lbl, zorder=4 + k)
    offsets = {
        "拱宸桥": (0.004, 0.004, "left"),
        "桥西历史文化街区": (0.004, -0.003, "left"),
        "少年宫广场": (0.004, 0.003, "left"),
        "葛岭": (-0.004, 0.003, "right"),
        "中山公园（孤山）": (-0.004, -0.005, "right"),
        "南宋御街": (0.004, 0.006, "left"),
        "河坊街": (0.004, 0.000, "left"),
        "胡庆余堂": (0.004, -0.006, "left"),
        "城隍阁": (-0.004, -0.003, "right"),
        "龙井村": (-0.004, 0.003, "right"),
        "十里琅珰": (-0.004, -0.001, "right"),
        "杨梅岭": (0.004, 0.003, "left"),
        "理安寺": (0.004, -0.001, "left"),
        "九溪烟树": (0.004, -0.006, "left"),
    }
    for n in shared:
        dx, dy, ha = offsets.get(n["name"], (0.004, 0.002, "left"))
        ax.text(n["lng"] + dx, n["lat"] + dy, f"{n['name']}×{n['routes']}",
                ha=ha, va="center",
                fontsize=8.5 if n["routes"] >= 3 else 7.5,
                fontweight="bold" if n["routes"] >= 3 else "normal",
                color=INK if n["routes"] >= 3 else SUB, zorder=8)
    ax.set_xlim(120.06, 120.22)
    ax.set_ylim(30.18, 30.335)
    ax.set_aspect(1.15)
    ax.set_xticks([])
    ax.set_yticks([])
    for sp in ax.spines.values():
        sp.set_visible(True)
        sp.set_color(BORDER)
    ax.legend(loc="upper left", frameon=True, facecolor=PAPER, edgecolor=BORDER)
    fig.tight_layout()
    save_fig(
        fig, HZ_OUT, "fig_3_4_hangzhou_route_network",
        "图 3.4  九溪烟树、胡庆余堂、河坊街各被 3 条路线共享，锚定山野徒步与老城逛玩骨架",
        "42 条游玩路线（139 次站点引用、122 个站点、92 条无向边）的主城核心区空间网络",
        "口径：相邻站点连边并无向合并；共 14 个站点被 ≥2 条路线共享。路线引用的 122 个站点与横向主表的 122 个 POI 游玩点为不同集合。",
    )

    # 3.5 共享站点 × 路线矩阵
    shared_sorted = sorted(shared, key=lambda n: (-n["routes"], n["name"]))
    sset = {s["id"] for s in shared_sorted}
    s_idx = {s["id"]: i for i, s in enumerate(shared_sorted)}
    hit_routes = [r for r in routes["routes"] if any(st in sset for st in r["stops"])]
    hit_routes.sort(key=lambda r: (min(s_idx[st] for st in r["stops"] if st in sset), -len([st for st in r["stops"] if st in sset])))
    fig, ax = plt.subplots(figsize=(7.6, 4.1))
    for i, s in enumerate(shared_sorted):
        for j in range(len(hit_routes)):
            ax.scatter(j, i, s=12, color=GRID, zorder=1)
    for j, r in enumerate(hit_routes):
        hits = sorted({s_idx[st] for st in r["stops"] if st in sset})
        if len(hits) > 1:
            ax.plot([j, j], [hits[0], hits[-1]], color=PLAY, lw=1.8, zorder=2)
        ax.scatter([j] * len(hits), hits, s=36, color=PLAY, zorder=3)
    ax.set_yticks(range(len(shared_sorted)))
    ax.set_yticklabels([f"{s['name']} (×{s['routes']})" for s in shared_sorted])
    ax.invert_yaxis()
    ax.set_xticks(range(len(hit_routes)))
    ax.set_xticklabels([f"[{'徒' if r['type']=='徒步' else '逛'}]{r['name'][:7]}" for r in hit_routes], rotation=50, ha="right", fontsize=7.5)
    ax.grid(False)
    ax.spines["left"].set_visible(False)
    ax.spines["bottom"].set_visible(False)
    fig.tight_layout()
    save_fig(
        fig, HZ_OUT, "fig_3_5_hangzhou_stop_matrix",
        "图 3.5  14 个共享站点在 22 条关联路线中的复用组合矩阵",
        "纵轴为被 ≥2 条路线共享的 14 个站点，横轴为经过它们的路线（[徒]=徒步，[逛]=逛玩）",
        "口径：竖线连接同一条路线串联的多个共享站点，直观呈现「九溪—龙井—十里琅珰」与「胡庆余堂—河坊街」两大复用簇。",
    )

    # 3.6 杭州区县 × 美食复核细类热力图
    top_sub = [k for k, _ in Counter(r.get("food_subcategory") for r in food).most_common(9)]
    top_dist = [k for k, _ in Counter(r["district"] for r in food).most_common()]
    fig, ax = plt.subplots(figsize=(7.2, 4.2))
    mat = []
    for d in top_dist:
        row = []
        for s in top_sub:
            tot = sum(1 for r in food if r.get("food_subcategory") == s)
            cnt = sum(1 for r in food if r["district"] == d and r.get("food_subcategory") == s)
            row.append(cnt / tot if tot else 0)
        mat.append(row)
    im = ax.imshow(mat, cmap="YlOrBr", aspect="auto", vmin=0, vmax=0.38)
    for i, d in enumerate(top_dist):
        for j, s in enumerate(top_sub):
            cnt = sum(1 for r in food if r["district"] == d and r.get("food_subcategory") == s)
            if cnt > 0:
                ax.text(j, i, str(cnt), ha="center", va="center", fontsize=8.5,
                        color="white" if mat[i][j] > 0.22 else INK, fontweight="bold")
            else:
                ax.text(j, i, "·", ha="center", va="center", fontsize=8, color=SUB)
    ax.set_yticks(range(len(top_dist)))
    ax.set_yticklabels(top_dist)
    ax.set_xticks(range(len(top_sub)))
    ax.set_xticklabels(top_sub, rotation=32, ha="right")
    ax.grid(False)
    cb = fig.colorbar(im, ax=ax, shrink=0.82, pad=0.02)
    cb.ax.set_ylabel("该区占该细类全市比例", fontsize=8, color=SUB)
    fig.tight_layout()
    save_fig(
        fig, HZ_OUT, "fig_3_6_hangzhou_food_subcat_heatmap",
        "图 3.6  上城、西湖、拱墅高度集中面食米粉、早点小吃与家常土菜门店",
        "格内数字为门店条数，底色深浅表示该区门店数占该细分类全市样本量的比例",
        "口径：杭州美食主表 n=135（2026-11-29 逐店复核），展示全部 12 个区县 × 前 9 个细分类（素食 2 家、烘焙甜品 2 家未列）。",
    )


# ==================== 第 2 章 & 第 6 章 跨城比较图 ====================
def plot_compare(cities, geos):
    hz = cities[0]

    # 2.1 方法章：杭州筛选前后区县游玩占比哑铃图
    with open(ROOT / "handoff" / "hangzhou" / "district_counts.csv", encoding="utf-8-sig") as fp:
        import csv
        drows = list(csv.DictReader(fp))
    drows.sort(key=lambda r: int(r["raw_play"]))
    fig, ax = plt.subplots(figsize=(6.8, 3.8))
    raw_tot = sum(int(r["raw_play"]) for r in drows)
    inc_tot = sum(int(r["included_play"]) for r in drows)
    for i, r in enumerate(drows):
        s_raw = int(r["raw_play"]) / raw_tot * 100
        s_inc = int(r["included_play"]) / inc_tot * 100
        ax.plot([s_raw, s_inc], [i, i], color=BORDER, lw=1.8, zorder=2)
        ax.scatter([s_raw], [i], color="white", edgecolors=PLAY, s=42, lw=1.4, zorder=3, label="原始游玩 (n=153)" if i == len(drows) - 1 else "")
        ax.scatter([s_inc], [i], color=PLAY, s=42, zorder=4, label="主表游玩 (n=122)" if i == len(drows) - 1 else "")
        if abs(s_raw - s_inc) >= 1.5:
            ax.text(max(s_raw, s_inc) + 0.8, i, f"{s_raw:.1f}% → {s_inc:.1f}%", va="center", fontsize=8, color=INK, fontweight="bold")
    ax.set_yticks(range(len(drows)))
    ax.set_yticklabels([r["district"] for r in drows])
    ax.set_xlabel("占全市游玩样本比例 (%)")
    ax.set_xlim(0, 50)
    ax.spines["left"].set_visible(False)
    ax.grid(axis="y")
    ax.legend(loc="lower right")
    fig.tight_layout()
    save_fig(
        fig, CMP_OUT, "fig_2_1_hangzhou_filter_slope",
        "图 2.1  剔除徒步轨迹端点与代表点后，西湖区游玩占比从 41.2% 回落至 30.3%",
        "杭州各区县在原始游玩样本（空心圆，n=153）与横向主表（实心圆，n=122）中的份额对比",
        "口径：剔除的 31 条记录中西湖区占 26 条（20 条轨迹端点、5 条路段/区域代表点、1 条纯登山出口）、临安区占 5 条。",
    )

    # 6.1 三城资源构成 100% 堆叠图
    fig, ax = plt.subplots(figsize=(6.8, 2.7))
    names = [f"{c['city']}（占位）" if c["is_sample"] else c["city"] for c in cities][::-1]
    c_rev = cities[::-1]
    for i, c in enumerate(c_rev):
        np_ = sum(1 for r in c["records"] if r["resource_type"] == "play")
        nf_ = sum(1 for r in c["records"] if r["resource_type"] == "food")
        tot = np_ + nf_
        sp = np_ / tot * 100
        sf = nf_ / tot * 100
        hatch = "///" if c["is_sample"] else None
        ax.barh(i, sp, color=PLAY, height=0.55, edgecolor="white", hatch=hatch, label="游玩" if i == len(c_rev) - 1 else "")
        ax.barh(i, sf, left=sp, color=FOOD, height=0.55, edgecolor="white", hatch=hatch, label="美食" if i == len(c_rev) - 1 else "")
        ax.text(sp / 2, i, f"游玩 {np_} ({sp:.1f}%)", ha="center", va="center", color="white", fontsize=8.8, fontweight="bold")
        ax.text(sp + sf / 2, i, f"美食 {nf_} ({sf:.1f}%)", ha="center", va="center", color="white", fontsize=8.8, fontweight="bold")
    ax.axvline(50, color=INK, ls="--", lw=0.9)
    ax.set_yticks(range(len(names)))
    ax.set_yticklabels(names)
    ax.set_xlim(0, 100)
    ax.set_xlabel("占本城纳入主表总样本比例 (%)")
    ax.spines["left"].set_visible(False)
    ax.grid(axis="y")
    fig.tight_layout()
    save_fig(
        fig, CMP_OUT, "fig_6_1_tri_composition",
        "图 6.1  三城样本构成：杭州游玩占 47.5%、美食占 52.5%",
        "100% 堆叠横条；分母为各城纳入主表的 play + food 总条数（斜纹表示占位样例）",
        "口径：杭州 n=257（正式数据），南京 n=254（占位），徐州 n=204（占位）。差异需结合各城选点来源与范围解读。",
    )

    # 6.2 类别结构热力矩阵
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(7.6, 3.6), gridspec_kw={"width_ratios": [1, 1]})
    c_labels = [f"{c['city']}*" if c["is_sample"] else c["city"] for c in cities]
    for ax, rtype, cats, ttl in [
        (ax1, "play", PLAY_CATS, "a. 游玩统一大类占比"),
        (ax2, "food", FOOD_CATS + ["待核验"], "b. 美食统一大类占比"),
    ]:
        mat = []
        na_mask = []
        for cat in cats:
            row, mrow = [], []
            for c in cities:
                sub = [r for r in c["records"] if r["resource_type"] == rtype]
                is_gap = c["city"] == "杭州" and rtype == "food" and cat in ("饮品甜品门店", "其他餐饮门店")
                if is_gap:
                    row.append(0.0)
                    mrow.append(True)
                else:
                    target = None if cat == "待核验" else cat
                    cnt = sum(1 for r in sub if r["standard_category"] == target)
                    row.append(cnt / len(sub) if sub else 0)
                    mrow.append(False)
            mat.append(row)
            na_mask.append(mrow)
        im = ax.imshow(mat, cmap="YlOrBr", vmin=0, vmax=0.65, aspect="auto")
        for i in range(len(cats)):
            for j in range(len(cities)):
                if na_mask[i][j]:
                    ax.add_patch(mpatches.Rectangle((j - 0.5, i - 0.5), 1, 1, facecolor=NA_BG, edgecolor=BORDER, hatch="///"))
                    ax.text(j, i, "未采样", ha="center", va="center", fontsize=8, color=SUB)
                else:
                    v = mat[i][j]
                    ax.text(j, i, f"{v * 100:.1f}%", ha="center", va="center", fontsize=8.5,
                            color="white" if v > 0.36 else INK, fontweight="bold")
        ax.set_xticks(range(len(c_labels)))
        ax.set_xticklabels(c_labels)
        ax.set_yticks(range(len(cats)))
        ax.set_yticklabels(cats)
        ax.set_title(ttl, loc="left", fontsize=10, fontweight="bold")
        ax.grid(False)
    fig.subplots_adjust(left=0.13, right=0.87, bottom=0.12, top=0.88, wspace=0.45)
    cax = fig.add_axes([0.90, 0.14, 0.018, 0.72])
    cb = fig.colorbar(im, cax=cax)
    cb.ax.set_ylabel("占本城该资源类型比例", fontsize=8, color=SUB)
    save_fig(
        fig, CMP_OUT, "fig_6_2_category_heatmap_matrix",
        "图 6.2  三城类别结构热力矩阵：历史文化居游玩首位，未采样类别以斜纹显式区分",
        "游玩与美食共用同一百分比色标；* 号表示当前为占位数据",
        "口径：每格 = 本城该统一大类数量 ÷ 本城该资源类型样本量；待核验计入分母单列，杭州未单列餐饮类别标为「未采样」。",
    )

    # 6.3 三城总体分布（三联点位图）
    fig, axes = plt.subplots(1, 3, figsize=(8.2, 3.3))
    extents = {
        "杭州": (119.98, 120.32, 30.14, 30.36),
        "南京": (118.66, 118.92, 31.93, 32.16),
        "徐州": (117.05, 117.35, 34.15, 34.35),
    }
    for ax, c, g in zip(axes, cities, geos):
        draw_geojson(ax, g)
        pl = [r for r in c["records"] if r["resource_type"] == "play" and r["longitude"] is not None]
        fd = [r for r in c["records"] if r["resource_type"] == "food" and r["longitude"] is not None]
        miss = len(c["records"]) - len(pl) - len(fd)
        ax.scatter([r["longitude"] for r in pl], [r["latitude"] for r in pl], s=14, c=PLAY, marker="o", alpha=0.8, edgecolors="white", linewidths=0.3, zorder=3)
        ax.scatter([r["longitude"] for r in fd], [r["latitude"] for r in fd], s=14, c=FOOD, marker="D", alpha=0.8, edgecolors="white", linewidths=0.3, zorder=4)
        ex = extents[c["city"]]
        ax.set_xlim(ex[0], ex[1])
        ax.set_ylim(ex[2], ex[3])
        ax.set_aspect(1.15)
        ax.set_xticks([])
        ax.set_yticks([])
        for sp in ax.spines.values():
            sp.set_visible(True)
            sp.set_color(BORDER)
        tag = "（占位）" if c["is_sample"] else ""
        ax.set_title(f"{c['city']}{tag}\n游玩 {len(pl)} · 美食 {len(fd)}" + (f" · 无坐标 {miss}" if miss else ""),
                     loc="left", fontsize=9, fontweight="bold")
    fig.tight_layout()
    save_fig(
        fig, CMP_OUT, "fig_6_3_tri_distribution_maps",
        "图 6.3  三城主城视窗点位分布三联图（固定顺序：杭州、南京、徐州）",
        "共用游玩蓝圆点 / 美食橙菱形编码；上方标注各城有坐标样本量与坐标缺失条数",
        "口径：坐标系均为 GCJ-02，底图区县边界来自阿里 DataV；南京、徐州当前为占位演示数据。",
    )

    # 6.4 区县集中度洛伦兹曲线
    fig, axes = plt.subplots(1, 3, figsize=(8.0, 3.1), sharey=True)
    for ax, c, g in zip(axes, cities, geos):
        dnames = [f["properties"]["name"] for f in g["features"]]
        active = [d for d in dnames if any(r.get("district") == d for r in c["records"])]
        ax.plot([0, 1], [0, 1], color=BORDER, ls="--", lw=0.9)
        g_vals = {}
        for rtype, col, mk, lbl in [("play", PLAY, "o", "游玩"), ("food", FOOD, "D", "美食")]:
            cnt = Counter(r.get("district") for r in c["records"] if r["resource_type"] == rtype)
            arr = sorted([cnt[d] for d in active], reverse=True)
            tot = sum(arr) or 1
            xs = [0.0] + [(i + 1) / len(arr) for i in range(len(arr))]
            cum = 0.0
            ys = [0.0]
            for v in arr:
                cum += v / tot
                ys.append(cum)
            g_vals[rtype] = gini(arr)
            ax.plot(xs, ys, color=col, lw=1.6, marker=mk, markersize=3.5, label=f"{lbl} G={g_vals[rtype]:.2f}")
        tag = "（占位）" if c["is_sample"] else ""
        ax.set_title(f"{c['city']}{tag} (k={len(active)} 区县)", loc="left", fontsize=9.5, fontweight="bold")
        ax.set_xlim(0, 1)
        ax.set_ylim(0, 1)
        ax.set_xlabel("累计区县比例")
        ax.legend(loc="lower right", fontsize=8)
    axes[0].set_ylabel("累计样本量比例")
    fig.tight_layout()
    save_fig(
        fig, CMP_OUT, "fig_6_4_district_lorenz",
        "图 6.4  三城区县样本集中度洛伦兹曲线：杭州游玩集中度（G=0.47）高于美食（G=0.33）",
        "横轴为按样本量降序累计的区县比例，纵轴为累计样本份额；曲线越凸向左上代表越集中于头部区县",
        "方法说明：针对单城百余点的稀疏样本，采用不依赖共同覆盖网格的区县洛伦兹曲线与基尼系数替代易退化的 1 km 网格 Top 20% 指标。",
    )

    # 6.5 游玩点到最近美食样本距离分布
    fig, ax = plt.subplots(figsize=(7.2, 3.0))
    c_rev = cities[::-1]
    hz_med, hz_w1k = 0.0, 0.0
    for i, c in enumerate(c_rev):
        pl = [r for r in c["records"] if r["resource_type"] == "play" and r["longitude"] is not None]
        fd = [r for r in c["records"] if r["resource_type"] == "food" and r["longitude"] is not None]
        dists = []
        for p in pl:
            best = min(haversine((p["longitude"], p["latitude"]), (f["longitude"], f["latitude"])) for f in fd)
            dists.append(max(20.0, best))
        ys = [i + ((j * 37) % 19 - 9) * 0.022 for j in range(len(dists))]
        ax.scatter(dists, ys, s=18, color=PLAY, alpha=0.5, edgecolors="none")
        dists_sorted = sorted(dists)
        med = dists_sorted[len(dists_sorted) // 2]
        w1k = sum(1 for d in dists if d <= 1000) / len(dists) * 100
        if c["city"] == "杭州":
            hz_med, hz_w1k = med, w1k
        ax.plot([med, med], [i - 0.28, i + 0.28], color=INK, lw=2.2)
        ax.text(med * 1.12, i + 0.22, f"中位 {med:.0f} m（≤1 km 占 {w1k:.0f}%）", fontsize=8, color=INK, fontweight="bold")
    ax.axvline(1000, color=FOOD, ls="--", lw=1.0)
    ax.text(1050, len(c_rev) - 0.45, "1 km 阈值", fontsize=8, color=FOOD)
    ax.set_xscale("log")
    ax.set_xlim(20, 45000)
    ax.set_yticks(range(len(c_rev)))
    ax.set_yticklabels([f"{c['city']}（占位）" if c["is_sample"] else c["city"] for c in c_rev])
    ax.set_xlabel("游玩点到本城最近一家美食样本的直线距离（米，对数刻度）")
    ax.spines["left"].set_visible(False)
    ax.grid(axis="y")
    fig.tight_layout()
    save_fig(
        fig, CMP_OUT, "fig_6_5_nearest_food_distance",
        f"图 6.5  游玩与美食空间关联：杭州游玩点到最近美食样本的中位距离为 {hz_med:.0f} m（{hz_w1k:.0f}% 在 1 km 内）",
        "每个蓝点代表一个游玩地点，竖黑线为本城中位距离，橙虚线标出 1 km 邻近阈值",
        "口径：按球面大圆距离（Haversine）计算点对点最近邻，避免双零网格主导相关性；结论仅陈述已采集样本的空间共现。",
    )


def main():
    # 旧实现下方写死了占位样例的数值，保留作历史参考但不得调用。
    # 统一入口改为从交接主表重建三城与南京专题图，再同步常用报告图路径。
    import runpy
    import shutil
    runpy.run_path(str(ROOT / 'scripts' / 'three_city_analysis.py'), run_name='__main__')
    runpy.run_path(str(ROOT / 'scripts' / 'nanjing_figures.py'), run_name='__main__')
    names = {
        '图6-1_三城样本构成': 'fig_6_1_tri_composition',
        '图6-2_三城类别结构': 'fig_6_2_category_heatmap_matrix',
        '图6-3_三城样本分布': 'fig_6_3_tri_distribution_maps',
    }
    for source, target in names.items():
        for ext in ('png', 'svg'):
            shutil.copyfile(ROOT / 'three_city_results' / f'{source}.{ext}', CMP_OUT / f'{target}.{ext}')
    return
    setup_style()
    hz = json.load(open(DATA / "hangzhou_poi.json", encoding="utf-8"))
    nj = json.load(open(DATA / "nanjing_poi.json", encoding="utf-8"))
    xz = json.load(open(DATA / "xuzhou_poi.json", encoding="utf-8"))
    routes = json.load(open(DATA / "hangzhou_routes.json", encoding="utf-8"))
    geo_hz = json.load(open(GEO / "330100.json", encoding="utf-8"))
    geo_nj = json.load(open(GEO / "320100.json", encoding="utf-8"))
    geo_xz = json.load(open(GEO / "320300.json", encoding="utf-8"))

    print("Generating Hangzhou figures...")
    plot_hangzhou(hz, routes, geo_hz)
    print("Generating Compare & Method figures...")
    plot_compare([hz, nj, xz], [geo_hz, geo_nj, geo_xz])
    print("All figures generated successfully.")


if __name__ == "__main__":
    main()
