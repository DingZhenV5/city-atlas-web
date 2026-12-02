#!/usr/bin/env python3
"""抓取高德南京烟火小店/必吃美食(状元榜)榜单页(全市+11区),解析门店卡片。
榜单页为服务端渲染,含 POI ID、店名、综合分、特色标签与推荐语;不含地址坐标。
输出: amap_rankings_raw.json (含来源URL、抓取日期、榜单口径)。
"""
import json, re, time, urllib.request, html, datetime, os

UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"}
DISTRICTS = {
    "320102": "玄武区", "320104": "秦淮区", "320105": "建邺区", "320106": "鼓楼区",
    "320111": "浦口区", "320113": "栖霞区", "320114": "雨花台区", "320115": "江宁区",
    "320116": "六合区", "320117": "溧水区", "320118": "高淳区",
}
LISTS = {"shop": "烟火小店", "food": "必吃美食(高德状元榜)"}
OUT = os.path.dirname(os.path.abspath(__file__))
TODAY = datetime.date.today().isoformat()

def fetch(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8")

def parse_cards(h):
    cards = []
    for m in re.finditer(r'<a href="/place/([A-Z0-9]+)" class="poi-card".*?</a>', h, re.S):
        block, pid = m.group(0), m.group(1)
        name = re.search(r'<div class="poi-name">(.*?)</div>', block, re.S)
        score = re.search(r'全年综合分([\d.]+)', block)
        tags = re.findall(r'border-radius: 4px; font-size: 12px; margin-right: 5px;">([^<]+)</span>', block)
        desc = re.search(r'font-style: italic;">([^<]+)</span>', block)
        cards.append({
            "amap_poi_id": pid,
            "name": html.unescape(name.group(1).strip()) if name else None,
            "score": float(score.group(1)) if score else None,
            "tags": [html.unescape(t.strip()) for t in tags],
            "recommendation": html.unescape(desc.group(1).strip()) if desc else None,
            "place_url": f"https://www.amap.com/place/{pid}",
        })
    return cards

def main():
    results, page_meta = [], []
    urls = []
    for kind in LISTS:
        urls.append((kind, None, f"https://www.amap.com/ranking/nanjing/{kind}"))
        for code, dname in DISTRICTS.items():
            urls.append((kind, dname, f"https://www.amap.com/ranking/nanjing/{kind}/{code}"))
    for kind, dname, url in urls:
        try:
            h = fetch(url)
        except Exception as e:
            page_meta.append({"url": url, "error": str(e)})
            print("ERR", url, e); continue
        title = re.search(r'<title>(.*?)</title>', h)
        desc = re.search(r'<meta name="description" content="([^"]*)"', h)
        ld = re.search(r'<script[^>]*type="application/ld\+json"[^>]*>(.*?)</script>', h, re.S)
        year = None
        if title:
            ym = re.search(r'(20\d\d)', title.group(1))
            year = ym.group(1) if ym else None
        cards = parse_cards(h)
        # 页面口径说明文字
        intro = re.findall(r'<div class="ranking-intro[^"]*"[^>]*>(.*?)</div>', h, re.S)
        meta = {
            "list_kind": kind, "list_name": LISTS[kind],
            "scope": dname or "全市", "url": url,
            "title": html.unescape(title.group(1)) if title else None,
            "description": html.unescape(desc.group(1)) if desc else None,
            "year_in_title": year,
            "n_cards": len(cards), "fetched_at": TODAY,
            "intro": [re.sub(r'<[^>]+>', '', x).strip() for x in intro][:3],
        }
        page_meta.append(meta)
        for pos, c in enumerate(cards, 1):
            c.update({"list_kind": kind, "list_name": LISTS[kind], "scope": dname or "全市",
                      "position": pos, "source_url": url, "fetched_at": TODAY,
                      "year_in_title": year})
            results.append(c)
        print("OK", url, len(cards))
        time.sleep(1.0)
    doc = {
        "source": "高德地图 PC 端城市榜单页(服务端渲染)",
        "city": "南京", "fetched_at": TODAY,
        "note": "榜单卡片含 POI ID、店名、全年综合分、特色标签与推荐语;页面不含地址与坐标。详情接口 /detail/get/detail 有反爬验证,未取。",
        "pages": page_meta, "entries": results,
    }
    with open(os.path.join(OUT, "amap_rankings_raw.json"), "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, indent=1)
    uniq = {e["amap_poi_id"] for e in results}
    print("total entries:", len(results), "unique POIs:", len(uniq))

if __name__ == "__main__":
    main()