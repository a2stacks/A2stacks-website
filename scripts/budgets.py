"""Run pinned Lighthouse against scripts/serve.py, retaining raw reports."""
import json
import os
import statistics
import subprocess
from pathlib import Path
from shutil import which

out = Path("scratch/lighthouse")
out.mkdir(parents=True, exist_ok=True)
failed = []
# Match Playwright's launch mode only on disposable hosted Linux runners.
flags = "--headless"
if os.getenv("GITHUB_ACTIONS") == "true" and os.getenv("LIGHTHOUSE_HOSTED") == "1" and os.getenv("RUNNER_OS") == "Linux":
    flags += " --no-sandbox --disable-dev-shm-usage"
limits = dict(total=650000, script=150000, stylesheet=95000, font=120000,
              image=250000, requests=32, lcp=4000, tbt=600, cls=0.15)
for asset in Path("dist/public/assets").rglob("*"):
    if asset.is_file() and asset.stat().st_size > 2100000:
        failed.append(str(asset))

for route in ("", "pricing", "web-development", "ai-agents"):
    runs = []
    for i in range(3):
        file = out / f"{route or 'home'}-{i}.json"
        subprocess.run([which("npx"), "--yes", "lighthouse@13.9.1",
                        "http://127.0.0.1:4173/" + route, "--quiet",
                        f"--chrome-flags={flags}",
                        "--only-categories=performance", "--output=json",
                        f"--output-path={file}"], check=True, timeout=120)
        report = json.loads(file.read_text(encoding="utf8"))
        audits = report["audits"]
        resources = {r["resourceType"]: r for r in audits["resource-summary"]["details"]["items"]}
        runs.append(dict(
            score=report["categories"]["performance"]["score"],
            requests=resources["total"]["requestCount"],
            lcp=audits["largest-contentful-paint"]["numericValue"],
            tbt=audits["total-blocking-time"]["numericValue"],
            cls=audits["cumulative-layout-shift"]["numericValue"],
            **{k: resources[k]["transferSize"] for k in ("total","script","stylesheet","font","image")}
        ))
    for metric in runs[0]:
        value = statistics.median(r[metric] for r in runs)
        print(route or "home", metric, value, flush=True)
        if (value < 0.75 if metric == "score" else value > limits[metric]):
            failed.append(f"/{route} {metric} {value}")
if failed:
    raise SystemExit("Budget failures " + ", ".join(failed))
