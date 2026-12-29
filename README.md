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

Use Node 24 and `npm test`. Serve the `site/` directory with ordinary ES module MIME types and project-relative routes. Test-only Playwright is pinned in the Pages workflow; no runtime library or remote assets. Model oracle checks 26,136 complete input settings × 2 methods × 3 swatches × 3 channels, exact transfer round trips and transactions. Browser gate checks eight actual width/motion combinations before official Pages deployment. CodeQL separately scans JavaScript/TypeScript and Actions. Candidate in-memory model verification passed; hosted and direct live checks are pending until observed.

No account, data upload, external API, real client, order, package, release or license grant is asserted. See provenance in the design and model documentation.
