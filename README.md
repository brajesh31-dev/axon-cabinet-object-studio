# Axon Cabinet Object Studio

![Original graphical projection study](site/art/hero.svg)

An independently authored fictional object research office, with three original vector specimens and a working axonometric geometry instrument. It is not a product catalogue of manufactured objects, construction guide or engineering specification.

## Index
- [Studio & instrument](site/index.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing](docs/TESTING.md)
- [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md)

## Instrument contract

| Control | Bound | Actual output |
|---|---|---|
| Width, depth | 20–120 each | Independent local axes |
| Height | 20–100 | Vertical displacement |
| Quarter turn | 0, 90, 180, 270° | Rotates local corner coordinates and visible sides |
| Top plane separation | 0–40 | Independent detached visual top plane |

All dimensions are toy graphic units, not measured quantities. Every projected vertex follows an explicit linear model. The two camera-facing side faces follow the rotated outward normals, retaining original side identity. The top is not a photograph; it is a real SVG polygon. The optional separated plane uses the same width/depth and a different Z coordinate. Its vertical guide marks are illustrative, not assembly instructions. The selected corner marker and receipt track its actual SVG coordinates.

```text
 width/depth/height/turn/lift draft
               |
         normalize / apply
               |
    four centered corners × three Z planes
               |
       exact quarter turn rotation
               |
    linear projection + visible normals
       |                      |
    SVG faces          dimensions & receipt
       |                      |
       +---- undo or native reset
```

Apply commits bounded normalized controls; identical settings are a no-op. Undo stores 32 actual applied states, restores all controls and clamps the inspected corner when a separated plane disappears. Reset restores the opening specimen. Pedestal, Plinth and Folio are authored fictional presets and genuine transactions. A plain-text dimension receipt includes local volume, orientation and screen bounds. No collision, structural, manufacturing or material simulation is claimed.

Use Node 24: `npm test`. A static server must deliver the local ES modules with JavaScript MIME type. No runtime libraries, external assets, storage, audio or service calls. The prepared hosted browser fixture uses pinned test-only Playwright and existing Chrome.

Verification at candidate preparation: 2,500 independent rotation/projection parameter combinations and transaction assertions. The first hosted browser run found a responsive overflow; flexible grid tracks and wrapping were corrected without masking overflow or weakening its test. The [corrected hosted browser and Pages deployment](https://github.com/brajesh31-dev/axon-cabinet-object-studio/actions/runs/52453438575) and [CodeQL](https://github.com/brajesh31-dev/axon-cabinet-object-studio/actions/runs/52453438566) passed on 29 December 2026. The [live workbench](https://brajesh31-dev.github.io/axon-cabinet-object-studio/) was independently exercised with native dimension and rotation inputs, visible cap and guides, exact vertex marker, Undo, preset and Reset. See the [verification record](docs/TESTING.md). This is a source preview, not a separate license, release or registry availability claim.

## Code scanning coverage clarification

The final earlier [CodeQL run](https://github.com/brajesh31-dev/axon-cabinet-object-studio/actions/runs/52453886647) completed, but its JavaScript extraction log reported 1 of 1 files scanned while the source tree held four JavaScript files. The earlier result therefore does not establish whole-source coverage. The documented [CodeQL 2.24 extractor setting](https://codeql.github.com/docs/codeql-overview/codeql-changelog/codeql-cli-2.24.0/) and formatting-only source/test changes request analysis of all JavaScript files without altering model behavior or weakening tests. The expanded scan was subsequently verified on 29 December 2026: [CodeQL run 52464249428](https://github.com/brajesh31-dev/axon-cabinet-object-studio/actions/runs/52464249428) passed at `678306aa551156c25f6ff67ec5ab58e5170ec3c1`. Its actual log reported 4 of 4 JavaScript files and 2 of 2 Actions files scanned and uploaded. [Pages and browser run 52464249443](https://github.com/brajesh31-dev/axon-cabinet-object-studio/actions/runs/52464249443) also passed, retaining the overflow regression. The GitHub code-scanning list showed zero open alerts; this is point-in-time evidence, not a perfect-security guarantee.
