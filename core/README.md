# Nuqta numerical core

The public API lives in `app/src/core/index.ts`. It works without WebAssembly or network access. The app runs the TypeScript only: the Rust crate here gives the same patterns at the same speed, so its `core.wasm` is no longer loaded and serves as a cross-check.

Tilings are numbered 0 square, 1 hexagonal, 2 triangular, 3 truncated square (4.8.8), 4 trihexagonal (3.6.3.6). Each polygon emits paired inward Hankin rays from shared edge midpoints. The three SVG layers contain strapwork, construction polygons, and closed fill contours. The viewport crops a larger rotated tessellation, so edges remain covered. Angles, rotation, and scale are deterministic from the unsigned seed. `app/src/art/geometry.ts` keeps the latest patterns.

FSRS uses the published 21 FSRS-6 default weights, verified against [ts-fsrs constants at commit 23b65e8](https://github.com/open-spaced-repetition/ts-fsrs/blob/23b65e8ce4decb6f2c0cfa4fd74d59300340f3b4/packages/fsrs/src/models/fsrs-6/constants.ts) and its [algorithm](https://github.com/open-spaced-repetition/ts-fsrs/blob/23b65e8ce4decb6f2c0cfa4fd74d59300340f3b4/packages/fsrs/src/models/fsrs-6/algorithm.ts). Target retention is 90%, intervals are rounded whole days, and Again schedules a 10-minute relearning step. Fractional elapsed days below one use the short-term equation. Scheduling has no random fuzz. New cards have zero stability and return zero retrievability until their first review.

Prayer calculations use the standard solar longitude, obliquity, declination, equation-of-time and iterative hour-angle equations. Input `Date` supplies the local civil year/month/day. Returned values are absolute `Date` instances, suitable for local formatting. Defaults are Karachi 18°/18° and Hanafi shadow factor 2. High latitudes use angle-based night portions; polar day/night uses the 48° solar arc at the site's solar noon. These are calculated times, without local authority precautionary offsets or terrain elevation adjustments.

`reference/PrayTimes.cjs` is the unmodified PrayTimes 2.3 calculator by Hamid Zarrabi-Zadeh, copyright 2007–2011 PrayTimes.org, LGPL v3.0. It is used only by the checks, never bundled into the app. [Original project](https://praytimes.org/) · [source mirror](https://github.com/abodehq/Pray-Times/blob/master/Code/v2/js/PrayTimes.js) · [LGPL v3](https://www.gnu.org/licenses/lgpl-3.0.html).

Run from the project root:

```sh
node --experimental-strip-types core/check.mjs
CARGO_TARGET_DIR=core/target cargo build --manifest-path core/Cargo.toml --release --target wasm32-unknown-unknown
```

The checks compare all six prayer times for Kuala Lumpur and London on 2026-03-15 against PrayTimes, attempt an additional live Aladhan comparison (method=1, school=1), check qibla and geographic distances, verify FSRS learning behavior, measure pattern performance, and compare Rust/TypeScript output.

The Rust crate has no dependencies and exports a plain C ABI. `pattern(seed:u32,w:f64,h:f64,tiling:i32,angle:f64,scale:f64)` writes UTF-8 JSON to the result buffer; negative options select defaults. `fsrs_new()` writes a new Card. `fsrs_next(d:f64,s:f64,last:f64,reps:u32,lapses:u32,rating:u32,now:f64)` writes the next Card. `retrievability(s:f64,last:f64,now:f64)` returns a scalar. Read results through `result_ptr()` and `result_len()` in exported `memory`; the buffer is valid until the next writing call. No allocation/free protocol or wasm-bindgen is needed.
