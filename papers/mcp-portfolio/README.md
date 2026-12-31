# MCP Portfolio

**When a work order says “delivered”, what should a robot check before it agrees?**

[Replay the lab](https://animafoundry.ai/en/lab/mcp-portfolio/) · [中文交互实验](https://animafoundry.ai/lab/mcp-portfolio/) · [Draft specification](RFC.md) · [Tool schemas](tools.json) · [Research question](EVALUATION.md)

AnimaFoundry · 31 December 2026 · v0.1.0 · Request for comments · [CC0 1.0](../../LICENSE)

A desktop shows crate T07 at bay B. A reader finds the right tag and a scale shows 12.1 kg. Just before sign-off the operator moves the order to A. Every earlier reading can be correct, and signing off B can still be wrong.

We propose a task interface over the Model Context Protocol (MCP). One service accepts a task and uses narrower services underneath. The work cell can itself act as an MCP client to the body and sensor services. A different robot can participate if it can supply the required evidence. The site defines what counts as completion.

**What runs today.** Five local Python processes exchange real MCP messages over stdio. The work orders, measurements, devices, delays and operator events are scripted. The lab replays those records. There is no model in the loop, live desktop capture, Skydive API connection, physical motion, external write or factory deployment. This is an independent proposal. No physical operation is authorized.

## 工单写着「已送达」，机器人还要看什么？

箱号对、重量对、位置也对。验收前，操作员把目的地由 B 改到 A。之前拍到的东西全是真的，这张工单还能签吗？

MCP Portfolio 把工单、工位、机体和传感器分层组合。上层应用只需理解工单和回执。中间服务面向上游提供工具，也作为客户端调用下游。机器人厂商描述机体能看到哪里，集成商负责设备适配，工厂在本地定义验收规则。换模型时可以沿用同一张任务单，换机体时必须重新核对能力。

这份征求意见稿附有可运行的本地参考程序。五个服务之间实际传递 MCP 消息，工单、观测、时间和人工接管事件均为合成数据。程序不访问真实桌面、Skydive、传感器或机器人。尚未验证不同模型的互操作性，也未做实机测试。

## Run the local check / 本地复现

From this directory, use Python 3.12 in a virtual environment. The example was tested with Python 3.12.16 and the MCP Python SDK 1.29.0. Only package installation needs a network connection.

```sh
python -m venv .venv
. .venv/bin/activate
python -m pip install -r reference/requirements.txt
python -B reference/check.py
python -B reference/compare.py
```

In Windows PowerShell, use `.venv\Scripts\Activate.ps1` for activation. The first check starts the full tree and compares the results with [the stored traces](examples/replays.json). The second removes evidence from those traces and compares decision rules. The optional `--write` argument to the first command regenerates the traces and schemas. Use it only when intentionally changing fixtures.

To explore with a compatible MCP host, launch `python -B reference/portfolio.py` with this directory as the working directory, using the environment's Python. Use **stdio**, MCP revision **2025-11-25**. The process waits for a client. See the [example calls](RFC.md#try-one-inspection). The profile version and the wire version are separate.

## What changed the verdict?

Four body configurations × eight scenes produced 32 checks. The fixed arm in this layout only covers A, so eight requests ended before a scan. Of 24 reachable requests, six met all conditions, fifteen needed review and three returned control to the operator. The rows below count automatic acceptances on the same 24 records.

| Evidence available to the rule / 可用证据 | Correct accepts / 应通过的 6 例 | Incorrect accepts / 不应通过的 18 例 |
| --- | ---: | ---: |
| Always withhold / 全部暂缓 | 0 | 0 |
| Initial work order / 只看初始工单 | 6 | 18 |
| Add tag and mass / 加箱号和重量 | 6 | 9 |
| Check freshness too / 再查读数时效 | 6 | 6 |
| Also re-read the order and operator state / 最后复核工单与控制权 | 6 | 0 |

These are constructed examples with repeated scenarios across bodies. We wrote the rules and cases together. The counts do not estimate a field failure rate or measure model intelligence. **A fixed rule solves these examples.** The open question is what to inspect when the missing evidence changes from case to case.

这些用例用来解释何时会误签。三个可到达的机体重复了同一组八个场景，阈值和故障均由作者设定。结果不能外推为实际工厂的错误率或模型能力。

## For reviewers

- [RFC.md](RFC.md) defines boundaries, task identity, evidence, cancellation and local extension points.
- [EVALUATION.md](EVALUATION.md) poses a separate test of adaptive observation on unseen faults.
- [tools.json](tools.json) contains the input schemas by service. [reference/portfolio.py](reference/portfolio.py) implements the fixture.
- [llms.txt](llms.txt) and [agent-manifest.json](agent-manifest.json) record scope and evidence for agents.

Please share a minimal **synthetic** counterexample in [Issues](https://github.com/AnimaFoundry/starheart-house-papers/issues). Include the visible observations, the missing fact and the expected decision. Keep facility layouts, identifiers and recordings private.
