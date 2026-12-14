# Provable Agent Trust: the claims, registered before the sealed run

This file is committed, with the seal (`SEAL.json`), before the run is made. The verdicts are worked out by
`src/claims.mjs` from the recorded run (`data/run.json`), and the bars in that file are the bars below. A claim that
fails stays on the page, failed, in red. No bar is moved after the run.

## What this build is, and is not

It is a **suite page** over five products that each stand alone on their own live page and carry their own sealed
claims and their own mutation gate. This build **adds no claim of its own about any of them.** The figures it quotes
(gate counts, claim verdicts, limits) are copied from each product's own live page on 14 December 2026, and the page
carries a button that reads the five live pages again and says whether each quoted figure and limit is still there.

What it does compute, and therefore gates, is small and pure: the registry of the five (`src/suite.mjs`), the
recommender that names which products a buyer's worries need, the carrier that moves each product's stated limits
along with it, the coverage map of the five pipeline stages, the drift check, and the buyer's own-numbers estimator.

## The claims

**S1 · The registry is whole.** All five products are present in pipeline order (record, identity, data rights,
continuity, audit), each with a live page on `sjgant80-hub.github.io`, a gate with every planted bug killed, at least
one claim and at least one stated limit.

**S2 · The right products are named.** For every one of the 31 ways to tick the five worries, the recommender names
exactly the products those worries need, in pipeline order, no more and no fewer.

**S3 · Every red travels with its product.** For every combination, the limits carried equal the sum of the stated
limits of the products named, none dropped; the full suite carries all of them.

**S4 · Gaps are named, not hidden.** Covered stages plus open stages always make five; ticking nothing leaves all five
open and names no product; every combination reports its open stages.

**S5 · It never throws.** Zero throws in six functions hit with 3000 rounds of garbage each (18,000 calls): wrong
types, symbols, bigints, prototype names, huge numbers.

## What is not claimed

- That the five products work together as one runtime. They are separate repositories with separate code. They share
  habits (SHA-256, hash-chained ledgers, claims sealed before the run, a mutation gate, runs CI makes again) but they do
  not yet pass records to each other. Joining them is integration work, scoped on the page, not shipped.
- That any product's own claims are true because this page says so. Read each product's page and re-run it.
- Any saving, price, support term, or compliance status. The estimator uses the buyer's own figures; price, SLA and
  data-processing terms are the supplier's to agree; no regulator has approved any of these products.
- That the buyer walkthrough on the page is real buyers. It is simulated readers, and is labelled so.
