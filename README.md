# Chroma Relay Studio

![Original Chroma Relay poster](site/art/cover.svg)

A fictional digital color-design practice: four original editorial studies and a functioning two-layer RGB source-over instrument. This is an independently designed static website, not a Framer clone, color-profile calibrator, professional printing service or physical pigment model.

## Explore the relay

- [Home](site/index.html) introduces the vocabulary of overlapping signals.
- [Studies](site/work.html) shows Signal Crush, Citron Orbit, Paper Pulse and Carbon Veil in original vector poster compositions.
- [Relay bench](site/bench.html) opens a real two-layer mathematical comparison, not a prerecorded animation or a CSS overlay demo.
- [Method](site/method.html) explains the assumptions and equations.
- [Privacy and limits](site/privacy.html) defines local-only behavior and fictional scope.
- [Model](docs/MODEL.md), [Art direction](docs/DESIGN.md), [Accessibility](docs/ACCESSIBILITY.md), [Verification](docs/TESTING.md), [Security](SECURITY.md), [Contributing](CONTRIBUTING.md), [Support](SUPPORT.md).

## The digital source-over instrument

The controls work in two synchronized views. Each has three real SVG fills: isolated A composited over the selected opaque backdrop, the overlap, and isolated B. The overlap is calculated twice using independent encoded-channel and linear-light pipelines; native selections and range inputs manipulate the draft until Apply. Undo restores exact previous applied settings; Reset returns to the opening preset.

| Setting | Values | Effect |
| --- | --- | --- |
| A and B | red, blue, citron, teal, carbon, chalk | independent original palette colors |
| A/B opacity | 0–100%, 10% steps | independent source alpha |
| Background | chalk, ink, paper | opaque destination |
| Top layer | A or B | true noncommuting color order |
| Reverse draft order | button | toggles top layer without updating applied receipt |
| Apply | button | one reversible state transaction |
| Undo / Reset | buttons | previous applied state / opening preset |

```text
palette selections + alpha + backdrop + top layer
                     ↓ Apply
               validated state
          ↙                         ↘
encoded bytes → normalized    normalized → decode sRGB
          ↓                         ↓
      source over               source over
          ↓                         ↓
       byte round                encode → byte round
          ↘                         ↙
       exact SVG fills, hex/RGB and coverage receipts
```

With A red, B blue, both 50% alpha on chalk and B on top, A/B/background weights are 25/50/25%, layer coverage 75%, encoded overlap #8040BF (128/64/191) and linear-light overlap #BC89E1 (188/137/225). Reverse then Apply: A/B weights 50/25/25%, encoded #BF4080 and linear #E189BC. This is a comparison of mathematical assumptions, not a claim about color accuracy across screens.

## Run and verify

Use Node 24 and `npm test`. Serve the `site/` directory with ordinary ES module MIME types and project-relative routes. Test-only Playwright is pinned in the Pages workflow; no runtime library or remote assets. Model oracle checks 26,136 complete input settings × 2 methods × 3 swatches × 3 channels, exact transfer round trips and transactions. Browser gate checks eight actual width/motion combinations before official Pages deployment. CodeQL separately scans JavaScript/TypeScript and Actions. Candidate in-memory model verification passed; observed hosted and live checks are recorded below.

No account, data upload, external API, real client, order, package, release or license grant is asserted. See provenance in the design and model documentation.

## Observed verification — 29 December 2026

[Live studio](https://brajesh31-dev.github.io/chroma-relay-studio/) · [Pages and responsive browser checks](https://github.com/brajesh31-dev/chroma-relay-studio/actions/runs/52470820893) · [CodeQL](https://github.com/brajesh31-dev/chroma-relay-studio/actions/runs/52470820891) passed at source commit `0a272f6ae68d82fefb195378dfff764ebbfd86db`. The actual CodeQL log reported 4 of 4 JavaScript files and 2 of 2 Actions files scanned with successful upload.

Independent live UI: default encoded overlap #8040BF (128/64/191) and linear #BC89E1 (188/137/225), weights25/50/25%, actual SVG overlap x92 width136 in both displays. Draft Reverse left both colors and history unchanged; Apply gave #BF4080/#E189BC and weights50/25/25. Selecting Teal/Citron over Ink and keyboard opacity A0/B100 followed by Apply gave both overlaps #FFE44B, isolated A #171620, coverage100% and weights0/100/0. Undo restored reversed default; Reset restored original default and disabled Undo. Actual Studies → Citron orbit initialized #6F648B/#AE9BB0, coverage82%, weights42/40/18. Both rendered swatches were checked through their computed RGB and actual geometry; the original editorial interface was visually inspected. Main only and zero open PRs/issues. All four security lists showed zero open alerts at inspection, a point-in-time result rather than a security guarantee.
