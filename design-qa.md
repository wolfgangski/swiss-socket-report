# Design QA

- source visual truth path: `public/assets/design-reference.png`
- implementation screenshot path: `qa-desktop.png`
- mobile screenshot path: `qa-mobile.png`
- combined comparison evidence: `qa-comparison.png`
- viewport: desktop 1440 × 1024; mobile 390 × 844
- state: report overview; all socket types visible; gallery unfiltered

**Full-view comparison evidence**

The implementation preserves the selected Swiss Evidence Grid direction: fixed black chapter rail, red square mark, asymmetric text/photo hero, off-white paper surface, black/red type hierarchy, hard grid rules, documentary photography, and the three-part evidence metric strip. The implementation intentionally replaces concept-only claims and invented percentages with the corrected MD findings.

**Focused region comparison evidence**

- Hero: source and implementation use the same 48/52 text-to-image split, hard-edged grid, large condensed-looking Chinese display treatment, red evidence marker, and CHF 199 bridge-product image.
- Standard cards: real local photos are used for every type; no placeholders, CSS drawings, or synthetic socket illustrations remain.
- Mobile: 390 × 844 capture confirms a readable display title, functional header, two-column action row, correctly cropped evidence image, and an operational slide-in chapter menu.

**Findings**

- No actionable P0/P1/P2 findings remain.
- Interactions verified: socket filtering returns the expected two three-phase T-series cards; hero lightbox opens and closes; mobile chapter menu opens and closes; navigation returns to overview.
- All inspected images load with non-zero natural dimensions.

**Required fidelity surfaces**

- Fonts and typography: Noto Sans SC / IBM Plex Sans pairing matches the Swiss editorial intent; display hierarchy, line-height, and mobile wrapping are readable.
- Spacing and layout rhythm: fixed rail, 48/52 hero, three-part metric strip, hard section rules, and dense evidence grids match the reference structure.
- Colors and tokens: off-white, black, signal red, muted gray, restrained blue/yellow semantic accents are consistently tokenized.
- Image quality and asset fidelity: all visible evidence is sourced from local field photography and resized for web delivery; crops preserve labels and products.
- Copy and content: implementation follows the revised report, including T12/T15 corrections, sample limitations, and compliance boundary.

**Patches made since the previous QA pass**

- Restored and optimized all missing local JPG assets after the first preview exposed broken images.
- Re-captured desktop and mobile states after returning scroll position to the overview.
- Added Chinese document language, report title, and description metadata.
- Removed reader-facing process language such as “初稿” and “修订版”.
- Added Haus/Wohnung Chinese definitions and expanded all 11 interview records.
- Added the electrician evidence module covering wiring complexity, RCBO cost, and the 4.5kW sauna case.
- Added a Chinese explainer for the BAUHAUS socket education sign.
- Rechecked 1440 × 1024 and 390 × 844 layouts: no horizontal overflow and no broken images.
- Added the T23 microscope procurement case, including the > CHF 1,000 electrical retrofit quote and CHF 199 retail distribution-box outcome.
- Added the 0/4 tester-recruitment result and the four observed adoption barriers.
- Audited all 48 available static images and added the 21/8/8/11 asset coverage summary plus two additional T-series price photographs.
- Added the recorded CHF 399 balcony-PV/microinverter observation, explicitly noting that the corresponding static originals still need to be supplied.

**Follow-up polish**

- [P3] A self-hosted Chinese typeface could remove the current Google Fonts network dependency for fully offline use.

final result: passed
