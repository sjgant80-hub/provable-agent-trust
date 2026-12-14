**Live: https://sjgant80-hub.github.io/provable-agent-trust/**

# Provable Agent Trust

Five live, gated products that record an AI agent, prove who it is and what it may do, honour data rights, survive a
supplier failing, and let outsiders audit it, with every failure and limit left on the page.

| Stage | Product | Live page |
| --- | --- | --- |
| 1 · Record | AI Black Box | https://sjgant80-hub.github.io/ai-black-box/ |
| 2 · Identity | AI Sovereign Identity | https://sjgant80-hub.github.io/ai-sovereign-identity/ |
| 3 · Data rights | AI Data Rights (`git-revert-for-ai`) | https://sjgant80-hub.github.io/git-revert-for-ai/ |
| 4 · Continuity | AI Continuity Engine | https://sjgant80-hub.github.io/ai-continuity-engine/ |
| 5 · Audit | AI Public Interest Auditor | https://sjgant80-hub.github.io/ai-public-interest-auditor/ |

This repository is the **suite page** over them. It adds no claim of its own about any product: each product carries
its own sealed claims and its own mutation gate. What this repository computes, and therefore gates, is small and pure
(`src/suite.mjs`): the registry of the five, a recommender that names which products a buyer's worries need, a carrier
that moves each product's stated limits along with it, a coverage map of the five stages, a drift check that reads a
live product page and says whether the figure and red this page quotes are still there, and an estimator that works
from the buyer's own figures. Its own five claims are in [CLAIMS.md](CLAIMS.md).

**Honest limits** (the page carries all 22 of the products' own, and more): the five are separate products that do not
yet pass records to each other; every sealed run in all five uses invented data and none has had an independent review;
the AI Black Box root-cause claim (B5) failed and stays red; the AI Data Rights erasure claim (E1) is built and sealed
but not run; with every cloud provider gone the Continuity Engine's local fallback serves all 24 tasks but 15 of 24 are
worse; the Auditor's data is wholly invented. The buyer walkthrough on the page is simulated.

```
node --test test/*.test.mjs     # the tests, the page build, the house standard
node scripts/make-page.mjs      # build index.html from page/ and the kernels
node scripts/seal.mjs --check   # nothing sealed has changed
node scripts/run.mjs --check    # the run, made again from the code alone, is the committed run
node scripts/gates.mjs --record # the committed mutation-gate record lists every gated file, each CLEAN
node scripts/walk.mjs --links   # the simulated buyer walkthrough, and every link on the page
```

<details><summary>How it is built</summary>

Built from [the house standard](https://github.com/sjgant80-hub/house-standard): a crystal hero, receipts, a stack,
a glass that runs on your device, and limits one click away. Claims are registered in [CLAIMS.md](CLAIMS.md) before
the run, a seal freezes everything that can change a result, every kernel is mutation-gated (witness v0.7, in CI), and
the page re-derives every number in your browser.

</details>

MIT licence (holder Simon Gant). Built by Kar. Supplied by [AI Native Solutions](https://www.ai-nativesolutions.com).

Powered by the Konomi architecture, created by Thomas Frumkin.
