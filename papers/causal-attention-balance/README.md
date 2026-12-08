# When Can Causal Attention Be Exactly Balanced Without Moving Its Input?

*Parity, redistribution and locality on Cartesian process grids*

Anonymous English research preprint published by AnimaFoundry on 8 December 2026. Version 1.0. This is a preprint awaiting peer review.

[Read the paper online](manuscript.md) · [PDF](manuscript.pdf) · [Offline HTML](manuscript.html) · [Bibliography (BibTeX)](references.bib) · [Reproducible research artifact](research-artifact.zip)

The paper proves when equal contiguous input chunks can stay on their original processes while exactly balancing causal attention on a static query-by-key grid. It also gives the minimum number of moved rows needed for mirror symmetry and an example where imposing symmetry sends half the sequence unnecessarily.

In an eight-process CPU test at 256 tokens, two layouts executed the same 34,816 pair positions per head. Folding reduced the busiest cell from 14,848 to 8,704. The three full-block timing series gave different speed rankings. The separate 64-rank mesh results are simulations.

The paper includes 12 numbered references. The artifact contains code, configurations, topology certificates, per-run numerical checks and raw timings. After extracting it, run `python -B run.py --verify` for an offline integrity check or `python -B run.py` for a full replay with the documented dependencies. See [the agent entry](llms.txt) for the evidence map.

Original text, figures and research code follow the repository's [CC0 1.0 dedication](../../LICENSE). Third-party literature, libraries and embedded fonts retain their own terms.
