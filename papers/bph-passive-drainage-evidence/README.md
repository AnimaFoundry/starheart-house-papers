# What reached the outlet after assistance was withdrawn?
## A prospective study design for evidence of passive drainage in assisted bladder emptying

**AnimaFoundry** · Exploratory research note · Version 0.2 · 11 December 2026

**Research only.** Not peer reviewed; not a patent application, a clinical recommendation, or a device or procedural specification. This file is excluded from the repository’s default CC0 dedication. No patent or additional licensing rights are granted by publication. This page does not establish inventorship or ownership.

### Project credit

AnimaFoundry credits its human–AI research collaboration for developing alternatives, checking prior art, and reproducing the counterexamples and enumeration reported here. This credit is not a declaration of legal authorship or inventorship.

### Abstract

After a pump stops, liquid entering a collector can have two histories. It may have left the source since shutdown, or it may already have occupied the drainage line. Even a simultaneous fall in source volume of exactly the amount collected can arise from either history. This ambiguity matters to proposals for assisting bladder emptying in a subset of people with benign prostatic enlargement and impaired emptying. We compare three design ideas that address different failures: interpreting post-withdrawal flow, bounding the work available under a stale command, and distinguishing withdrawal of power from withdrawal of permission to drain. A passive valve-and-collector arrangement supplies the simplest comparator. We develop the first idea through conservation of volume and a reproducible, unitless enumeration. In 36 admissible histories, treating any receipt as evidence of new source-to-collector transfer gave nine false affirmations. A rule based on maximum initial line inventory affirmed five true histories and no false ones. Exact knowledge of initial inventory raised that count to eleven, with no further gain from checking that source volume had also fallen. A published study of urinary airlocks already used maximum tubing retention to exclude drainage-line-only surges. The question left open is whether information available at withdrawal can tighten that bound reliably enough to justify a more informative statement. The enumeration establishes a distinction between observations. It provides no evidence of device efficacy, human safety or patentability.

### 1. Which function is being promised?

Consider a request to stop active assistance but to permit continued passive drainage. The primary controller stays latched on. Local pressure remains in its ordinary range. A pressure-responsive release receives exactly the same input it would receive during authorised assistance. An independent withdrawal signal is needed to distinguish those situations. Now assume that a separate cutoff succeeds. The collector continues to fill. Did the fallback route actually carry anything out of the source after the cutoff? These are two successive questions. Answering the first does not answer the second.

The clinical setting supplies a reason to ask. Benign prostatic hyperplasia describes histology. Outlet obstruction and weak detrusor contraction can occur alone or together. People with the same residual volume can differ in their ability to drive flow once an outlet is patent. A pathway that functions when a pressure gradient is favourable may contribute little when driving pressure is weak. Neither our model nor these distinctions establish a use indication. Human experience with a valve-pump in women with impaired contractility also documents considerable early withdrawal, an important limitation on extrapolating mechanically satisfactory emptying to acceptability. [EAU diagnostic guidance][1] [Chen et al.][2]

### 2. Three candidate ideas and a passive comparator

|Candidate|Failure that suggested it|Prediction, comparator and rejection condition|
|---|---|---|
|A. Withhold a claim of post-withdrawal transfer until old line contents can no longer explain the observation|A collector can fill after a source is isolated. End-to-end verification in computing also distinguishes local completion from the outcome at the destination. The analogy suggested the question; the urinary inventory comparator comes directly from the literature.|Against a fixed upper bound on line contents, a justified tighter bound should affirm more genuine transfers at the same false-affirmation count. Reject the added complexity if a bound available without extra sensing does equally well, or if tighter bounds fail when configuration changes. [Saltzer, Reed and Clark][3] [Kramer et al.][4]|
|B. Make the amount of additional work available from one grant finite, with renewal outside the primary controller|A stuck command need not create unusual pressure. A finite grant could bound its consequence, even when local pressure gives no information about consent. This is a proposal for limiting exposure, separate from immediate shutdown.|Compare with an independent direct cutoff and a held-to-run request under the same stale command. Look for an upper bound on *added work* after the last genuine grant. Reject the candidate if a held input can renew it, if residual stored energy escapes the accounting, or if the remaining allowance defeats timely withdrawal. Metered bolus precedents already bound delivery per actuation; a volume limit alone does not bound work without a pressure constraint. [US5906597A][5] [Manual cutoff precedent][6]|
|C. Represent “stop assistance, permit drainage” and “stop assistance, request containment” as distinct intentions|The same stop input can be observed in two situations requiring opposite fluid-path behaviour. One default can misrepresent at least one intention. Handling those intentions does not require estimating them from physiology.|In a paired task with identical pressure and opposite explicit requests, distinguish an energy stop from the requested fluid state. Compare against an ordinary manual valve plus a direct power cutoff. Drop a further control layer if that pair already distinguishes the requests, or if the user's ability to make the distinction is unestablished. Conflicts with a pressure-relief action require a declared exception. [Catheter valve crossover study][7] [WO2025090837A1][8]|
|Passive comparator. A user-controlled route with no powered transport|Adding a pump can create the very shutdown ambiguity under study. Passive flow is a substantive alternative wherever an available gradient is sufficient.|For the same route, starting inventory, outlet head and observation window, compare source depletion, end receipt, unintended flow during storage and control burden. Prefer the simpler option wherever these outcomes meet the same prespecified requirements. Shared occlusion or insufficient head can defeat it. [Schwab et al.][9]|

Only A is advanced here. It can expose a false claim made for *any* of the other arrangements, including the passive comparator. B is set aside because a work allowance permits some further work after withdrawal and no independent renewal boundary has been established. C identifies a real ambiguity. Its useful distinction can be retained in the state table without proposing an extra device. A pressure-only solution to loss of consent is excluded by the equal-pressure counterexample.

### 3. Minimum state description

“Fresh” below means liquid that crossed the source boundary **during the stated observation window**. It conveys no information about when the liquid was produced. Source, intervening line and named collector are distinct compartments. A successful observation expires at the end of its window. It carries no guarantee about the next one.

|State or disturbance|Powered work|Fluid-path question|Defensible statement|
|---|---|---|---|
|Active assistance authorised|Permitted, subject to independent withdrawal|Is transport occurring by the intended route?|Record work and fluid observations separately.|
|Permission withdrawn, primary command still high, pressure ordinary|The primary command cannot adjudicate its own withdrawal. A separate means must establish cessation.|Any outlet flow can still include powered work.|Passive attribution is unknown until cessation is independently established.|
|Cessation established, passive drainage permitted, downstream receipt positive|No new powered work assumed; stored actuator energy must have been excluded or bounded.|Could the receipt consist entirely of line contents present at withdrawal?|Apply the interval and inventory test below.|
|Cessation established, containment requested|Powered work remains unauthorised.|A liquid receipt may be a failure to contain, even when genuine transfer is proved.|Report the requested state alongside the observation.|
|Local release works, shared inlet or common outlet is blocked|The release may succeed at its own component.|A second branch still shares the obstruction. Line stock may reach the collector after inlet blockage.|No inference of ongoing route availability. Zero receipt alone also fails to identify the cause.|
|Power or topology changes and later returns|An old grant cannot establish current permission.|Previous stock and dependency bounds may no longer hold.|Expire the previous inference. Re-establish the boundary and permission separately.|

### 4. A conservation argument and a counterexample

Choose a window after the presumed cutoff. Let **D** be receipt at the named collector during that window and **I** the inventory initially held between source and collector. First assume one designated source, one monitored collector, no secondary inflow, and a valid upper bound **U ≥ I**. At most U of the receipt can be explained by old stock. A lower bound on the amount newly transferred from source all the way to the collector is therefore **max(0, D − U)**. If measurement uncertainty or another possible input is present, use a justified lower bound for D and subtract upper bounds for both old inventory and the other input. If an input is unbounded, return **unknown**. A positive bound establishes some interval-specific transfer. Attributing it to *passive* transport also requires independent evidence that neither active nor stored actuator work could have produced the transfer being credited. The bookkeeping script checks fluid provenance alone.

Two histories illustrate why a second endpoint measurement might disappoint. Both start with one nominal unit in the line, lose one unit from the source, and deliver one unit to the collector. In history 1 the old unit exits and the new unit stays in the line. In history 2 the new unit reaches the collector and the old unit remains in a stagnant portion of the line. The measured totals, including ending line inventory, are identical. Perfect plug flow on a verified single path could exclude the second history. The elementary model below intentionally allows mixing, retained pockets and different residence times, so a general inference cannot assume plug flow. Nor would either history establish how much can drain next.

#### Finite comparison

The Python script in Appendix A enumerates all histories in which initial stock and new source-to-line transfer are each zero, one or two abstract units. Old receipt ranges from zero to initial stock. New receipt independently ranges from zero to source transfer. All quantities are nonnegative, the ending inventory obeys conservation, and a positive new receipt is the truth label. Each admissible history is counted once. This defines 36 histories, 18 positive. Counts describe this finite set; they are not frequencies for a physical system.

|Rule for affirming fresh transfer|True affirmations|False affirmations|Genuine transfers left unconfirmed|
|---|---:|---:|---:|
|Any receipt|18|9|0|
|Positive receipt exactly equals observed source loss|8|3|10|
|Receipt exceeds the class upper bound of two units|5|0|13|
|Receipt exceeds the actual starting inventory, known exactly in this comparison|11|0|7|
|Same starting-inventory rule plus independently observed positive source loss|11|0|7|

The last two rows agree on every history. Once old inventory is bounded correctly and all alternative inputs are excluded, positive receipt beyond that inventory already entails that some liquid entered from the source. Even the exact-stock rule leaves seven genuine transfers unresolved. Its six additional affirmations over the class-bound baseline rely on information privileged in this comparison. We have no method validated to obtain that information in practice. If the line contains one old unit but its upper bound is mistakenly set to zero, release of that old unit alone gives a false affirmation. This single case defeats any unconditional advantage claimed for the tighter rule.

### 5. Where the precedents reach

Kramer and colleagues studied urine-output artefacts associated with airlocks. Their surge analysis explicitly excluded surges explainable by the **maximum retained tubing volume**, alongside other temporal and flow criteria. Their empirical work predates our formulation. We reuse the inventory comparison, without importing their operating thresholds or treating their patients as a validation cohort. Our research question concerns how a claim about *passive transfer after withdrawal* changes with uncertain inventory, residual actuator energy and competing user intentions. The conservation inequality itself has no claim to originality. [Kramer et al., Methods, “Surge Volume”][4]

The Fize disclosures address more than valve opening. Figure 36 describes mechanical release of a pump clamp under upstream pressure after a stalled rotor. Figure 37 describes a pressure-opened bypass with several possible destinations. In the same US text, the discussion of Figure 27 compares reservoir expansion with volume previously displaced upstream to infer relief of suction, and the blockage-detection passages compare expected and observed transport. The earlier international publication already claims a pressure-opened bypass and pressure-responsive release. Thus neither subtracting a known quantity nor observing the effects of release, taken in isolation, establishes a new device concept. None of these cited passages supplies a validated estimate of the initial inventory in our withdrawal window. [US20240180467A1, Figs. 27, 36–37][10] [WO2022219578A1, claims 37 and 142–147][11]

Likewise, a user-started urinary bypass with pressure-based notification is documented in US10744298B1. A urinary pump with a user-accessible power switch and an alternative blockage-responsive power cutoff is described in the Iowa patent family. WO2025090837A1 describes passive pressure relief and separation of flow control and relief. These are meaningful alternatives even in the absence of evidence for our proposed post-withdrawal observation. A manual valve and inactive pump may still leave a shared blockage, adverse downstream head or residual powered energy. In a drainage bench study, dependent tubing loops generated backpressure that interfered with emptying. [US10744298B1, claims 1–4 and 10][12] [Iowa application][6] [Iowa grant][13] [WO2025090837A1, paras. 0152–0160][8] [Schwab et al.][9]

### 6. What could falsify the proposed advantage?

A future abstract comparison would hide the actual starting inventory from the candidate inference rule. First lock the system boundary, admissible errors, passive-start criterion, permissible uncertainty response and scoring window. Preserve paired histories with equal observed receipts and source loss; add independent perturbations of start stock, downstream head, common-outlet occlusion, secondary inflow, retained actuator energy and return of power. Give the fixed-bound comparator the same error bounds and the same knowledge of operating state. Include a configuration-specific static bound and an always-unknown rule. A label can only be scored against independently known source-to-collector provenance and energy state.

The primary safety-related **inference** error would be affirming passive transfer when either fresh transfer or passivity is false. Count true affirmations and unknowns separately within each condition, with equal false-affirmation constraints. A topology-specific constant bound that equals the more elaborate estimator on this comparison would remove the case for the estimator. A credible example of a false affirmation inside its declared assumptions would defeat the rule as specified. A useful conditional claim would require improved coverage with information actually available at withdrawal and preservation of containment when requested. False affirmations involving hidden inflow or energy in the present proposal are reasons to narrow the claim or abstain. No such follow-on study was run.

### 7. Organ-function support and embodied AI

A system that can report uncertainty about its own physical action could support a person whose native organ supplies insufficient work. This is one way to frame the longer ambition of coupling AI to embodied control to extend human capabilities. A future adaptive estimator would have to add information beyond a fixed inventory bound and remain unable to reinstate withdrawn permission. The finite comparison used neither AI inference nor a physical actuator.

Restoring a specific function, extending healthspan and extending total lifespan require different endpoints. A transient source-to-collector transfer is evidence about a fluid path. It cannot establish lasting independence, additional years in good health or longer survival. The aspiration to explore biological lifespan limits does not alter what the evidence here can support.

### Conclusion and evidence statement

The first direction worth pursuing is a modest measurement question: can information available at the instant of withdrawal distinguish passive transfer from release of stored liquid more often than an existing, conservative bound? Answering “unknown” is sometimes the only defensible result. A simpler passive route may suffice even when that ambiguity is resolved. This paper contains a conceptual comparison, a conservation argument and a finite bookkeeping exercise. It introduces no human or animal data, physical experiments, prototype, hydraulic simulation, validated diagnostic rule or clinical recommendation.

### References

1. European Association of Urology. Management of non-neurogenic male lower urinary tract symptoms. Diagnostic evaluation. [Guideline][1]
2. Chen TY-H et al. Multi-centre study of intraurethral valve-pump catheter in women with a hypocontractile or acontractile bladder. *European Urology*. 2005. [Primary study][2]
3. Saltzer JH, Reed DP, Clark DD. End-to-end arguments in system design. *ACM Transactions on Computer Systems*. 1984. [Authors' paper][3]
4. Kramer GC et al. Inaccuracy of urine output measurements due to urinary retention in catheterized patients in the burn ICU. *Journal of Burn Care & Research*. 2017;38:e409–e417. [Primary study][4]
5. Patient-controlled drug administration device. US5906597A, 1999. Claims 7 and 14 and controlled-bolus description. [Specification][5]
6. Bladder health monitoring systems and related methods and devices. US20200093412A1, 2020. Fig. 3B and description of pump 30. [Application][6]
7. A randomized cross-over study comparing the use of a catheter valve and a leg-bag in urethrally catheterized male patients. *British Journal of Urology*. 1997. [Primary study][7]
8. Bodily fluid management system. WO2025090837A1, 2025. [Application][8]
9. Schwab WK et al. Foley drainage tubing configuration affects bladder pressure: a bench model study. *Urologic Nursing*. 2014;34:33–37. [Primary study][9]
10. Measuring urine production and other urine-related parameters. US20240180467A1, 2024. [Application][10]
11. Measuring urine production and other urine-related parameters. WO2022219578A1, 2022. [International publication][11]
12. User-controlled urination management system. US10744298B1, 2020. [Patent][12]
13. Bladder health monitoring systems and related methods and devices. US11553865B2, 2023. Same application family as reference 6. [Patent][13]

[1]: https://uroweb.org/guidelines/management-of-non-neurogenic-male-luts/chapter/diagnostic-evaluation
[2]: https://pubmed.ncbi.nlm.nih.gov/15964124/
[3]: https://web.mit.edu/saltzer/www/publications/endtoend/endtoend.pdf
[4]: https://academic.oup.com/jbcr/article/38/1/e409/4568956
[5]: https://patents.google.com/patent/US5906597A/en
[6]: https://patents.google.com/patent/US20200093412A1/en
[7]: https://pubmed.ncbi.nlm.nih.gov/9043506/
[8]: https://patents.google.com/patent/WO2025090837A1/en
[9]: https://pubmed.ncbi.nlm.nih.gov/24716379/
[10]: https://patents.google.com/patent/US20240180467A1/en
[11]: https://patents.google.com/patent/WO2022219578A1/en#claims
[12]: https://patents.google.com/patent/US10744298B1/en#claims
[13]: https://patents.google.com/patent/US11553865B2/en

## Appendix A. Reproduction of the abstract enumeration

Run with Python 3. No dependencies, device controls, or physical parameters are involved.

```python
"""Enumerate abstract source/line/collector histories. No physical units or device model."""
from dataclasses import dataclass


@dataclass(frozen=True)
class History:
    initial_line_stock: int
    source_to_line: int
    old_stock_to_collector: int
    new_stock_to_collector: int

    @property
    def receipt(self):
        return self.old_stock_to_collector + self.new_stock_to_collector


def histories():
    for stock in range(3):
        for transferred in range(3):
            for old_received in range(stock + 1):
                for new_received in range(transferred + 1):
                    yield History(stock, transferred, old_received, new_received)


def positive_receipt(h):
    return h.receipt > 0


def matched_endpoints(h):
    return h.receipt > 0 and h.receipt == h.source_to_line


def class_upper_bound(h):
    return h.receipt > 2


def state_upper_bound(h):
    return h.receipt > h.initial_line_stock


def state_bound_and_source_loss(h):
    return state_upper_bound(h) and h.source_to_line > 0


def main():
    cases = list(histories())
    for h in cases:
        assert h.initial_line_stock + h.source_to_line >= h.receipt
        assert max(0, h.receipt - h.initial_line_stock) <= h.new_stock_to_collector

    old_only = History(1, 1, 1, 0)
    new_only = History(1, 1, 0, 1)
    assert (old_only.receipt, old_only.source_to_line) == (new_only.receipt, new_only.source_to_line)
    assert old_only.new_stock_to_collector != new_only.new_stock_to_collector
    assert all(state_upper_bound(h) == state_bound_and_source_loss(h) for h in cases)

    rules = (positive_receipt, matched_endpoints, class_upper_bound, state_upper_bound,
             state_bound_and_source_loss)
    print("rule | true affirmations | false affirmations | missed positives | true nonaffirmations")
    for rule in rules:
        counts = [0, 0, 0, 0]
        for h in cases:
            truth = h.new_stock_to_collector > 0
            affirmed = rule(h)
            category = {(True, True): 0, (True, False): 1, (False, True): 2, (False, False): 3}
            counts[category[affirmed, truth]] += 1
        print(rule.__name__, *counts, sep=" | ")

    print("histories:", len(cases), "true positives in ground truth:",
          sum(h.new_stock_to_collector > 0 for h in cases))
    print("A nonaffirmation means unknown, not a finding of no transfer.")


if __name__ == "__main__":
    main()
```

## 附录 B｜公开专利文献对照

**项目署名：AnimaFoundry。** 本附录是本轮公开专利文献对照，不是专利申请或代理师意见，不主张已取得权利。本轮未发现足以起草新装置权利要求的差异。

## 1　创意的来源与筛选

前期概念包括主动旁路、蠕动泵、人工开启与局部物理保护。以下三个研究候选源于 AI 协作下的反例探索；既有技术和跨领域原则按原始来源列出。

|候选与出处|相对前期概念新增的问题|最强对照、可反驳预测与去留|
|---|---|---|
|A．把“仍能排”改成有时间边界的观测结论。起点是泵停后收集端仍有液体到达；借鉴端到端确认，怀疑它只是旧存液。|怎样知道在**撤回以后的这一段时间**，确有液体从指定来源走到了指定终点，而且没有动用剩余主动能量？|用旧存量的保守上界作基线。只有用当时可独立取得的信息，在同样不误报的条件下能多确认真转移，才保留额外估计。把本轮已知准确初值换成未校准读数，结论可立即失效。**留作研究首项。** [Kramer 等原始研究](https://academic.oup.com/jbcr/article/38/1/e409/4568956) · [端到端原则原文](https://web.mit.edu/saltzer/www/publications/endtoend/endtoend.pdf)|
|B．让一次许可只对应有限的额外做功，失控主控不能自行续领。起点是压力正常的错误驱动可能持续很久，灵感来自一次给付和补给权限分开。|即使没有触发压力异常，旧许可还能造成多少额外主动做功？这是限定故障后果，与单纯检测压力不同。|输注装置早有单次定量和补给限额，尿液泵早有直接切断电源。有限体积并不自动限制做功；允许额度未用完也不等于撤回立即生效。如果旧的电平可以反复续领，累计量失去上界。**淘汰为本轮装置方向**，限额仍可作强基线。 [US5906597A，权7、14](https://patents.google.com/patent/US5906597A/en#claims) · [US11553865B2](https://patents.google.com/patent/US11553865B2/en)|
|C．将“停止做功”和“是否继续排液”作为两个不同的用户意图。起点是同一个停止动作可以对应“保持被动排液”和“希望暂时保持储存”两种互斥要求。|如果许可撤回不交给主控最终裁判，主控以外的通路在退出后应服务于哪一个请求？局部压力本身不能回答。|比较独立电源开关加普通手动阀；对同一压力、两种明确请求，分别看做功及流路状态。既有直接控制若可表达同样含义，新增意图层无器械差异。使用者无法区分两个请求或泄压与储存冲突未解决，也应放弃默认自动选择。**保留需求，淘汰为独立器械发明。** [1997年导管阀交叉研究](https://pubmed.ncbi.nlm.nih.gov/9043506/) · [WO2025090837A1，图13、15](https://patents.google.com/patent/WO2025090837A1/en)|

**更简单的对照。** 无泵的被动通路加人工控流，在有足够压差时已可支持排液及储存选择。比较主动模块必须保持来源、终点、初始存量、压差和时间窗一致。关泵后把管子夹死的对照会人为放大泵的好处。无足够压差、共同入口堵塞或下游背压过高，都可能使无泵方案不能排出；它依然必须参加比较。[Schwab 等台架研究](https://pubmed.ncbi.nlm.nih.gov/24716379/) · [EAU诊断指南](https://uroweb.org/guidelines/management-of-non-neurogenic-male-luts/chapter/diagnostic-evaluation)

## 2　分析对象与结论适用范围

**对象。** 在给定撤回时点、指定来源、指定收集终点及其间存量边界的前提下，界定“观察窗内至少有一部分来源液到达终点”的充分条件。“新液”仅指在本时间窗穿过来源边界的部分。它可能早已存在于来源腔内。

**可主张为本轮研究结果的范围。** 对单一来源、无其他未知输入、具有可信初始存量上界 U 的系统，收集端增量 D 超过 U 时，至少 D−U 的接收量无法由窗前管内存液解释。若有可界定的其他输入，用它们的上界继续扣除；收集读数有误差则用其下界。只有主动能量和残余执行器做功被独立排除，才可再称这段为被动转移。供电状态变化、终点改变后，原观察窗的结论不能沿用。接受“未知”的规则只解决证据如何表述，不产生新的可排液路线。

**具体反例。** 初始管内一单位、来源减少一单位、终点收到一单位。第一种历史是旧液排出，新液暂留；第二种历史是新液到达终点，旧液留在滞留区。三个测量值完全相同。即使窗末总库存也相同，来源身份仍然不同。另一个反例是误把旧存量一单位当作零：全是旧液也会被判为有新液。若引入泵的残余储能，能证明来源转移也仍不能证明驱动是被动的。

**不能据此声称。** 未披露怎样在真实系统中可靠获得更紧的初值上界、怎样在主控故障下独立确认主动做功终止，以及怎样排除旁支来源或共享堵点。没有新实验观察、具体设备结构、新增临床效益或人体用途参数。原稿中的装置候选未因此获得额外实施支持。

## 3　逐要素对照与差异处置

|当前要素|最接近的一手披露与定位|已明确覆盖|本轮可能差异及审查意见|
|---|---|---|---|
|1．主动绕过出口障碍，由人启动|US10744298B1，2020-08-18，权1、2、4、10。[全文](https://patents.google.com/patent/US10744298B1/en#claims)|患者启动泵、梗阻远端出口、压力与充盈提示；权4含定向止回。|不给“人工许可”本身划新范围。本轮分析的是撤回后果。|
|2．独立于错误主控的撤回及动力边界|US20200093412A1，2020-03-26，同族授权US11553865B2，2023-01-17；两文本均见图3B相关泵30及说明书的 *power switch* 段。[A1](https://patents.google.com/patent/US20200093412A1/en) · [B2](https://patents.google.com/patent/US11553865B2/en)|人工开关及阻流时断开泵供电的备选。两版本只计一份技术脉络。|尚无有别于普通直接断电方式的独立许可边界；误驱动持续、残余储能、复电重启必须分别判。|
|3．恢复泵段通路，或提供条件旁路|US20240180467A1，2024-06-06，图36A/B及37；早期同族WO2022219578A1，2022-10-20，权37、142–147。[美国文本](https://patents.google.com/patent/US20240180467A1/en) · [国际公开权项](https://patents.google.com/patent/WO2022219578A1/en#claims)|图36为局部积压触发松夹；图37为压力开旁路，可有独立收集端。国际公开权143–146详细限定机械释放分支。|转子已停后出现的升压与持续误驱动时的正常压力不同。不同支路仍受分叉前堵塞影响。机械释放不作发明点。|
|4．观察流路状态并做量差判断|同一US20240180467A1，图27的吸力解除判别，图32步骤202、206对储液段的响应及预期流量作检查。[图27与32](https://patents.google.com/patent/US20240180467A1/en)|已披露比较回推量与储液段新增量、用实际与预期的储液段响应提示阻塞。不能把“多测一点再相减”主张为新算法。|本轮终点量是撤回后新来源液到达指定终点的下界。单纯换时间窗和指标不足以支持新权项。|
|5．用管内容量上界排除旧液造成的假象|Kramer 等，2017，Methods 的 *Surge Volume*，图4。研究还使用流量／时序判据。[原始论文](https://academic.oup.com/jbcr/article/38/1/e409/4568956)|已用最大管路滞留量排除仅由管内液体流出解释的突增。|本轮在“已撤回、来源／终点定义明确”的场景对保守上界与状态相关上界作形式比较。能获得可信而更紧的上界仍未披露。|
|6．主动关断后允许或抑制被动流|WO2025090837A1，2025-05-01，[0152]–[0154]、[0160]图13A/B、[0167]图15A/B、[0171]；另有1997年导管阀与集尿袋随机交叉比较。[专利说明](https://patents.google.com/patent/WO2025090837A1/en) · [人体研究](https://pubmed.ncbi.nlm.nih.gov/9043506/)|泄压与主管腔控制可分开；人工阀与被动收集也有公开比较。|两种停机意图和“未知”是可检验的需求区别；未给出优于独立开关与手动阀的结构。|
|7．每次许可限制额外作用|US5906597A，1999-05-25，权7、14及单次定量、补给的说明段。US5244461A，1993-09-14，权1、2。[定量先例](https://patents.google.com/patent/US5906597A/en#claims) · [断传动先例](https://patents.google.com/patent/US5244461A/en#claims)|相邻领域的人工单次定量和直接脱开机械传动均有先例。|单次容量或时间上限不等于外部作功总量有界，且没有本案的新授权／隔离结构。只作对照。|
|8．在报出被动转移前同时限定能量、存量与观察窗|上列2、4、5，另参照Saltzer等的端到端验证原则。[原论文](https://web.mit.edu/saltzer/www/publications/endtoend/endtoend.pdf)|组成原理均有出处。Kramer的基线已足以给出保守下界。|本轮未找到据此可主张的具体技术手段。没有单篇逐字写出整句，也不能据此主张创造性。|

## 4　专利文献复核结论与重新开启条件

针对装置，最容易落入现有技术的是人工切泵、机械松夹、被动旁路和单次限额。针对判定方法，最强的反证是 Kramer 已用库存上界处理同类假象，Fize 亦公开了量差推断。将用户用途改为 BPH、加入 AI、换个观察窗或把“未知”设为状态，都没有交代新的技术手段。本轮只复核有关公开文献的披露；各国的有效权利范围、同族全部审查历史及自由实施未作结论。[中国专利法第22、26条](https://www.cnipa.gov.cn/art/2020/11/23/art_524_171347.html) · [USPTO可实施性审查](https://www.uspto.gov/web/offices/pac/mpep/s2164.html)

**暂不拟独立或从属权利要求。** 只有出现下列事实才重启专利复核：有人类贡献记录的具体构型能在指定故障中独立确认做功终止，或可靠取得更紧的起始存量上界；明确它与已知方法在同一条件下的作用差异、共同原因和失败范围；补足可实施的说明书支持；按该结构重做新颖性及组合评价。患者操作、植入或制造方法不在本轮披露范围。

**证据状态。** 36 个历史是抽象记账枚举，不是新器械、台架或临床性能证据。没有起草新权利要求，也没有递交专利。