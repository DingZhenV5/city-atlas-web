#!/usr/bin/env python3
"""
三城文旅数据交接校验脚本（供负责人 D 验收 A/B/C 的 <city>_poi.json）

用法：
  python3 scripts/validate_handoff.py data/hangzhou_poi.json data/nanjing_poi.json data/xuzhou_poi.json
"""
import json
import sys
from collections import Counter
from pathlib import Path

REQUIRED_TOP = {"city", "is_sample", "coordinate_system", "study_scope", "collection_date", "records"}
REQUIRED_REC = {
    "id", "name", "resource_type", "original_category", "standard_category",
    "longitude", "latitude", "district", "source", "checked_at",
}
CITY_PREFIX = {"杭州": "hz:", "南京": "nj:", "徐州": "xz:"}
CITY_BOUNDS = {
    "杭州": (118.3, 120.9, 29.1, 30.6),
    "南京": (118.3, 119.3, 31.2, 32.7),
    "徐州": (116.3, 118.7, 33.7, 35.0),
}
STD_ENUM = {
    "play": {"自然景观", "历史文化", "博物馆与展览", "公园与休闲", "商业与娱乐", "其他", None},
    "food": {"正餐门店", "小吃门店", "饮品甜品门店", "其他餐饮门店", None},
}


def validate_file(path: Path) -> int:
    doc = json.load(open(path, encoding="utf-8"))
    errors, warns = [], []

    missing_top = REQUIRED_TOP - set(doc.keys())
    if missing_top:
        errors.append(f"缺少顶层字段: {sorted(missing_top)}")

    city = doc.get("city")
    prefix = CITY_PREFIX.get(city, "")
    bounds = CITY_BOUNDS.get(city)
    if city not in CITY_PREFIX:
        errors.append(f"未知城市名称: {city!r}")

    if doc.get("coordinate_system") not in {"GCJ-02", "WGS84"}:
        warns.append(f"坐标系 {doc.get('coordinate_system')!r} 非标准枚举 (GCJ-02 / WGS84)")

    recs = doc.get("records", [])
    seen_ids = set()
    seen_coord_name = set()

    for i, r in enumerate(recs):
        rid = r.get("id", f"<row-{i}>")
        m_rec = REQUIRED_REC - set(r.keys())
        if m_rec:
            errors.append(f"[{rid}] 缺少字段: {sorted(m_rec)}")
        if prefix and not str(rid).startswith(prefix):
            errors.append(f"[{rid}] ID 未以 {prefix!r} 开头")
        if rid in seen_ids:
            errors.append(f"[{rid}] ID 重复")
        seen_ids.add(rid)

        rt = r.get("resource_type")
        if rt not in ("play", "food"):
            errors.append(f"[{rid}] resource_type 非法: {rt!r}")
        else:
            sc = r.get("standard_category")
            if sc not in STD_ENUM[rt]:
                errors.append(f"[{rid}] standard_category 非法 ({rt}): {sc!r}")

        lng, lat = r.get("longitude"), r.get("latitude")
        if (lng is None) != (lat is None):
            errors.append(f"[{rid}] 经纬度不能只填一个: ({lng}, {lat})")
        elif lng is not None and bounds:
            x0, x1, y0, y1 = bounds
            if not (x0 <= float(lng) <= x1 and y0 <= float(lat) <= y1):
                warns.append(f"[{rid}] 坐标超出 {city} 粗筛范围: ({lng}, {lat})")
            key = (r.get("name"), round(float(lng), 5), round(float(lat), 5))
            if key in seen_coord_name:
                warns.append(f"[{rid}] 疑似同名同坐标重复: {key}")
            seen_coord_name.add(key)

        src = r.get("source")
        if not isinstance(src, list) or not src:
            errors.append(f"[{rid}] source 必须为非空数组")

    by_type = Counter(r.get("resource_type") for r in recs)
    by_std = Counter((r.get("resource_type"), r.get("standard_category")) for r in recs)
    by_dist = Counter(r.get("district") for r in recs)
    no_xy = sum(1 for r in recs if r.get("longitude") is None)

    status = "PASS" if not errors else f"FAIL ({len(errors)} 错误)"
    sample_tag = (" [占位/样例 is_sample=True]" if doc.get("is_sample") else
                  " [非样例；待负责人确认]" if doc.get("review_status") == "pending" else
                  " [非样例；是否验收请核对交接说明]")
    print(f"=== {path.name} ({city}){sample_tag} -> {status} ===")
    print(f"  总记录: {len(recs)} (play={by_type['play']}, food={by_type['food']}, 无坐标={no_xy}, 区县数={len(by_dist)})")
    print(f"  统一大类: " + ", ".join(f"{t}:{c or 'null'}={n}" for (t, c), n in sorted(by_std.items(), key=lambda x: (x[0][0], str(x[0][1])))))
    for w in warns[:10]:
        print(f"  [WARN] {w}")
    for e in errors[:20]:
        print(f"  [ERR]  {e}")
    return len(errors)


def main():
    paths = [Path(p) for p in sys.argv[1:]] or sorted((Path(__file__).resolve().parent.parent / "data").glob("*_poi.json"))
    total_err = sum(validate_file(p) for p in paths)
    sys.exit(1 if total_err else 0)


if __name__ == "__main__":
    main()
