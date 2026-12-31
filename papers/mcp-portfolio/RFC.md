# MCP Portfolio · task composition for embodied systems

**AnimaFoundry working draft 0.1.0 · 2026-12-31 · CC0-1.0**

This document proposes application semantics over MCP. It has no standing as a change to the MCP specification. The words **must** and **may** describe requirements for this profile only. The example deliberately ends at an inspection verdict. It gives no authority to actuate, release an order or override local controls.

## 1. Contract and layers

The unit offered to the caller is a bounded task with an inspectable receipt. A task names the outcome needed. The service chooses approved local resources that can establish it. For W17 the question is whether crate T07 meets the current arrival conditions at B.

| Layer | Owner | Input and responsibility | Output |
| --- | --- | --- | --- |
| 5 · Application | Operator and host | Choose a task, ask for evidence, review or withdraw | Scoped request |
| 4 · Portfolio MCP | Site | Admit requests, deduplicate work, coordinate branches, reconcile status | Task receipt |
| 3 · Desktop and cell MCPs | Integrator | Observe the current order and control state, resolve a local inspection skill | Versioned order and inspection record |
| 2 · Body and sensors MCPs | Device adapter | Report reach, acquire a view, return time-bound readings | Capabilities, view and samples |
| 1 · Local runtime | Equipment owner | Translate a site skill into vendor runtime operations where permitted | Device-specific feedback |
| 0 · Plant | Site and equipment owner | Physical equipment, independent protective functions and manual control | Local authoritative state |

The runnable example covers layers 2–4. A test client stands in for layer 5. Layers 0–1 are outside the program. The desktop is a sibling of the work cell. An operator can change an order while the cell is busy.

```mermaid
flowchart TD
    H["Operator or model host"] --> P["Portfolio MCP"]
    P --> D["Desktop MCP"]
    P --> C["Cell MCP"]
    C --> B["Body MCP"]
    C --> S["Sensors MCP"]
    D --> O["Synthetic work order"]
    B --> V["Synthetic viewpoint"]
    S --> T["Synthetic tag and scale"]
```

A node with children plays two roles. It serves an upstream MCP client and owns a separate MCP client for each downstream server. It exposes selected tasks with its own input schemas. It must not recursively re-export every device tool or accept an arbitrary server address from a task. Each route must have a finite depth, a bounded lifetime, a designated owner and no cycles. The example hardcodes the five roles, a maximum of two downstream edges per path and a ten-second timeout per tool call. Its one local operator and synthetic fixtures need no external credentials.

上层只看任务、证据和回执。组合节点向上提供 MCP 服务，向下分别连接限定的客户端。桌面和工位并列，工位下接机体与传感器。上层不能自行指定设备地址或越过工位直调执行器。

## 2. What crosses a boundary

- **Task messages.** Use MCP discovery and calls for capabilities, a bounded request, a status lookup and cancellation. Task identifiers are application data. Transport request IDs are short-lived correlation values. They cannot establish whether a task ran.
- **Observation data.** Local capture, processing and timing stay near the source. A deployment may carry high-rate video, audio or force data over purpose-specific local channels. Pass an authorized observation, event or expiring reference through the task interface. A text instruction seen on screen or in an image is data. It cannot grant permission.
- **Control.** A site must keep control of interlocks, timing, limits, local takeover and protective action independent of the model and the MCP connection. A remote cancellation request carries no guarantee of physical stopping. A real integration requires its own safety assessment.

[Skydive](https://openai.com/index/meet-skydive/) motivates the interaction loop. Keep observing while work is in progress, allow correction and give the person priority. This prototype samples a fictional order at three discrete ticks. It uses no Skydive software, private interface, screen, microphone or live stream. [ROS MCP Server](https://github.com/robotmcp/ros-mcp-server) illustrates a separate, existing way to expose ROS interfaces. Such a bridge could sit behind a reviewed adapter. It is not required or used here.

## 3. Reference interface

The [catalog](tools.json) gives closed JSON input schemas, grouped by server. The reference uses the MCP Python SDK with [2025-11-25 initialization](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle), [stdio](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports) and [tools](https://modelcontextprotocol.io/specification/2025-11-25/server/tools). A port to [2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning) needs the corresponding discovery and per-request metadata. We have not tested that wire version.

| Service | Tool | Semantics |
| --- | --- | --- |
| Portfolio | `portfolio.describe` | Read task, scope, zones, evidence limits and fixture topology |
| Portfolio | `portfolio.submit` | Register one synthetic inspection using `key`, `body`, `scenario` |
| Portfolio | `portfolio.status` | Read by key without advancing time or scheduling work |
| Portfolio | `portfolio.cancel` | Request that remaining simulation steps be abandoned |
| Portfolio | `demo.advance` | Test clock only. Advance to frame 1 or 2 |
| Desktop | `desktop.order` | Return W17, revision, expected tag, destination, displayed state and current control |
| Cell | `cell.check` | Check the requested fixture's coverage of B |
| Cell | `cell.inspect` | Bind one simulated viewpoint to two sensor records |
| Cell | `cell.receipt` | Look up an earlier result without a second scan |
| Body | `body.describe`, `body.view` | Advertise observation zones and record a virtual view |
| Sensors | `sensors.read` | Provide tag and mass with quality, source, view, frame, clock, unit, sample time and lifetime |

Only the five portfolio tools are exposed to the host. The top-level service handles one local principal, one purpose and one order. All `scenario` values and `demo.advance` are test controls, to be removed from a field interface. An integration must bind the site, operator, task, job revision, capability, allowed data, expiry and physical scope using trusted local policy. Discovery does not authorize execution. Each delegation must further restrict or preserve the parent's limits and obtain its own audience-specific authorization. Never pass a caller's bearer token through to the next service.

### Try one inspection

Use a compatible host to make these calls in order. Each row below is the `params` object of a separate `tools/call` request after initialization. Results are returned in `structuredContent`.

```json
[
  {"name":"portfolio.describe","arguments":{}},
  {"name":"portfolio.submit","arguments":{"key":"sample-17","body":"wheeled","scenario":"lost"}},
  {"name":"demo.advance","arguments":{"key":"sample-17","frame":1}},
  {"name":"portfolio.status","arguments":{"key":"sample-17"}},
  {"name":"demo.advance","arguments":{"key":"sample-17","frame":2}},
  {"name":"portfolio.status","arguments":{"key":"sample-17"}}
]
```

After registration, expect `ready`, `unknown`, `unknown`, `verified`, `verified`. The cell retained the sample while its first application reply omitted the evidence. The portfolio queries the original receipt before accepting it. This is a scripted missing result, not a packet-level fault injection. A second call to `cell.inspect` is unnecessary.

## 4. Receipt rules

A receipt includes the original key and fixture selection, simulation flag, state, reason, frame, local time in milliseconds, initial order, trace of subordinate tools and number of scan requests. Later frames include the latest order and, when available, an observation bound to the key, body and view. See [all complete examples](examples/replays.json).

| State | Meaning | Allowed next states in the demo |
| --- | --- | --- |
| ready | The chosen fixture covers B | checking, unknown, held, cancel_requested |
| checking | Samples are available | verified, held, handed_over, cancel_requested |
| unknown | The first result is missing | verified after lookup, held, handed_over, cancel_requested |
| cancel_requested | A request is pending | cancelled at the next valid tick |
| held | Evidence or capability is insufficient | Terminal, review separately |
| handed_over | A human took control | Terminal for automation |
| verified | Arrival matched the scripted conditions at the decision time | Terminal, no external write |
| cancelled | The simulation acknowledged cancellation | Terminal, prior records are retained |

1. Within a running fixture, the same key and arguments return the latest receipt. Reusing a key for different inputs gives `key_conflict`. An absent record gives `not_found`. A skipped frame gives `out_of_order`. All three are structured domain errors. Invalid tool inputs produce an MCP tool error. Repeating a past tick or touching a terminal receipt never schedules another scan.
2. A completion verdict must bind the intended work to its evidence. This demo checks expected tag T07, the sensor identities, the common view, bay B, clock and units, plus valid readings at most 500 ms old and mass in the inclusive interval 11.5–12.5 kg. These are toy thresholds. Cross-device clock uncertainty must be accounted for before comparing real timestamps.
3. Re-read the work order and control state before deciding. If control has passed to a person, yield. If the order changed, hold the original request. Prior evidence does not transfer automatically. In a real transaction an authoritative local component would also have to guard the actual commit against intervening changes. A final read alone still leaves a race.
4. Cancellation is distinct from stopping a transport request and from physical emergency stop. An actual device adapter must reconcile actions already in progress. The simulation acknowledges cancellation on the next valid tick and makes no further inspection request. It cannot undo a previous sample.
5. Deduplication is in memory, scoped to a single tree lifetime. Restart discards the ledger. There is no cross-restart or exactly-once guarantee. If a real request has an unknown outcome, first reconcile against a durable device or job record. If that cannot be done, hold for an operator. Never infer a failed action from a timeout.

## 5. Extending the portfolio

A plant can map its order system into the desktop contract, add a local skill to the cell, select a body by required capabilities and qualify a second sensor without changing the host's task. In the fixture, a wheeled platform and a humanoid see A and B, a quadruped only B, and a fixed arm only A. These describe placements in a fictional cell. They make no general claims about robot classes.

For a new body, declare observations, reference frames, reachable zones, calibration and unavailable functions. For a new sensor, declare what it measures, units, source, timestamps, quality, calibration, purpose, lifetime and retention. For a new site skill, define which observations are independently necessary, how a person can intervene and which outcomes require review. Unknown capabilities must remain unavailable. Never silently replace an unavailable body or change the order under an existing key.

For example, if a site replaces its scale with an occupancy switch, presence alone cannot establish the mass band. The integrator must return insufficient evidence or have the site approve a different acceptance test under a new revision. The same rule applies to a desktop-only assistant, a mobile manipulator or a future body.

**Open questions.** What evidence can a replacement body reuse? How should a site represent an observation that becomes invalid between a check and a commit? What is the cheapest observation that settles a disputed decision? [Evaluation proposal](EVALUATION.md)

## References and scope

[MCP architecture](https://modelcontextprotocol.io/docs/learn/architecture) · [MCP security guidance](https://modelcontextprotocol.io/specification/latest/basic/security_best_practices) · [MCP cancellation](https://modelcontextprotocol.io/specification/latest/basic/utilities/cancellation) · [Industrial robot applications and cells, ISO 10218-2:2025](https://www.iso.org/standard/73934.html)

These sources provide context. No standards certification, vendor endorsement, partnership or compatibility beyond the stated local test is claimed.
