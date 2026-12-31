"""Ablate evidence on 24 reachable, scripted checks. No inference or live data."""
import json
from pathlib import Path

def compare():
    raw = json.loads((Path(__file__).resolve().parents[1] / "examples/replays.json").read_text())
    rows = [frames[-1] for frames in raw["cases"].values() if frames[0]["state"] == "ready"]
    if len(rows) != 24:
        raise ValueError("wrong fixture")
    checks = ["hold_all", "desk_only", "values", "fresh_values", "final_reread"]
    table = {k: [0, 0] for k in checks}
    for r in rows:
        # Labels are fixed by the fixture designer, never derived from a policy decision.
        positive = r["scenario"] in ("clear", "lost")
        tag, mass = r["observation"]["tag"], r["observation"]["mass"]
        desk = r["order"]["displayed"] == "delivered"
        values = desk and tag["value"] == r["order"]["expected"] and (
            mass["value"] is not None and 11.5 <= mass["value"] <= 12.5)
        fresh = values and all(x["quality"] == "ok" and 0 <= r["now_ms"]-x["t_ms"] <= 500
                               for x in (tag, mass))
        final = fresh and r["latest"] == r["order"] and r["latest"]["control"] == "delegated"
        for name, accept in zip(checks, (False, desk, values, fresh, final), strict=True):
            if accept:
                table[name][0 if positive else 1] += 1
    if list(table.values()) != [[0, 0], [6, 18], [6, 9], [6, 6], [6, 0]]:
        raise ValueError(table)
    print("Rule                 Valid accepts / 6   Invalid accepts / 18")
    for rule, (good, bad) in table.items():
        print(f"{rule:20} {good:8} {bad:20}")

if __name__ == "__main__":
    compare()
