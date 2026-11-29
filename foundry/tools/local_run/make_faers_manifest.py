"""Local stand-in for the Foundry dataset raw_faers_quarter_manifest (written by foundry/pipelines/raw/raw_faers_quarters.py).

The raw transform downloads ~127 MB; this script builds the same manifest rows from the local zip copies instead:
one row per file inside each quarterly zip (directory entries skipped, exactly like the raw transform), with the
file's sha256 and its time inside the zip (zip_modified). Columns match MANIFEST_SCHEMA in raw_faers_quarters.py.

Reads:  foundry/tools/local_run/out/raw_faers_quarter_files/faers_ascii_<quarter>.zip
Writes: foundry/tools/local_run/out/raw_faers_quarter_manifest.jsonl
Run:    python3 -I foundry/tools/local_run/make_faers_manifest.py
"""
import hashlib
import json
import os
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
QUARTERS = ["2026q1", "2026q2"]  # same list as raw_faers_quarters.QUARTERS


def main():
    rows = []
    for q in QUARTERS:
        path = os.path.join(OUT, "raw_faers_quarter_files", f"faers_ascii_{q}.zip")
        url = f"https://fis.fda.gov/content/Exports/faers_ascii_{q}.zip"
        with zipfile.ZipFile(path) as zf:
            for info in zf.infolist():
                if info.is_dir():
                    continue
                digest = hashlib.sha256()
                with zf.open(info) as src:
                    for block in iter(lambda: src.read(1 << 20), b""):
                        digest.update(block)
                rows.append({"quarter": q, "zip_url": url, "http_status": 200, "zip_bytes": os.path.getsize(path), "file_name": info.filename,
                             "file_bytes": info.file_size, "file_sha256": digest.hexdigest(),
                             "zip_modified": "%04d-%02d-%02dT%02d:%02d:%02d" % info.date_time, "retrieved_at": "local copy", "error_text": None})
    dst = os.path.join(OUT, "raw_faers_quarter_manifest.jsonl")
    with open(dst, "w", encoding="utf-8") as f:
        for r in rows:
            f.write(json.dumps(r) + "\n")
    print(f"{len(rows)} rows -> {dst}")


if __name__ == "__main__":
    main()
