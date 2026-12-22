# AnimaFoundry · Agency Lab 0.1.0
[Run the simulation in English](https://animafoundry.ai/lab/agency/?lang=en) · [中文体验](https://animafoundry.ai/lab/agency/) · [Two-page brief](https://animafoundry.ai/lab/agency/AgencyLab-Brief.pdf) · [Complete reproduction kit](https://animafoundry.ai/lab/agency/AgencyLab-source.zip)

An older adult leans forward to reach a cup and changes their mind. How fast must assistance yield? Select preset A and then B in **Balance**. Adding the cue raises the number of successful trials in A, yet creates 48 new exits from the model’s fixed support region. A stronger motion-only baseline reverses the comparison in B. In **Transport**, steering toward an abstract target increases both intended and unintended contacts. These two independent experiments test how misleading a single success metric can be. There is no clinical evidence or device interface here.

2026-12-22 · 数值研究原型 · Synthetic research prototype

## 先看什么

一个人俯身拿杯子，又临时放弃了。外骨骼如何既尊重这个决定，又不放过真正的失衡？这里把脑机解码器输出抽象为一条有噪声和延迟的线索，用同一物理初态比较无助力、仅动作和动作加意图。另设独立微纳输运算例，检验只追求命中数会不会提高误达。它们共用配对评测的方法，没有物理耦合。全部脚本、几何、参数和阈值为演示假设。没有采集或分析人类数据。不能用于操作设备、估算跌倒概率、给药、诊断或治疗。

直接在现代浏览器中打开 AgencyLab.html，默认进入「外骨骼平衡」。内联计算，无网络依赖，文献链接需要联网。调整滑块自动重算，表格展示整段结果，回放只改变画到哪一刻。意图与平衡两页共享场景和参数。切换页面、语言或调整参数会清除已显示的批量结果，切换前可导出 JSON。使用预设会重置所有参数。若文件预览器不允许脚本，可下载到电脑后在浏览器中打开，或直接看 AgencyLab-Brief.pdf。第 1 页中文，第 2 页英文。

1. 默认 B 选「临时反悔」。意图信号延迟 80 ms，反悔后仍有 115 ms 的放行。额外助力还要经过独立的 60 ms 延迟。融合的末位置约为 3.26 mm，末速度约为 −18.14 mm/s，但末 100 ms 峰值速率约为 27.65 mm/s，所以未达标。改为信号延迟 0，其余不变，本例达标。即使延迟为零，平滑和滞回还会带来 25 ms 放行。
2. 点击页底预设 A / B / C。A 中增加信号后，取杯多达标 48 次，反悔少达标 24 次，扰动不变。净增 24 次，同时 48 次原本没有越界的案例变为越界。后两种统计不互斥，不能相加。B 更换仅动作基线便得到 288 次达标。C 的融合对比 B 的仅动作零增益、零损失。这个构造能反驳「多一个通道一定更好」，不能证明脑机接口无效。
3. 切到「微纳输运」，点「扫描 12 个种子」。改变导向强度，比较命中与误达。在强度 0 下两组应逐粒子相同。不能从圆形吸收区推出真实的肿瘤、增生、斑块或组织修复效果。

## Reproduce locally

Open AgencyLab.html in a modern browser. Change language with English / 中文. Tab 1 models a synthetic intention score. Tab 2 uses that score in a one-dimensional balance test. Tab 3 is an independent transport example. Use A, B, C at the bottom for a controlled comparison. Export JSON after a sweep to include the batch. A setting change or tab switch clears the displayed sweep. Playback only scrubs the plot. The tables describe the entire trial.

From this directory, with a current Node.js (tested with 24.24.0), no package installation or network required:

    node build.js
    node verify.js
    node figures.js
    node replay.js B

build.js embeds core.js and ui.js in frame.html. verify.js regenerates verification.json and grid.csv. figures.js exercises numerical SVG output without a browser. replay.js accepts A, B or C and writes a new example file for that setting. The included example-B.json has the 5 ms cue series, all three state traces, paired sweep, first 80 particle paths per arm and all endpoints. Seeds fix the PRNG stream. Very small floating-point differences between math libraries are possible near switching surfaces. The typeset PDF is a reading copy. The hosted HTML also accepts ?lang=en. The downloadable kit includes the brief, output files and a self-contained browser build.

## Model card and traceability

- I / synthetic readout. The true label is on from −240 ms until +100 ms for cancellation, remains on for a reach, and stays off for a push. At 5 ms intervals, the observed score equals delayed label plus delayed artifact plus Gaussian noise. A push alone has an optional rectangular artifact from −150 to 300 ms in source time. An exponential filter with 45 ms time constant opens a release gate at 0.60 and closes it below 0.45 by default. The gate can suppress assistance. No decoder was trained and these signals have no demonstrated neural validity. I1–I3 cover false positives, detection and replay.
- M / plant. Position x and velocity v follow x'' = (g/h)(x−q), with g = 9.81 m/s², fixed height h = 1 m and q limited to ±0.1 m. The human contribution is zero until 120 ms. It then becomes clip[x+(20(x−goal)+8v)/g, ±0.073 m]. Goal is 0.052 m for a reach, 0 otherwise. This is a scripted linear feedback law, with no age-specific or individual calibration. The cancellation case models a decision before the scripted human reaction, not a mid-stride reversal. There is no hand or cup geometry. Reaching means attaining a lean target.
- M / assist. With ω = √(g/h) and ξ = x+v/ω, use the delayed observation y = ξ(t−delay), zero before t = 0. Motion assist is sign(y) × gain × clip[2(|y|−trigger), 0, 0.05 m]. The cue policy zeros that term if the delayed release gate is open and |y| is below the override threshold. No policy sees the future label. The human and assist contributions sum before final clipping to produce q. All quantities are illustrative. Support shift is an abstract input, not wearable torque. Reaching and pushing have identical unaided kinematics through 120 ms and sometimes longer because of saturation. The update is exact for q held constant between control samples.
- M / endpoints. At margin 0.1−|ξ| ≤ 0, stop and count an exit. This is a fixed-support model boundary. A person could take a step, shift support or grasp a rail, none of which is modeled. A small negative minimum is the first sampled crossing, not severity. To count as met, the entire last 100 ms of the 2 s run must satisfy |x−goal| ≤ 12 mm and |v| ≤ 25 mm/s without an earlier exit. Otherwise count unsettled. This criterion is sensitive to the chosen horizon and tolerances. M1–M9 cover exact dynamics, null control, causal prefix, delayed cancellation, pressure limits, matched grid counts and step refinement.
- N / transport. Unitless square with absorbing outer edges, starting at (0.055, uniform[0.50,0.81)). Target center (0.78,0.27), radius 0.096. Off-target center (0.50,0.50), radius 0.065. Each step adds rightward drift, optional constant-speed steering toward the vertically biased target estimate, and independent Gaussian increments with variance 2DΔt per coordinate. Direction is softened within 0.001 of the estimate. Steps use the first intersection along the straight segment. Sub-step Brownian excursions are unresolved. Contact, off-target, outer exit and open at t=2 are mutually exclusive. This geometry was chosen to illustrate a competing interception risk. No anatomy, payload, binding, biological action, biocompatibility, clearance or repair is inferred. N1–N4 cover segment ordering, zero steering, deterministic flow and conservation.
- B / delivery. B1 checks bundled source identity and absence of external script references. The program makes no API requests. The figure tests cover two languages, three scenes, three views, four widths and four timestamps. They check finite numeric output, not rendered appearance. The headless numerical export is included. Screen layouts and file exports may vary by browser.

## What the numbers say

Each policy sees the same 3 scripts × 11 speeds (0.09–0.29 m/s in steps of 0.02) × 12 seeds (42–53). These are 33 physical conditions, not 396 independent patients. Only the cue varies by seed. The grid is exploratory, visible and used in design. It is not a blind benchmark. All reported thresholds were selected on this grid.

| Preset | Trigger / override (mm) | Motion met / exits | Cue met / exits | New exits vs motion |
|---|---|---|---|---|
| A | 25 / 92 | 192 / 108 | 216 / 156 | 48 |
| B | 45 / 92 | 288 / 108 | 204 / 156 | 48 |
| C | 45 / 70 | 288 / 108 | 288 / 108 | 0 |
| Additional | 25 / 70 | 192 / 108 | 288 / 108 | 0 |

Unaided gives 144 met and 252 exits. grid.csv contains all 1,584 rows, one per setting and paired case. The default grid had zero classification changes for 5, 2.5 and 1.25 ms plant updates with the cue sampled at 5 ms throughout. This is a numerical consistency check for those cases only.

Transport uses 3,840 particles per arm at each resolution. The default 0.01 step sums pairs of 0.005 Brownian increments so refinement preserves the underlying draws. At 0.01, passive / guided contact counts are 106 / 653 and off-target counts are 1,104 / 2,027. At 0.005 these become 105 / 642 and 1,129 / 2,078. Across both arms 108 of 7,680 paired endpoint classifications changed with refinement. The direction of both differences held in each of 12 seeds at both steps, without establishing convergence or generalization.

## Proposed next study / 后续验证

Freeze a stronger motion-only policy and tune comparators on the same development budget. Reserve unseen event families, not just new seeds. Vary the human model, permit a recovery step, add contradictory cues, missing observations, force saturation and unmodeled contact. Check the same candidate in an independently implemented simulator. Compare paired gains, losses, new exits and unwanted interventions by scenario. Reject immobilization and report negative results. Keep AI in offline model building, test design and critique. The current comparison is between hand-coded policies, not between GPT models.

先用独立来源核验模型适用范围。平衡分支需要非临床台架和经授权的独立运动记录，分清站立、行走和迈步恢复。脑机分支需要在同一时序下与动作传感器、肌电等较简单的对照比较增量价值。输运分支需要单独核验几何、边界、质量守恒与测量误差。治疗和修复必须按具体疾病另建证据链，不能把接触当作临床获益。当前没有临床结论，也没有硬件连接。

## Background sources, not calibration

- [Lorach et al. · Nature 2023](https://doi.org/10.1038/s41586-023-06094-5) One person with spinal cord injury, not general aging.
- [Monaco et al. · Scientific Reports 2017](https://doi.org/10.1038/srep46721) Controlled slippage and assistive balance recovery.
- [Margin of stability and body size](https://pmc.ncbi.nlm.nih.gov/articles/PMC10842449/) Background for the position-velocity proxy.
- [Nanobots in a mouse model of bladder cancer · Nature Nanotechnology 2024](https://doi.org/10.1038/s41565-023-01577-y) Disease-specific preclinical work.
- [Plaque stabilization in a mouse study](https://pmc.ncbi.nlm.nih.gov/articles/PMC5199136/) Stabilization is a distinct biological endpoint.
- [FDA · computational modeling credibility](https://www.fda.gov/regulatory-information/search-fda-guidance-documents/assessing-credibility-computational-modeling-and-simulation-medical-device-submissions) Risk-informed context. No regulatory assessment is claimed.

## Release scope

Original project materials follow the [repository CC0 dedication](https://github.com/AnimaFoundry/starheart-house-papers/blob/main/LICENSE). External articles, third-party assets and marks retain their own rights. This prototype has no connection to any physical equipment and confers no authorization to operate it.
