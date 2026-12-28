"""Build the page-level retrieval index. Run download.py first for a fresh build."""
import argparse
import base64
from collections import Counter, defaultdict
import json
from pathlib import Path
import re

import numpy as np
from download import ROOT, CACHE, SOURCES

SECTIONS = ["封面与公告", "重要提示、目录和释义", "公司简介和主要财务指标", "管理层讨论与分析",
            "公司治理", "环境和社会责任", "重要事项", "股份变动及股东情况", "优先股相关情况",
            "债券相关情况", "财务报告"]
HEAD = re.compile(r"^第([一二三四五六七八九十])节")
METRICS = {
    "rev": ("营业收入", "营收 销售收入"),
    "profit": ("归属于上市公司股东的净利润", "归母净利润 归母利润 净利"),
    "core": ("归属于上市公司股东的扣除非经常性损益的净利润", "扣非归母净利润 扣非净利"),
    "cash": ("经营活动产生的现金流量净额", "经营现金流 经营性现金流 经营净现金流 经营现金净流量"),
    "eps": ("基本每股收益", "每股盈利 EPS"),
    "dil": ("稀释每股收益", "摊薄每股收益"),
    "roe": ("加权平均净资产收益率", "ROE 净资产回报率"),
    "asset": ("总资产", "资产总额 期末总资产"),
    "equity": ("归属于上市公司股东的净资产", "归母净资产 股东权益"),
    "rd": ("研发投入", "研发支出"),
    "fee": ("研发费用", "研究开发费用"),
    "why": ("经营活动产生的现金流量净额", "经营现金流 经营性现金流 变动原因 原因 为什么 解释"),
    "cost": ("营业成本", "销售成本"),
    "sales": ("销售费用", "销售开支"),
    "admin": ("管理费用", "管理开支"),
    "finance": ("财务费用", "财务支出"),
    "tax": ("所得税费用", "所得税支出"),
}
NUM = r"[-+]?(?:\d{1,3}(?:,\d{3})+|\d+)\.\d+"
VALS = re.compile(r"(" + NUM + r")%?\s+(" + NUM + r")%?\s+(?:上升|增加|下降|减少|提高|降低)?\s*("
                  + NUM + r"|\d+|不适用)\s*(?:%|个百分点)?")
NAMES = {s["code"]: s["name"] for s in SOURCES}


def compact(s):
    return re.sub(r"\s+", "", s).replace("％", "%").replace("−", "-")


def parse_pdf(s):
    """Use grid geometry first; retain paragraphs and unruled tables as ordered text."""
    import pdfplumber
    path = CACHE / (s["code"] + ".pdf")
    with pdfplumber.open(path) as pdf:
        pages = len(pdf.pages)
        out, grids = [], []
        for p, page in enumerate(pdf.pages, 1):
            with page:
                tables = page.find_tables()
                bboxes = []
                pieces = []
                for tab in tables:
                    if len(tab.rows) < 2 or len(tab.columns) < 2:
                        continue
                    bboxes.append(tab.bbox)
                    rows = [[compact(c or "") for c in r] for r in tab.extract()]
                    grids.append(dict(page=p, bbox=list(tab.bbox), rows=rows))
                    pieces.append((tab.bbox[1], [" ".join(r) for r in rows]))
                # Preserve vertical order instead of re-appending every table at page end.
                def outside(obj):
                    x = (obj["x0"] + obj["x1"]) / 2
                    y = (obj["top"] + obj["bottom"]) / 2
                    return not any(a <= x <= c and b <= y <= d for a, b, c, d in bboxes)
                for ln in page.filter(outside).extract_text_lines(return_chars=False):
                    pieces.append((ln["top"], [ln["text"]]))
                out.extend([p, line] for _, rows in sorted(pieces) for line in rows)
        if pages < 80 or "半年度报告" not in compact("".join(t for p,t in out if p <= 4)):
            raise ValueError(f"{path.name}: expected a full half-year report")
        (CACHE / (s["code"] + ".tables.json")).write_text(
            json.dumps(grids, ensure_ascii=False), encoding="utf-8")
        return {"pages": pages, "lines": out}


def split_pages(src):
    pages = defaultdict(list)
    for p, t in src["lines"]:
        # Some PDF text layers join a previous footer, the next header and a landscape table.
        m = re.search(r"半年度报告全文\s+" + str(p+1) + r"\s+(.{100,})", t)
        if m:
            pages[p+1].append(m[1])
            t = t[:m.start()]
        t = re.sub(r"[\u4e00-\u9fff]{2,15}股份有限公司\s*2024\s*年半年度报告全文.*$", "", t)
        if t.strip() and not re.fullmatch(r"(?:第\s*)?\d{1,3}(?:\s*页)?", t.strip()):
            pages[p].append(t.strip())
    return pages


def normalize_rows(pages, code):
    """Rejoin wrapped row labels, keep report/previous/change as separate cells."""
    found = {}
    for p in range(5, 31):
        lines = pages.get(p, [])
        buf = ""
        for i, t in enumerate(lines):
            buf = (buf + " " + t)[-450:]
            m = VALS.search(t)
            if not m:
                continue
            prefix = compact(buf[:len(buf) - len(t) + m.start()])
            prefix = re.sub(r"[（(](?:元|元/股|%)[）)]$", "", prefix)
            keys = list(METRICS)[:9] if p <= 8 else list(METRICS)[9:]
            key = next((k for k in keys if prefix.endswith(METRICS[k][0])), None)
            if not key or key in found:
                continue
            raw = [v.replace(",", "") for v in m.groups()]
            unit = "元/股" if key in ("eps", "dil") else "%" if key == "roe" else "元"
            if key == "roe":
                if float(raw[0]) < float(raw[1]):
                    raw[2] = "-" + raw[2].lstrip("+-")
                assert abs(float(raw[0])-float(raw[1])-float(raw[2])) < .021
            row = dict(key=key, p=p, section=2 if p <= 8 else 3, unit=unit,
                       now=raw[0], prev=raw[1], delta=None if raw[2]=="不适用" else raw[2])
            if key == "why":
                tail = compact(t[m.end():] + "".join(lines[i+1:i+8]))
                cause = re.split(r"投资活动|筹资活动|现金及现金等价物|营业收入", tail)[0]
                if len(cause) > 65 or re.search(r"\d{3,}", cause):
                    raise ValueError(f"{code} p.{p} review cause cell: {cause}")
                row["cause"] = cause.rstrip("。")
            found[key] = row
    missing = set(METRICS) - {"rd","fee"} - found.keys()
    if missing or not ({"rd", "fee"} & found.keys()):
        raise ValueError(f"{code}: check missing/wrapped rows {missing}, found {list(found)}")
    for f in ("now", "prev", "delta"):
        assert found["cash"][f] == found["why"][f], (code, f)
    return list(found.values())


def tokens(t):
    result = []
    for w in re.findall(r"[\u4e00-\u9fff]+|[a-zA-Z]{2,}", t.lower()):
        if w.isascii():
            result.append(w)
        else:
            result.extend(w[i:i+2] for i in range(len(w)-1))
    return Counter(result)


def make_docs(s, src, docs, counts):
    pages = split_pages(src)
    code = s["code"]
    rows = normalize_rows(pages, code)
    def push(p, sec, suffix, content, **fields):
        docs.append(dict(id=f"{code}-{p:03}-{suffix}", c=code, p=p, section=sec, **fields))
        counts.append(tokens(content))
    for row in rows:
        k = row["key"]
        t = " ".join(METRICS[k]) + " " + row.get("cause", "")
        push(row.pop("p"), row.pop("section"), k, t, **row)
    section = 0
    for p in sorted(pages):
        lines = pages[p]
        for line in lines:
            m = HEAD.match(compact(line))
            if m and not re.search(r"[.…]{2,}", line):
                n = " 一二三四五六七八九十".index(m[1])
                if n == section + 1 or (p >= 5 and n == 2 and section == 0):
                    section = n
                    break
        content = "\n".join(lines)
        # At most 420 characters per chunk, no cross-page spans, 48-character overlap.
        start, i = 0, 1
        while start < len(content):
            end = min(start+420, len(content))
            if end < len(content):
                pos = max(content.rfind(c,start+290,end) for c in "。；\n")
                if pos >= 0:
                    end = pos+1
            span = content[start:end]
            if tokens(span):
                push(p, section, f"t{i:02}", span)
                i += 1
            if end == len(content):
                break
            start = end-48
    if section != 10:
        raise ValueError(f"{code}: section headings need review, last={section}")
    print(s["name"], src["pages"], len(pages), len(rows), rows[-1].get("cause", "-"))
    return rows


def packed(arr):
    return base64.b64encode(np.asarray(arr, dtype="<f4").tobytes()).decode("ascii")


def index(docs, counts):
    df = Counter()
    for c in counts:
        df.update(c.keys())
    # Only aggregate token frequencies are shipped, never whole reports.
    fixed = set().union(*(c.keys() for d,c in zip(docs,counts) if "key" in d))
    vocab = sorted((w for w in df if df[w] >= 5 or w in fixed), key=lambda w:(-df[w],w))
    terms = {t:i for i,t in enumerate(vocab)}
    post = [[] for w in vocab]
    n, m = len(docs), min(1800,len(vocab))
    x = np.zeros((n,m), np.float32)
    for j, (doc, c) in enumerate(zip(docs, counts)):
        doc["len"] = max(sum(c.values()), 1)
        for w,f in c.items():
            if w in terms:
                k = terms[w]
                post[k].extend((j,f))
                if k < m:
                    x[j,k] = f
    idf = np.log((n+1)/(np.array([df[t] for t in vocab[:m]])+1)) + 1
    x = np.log1p(x) * idf.astype(np.float32)
    x /= np.maximum(np.linalg.norm(x,axis=1,keepdims=True), 1e-8)
    # Latent semantic analysis: top 64 right singular vectors of TF-IDF.
    _, eig = np.linalg.eigh(x.T @ x)
    projection = eig[:, -64:]
    vec = x @ projection
    vec /= np.maximum(np.linalg.norm(vec,axis=1,keepdims=True), 1e-8)
    return dict(vocab=vocab, post=post, m=m, dim=vec.shape[1], idf=packed(idf),
                proj=packed(projection), vec=packed(vec))


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--pages", type=Path, help="directory of parsed PDF line JSON files")
    ap.add_argument("--output", type=Path, default=ROOT / "data.js")
    args = ap.parse_args()
    CACHE.mkdir(exist_ok=True)
    docs, counts, reports = [], [], []
    for s in SOURCES:
        if args.pages:
            data = json.loads((args.pages / (s["code"]+".json")).read_text(encoding="utf-8-sig"))
        else:
            data = parse_pdf(s)
        reports.append(dict(**s, pages=data["pages"]))
        rows = make_docs(s, data, docs, counts)
        (CACHE / (s["code"]+".rows.json")).write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding="utf-8")
    idx = index(docs, counts)
    payload = dict(reports=reports, sections=SECTIONS, metrics=METRICS, docs=docs, **idx)
    args.output.write_text("globalThis.REPORTS="+json.dumps(payload,ensure_ascii=False,separators=(",",":"))+";\n",encoding="utf-8")
    print(len(docs), "chunks,", len(idx["vocab"]), "terms,", args.output.stat().st_size, "bytes")
