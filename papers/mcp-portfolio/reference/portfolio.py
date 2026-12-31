"""MCP Portfolio 0.1.0 • CC0-1.0. Local synthetic inspection only."""
from copy import deepcopy
from contextlib import AsyncExitStack, asynccontextmanager
from datetime import timedelta
from pathlib import Path
import asyncio
import sys

from mcp import ClientSession, StdioServerParameters, types
from mcp.client.stdio import stdio_client
from mcp.server.lowlevel import Server
from mcp.server.stdio import stdio_server

VERSION = "0.1.0"
WIRE = "2025-11-25"
BODIES = {"wheeled": ["A", "B"], "arm": ["A"], "quadruped": ["B"], "humanoid": ["A", "B"]}
SCENES = ["clear", "swapped", "stale", "offline", "revised", "takeover", "lost", "light"]
EDGES = {"portfolio": ["desktop", "cell"], "cell": ["body", "sensors"],
         "body": [], "desktop": [], "sensors": []}
KEY = {"type": "string", "pattern": "^[A-Za-z0-9_-]{1,32}$"}
BODY = {"type": "string", "enum": list(BODIES)}
SCENE = {"type": "string", "enum": SCENES}
FRAME = {"type": "integer", "enum": [1, 2]}
JOB = {"key": KEY, "body": BODY, "scenario": SCENE}


def tool(name, desc, **props):
    return types.Tool(name=name, description=desc, inputSchema={
        "type": "object", "properties": props, "required": list(props),
        "additionalProperties": False})


CATALOG = {
    "portfolio": [
        tool("portfolio.describe", "List this simulation's task, bodies, signal rules and scope."),
        tool("portfolio.submit", "Register a simulated arrival check. Reuse the same key for the same request.", **JOB),
        tool("portfolio.status", "Read a receipt without scheduling work.", key=KEY),
        tool("portfolio.cancel", "Request cancellation in the simulation. Check the later receipt.", key=KEY),
        tool("demo.advance", "Advance one synthetic frame. Repeating a past frame is a read.", key=KEY, frame=FRAME),
    ],
    "desktop": [tool("desktop.order", "Read a fictional work order and operator state.",
                     scenario=SCENE, tick={"type": "integer", "enum": [0, 1, 2]})],
    "cell": [
        tool("cell.check", "Check whether this fixture can inspect bay B.", body=BODY),
        tool("cell.inspect", "Request one virtual viewpoint and two readings.", **JOB),
        tool("cell.receipt", "Look up a prior inspection. No new scan.", key=KEY),
    ],
    "body": [
        tool("body.describe", "Return fixture-specific observation zones.", body=BODY),
        tool("body.view", "Record one simulated view of B for this key.", key=KEY, body=BODY),
    ],
    "sensors": [tool("sensors.read", "Read tag and platform scale samples in a synthetic clock.",
                     key=KEY, scenario=SCENE)]
}
LIMIT_MS = 500
BAND = [11.5, 12.5]
PENDING = {"ready", "checking", "unknown", "cancel_requested"}


@asynccontextmanager
async def connect(role):
    """Only start a fixed sibling role from this file. No caller-controlled paths."""
    if role not in EDGES:
        raise ValueError("unknown role")
    settings = StdioServerParameters(command=sys.executable,
        args=["-B", str(Path(__file__).resolve()), role])
    async with stdio_client(settings) as pipes, ClientSession(*pipes) as session:
        hello = await session.initialize()
        if hello.protocolVersion != WIRE or hello.serverInfo.name != "af-" + role:
            raise RuntimeError("unexpected peer")
        listed = (await session.list_tools()).tools
        if {t.name: t.inputSchema for t in listed} != {t.name: t.inputSchema for t in CATALOG[role]}:
            raise RuntimeError("unexpected tool catalog")
        yield session


async def invoke(session, name, **args):
    reply = await session.call_tool(name, args, read_timeout_seconds=timedelta(seconds=10))
    if reply.isError or not isinstance(reply.structuredContent, dict):
        raise RuntimeError("unavailable tool result")
    return reply.structuredContent


def order(scenario, tick):
    changed = tick == 2 and scenario == "revised"
    return dict(order="W17", revision=2 if changed else 1, destination="A" if changed else "B",
                expected="T07", displayed="delivered", control="human" if tick == 2 and
                scenario == "takeover" else "delegated")


def readings(key, scenario):
    shared = dict(frame="bay-B", clock="sim-ms", view=key + "-B", ttl_ms=LIMIT_MS)
    return {
        "tag": dict(**shared, sensor="reader-B", unit="id", t_ms=900,
                    value="T09" if scenario == "swapped" else "T07", quality="ok"),
        "mass": dict(**shared, sensor="scale-B", unit="kg", t_ms=200 if scenario == "stale" else 920,
                     value=None if scenario == "offline" else (7.4 if scenario == "light" else 12.1),
                     quality="missing" if scenario == "offline" else "ok")}


def decide(job):
    """Only evaluate at the final synthetic time, after re-reading the order."""
    latest = job["latest"]
    if latest["control"] != "delegated":
        return "handed_over", "human_control"
    if latest != job["order"]:
        return "held", "order_changed"
    obs = job.get("observation")
    if not obs or obs.get("key") != job["key"] or obs.get("body") != job["body"]:
        return "held", "unresolved"
    view = job["key"] + "-B"
    if obs.get("view") != view:
        return "held", "unbound"
    for kind, unit, source in [("tag", "id", "reader-B"), ("mass", "kg", "scale-B")]:
        sample = obs[kind]
        if sample["quality"] != "ok" or sample["value"] is None:
            return "held", "missing"
        if (sample["view"], sample["frame"], sample["clock"], sample["unit"], sample["sensor"]) != (
                view, "bay-B", "sim-ms", unit, source):
            return "held", "unbound"
        age = job["now_ms"] - sample["t_ms"]
        if not 0 <= age <= min(LIMIT_MS, sample["ttl_ms"]):
            return "held", "stale"
    if obs["tag"]["value"] != latest["expected"]:
        return "held", "wrong_tag"
    if not BAND[0] <= obs["mass"]["value"] <= BAND[1]:
        return "held", "mass_outside_band"
    return "verified", "matched"


class Fixture:
    def __init__(self, role, peers):
        self.role, self.peers = role, peers
        self.records = {}
        self.lock = asyncio.Lock()

    async def call(self, name, a):
        if name not in {t.name for t in CATALOG[self.role]}:
            raise ValueError("tool is outside this role")
        async with self.lock:
            if self.role == "portfolio":
                return deepcopy(await self.route(name, a))
            if self.role == "desktop":
                return order(**a)
            if self.role == "sensors":
                return readings(**a)
            if self.role == "body":
                zones = BODIES[a["body"]]
                if name == "body.describe":
                    return {"zones": zones, "capabilities": ["inspect.view"]}
                if "B" not in zones:
                    raise ValueError("unreachable")
                key = a["key"]
                item = self.records.setdefault(key, {**a, "view": key + "-B", "captures": 1})
                if item["body"] != a["body"]:
                    raise ValueError("key conflict")
                return item
            return await self.cell(name, a)

    async def cell(self, name, a):
        if name == "cell.check":
            caps = await invoke(self.peers["body"], "body.describe", **a)
            return {"available": "B" in caps["zones"], "path": ["cell.check", "body.describe"]}
        key = a["key"]
        if name == "cell.receipt":
            record = self.records.get(key)
            return {"observation": record[1] if record else None, "path": ["cell.receipt"]}
        if key in self.records:
            if self.records[key][0] != a:
                raise ValueError("key conflict")
            return {"observation": self.records[key][1], "path": ["cell.inspect"]}
        view = await invoke(self.peers["body"], "body.view", key=key, body=a["body"])
        values = await invoke(self.peers["sensors"], "sensors.read", key=key, scenario=a["scenario"])
        result = {**view, **values}
        self.records[key] = (a, result)
        # Model an unavailable receipt at the application boundary, not a transport failure.
        return {"observation": None if a["scenario"] == "lost" else result,
                "path": ["cell.inspect", "body.view", "sensors.read"]}

    async def route(self, name, a):
        if name == "portfolio.describe":
            return {"version": VERSION, "simulation": True, "task": "verify_arrival",
                    "bodies": BODIES, "scenarios": SCENES, "band_kg": BAND,
                    "max_age_ms": LIMIT_MS, "edges": EDGES, "physical_authority": False}
        key = a["key"]
        job = self.records.get(key)
        if name == "portfolio.submit":
            if job:
                if any(job[k] != v for k, v in a.items()):
                    return {"key": key, "error": "key_conflict"}
                return job
            job = dict(**a, simulation=True, state="held", reason="interrupted", frame=0,
                       now_ms=0, trace=[], scans_requested=0)
            self.records[key] = job
            job["order"] = await invoke(self.peers["desktop"], "desktop.order", scenario=a["scenario"], tick=0)
            caps = await invoke(self.peers["cell"], "cell.check", body=a["body"])
            job["trace"] = ["desktop.order", *caps["path"]]
            job["state"], job["reason"] = ("ready", "admitted") if caps["available"] else ("held", "unreachable")
            return job
        if not job:
            return {"key": key, "error": "not_found"}
        if name == "portfolio.status" or job["state"] not in PENDING:
            return job
        if name == "portfolio.cancel":
            job.update(state="cancel_requested", reason="awaiting_ack")
            return job
        tick = a["frame"]
        if tick <= job["frame"]:
            return job
        if tick != job["frame"] + 1:
            return {"key": key, "error": "out_of_order"}
        former = job["state"]
        # Reserve the frame first. If an unexpected local exception interrupts us, fail closed.
        job.update(frame=tick, now_ms=1000 if tick == 1 else 1100, state="held", reason="interrupted")
        if former == "cancel_requested":
            job.update(state="cancelled", reason="simulation_ack")
            return job
        job["latest"] = await invoke(self.peers["desktop"], "desktop.order", scenario=job["scenario"], tick=tick)
        job["trace"].append("desktop.order")
        if tick == 1:
            if job["latest"] != job["order"] or job["latest"]["control"] != "delegated":
                job.update(state="held", reason="order_changed")
                return job
            job["scans_requested"] += 1
            rec = await invoke(self.peers["cell"], "cell.inspect", **{k: job[k] for k in JOB})
            job["trace"].extend(rec["path"])
            job["observation"] = rec["observation"]
            job["state"], job["reason"] = ("checking", "sampled") if rec["observation"] else ("unknown", "reply_missing")
        else:
            if former == "unknown" and job["latest"] == job["order"]:
                rec = await invoke(self.peers["cell"], "cell.receipt", key=key)
                job["trace"].extend(rec["path"])
                job["observation"] = rec["observation"]
            job["state"], job["reason"] = decide(job)
        return job


async def serve(role):
    async with AsyncExitStack() as stack:
        peers = {r: await stack.enter_async_context(connect(r)) for r in EDGES[role]}
        fixture = Fixture(role, peers)
        server = Server("af-" + role, version=VERSION, instructions="Synthetic data only. No device access.")

        @server.list_tools()
        async def tools():
            return CATALOG[role]

        @server.call_tool(validate_input=True)
        async def dispatch(name, arguments):
            return await fixture.call(name, arguments)

        async with stdio_server() as (reader, writer):
            await server.run(reader, writer, server.create_initialization_options())


if __name__ == "__main__":
    asyncio.run(serve(sys.argv[1] if len(sys.argv) > 1 else "portfolio"))
