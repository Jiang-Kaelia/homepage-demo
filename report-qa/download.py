"""Fetch 11 complete filings from CNINFO. No cookies, credentials or API keys."""
from pathlib import Path
from urllib.request import Request, urlopen
import hashlib
import json
import time

ROOT = Path(__file__).resolve().parent
SOURCES = json.loads((ROOT / "sources.json").read_text(encoding="utf-8-sig"))
CACHE = ROOT / "cache"


def fetch(s):
    path = CACHE / (s["code"] + ".pdf")
    if path.exists():
        if path.read_bytes()[:5] != b"%PDF-":
            raise ValueError(f"Invalid existing file {path}")
        return path
    for attempt in range(3):
        try:
            req = Request(s["url"], headers={"User-Agent": "Mozilla/5.0",
                                            "Referer": "https://www.cninfo.com.cn/"})
            with urlopen(req, timeout=65) as res:
                data = res.read()
            if not data.startswith(b"%PDF-") or b"%%EOF" not in data[-4096:]:
                raise ValueError("Response is not a complete PDF")
            path.with_suffix(".part").write_bytes(data)
            path.with_suffix(".part").replace(path)
            time.sleep(1)
            return path
        except (OSError, ValueError):
            if attempt == 2:
                raise
            time.sleep(2 ** (attempt + 1))


if __name__ == "__main__":
    CACHE.mkdir(exist_ok=True)
    manifest = {}
    for s in SOURCES:
        path = fetch(s)
        manifest[s["code"]] = hashlib.sha256(path.read_bytes()).hexdigest()
        print(s["name"], path.name, path.stat().st_size, manifest[s["code"]])
    (CACHE / "sha256.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
