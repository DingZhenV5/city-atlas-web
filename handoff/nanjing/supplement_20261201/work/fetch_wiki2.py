# -*- coding: utf-8 -*-
import urllib.request, urllib.parse, re, os, json, time
titles = [
    "中国共产党代表团梅园新村纪念馆", "南京江宁织造博物馆", "陽山碑材",
    "国民政府主席官邸", "阅江楼 (南京)", "白鹭洲公园", "明故宫",
    "午朝门公园", "南京中国科举博物馆", "南京市民俗博物馆", "甘熙故居",
    "中华门", "南京古生物博物馆", "江苏省美术馆", "南京德基艺术博物馆",
    "南京云锦博物馆", "郑和墓史料陈列馆", "宝华山", "汤山街道", "高淳老街",
]
outdir = os.path.join(os.path.dirname(__file__), "wiki")
results = {}
for t in titles:
    url = "https://zh.wikipedia.org/w/index.php?" + urllib.parse.urlencode({"title": t, "action": "raw"})
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "course-research/1.0 (student project)"})
        raw = urllib.request.urlopen(req, timeout=30).read().decode("utf-8")
    except Exception as e:
        results[t] = {"error": str(e)}
        print(t, "ERROR", e); continue
    if raw.lower().startswith("#redirect") or raw.startswith("#重定向"):
        print(t, "REDIRECT:", raw[:80]); results[t] = {"redirect": raw[:80]}; continue
    fn = os.path.join(outdir, t.replace(" ", "_").replace("(", "").replace(")", "") + ".wikitext")
    with open(fn, "w", encoding="utf-8") as f: f.write(raw)
    coords = re.findall(r"\{\{[Cc]oord\|([^}]+)\}\}", raw)
    body = re.sub(r"\{\{[Ii]nfobox.*?\n\}\}\n", "", raw, flags=re.S)
    body = re.sub(r"<ref.*?</ref>", "", body, flags=re.S)
    body = re.sub(r"<ref[^>]*/>", "", body)
    body = re.sub(r"\{\{.*?\}\}", "", body, flags=re.S)
    body = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", body)
    lines = [l.strip() for l in body.split("\n") if l.strip() and not l.strip().startswith(("==", "*", "#", "!", "|", "thumb", "File:", "文件:", "缩略图"))]
    lead = " ".join(lines[:4])[:500]
    results[t] = {"url": "https://zh.wikipedia.org/wiki/" + urllib.parse.quote(t.replace(" ", "_")), "coords": coords, "lead": lead}
    print("=" * 20, t)
    print("COORD:", coords[:2])
    print("LEAD:", lead[:350])
    time.sleep(0.3)
with open(os.path.join(os.path.dirname(__file__), "wiki_evidence2.json"), "w", encoding="utf-8") as f:
    json.dump(results, f, ensure_ascii=False, indent=1)
print("DONE")