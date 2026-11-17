# Raw DailyMed labels (SPL) for the formulary: the label index and each label's current XML, kept whole.
# One row per (setid, version) seen in the index, and one row per XML document. Full snapshot each build, but an XML already
# fetched for the same setid + version is reused from the previous output instead of downloaded again (O3: ~1,300 downloads
# per build become the handful of new label versions).
# L1 / O4 (A022): when the index has the same (setid, version) set as last time and every download was a retry that came back
# exactly as before, both outputs are aborted (no new transaction), so nothing downstream rebuilds. One row per run always goes
# to raw_dailymed_pull_log (checked_at, changed, counts): that is what monitoring's freshness check reads.
# Contract: docs/04-architecture/dataset-contracts-v1.md (raw_dailymed_spl_index, raw_dailymed_spl_xml).
#
# Mirror of Foundry repo Pipelines/pipelines_raw_ingest,
#   transforms-python/src/myproject/datasets/raw_dailymed_spl.py
import json
import re
import time
from datetime import datetime, timezone
from pyspark.sql.types import IntegerType, StringType, StructField, StructType
from transforms.api import incremental, transform, Output
from transforms.external.systems import external_systems, Source

API = "/dailymed/services/v2"
INGREDIENTS = ["fentanyl", "morphine", "hydromorphone", "oxycodone", "hydrocodone", "methadone", "buprenorphine", "tramadol", "semaglutide", "tirzepatide", "liraglutide", "dulaglutide", "exenatide"]  # D018 formulary; widened at step 9 (D039 G1)
PAGE_SIZE = 100
INDEX_SCHEMA = StructType([StructField(c, IntegerType() if c in ("http_status", "spl_version", "result_total") else StringType()) for c in ["search_ingredient", "request_params", "http_status", "result_total", "source_published", "retrieved_at", "setid", "spl_version", "title", "published_date", "record_json", "error_text"]])
LOG_SCHEMA = StructType([StructField(c, IntegerType() if c.startswith("n_") else StringType()) for c in ["checked_at", "changed", "reason", "n_setids", "n_index_errors", "n_downloads", "n_reused"]])
XML_SCHEMA = StructType([StructField(c, IntegerType() if c in ("http_status", "index_spl_version", "xml_version_number", "xml_bytes") else StringType()) for c in ["setid", "index_spl_version", "xml_version_number", "effective_time", "http_status", "source_url", "retrieved_at", "xml_bytes", "xml_text", "error_text"]])


RETRY_STATUS, MAX_TRIES = (429, 502, 503, 504), 5  # DailyMed rate-limits fast pulls (HTTP 429, 2026-11-04 learning)


def get(client, url, **kw):
    """GET with back-off: on 429/5xx wait (Retry-After if given, else 2, 4, 8, 16 s) and try again; the last reply is returned either way."""
    for attempt in range(MAX_TRIES):
        resp = client.get(url, **kw)
        if resp.status_code not in RETRY_STATUS or attempt == MAX_TRIES - 1:
            return resp
        wait = resp.headers.get("Retry-After", "")
        time.sleep(min(int(wait), 60) if wait.isdigit() else 2 ** (attempt + 1))


def first(pattern, text):
    m = re.search(pattern, text)
    return m.group(1) if m else None


def change_reason(prev_keys, seen, n_index_errors, new_xml_rows, prev_xml):
    """None when nothing downstream reads would change, else a short reason (L1).
    prev_keys: {(setid, version)} from the previous index (None on a first build); seen: {setid: version} now;
    new_xml_rows: rows downloaded this build (XML_SCHEMA order); prev_xml: {(setid, version): (http_status, xml_text, error_text)}."""
    if prev_keys is None:
        return "first build or no previous output"
    if n_index_errors:
        return f"{n_index_errors} index request(s) failed"
    if set(seen.items()) != prev_keys:
        return f"label set changed ({len(set(seen.items()) - prev_keys)} new, {len(prev_keys - set(seen.items()))} gone)"
    for r in new_xml_rows:  # only retries of earlier non-XML replies are downloaded when the set is unchanged (DQ42)
        if prev_xml.get((r[0], r[1])) != (r[4], r[8], r[9]):
            return f"download for {r[0]} v{r[1]} differs from last time"
    return None


@incremental(semantic_version=1)  # only to read the previous output; both outputs are replaced every build
@external_systems(dailymedapi=Source("ri.magritte..source.cce69842-52cc-4201-9053-7519dfed6613"))
@transform(index_out=Output("/kestrel-01f4ab/Medication Safety Signal Monitor/Data/raw/raw_dailymed_spl_index"), xml_out=Output("/kestrel-01f4ab/Medication Safety Signal Monitor/Data/raw/raw_dailymed_spl_xml"),
           log_out=Output("/kestrel-01f4ab/Medication Safety Signal Monitor/Data/raw/raw_dailymed_pull_log"))
def compute(dailymedapi, ctx, index_out, xml_out, log_out):
    conn = dailymedapi.get_https_connection()
    client = conn.get_client()
    base = conn.url.rstrip("/") + API
    retrieved_at = datetime.now(timezone.utc).isoformat()
    index_rows, xml_rows, seen = [], [], {}
    for ingredient in INGREDIENTS:
        page = 1
        while True:
            params = {"drug_name": ingredient, "pagesize": PAGE_SIZE, "page": page}
            resp = get(client, base + "/spls.json", params=params, timeout=60)
            if resp.status_code != 200:
                index_rows.append((ingredient, json.dumps(params), resp.status_code, None, None, retrieved_at, None, None, None, None, None, resp.text[:2000]))
                break
            payload = resp.json()
            meta = payload.get("metadata", {})
            for rec in payload.get("data", []):
                index_rows.append((ingredient, json.dumps(params), 200, int(meta.get("total_elements", 0)), meta.get("db_published_date"), retrieved_at, rec.get("setid"), rec.get("spl_version"), rec.get("title"), rec.get("published_date"), json.dumps(rec), None))
                seen[rec.get("setid")] = rec.get("spl_version")
            if page >= int(meta.get("total_pages", 1)):
                break
            page += 1
    # XML we already hold for this exact setid + version (a 200 that really is XML) is reused, not downloaded again.
    try:
        prev_all = xml_out.dataframe("previous", XML_SCHEMA)
        previous = prev_all.filter("http_status = 200 AND xml_text LIKE '<%'")
        have = {(r["setid"], r["index_spl_version"]) for r in previous.select("setid", "index_spl_version").collect()}
        prev_index = index_out.dataframe("previous", INDEX_SCHEMA).filter("http_status = 200")
        prev_keys = {(r["setid"], r["spl_version"]) for r in prev_index.select("setid", "spl_version").collect()} or None
    except Exception:  # first build, or a local run with no previous output
        prev_all, previous, have, prev_keys = None, None, set(), None
    reuse = [(k, v) for k, v in seen.items() if (k, v) in have]
    # The XML endpoint serves the current version only; the version inside the XML is recorded to catch a change mid-pull.
    for setid, version in seen.items():
        if (setid, version) in have:
            continue
        url = f"{base}/spls/{setid}.xml"
        resp = get(client, url, timeout=60)
        if resp.status_code != 200:
            xml_rows.append((setid, version, None, None, resp.status_code, url, retrieved_at, None, None, resp.text[:2000]))
            continue
        text = resp.text
        xml_version = first(r'<versionNumber value="(\d+)"', text)
        xml_rows.append((setid, version, int(xml_version) if xml_version else None, first(r'<effectiveTime value="(\d+)"', text), 200, url, retrieved_at, len(resp.content), text, None))
    # L1: decide whether anything changed before writing.
    n_index_errors = sum(1 for r in index_rows if r[2] != 200)
    retry_ids = list({r[0] for r in xml_rows})
    prev_xml = {}
    if prev_all is not None and retry_ids:
        prev_xml = {(r["setid"], r["index_spl_version"]): (r["http_status"], r["xml_text"], r["error_text"])
                    for r in prev_all.filter(prev_all.setid.isin(retry_ids)).collect()}
    reason = change_reason(prev_keys, seen, n_index_errors, xml_rows, prev_xml)
    log_out.write_dataframe(ctx.spark_session.createDataFrame(
        [(retrieved_at, "true" if reason else "false", reason or "no change", len(seen), n_index_errors, len(xml_rows), len(reuse))], LOG_SCHEMA))
    if reason is None:
        index_out.abort()  # no new transaction: downstream stays up to date and does not rebuild
        xml_out.abort()
        return
    xml_df = ctx.spark_session.createDataFrame(xml_rows, XML_SCHEMA)
    if reuse:
        keys = ctx.spark_session.createDataFrame(reuse, StructType([StructField("setid", StringType()), StructField("index_spl_version", IntegerType())]))
        xml_df = previous.join(keys, ["setid", "index_spl_version"], "inner").select(*XML_SCHEMA.fieldNames()).unionByName(xml_df)
    index_out.set_mode("replace")
    xml_out.set_mode("replace")
    index_out.write_dataframe(ctx.spark_session.createDataFrame(index_rows, INDEX_SCHEMA))
    xml_out.write_dataframe(xml_df)
