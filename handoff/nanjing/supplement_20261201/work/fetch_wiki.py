# -*- coding: utf-8 -*-
"""批量抓取中文维基百科 wikitext,提取坐标(WGS84)与开头简介,存档为证据."""
import urllib.request, urllib.parse, re, os, json, time

titles = [
    "阅江楼", "栖霞山", "栖霞寺", "雨花台烈士陵园", "南京朝天宫", "南京博物院",
    "侵华日军南京大屠杀遇难同胞纪念馆", "牛首山", "南京红山森林动物园",
    "梅园新村纪念馆", "江宁织造博物馆", "大报恩寺 (南京)", "浦口站",
    "阳山碑材", "明孝陵", "鸡鸣寺", "六朝博物馆", "古林公园",
    "隆昌寺", "郑和墓", "珍珠泉 (南京)", "莫愁湖", "瞻园", "江南贡院",
    "静海寺", "石头城", "清凉山 (南京)", "拉贝故居", "南京城墙",
    "门东", "颐和路", "求雨山", "方山 (南京)", "金牛湖", "天生桥 (溧水)",
    "南京中山植物园", "灵谷寺", "美龄宫", "紫金山", "白鹭洲公园 (南京)",
    "乌龙潭", "绣球公园", "郑和公园", "南京明故宫遗址", "定林寺",
]
outdir = os.path.join(os.path.dirname(__file__), "wiki")
os.makedirs(outdir, exist_ok=True)
results = {}
for t in titles:
    url = "https://zh.wikipedia.org/w/index.php?" + urllib.parse.urlencode({"title": t, "action": "raw"})
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "course-research/1.0 (student project; contact: local)"})
        raw = urllib.request.urlopen(req, timeout=30).read().decode("utf-8")
    except Exception as e:
        results[t] = {"error": str(e), "url": url}
        print(t, "ERROR", e)
        continue
    fn = os.path.join(outdir, t.replace(" ", "_").replace("(", "").replace(")", "") + ".wikitext")
    with open(fn, "w", encoding="utf-8") as f:
        f.write(raw)
    coords = re.findall(r"\{\{[Cc]oord\|([^}]+)\}\}", raw)
    # lead: text after infobox, first paragraph-ish
    body = re.sub(r"\{\{[Ii]nfobox.*?\n\}\}\n", "", raw, flags=re.S)
    body = re.sub(r"<ref[^>]*/>", "", body)
    body = re.sub(r"<ref.*?</ref>", "", body, flags=re.S)
    body = re.sub(r"\{\{.*?\}\}", "", body, flags=re.S)
    body = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", body)
    body = re.sub(r"\{\|.*?\|\}", "", body, flags=re.S)
    lines = [l.strip() for l in body.split("\n") if l.strip() and not l.strip().startswith(("==", "*", "#", "!", "|", "thumb", "File:", "文件:"))]
    lead = " ".join(lines[:4])[:600]
    addr = re.findall(r".{0,60}(?:地址|address|位于|坐落).{0,120}", raw)[:4]
    results[t] = {"url": "https://zh.wikipedia.org/wiki/" + urllib.parse.quote(t.replace(" ", "_")),
                  "coords": coords, "lead": lead, "addr_lines": [a.replace("\n", " ") for a in addr]}
    print("=" * 20, t)
    print("COORD:", coords[:2])
    print("LEAD:", lead[:400])
    time.sleep(0.3)

with open(os.path.join(os.path.dirname(__file__), "wiki_evidence.json"), "w", encoding="utf-8") as f:
    json.dump(results, f, ensure_ascii=False, indent=1)
print("DONE", len(results))