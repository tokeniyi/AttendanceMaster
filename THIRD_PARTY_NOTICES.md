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

## Locally hosted OCR assets that still need provenance records

The following files are committed under `public/tesseract/`:

- `worker.min.js`
- `tesseract-core-lstm.wasm.js`
- `tesseract-core-simd-lstm.wasm.js`
- `lang/eng.traineddata.gz`

The worker bundle contains a banner referring to `worker.min.js.LICENSE.txt`, but that companion file is not present in the repository. The repository also does not record the exact upstream release/commit, download URL, or checksum for the bundled WASM files and compressed English language model.

The Tesseract project and its official `tessdata` / `tessdata_fast` repositories publish Apache-2.0 licensing information:

- https://github.com/tesseract-ocr/tesseract
- https://github.com/tesseract-ocr/tessdata
- https://github.com/tesseract-ocr/tessdata_fast

That upstream licence information must not be treated as proof that the committed binary assets came from those exact projects or releases. Confirm each asset's origin and pin its source version/checksum before declaring the asset inventory complete.

## Items from the earlier SCA report not found in the current lockfile

The current lockfile contains no `busboy` or `streamsearch` package entries. They are therefore not recorded as current dependencies in this branch's lockfile.

## Repository-level licence

No root `LICENSE` file was present when this inventory was prepared. The project owner must decide whether the application source is intended to be open source and, if so, which licence to apply. No project licence has been invented or added as part of dependency remediation.
