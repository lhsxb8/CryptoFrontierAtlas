# Structure diagrams

The directory and analysis views use the same `StructurePanel`. It appears after
instance navigation, before detailed definitions or result controls. Family pages
show a shared structure and compact instance comparison. Concrete instances use
parameter-bound drawings. The overview is initially selected; where provided, a second view
explains the round or internal construction. Keyboard-accessible enlargement,
collapse, scientific captions and SVG/LaTeX downloads are included. Headings have
no explanatory subtitle. Family views omit the parameter sidebar; instance views
show their parameters once, alongside the figure. Full definitions remain
available on demand. Sources and drawing attribution share one disclosure.
Where a separate compact layout is registered, narrow screens receive a vertical
overview SVG through `picture`. The panel uses the intrinsic dimensions of each
figure to limit magnification and keep formula text readable. When a figure
overflows, its viewport supports keyboard scrolling and displays a scroll hint.
Figure numbers follow the order of the registered views for the current target.

## Sources and scope

`data/primitives/diagrams.json` is the closed, authored registry. Each family
explicitly lists supported instance IDs, versioned specifications, precise
locations, design references and review state. A source check is not an
independent human review or a security endorsement. The IACR-hosted
[TikZ for Cryptographers](https://www.iacr.org/authors/tikz/) gallery informs the
visual conventions; these are original Atlas drawings, not copied paper figures.
No gallery source, custom package or paper PDF is vendored. Specifications take
precedence where an original design differs from the catalog's edition.

Registry version 2 permits explicit `pending` bindings with `views: []` and no
compact template. These bindings record the exact family, instances and sources
but do not generate or expose downloadable figures. `source_checked` bindings
require an overview and usable templates. Every concrete catalog instance still
needs a binding; omission is a validation error. Definition-only families do not
need a figure. Parameter tables remain visible for instances awaiting drawings.
All 409 concrete catalog instances across 166 families now have source-checked
drawings. The remaining definition-only families have no invented parameter sets
or instance drawings. Pending bindings remain supported for future additions.
Changing the registry requires regenerating the
manifest even when the existing SVG and TeX bytes are unchanged.

The library covers AES, TDEA, IETF ChaCha20, SHA-2, SHA-3, SHAKE, Keccak,
standardized Ascon-AEAD128, IETF ChaCha20-Poly1305 and AES-CMAC. Overall structure
and internal detail remain separate. Important distinctions include AES's final
round and key expansion, SHA-2 instance-specific IVs, SHA-3/SHAKE domain suffixes,
Keccak-p's last-round convention, and Ascon's standardized bit ordering.

Additional bindings cover SM3, SM4, Camellia, ARIA, SEED, PRESENT, Salsa20,
SHA-1 and MD5. Their drawings retain algorithm-specific boundaries: SM3 uses
XOR feed-forward; SM4 reverses the final words and uses distinct data/key linear
maps; Camellia inserts FL layers only between six-round groups; ARIA omits final
diffusion; SEED omits the final half exchange; PRESENT has a final key addition
after 31 SP rounds. The Salsa20 drawings use column/row rounds. Historical hash
views retain their security context and distinguish MD5's little-endian encoding
from SHA-1/SM3's big-endian encoding. Shared hash templates derive the chaining
word count, step count, feed-forward operator and serialization from each binding.

Asymmetric entries use construction overviews: OAEP/PSS encoding and RSA
operations; finite-field and elliptic-curve key agreement; distinct ECDSA, EdDSA
and SM2 equations; ML-KEM encapsulation/implicit rejection; ML-DSA rejection and
hints; and SLH-DSA's FORS/XMSS composition. Standard parameter names and dimensions
are bound from the catalog. These compact drawings work at desktop and mobile
widths without a second layout asset. A single-view binding puts enlargement in
the heading, without a redundant tab strip or toolbar row. Detailed validity
checks remain in the cited specifications and captions;
the drawings are explanatory, not executable protocol implementations.

The expanded library adds reviewed single-view overviews for block and stream
ciphers, hashes, permutations, AEAD, MACs, signatures and KEMs. Each template
specifies its own operations and boundaries. Drawings with the same construction
can share a layout for a round, feedback path, authentication tree or exchange.
The common theme supplies typography, lane grids, register cells and paths.
The registry identifies inspected specifications and supplementary implementation
cross-checks separately; external text and code are not copied into the figures.

Parameter bindings preserve different conventions: SPECK's 16-bit-word rotation
exception; TEA/XTEA cycles versus half-rounds; MANTIS outer rounds versus QARMA
nonlinear layers; SipHash compression versus finalization rounds; and PHOTON
absorption versus squeezing rates. Stream drawings distinguish LFSRs, nonlinear
registers and finite-state machines. LOL2.0-SCMAC keeps its authentication state
separate from the underlying generator. CRAFT's final linear round, uBlock's byte
permutations and per-block hash feed-forward are explicit. KEM diagrams follow
the registered editions, including salt binding and scheme-specific rejection;
stateful signatures distinguish a hierarchy of keys from a hypertree.

AES-DM/MMO/MP use a dedicated parameter-bound
overview with the source-defined AES input/key roles, feed-forward XORs and
construction equation. Captions distinguish a compression step from an iterated
hash. DM binds all three standard AES key sizes; MMO/MP bind AES-128 only, without
inventing a key-expansion mapping. One view needs no redundant diagram tab strip.

Only explicit catalog bindings are eligible. Standard AES diagrams are never
inferred for research variants. Filtering reduced-round attacks does not redefine
the primitive or invent an attack's round boundaries. Public figures depend only
on public definitions, never analysis records.

## Authoring and generation

Authored sources and the common theme are in `docs/figures/primitives/`.
The theme uses charcoal data paths, dashed ochre key paths, crimson highlights
and standard mathematical operators. A dot marks a branch and a white break
separates crossing paths. The AES overview distinguishes the regular and final
rounds. Its detail view tracks one byte across the column-major state. PRESENT
shows all 64 bit destinations, with one S-box's outputs in heavier strokes.
Keccak uses lane grids to illustrate the five operations. Fonts are outlined
in SVG and HTML captions supply readable alternatives.

The ChaCha20 and Salsa20 views highlight one group per pass in the working
array. Hash diagrams show where message words enter and which values feed
forward. In the AEAD views, trace the ciphertext port to distinguish
ciphertext authentication, a parallel MAC and tag-derived encryption. The
signature and KEM layouts put the two parties on opposite sides of a rule.
Square markers on the Merkle views identify authentication siblings. A tree
section illustrates a path, with heights and layer counts taken from the
selected profile.

An authored template can request a shared drawing with one line such as
`% layout: word-rounds`. This references `layout-word-rounds.tex` in the
same source directory. The generator accepts lowercase words separated by
hyphens, rejects paths and nested directives, and inlines the selected drawing
in the standalone TeX. Its contents participate in that template's source
hash. Use a dedicated drawing when the inputs, outputs or ordering differ.

```sh
npm run diagrams:build
npm run check:diagrams
npm run diagrams:verify
```

Generation requires a local TeX distribution with `latex`, `standalone`, `tikz`,
`lmodern`, `amsmath`, `amssymb` and `dvisvgm`. It reads only trusted checked-in
templates. Each batch runs in a fresh temporary workspace with shell escape
disabled, restrictive TeX file access and a 30-second process timeout. Compilation
does not fetch packages or execute browser-supplied TeX.

`lib/node/primitive-diagrams.cjs` derives parameter macros from the public
catalog. Avoid duplicating variable instance parameters in templates. Family
macros are symbolic only when the bound instances differ. Each downloaded `.tex`
is self-contained apart from the standard TeX packages.

Generated SVG and TeX files live in `public/figures/primitives/`.
`data/primitives/diagram-assets.json` records exact toolchain versions, parameter,
template/generator, SVG and TeX hashes, and image dimensions. Regenerate with the
recorded toolchain for reproducible figures; a toolchain upgrade requires reviewing
the resulting visual diff. Do not edit generated files by hand.
`diagrams:verify` checks the recorded toolchain before recompiling and comparing
every generated byte, without writing to the source tree. Ordinary CI checks
committed artifacts; a maintainer can run this additional regeneration check in
the recorded TeX environment.

Ordinary `npm ci`, builds, CI checks and browsing need no TeX installation.
Committed assets are validated against the registry, source and catalog. SVGs use
a closed, inert element/attribute vocabulary: no scripts, external references,
fonts, CSS or interactive elements. The frontend loads them as images. Release
checks also compare the emitted manifest and every SVG/TeX asset with the checked
source. Manifest hashes participate in the public data revision.

## Review checklist

- Check the exact edition, operation order, state layout, key path, phase
  boundaries, final block/round, padding and domain separation.
- Check every explicit instance binding; retain a pending notice for unreviewed
  variants. Do not reinterpret scientific records while drawing.
- Inspect overview and detail views at normal size and enlarged, including
  desktop, 320/375-pixel screens, keyboard navigation and grayscale readability.
- Run `npm run check`, `npm run build`, `npm run check:release`, affected browser
  tests and local-profile routing checks when available.

The browser suite visits every checked family, instance and view on desktop and
mobile in bounded per-family tests, checking image loads, captions, exact-target
TeX downloads and horizontal overflow. Macro regressions cover the parameter
conventions above. Definition-only and future pending bindings remain distinct.

Original drawing code and generated figures follow the repository's Apache-2.0
license. Registry/editorial metadata follows the dataset license. External papers,
standards and gallery material retain their own rights.
