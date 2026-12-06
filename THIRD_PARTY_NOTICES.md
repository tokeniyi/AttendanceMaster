# Third-party notices and asset provenance

This inventory records licence metadata found in the committed `package-lock.json` and the upstream project notices checked during the dependency-stability work. It is not a legal opinion or a substitute for checking the licence terms applicable to the exact deployment and distribution model.

## Packages present in the current lockfile

### sharp

- `sharp@0.35.6` declares `Apache-2.0`.
- Its platform package `@img/sharp-libvips-linux-x64@1.3.5` declares `LGPL-3.0-or-later`.
- The sharp maintainer distinguishes the sharp module's Apache-2.0 licence from the prebuilt libvips shared library's LGPLv3 licence.
- Upstream references:
  - https://github.com/lovell/sharp
  - https://github.com/lovell/sharp-libvips
  - https://github.com/lovell/sharp-libvips/issues/246

The app's deployment/distribution process should retain the applicable third-party licence notices for the native binaries it actually ships or distributes.

### caniuse-lite

- Current locked version: `1.0.30001792`.
- Declared licence: `CC-BY-4.0`.
- The upstream package metadata identifies Ben Briggs as the author.
- Upstream references:
  - https://github.com/browserslist/caniuse-lite
  - https://github.com/browserslist/caniuse-lite/blob/main/LICENSE

Where this dataset is redistributed, retain the attribution and licence reference required by CC-BY-4.0.

### Tesseract.js packages

- `tesseract.js@5.1.1`: `Apache-2.0`.
- `tesseract.js-core@5.1.1`: `Apache-2.0`.
- Upstream references:
  - https://github.com/naptha/tesseract.js
  - https://github.com/tesseract-ocr/tesseract

## Locally hosted OCR assets and provenance

These four files are tracked under `public/tesseract/`. SHA-256 values below were calculated from the exact bytes in this branch. The two core JavaScript/WASM bundles were byte-for-byte matched to the corresponding files in the upstream `naptha/tesseract.js-core` `v5.1.1` tag, and the English model was byte-for-byte matched to `naptha/tessdata`'s `4.0.0_best_int` file on `gh-pages`, using Git blob SHA-1 values.

| Asset | Upstream release / model | Source | SHA-256 |
|---|---|---|---|
| `worker.min.js` | Tesseract.js `5.1.1` | [npm package artifact](https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js) | `b05848173d0e83e2feac6a3d30ace310fd4f375937a925e75b6a7a2ec9d7dd90` |
| `tesseract-core-lstm.wasm.js` | tesseract.js-core `5.1.1` | [npm package artifact](https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1/tesseract-core-lstm.wasm.js) | `2381dc912e9f1ca4299273d77f4223330f787fb74c4b40f5d79fee15a222573b` |
| `tesseract-core-simd-lstm.wasm.js` | tesseract.js-core `5.1.1` | [npm package artifact](https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.1/tesseract-core-simd-lstm.wasm.js) | `f9f3db8648121831ff48e82a6e822724cdb2f3048773756d55b3c72acaacf193` |
| `lang/eng.traineddata.gz` | `@tesseract.js-data/eng@1.0.0`, `4.0.0_best_int` (English LSTM model) | [npm package artifact](https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng@1.0.0/4.0.0_best_int/eng.traineddata.gz) | `f1589726b57bce117438a8a3f2147f023ca7f544614c3d67e28c3d5fd2b5fe94` |

The worker package's companion notice file is restored as `public/tesseract/worker.min.js.LICENSE.txt`; it is shipped beside the pinned worker artifact. Tesseract.js and tesseract.js-core are Apache-2.0. The English model is the `tessdata_best_int` 4.0.0 data distributed by `@tesseract.js-data/eng` 1.0.0 (the npm data package is MIT; the upstream model data is Apache-2.0). See the linked package artifacts and upstream repositories for their licence texts:

- https://github.com/naptha/tesseract.js
- https://github.com/naptha/tesseract.js-core
- https://github.com/naptha/tessdata

## Items from the earlier SCA report not found in the current lockfile

The current lockfile contains no `busboy` or `streamsearch` package entries. They are therefore not recorded as current dependencies in this branch's lockfile.

## Repository-level licence

No root `LICENSE` file was present when this inventory was prepared. The project owner must decide whether the application source is intended to be open source and, if so, which licence to apply. No project licence has been invented or added as part of dependency remediation.
