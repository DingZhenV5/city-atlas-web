#!/usr/bin/env python3
"""
三城文旅图册 · 数据构建脚本（合二为一版）

输入
  handoff/hangzhou/*                                杭州正式交接包（含 136 店逐店复核细分类与 SHA-256 溯源）
  raw/places.json, raw/food.json, raw/routes.json   杭州去哪儿 @0ca6df2（补充路线网络与地点描述/评分）
  geo/330100.json, geo/320100.json, geo/320300.json DataV 区县边界（GCJ-02）
输出
  data/hangzhou_poi.json        杭州完整交接文件（122 游玩 + 135 美食，含 food_subcategory）
  data/hangzhou_routes.json     路线站点网络（杭州特色题：42 路线、122 站点、92 边、14 共享站点）
  data/nanjing_poi.json         南京输入数据（只读，不会重新生成或覆盖）
  data/xuzhou_poi.json          徐州输入数据（只读，不会重新生成或覆盖）
  data/atlas.js                 网页使用的打包文件（window.ATLAS），file:// 直接打开无需服务器
"""
import csv
import argparse
import json
import random
import shutil
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW, GEO, HANDOFF, OUT = ROOT / "raw", ROOT / "geo", ROOT / "handoff" / "hangzhou", ROOT / "data"
OUT.mkdir(exist_ok=True)

DATA_VERSION = "组内审阅版 · 杭州 0ca6df2 · 其余城市数据状态见说明"

PLAY_CATS = ["自然景观", "历史文化", "博物馆与展览", "公园与休闲", "商业与娱乐", "其他"]
FOOD_CATS = ["正餐门店", "小吃门店", "饮品甜品门店", "其他餐饮门店"]


def r6(x):
    return round(float(x), 6)


def read_csv(path):
    with open(path, encoding="utf-8-sig") as fp:
        return list(csv.DictReader(fp))


def build_hangzhou():
    places = json.load(open(RAW / "places.json", encoding="utf-8"))
    food = json.load(open(RAW / "food.json", encoding="utf-8"))
    pmap = {"hz:" + p["id"]: p for p in places}
    fmap = {"hz:" + f["id"]: f for f in food}

    # 直接采用朋友交接包中的 hangzhou_poi.json 作为权威主表（含完整 source 与 food_subcategory）
    doc = json.load(open(HANDOFF / "hangzhou_poi.json", encoding="utf-8"))
    shutil.copyfile(HANDOFF / "hangzhou_poi.json", OUT / "hangzhou_poi.json")

    review_rows = read_csv(HANDOFF / "food_subcategory_review.csv")
    rev_map = {r["id"]: r for r in review_rows}

    extras = {}
    for rec in doc["records"]:
        rid = rec["id"]
        if rec["resource_type"] == "play":
            p = pmap.get(rid, {})
            extras[rid] = {
                "tags": p.get("tags", []),
                "desc": p.get("description", ""),
                "rating": (p.get("amapRating") or {}).get("score"),
            }
        else:
            f = fmap.get(rid, {})
            rv = rev_map.get(rid, {})
            tags = []
            if f.get("listLabel"):
                tags.append(f["listLabel"])
            if f.get("rankingYear"):
                tags.append(str(f["rankingYear"]))
            extras[rid] = {
                "tags": tags,
                "desc": f.get("description") or rv.get("snapshot_evidence", ""),
                "note": rv.get("review_note") or f.get("verificationNote"),
                "subcat": rec.get("food_subcategory"),
                "subcat_at": rec.get("food_subcategory_checked_at"),
            }

    # 对账表、排除表、分类映射表、溯源信息全部从交接包读取
    dist_rows = read_csv(HANDOFF / "district_counts.csv")
    reconcile = {
        r["district"]: {
            "raw_play": int(r["raw_play"]),
            "raw_food": int(r["raw_food"]),
            "play": int(r["included_play"]),
            "food": int(r["included_food"]),
        }
        for r in dist_rows
    }

    excl_rows = read_csv(HANDOFF / "exclusions.csv")
    excluded = [
        {
            "id": r["id"],
            "name": r["name"],
            "type": r["resource_type"],
            "district": r["district"],
            "original_category": r["original_category"],
            "coord_sys": r["coordinate_system"],
            "coord_prec": r["coordinate_precision"],
            "reason": r["reason"],
        }
        for r in excl_rows
    ]

    cat_map_rows = [
        {
            "type": r["resource_type"],
            "orig": r["original_category"],
            "std": r["standard_category"],
            "rule": r["mapping_rule"],
            "count": int(r["count"]),
        }
        for r in read_csv(HANDOFF / "category_mapping.csv")
    ]

    food_review = [
        {
            "id": r["id"],
            "name": r["name"],
            "district": r["district"],
            "orig": r["original_category"],
            "subcat": r["food_subcategory"],
            "checked_at": r["checked_at"],
            "included": r["included"] == "True",
            "evidence": r["snapshot_evidence"],
            "note": r["review_note"],
        }
        for r in review_rows
    ]

    provenance = json.load(open(HANDOFF / "provenance.json", encoding="utf-8"))
    readme_md = (HANDOFF / "README.md").read_text(encoding="utf-8")

    # 校验数量
    play = [r for r in doc["records"] if r["resource_type"] == "play"]
    fd = [r for r in doc["records"] if r["resource_type"] == "food"]
    assert len(play) == 122 and len(fd) == 135

    handoff_files = {
        name: (HANDOFF / name).read_text(encoding="utf-8")
        for name in [
            "README.md",
            "category_mapping.csv",
            "district_counts.csv",
            "exclusions.csv",
            "food_subcategory_review.csv",
            "provenance.json",
        ]
    }

    return doc, extras, excluded, reconcile, cat_map_rows, food_review, provenance, readme_md, handoff_files, places


def build_routes(places):
    routes = json.load(open(RAW / "routes.json", encoding="utf-8"))
    pmap = {p["id"]: p for p in places}
    use = Counter()
    edges = set()
    for rt in routes:
        st = rt["stops"]
        for s in sorted(set(st)):
            use[s] += 1
        for a, b in zip(st, st[1:]):
            if a != b:
                edges.add(tuple(sorted((a, b))))
    nodes = [
        {
            "id": "hz:" + s,
            "name": pmap[s]["name"],
            "routes": n,
            "lng": r6(pmap[s]["coord"][0]),
            "lat": r6(pmap[s]["coord"][1]),
            "district": pmap[s].get("district"),
            "category": pmap[s]["category"],
        }
        for s, n in use.items()
    ]
    out = {
        "routes": [
            {
                "id": "hz:route:" + rt["id"],
                "name": rt["name"],
                "type": rt["type"],
                "region": rt["region"],
                "distance": rt.get("distance"),
                "stops": ["hz:" + s for s in rt["stops"]],
                "path": [[round(x, 5), round(y, 5)] for x, y in rt["path"]],
            }
            for rt in routes
        ],
        "nodes": sorted(nodes, key=lambda n: (-n["routes"], n["id"])),
        "edges": [["hz:" + a, "hz:" + b] for a, b in sorted(edges)],
        "stats": {
            "routes": len(routes),
            "stop_refs": sum(len(r["stops"]) for r in routes),
            "stops": len(use),
            "edges": len(edges),
            "shared": sum(1 for v in use.values() if v >= 2),
        },
    }
    assert out["stats"] == {"routes": 42, "stop_refs": 139, "stops": 122, "edges": 92, "shared": 14}, out["stats"]
    json.dump(out, open(OUT / "hangzhou_routes.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    return out


# ---------------------------------------------------------------- 边界与占位
def load_geo(code):
    g = json.load(open(GEO / f"{code}.json", encoding="utf-8"))
    feats = []
    for f in g["features"]:
        if not f["properties"].get("name"):
            continue
        geom = f["geometry"]

        def rnd(c):
            if isinstance(c[0], (int, float)):
                return [round(c[0], 4), round(c[1], 4)]
            return [rnd(x) for x in c]

        coords = rnd(geom["coordinates"])
        if geom["type"] == "Polygon":
            coords = rewind(coords)
        else:
            coords = [rewind(p) for p in coords]
        feats.append(
            {
                "type": "Feature",
                "properties": {
                    "name": f["properties"]["name"],
                    "center": f["properties"].get("centroid") or f["properties"].get("center"),
                },
                "geometry": {"type": geom["type"], "coordinates": coords},
            }
        )
    return {"type": "FeatureCollection", "features": feats}


def signed_area(ring):
    return sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(ring, ring[1:] + ring[:1])) / 2


def rewind(poly):
    """D3 球面约定：外环顺时针、内环逆时针（与 RFC 7946 相反）。Leaflet 不受影响。"""
    out = []
    for i, ring in enumerate(poly):
        a = signed_area(ring)
        if (i == 0 and a > 0) or (i > 0 and a < 0):
            ring = ring[::-1]
        out.append(ring)
    return out


def polys(feature):
    g = feature["geometry"]
    return g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]


def in_ring(x, y, ring):
    inside = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i]
        xj, yj = ring[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi + 1e-15) + xi:
            inside = not inside
        j = i
    return inside


def in_feature(x, y, feature):
    for poly in polys(feature):
        if in_ring(x, y, poly[0]) and not any(in_ring(x, y, h) for h in poly[1:]):
            return True
    return False


def sample_in(feature, rng, spread):
    ring = max((p[0] for p in polys(feature)), key=len)
    xs, ys = [c[0] for c in ring], [c[1] for c in ring]
    cx, cy = feature["properties"]["center"] or [sum(xs) / len(xs), sum(ys) / len(ys)]
    sx, sy = (max(xs) - min(xs)) * spread, (max(ys) - min(ys)) * spread
    for _ in range(400):
        x, y = rng.gauss(cx, sx), rng.gauss(cy, sy)
        if in_feature(x, y, feature):
            return r6(x), r6(y)
    return r6(cx), r6(cy)


def placeholder_city(cfg, geo, seed):
    rng = random.Random(seed)
    feats = {f["properties"]["name"]: f for f in geo["features"]}
    records = []
    for rtype in ("play", "food"):
        spec = cfg[rtype]
        dists = list(spec["district_w"].keys())
        dw = list(spec["district_w"].values())
        cats = list(spec["cats"].keys())
        cw = [spec["cats"][c][0] for c in cats]
        for i in range(spec["n"]):
            d = rng.choices(dists, dw)[0]
            std = rng.choices(cats, cw)[0]
            orig = rng.choice(spec["cats"][std][1])
            std_out = None if rng.random() < spec.get("null_std", 0) else std
            lng, lat = sample_in(feats[d], rng, 0.16 if d in cfg["core"] else 0.10)
            no_coord = rng.random() < spec.get("no_coord", 0)
            rid = f"{cfg['prefix']}:ph-{rtype}-{i + 1:03d}"
            records.append(
                {
                    "id": rid,
                    "name": f"{cfg['city']}占位·{orig} {i + 1:03d}",
                    "resource_type": rtype,
                    "original_category": orig,
                    "standard_category": std_out,
                    "longitude": None if no_coord else lng,
                    "latitude": None if no_coord else lat,
                    "district": None if rng.random() < spec.get("no_district", 0) else d,
                    "source": [{"label": "占位数据（随机生成，待替换）", "url": None}],
                    "checked_at": None,
                }
            )
    return {
        "city": cfg["city"],
        "is_sample": True,
        "coordinate_system": "GCJ-02",
        "study_scope": f"【占位】随机生成的演示数据，仅用于搭建界面，不代表{cfg['city']}真实分布。待 {cfg['owner']} 交付完整 JSON 后替换。",
        "collection_date": None,
        "records": records,
    }


NJ_CFG = {
    "city": "南京",
    "prefix": "nj",
    "owner": "B",
    "core": {"玄武区", "秦淮区", "鼓楼区", "建邺区"},
    "play": {
        "n": 108,
        "no_coord": 0.02,
        "district_w": {"玄武区": 22, "秦淮区": 20, "鼓楼区": 12, "建邺区": 8, "栖霞区": 9, "雨花台区": 6, "江宁区": 14, "浦口区": 7, "六合区": 4, "溧水区": 3, "高淳区": 3},
        "cats": {
            "历史文化": (40, ["古迹", "历史街区", "寺庙", "城墙"]),
            "自然景观": (18, ["山景", "湖景", "湿地"]),
            "博物馆与展览": (20, ["博物馆", "纪念馆"]),
            "公园与休闲": (14, ["公园", "植物园"]),
            "商业与娱乐": (8, ["商业街", "文创园"]),
        },
    },
    "food": {
        "n": 146,
        "no_coord": 0.01,
        "null_std": 0.04,
        "no_district": 0.02,
        "district_w": {"秦淮区": 30, "玄武区": 18, "鼓楼区": 22, "建邺区": 14, "栖霞区": 8, "雨花台区": 8, "江宁区": 14, "浦口区": 6, "六合区": 3, "溧水区": 2, "高淳区": 2},
        "cats": {
            "正餐门店": (40, ["金陵菜", "淮扬菜", "火锅"]),
            "小吃门店": (42, ["鸭血粉丝汤", "汤包", "锅贴", "皮肚面", "盐水鸭"]),
            "饮品甜品门店": (12, ["茶饮", "糕团甜品"]),
            "其他餐饮门店": (6, ["烘焙"]),
        },
    },
}
XZ_CFG = {
    "city": "徐州",
    "prefix": "xz",
    "owner": "C",
    "core": {"鼓楼区", "云龙区", "泉山区"},
    "play": {
        "n": 86,
        "no_coord": 0.0,
        "district_w": {"云龙区": 24, "鼓楼区": 14, "泉山区": 18, "铜山区": 12, "贾汪区": 6, "新沂市": 3, "邳州市": 4, "睢宁县": 2, "丰县": 2, "沛县": 4},
        "cats": {
            "历史文化": (42, ["汉墓", "古迹", "汉文化景区"]),
            "博物馆与展览": (18, ["博物馆", "汉画像石"]),
            "自然景观": (20, ["山景", "湖景"]),
            "公园与休闲": (14, ["公园", "湿地公园"]),
            "商业与娱乐": (6, ["商业街"]),
        },
    },
    "food": {
        "n": 118,
        "no_coord": 0.02,
        "no_district": 0.03,
        "district_w": {"云龙区": 24, "鼓楼区": 26, "泉山区": 22, "铜山区": 12, "贾汪区": 4, "新沂市": 3, "邳州市": 4, "睢宁县": 2, "丰县": 2, "沛县": 3},
        "cats": {
            "正餐门店": (38, ["徐州菜", "地锅鸡", "羊方藏鱼"]),
            "小吃门店": (48, ["把子肉", "饣它汤", "烙馍", "羊肉汤"]),
            "饮品甜品门店": (10, ["茶饮"]),
            "其他餐饮门店": (4, ["烧烤"]),
        },
    },
}


def read_city_input(name, expected_city, require_confirmed):
    path = OUT / f"{name}_poi.json"
    with path.open(encoding="utf-8") as fp:
        doc = json.load(fp)
    if doc.get("city") != expected_city or not isinstance(doc.get("records"), list):
        raise ValueError(f"{path}: 城市或 records 格式不正确")
    if doc.get("coordinate_system") != "GCJ-02":
        raise ValueError(f"{path}: 地图需要 GCJ-02 坐标；请先进行有记录的转换")
    if require_confirmed and (doc.get("is_sample") or doc.get("review_status") != "confirmed"):
        raise ValueError(f"{path}: 正式构建要求非样例且 review_status=confirmed")
    return doc


def main():
    parser = argparse.ArgumentParser(description="从已准备好的城市主表构建离线图册；不会覆盖南京或徐州数据")
    parser.add_argument("--require-confirmed", action="store_true", help="拒绝样例和尚未确认的数据")
    parser.add_argument("--include-nanjing", action="store_true", help="兼容参数：默认已包含南京")
    parser.add_argument("--two-cities", action="store_true", help="只构建杭州和徐州")
    args = parser.parse_args()
    # 在产生任何输出前读取与检查输入，避免失败时留下半更新文件。
    nj = read_city_input("nanjing", "南京", args.require_confirmed) if not args.two_cities else {"city": "南京", "is_sample": True, "records": []}
    xz = read_city_input("xuzhou", "徐州", args.require_confirmed)
    hz, hz_extra, hz_excl, hz_rec, hz_cmap, hz_frev, hz_prov, hz_readme, hz_files, places = build_hangzhou()
    routes = build_routes(places)
    geo = {"hangzhou": load_geo(330100), "nanjing": load_geo(320100), "xuzhou": load_geo(320300)}

    xz_extra = {}
    feature_csv = ROOT / 'handoff' / 'xuzhou' / 'xuzhou_figures' / 'xuzhou_1km_nearby_food.csv'
    if feature_csv.exists():
        available = {r['id'] for r in xz['records'] if r.get('resource_type') == 'play'}
        for row in read_csv(feature_csv):
            if row['id'] in available:
                xz_extra[row['id']] = {"tags": ["徐州专题地点"], "featured": True}

    bundle = {
        "version": DATA_VERSION,
        "play_cats": PLAY_CATS,
        "food_cats": FOOD_CATS,
        "cities": [
            {
                "key": "hangzhou",
                "owner": "A",
                "placeholder": False,
                **hz,
                "extras": hz_extra,
                "excluded": hz_excl,
                "reconcile": hz_rec,
                "category_mapping": hz_cmap,
                "food_review": hz_frev,
                "provenance": hz_prov,
                "handoff_readme": hz_readme,
                "handoff_files": hz_files,
                "routes": routes,
                "geo": geo["hangzhou"],
                "center": [120.17, 30.26],
                "core_bounds": [[30.14, 119.98], [30.36, 120.32]],
                "source_note": "游玩：项目精选（高德 POI 定位）｜美食：高德烟火小店 + 必吃榜（2026-11-29 逐店复核 11 个细分类）",
            },
            {
                "key": "nanjing",
                "owner": "B",
                "placeholder": bool(nj.get("is_sample")),
                **nj,
                "extras": {},
                "geo": geo["nanjing"],
                "center": [118.79, 32.05],
                "core_bounds": [[31.93, 118.66], [32.16, 118.92]],
                "source_note": nj.get("source_note", "占位：待 B 交付并说明选点来源" if nj.get("is_sample") else nj.get("study_scope", "来源待核")),
            },
            {
                "key": "xuzhou",
                "owner": "C",
                "placeholder": bool(xz.get("is_sample")),
                **xz,
                "extras": xz_extra,
                "geo": geo["xuzhou"],
                "center": [117.19, 34.26],
                "core_bounds": [[34.15, 117.05], [34.35, 117.35]],
                "source_note": xz.get("source_note", "占位：待 C 交付并说明选点来源" if xz.get("is_sample") else xz.get("study_scope", "来源待核")),
            },
        ],
    }
    if args.two_cities:
        bundle['cities'] = [city for city in bundle['cities'] if city['key'] != 'nanjing']
    js = "/* 由 scripts/build_data.py 生成，请勿手改 */\nwindow.ATLAS = " + json.dumps(bundle, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (OUT / "atlas.js").write_text(js, encoding="utf-8")
    print(
        "OK",
        {c["key"]: Counter(r["resource_type"] for r in c["records"]) for c in bundle["cities"]},
        "subcats:",
        Counter(r.get("food_subcategory") for r in hz["records"] if r["resource_type"] == "food"),
        "atlas.js",
        f"{len(js) / 1024:.0f} KB",
    )


if __name__ == "__main__":
    main()
