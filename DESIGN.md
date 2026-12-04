# Scout design direction

Product: A browser-based monitor for unusual Amazon price drops.
Character: Quiet, observant, exact.
World: A late-night market watch, where the important information is the change in price.
Moments: Real product imagery and the current price against its reference.
Signature: The scan status and timestamps act like a discreet watch indicator.

## Concepts

| Territory | Idea and anchor | Signature | Originality / fit / feasibility / portability |
| --- | --- | --- | --- |
| Process | A watch desk groups the scan, saved searches and current leads into a clear working surface. The anchor is the one-minute scan. | A restrained status line follows the actual scan state. | 4 / 5 / 5 / 2 |
| Material | A retailer price ticket gives each product a compact entry with a price and visible comparison. The anchor is the changed price. | The current price aligns with its crossed-out reference. | 3 / 5 / 5 / 3 |
| Formal | A catalogue index places all products on precise ruled rows. The anchor is the search result list. | Rows respond to focus with a soft surface change. | 3 / 4 / 5 / 3 |

Choice: watch desk, with the price-ticket comparison borrowed for individual results. The purpose remains obvious without inventing deals or data.

Idea: A quiet watch desk for finding unusually low prices.
Metaphor: A price monitor running in the background while someone watches.
Signature: Real scan state and last check time sit in a single, understated status line.
Emotion: Calm attention.
Motion verb: Settle; short fades and small changes in position only when a state changes.
Screenshot: A dark, spacious monitor with a live scan strip and actual product prices.

Palette: ground #090909, surface #111111, raised #171717, line #2a2a2a, primary #f0f0ed, muted #999b98, accent #b8c7bb. The accent signals state rather than decorating chrome.
Type: system sans for content and controls; system monospace for time and figures. Local fallbacks keep the file standalone and legible.
Grid: 12-column desktop container, two content columns (results and settings), 24 px gutters; phone is a single column in reading order.
Shape: 10 px control corners and 14 px panels.
Motion: One short entrance; restrained 160-200ms state changes. Native scrolling. No Three.js; spatial effects do not help a price monitor. The page is intentionally still at rest.
Assets: Live Amazon result photos only, never fabricated proof or copied reference imagery.
Genericness test: Removed neon green, generic feature cards and oversized marketing headline; the primary visual is actual product results and their comparison prices.

Composition:
```
wordmark                        scan state     alerts
headline + explanation          check now
potential | products | last check | interval
results + filter                 settings
product entries                  status + search terms
footer
```

Inspiration is limited to the reference's dark tone, compact grouping and low-contrast borders; layout, copy and interface are specific to Scout. No smooth-scroll engine is needed for this utility.

Unslop methodology by Damir Sokolovsky, CC BY 4.0, https://heydamir.design/unslop
