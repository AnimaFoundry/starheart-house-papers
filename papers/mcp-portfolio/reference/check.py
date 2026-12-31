"""Run the actual stdio tree. Compare deterministic transcripts with the checked-in fixtures."""
import argparse
import asyncio
from collections import Counter
from copy import deepcopy
import json
from pathlib import Path

from portfolio import CATALOG, VERSION, WIRE, connect, decide, invoke

HERE = Path(__file__).resolve().parents[1]
EXPECTED = {
    "clear": ("verified", "matched"),
    "swapped": ("held", "wrong_tag"),
    "stale": ("held", "stale"),
    "offline": ("held", "missing"),
    "revised": ("held", "order_changed"),
    "takeover": ("handed_over", "human_control"),
    "lost": ("verified", "matched"),
    "light": ("held", "mass_outside_band"),
}
BODIES = ["wheeled", "arm", "quadruped", "humanoid"]


def compare(path, obj, write, pretty=False):
    out = json.dumps(obj, ensure_ascii=False, indent=2 if pretty else None,
                     separators=None if pretty else (",", ":")) + "\n"
    if write:
        path.write_text(out, encoding="utf-8")
    else:
        assert json.loads(path.read_text(encoding="utf-8")) == obj, path


async def main(write=False):
    cases, counts = {}, Counter()
    async with connect("portfolio") as session:
        async def call(name, **args):
            return await invoke(session, name, **args)

        caps = await call("portfolio.describe")
        assert caps["simulation"] and not caps["physical_authority"]
        assert sorted(caps["scenarios"]) == sorted(EXPECTED)
        assert sorted(caps["bodies"]) == sorted(BODIES)
        assert (await call("portfolio.status", key="missing"))["error"] == "not_found"
        assert (await session.call_tool("portfolio.submit", {"key": "k", "scenario": "clear",
                                                             "body": "unlisted"})).isError
        assert (await session.call_tool("portfolio.status", {"key": "k", "extra": "x"})).isError
        for body in BODIES:
            for scenario, expected in EXPECTED.items():
                key = body + "-" + scenario
                request = dict(key=key, body=body, scenario=scenario)
                initial = await call("portfolio.submit", **request)
                assert initial == await call("portfolio.submit", **request)
                assert initial == await call("portfolio.status", key=key)
                assert initial["order"]["displayed"] == "delivered"
                frames = [initial]
                if body == "arm":
                    expected = ("held", "unreachable")
                    assert initial["scans_requested"] == 0
                else:
                    assert initial["state"] == "ready"
                    assert (await call("demo.advance", key=key, frame=2))["error"] == "out_of_order"
                    for tick in (1, 2):
                        record = await call("demo.advance", key=key, frame=tick)
                        assert record == await call("demo.advance", key=key, frame=tick)
                        assert record == await call("portfolio.status", key=key)
                        assert record["scans_requested"] == 1
                        frames.append(record)
                    assert frames[1]["state"] == ("unknown" if scenario == "lost" else "checking")
                    assert frames[-1]["trace"].count("cell.receipt") == int(scenario == "lost")
                    assert frames[-1]["trace"].count("body.view") == 1
                    assert frames[-1]["observation"]["captures"] == 1
                result = frames[-1]
                assert (result["state"], result["reason"]) == expected, key
                assert result == await call("portfolio.cancel", key=key)
                assert result == await call("portfolio.submit", **request)
                assert result == await call("demo.advance", key=key, frame=1)
                counts[result["state"]] += 1
                cases[key] = frames
        # One key, two concurrent copies, then the same key with a different body.
        req = dict(key="dup", body="wheeled", scenario="clear")
        a, b = await asyncio.gather(call("portfolio.submit", **req), call("portfolio.submit", **req))
        assert a == b
        a, b = await asyncio.gather(*(call("demo.advance", key="dup", frame=1) for _ in range(2)))
        assert a == b and a["scans_requested"] == 1
        assert (await call("portfolio.submit", **{**req, "body": "arm"}))["error"] == "key_conflict"
        assert a == await call("portfolio.status", key="dup")
        for tick in (0, 1):
            key = "cancel-" + str(tick)
            await call("portfolio.submit", key=key, body="wheeled", scenario="lost")
            if tick:
                await call("demo.advance", key=key, frame=1)
            pending = await call("portfolio.cancel", key=key)
            assert pending["state"] == "cancel_requested"
            assert pending == await call("portfolio.status", key=key)
            final = await call("demo.advance", key=key, frame=tick+1)
            assert final["state"] == "cancelled" and final["scans_requested"] == tick
            assert final == await call("demo.advance", key=key, frame=2)

    # Exercise evidence binding and exact boundary values without another server call.
    for field, value, reason in [
            ("clock", "another", "unbound"), ("frame", "bay-A", "unbound"),
            ("unit", "lb", "unbound"), ("view", "other", "unbound"),
            ("sensor", "other", "unbound"), ("t_ms", 1101, "stale"),
            ("t_ms", 599, "stale"), ("ttl_ms", 179, "stale"),
            ("t_ms", 600, "matched"), ("value", 11.5, "matched"),
            ("value", 12.5, "matched"), ("value", 12.51, "mass_outside_band")]:
        candidate = deepcopy(cases["wheeled-clear"][-1])
        candidate["observation"]["mass"][field] = value
        assert decide(candidate)[1] == reason, field
    assert counts == {"held": 23, "verified": 6, "handed_over": 3}
    snapshots = {role: [t.model_dump(exclude_none=True, by_alias=True) for t in entries]
                 for role, entries in CATALOG.items()}
    compare(HERE / "tools.json", snapshots, write, pretty=True)
    compare(HERE / "examples" / "replays.json",
            dict(profile=VERSION, wire=WIRE, simulation=True, counts=dict(counts), cases=cases), write)
    print("PASS | 5 local MCP servers | 4 bodies x 8 scenes |", dict(counts))
    print("PASS | repeated and concurrent calls, conflicting keys, cancellation, input validation, 12 evidence checks")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Run without Python optimization so assertions are enabled.")
    parser = argparse.ArgumentParser()
    parser.add_argument("--write", action="store_true", help="regenerate the repository fixtures")
    asyncio.run(main(parser.parse_args().write))
