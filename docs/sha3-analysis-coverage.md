# SHA3 Analysis Coverage

Extraction date: **December 12, 2026**. This is a bounded collection of thirty-two
papers from CRYPTO, EUROCRYPT, ASIACRYPT, FSE, ToSC and Designs, Codes and
Cryptography, together with an SAC author full version and identified ePrint/arXiv works
(2012–2026), not an
exhaustive venue search or a best-known-security claim. Each inspected full PDF has a
pinned hash; the records cite the checked definition, cost and success passages.
Author manuscripts are identified separately from publisher editions. Two additional
standalone results cite official challenge submissions, which are not counted as papers.

## Papers and extracted configurations

| Paper | Publication / Event | Configurations |
| --- | --- | ---: |
| Zhang, Hou, Liu, *Internal Differential Collision Attacks against Round-Reduced SHA-3* | ePrint 2026/3041, combined expanded work | 4 |
| Liu et al., *Do Alice and Bob Dream of the Oracle? Wishful Cryptanalysis* | arXiv:2611.27729v1 (2026), pinned author supplements | 8 |
| Tu et al., *Enhancing SAT Solving to Find (Near) Collisions in 6-Round SHA-3 Variants* | ePrint 2026/2107 | 11 |
| Yan, Bao, Li, *Refining Probabilistic-Linearization TIDA for 5-Round SHA3-384 Collision Attacks* | ePrint 2026/2090, SAC 2026 author full version | 1 |
| He, Lin, Yu, *Improved preimage attacks on round-reduced Keccak-384/512* | Designs, Codes and Cryptography 94, article 55 (2026) | 4 |
| Lin et al., *Practical Preimage Attack on 5-Round Keccak[r=640, c=160]* | ToSC 2026(1) | 1 |
| Weng et al., *Exploiting output bits and the χ operation in MitM preimage attacks on Keccak* | Designs, Codes and Cryptography 93(11), 4887–4909 (2025) | 3 |
| Lin et al., *Internal differential structure: preimage attacks on up to 5-round Keccak* | Designs, Codes and Cryptography 93(9), 3761–3808 (2025) | 8 |
| Qin et al., *Linear Cancellations in the MitM Attacks on Sponge Functions* | ToSC 2025(3) | 7 |
| Lin, He, Yu, *Practical Preimage Attacks on 3-Round Keccak-256 and 4-Round Keccak[r=640, c=160]* | ToSC 2025(1) | 2 |
| Zhang, Hou, Liu, *Preimage Attacks on up to 5 Rounds of SHA-3 Using Internal Differentials* | EUROCRYPT 2025 | 10 |
| Zhang, Hou, Liu, *Probabilistic Linearization: Internal Differential Collisions in up to 6 Rounds of SHA-3* | CRYPTO 2024 | 8 |
| Qin, Hua, Dong, Yan, Wang, *Meet-in-the-Middle Preimage Attacks on Sponge-based Hashing* | EUROCRYPT 2023 | 2 |
| Zhang, Hou, Liu, *Collision Attacks on Round-Reduced SHA-3 Using Conditional Internal Differentials* | EUROCRYPT 2023 | 12 |
| Guo, Liu, Song, Tu, *Exploring SAT for Cryptanalysis: (Quantum) Collision Attacks against 6-Round SHA-3* | ASIACRYPT 2022 | 14 |
| Huang, Agmon Ben-Yehuda, Dunkelman, Maximov, *Finding Collisions against 4-Round SHA-3-384 in Practical Time* | ToSC 2022(3) | 1 |
| Wang et al., *Quantum Rotational Cryptanalysis for Preimage Recovery of Round-Reduced Keccak* | ePrint 2022/013, inspected author manuscript | 6 |
| Wei et al., *Preimage Attacks on 4-round Keccak by Solving Multivariate Quadratic Systems* | ePrint 2021/732, inspected author manuscript | 8 |
| Lin, He, Yu, *Improved Preimage Attacks on 3-Round Keccak-224/256* | ToSC 2021(3) | 3 |
| He, Lin, Yu, *Improved Preimage Attacks on 4-Round Keccak-224/256* | ToSC 2021(1) | 4 |
| Heim Boissier, Noûs, Rotella, *Algebraic Collision Attacks on Keccak* | ToSC 2021(1) | 12 |
| Dinur, *Cryptanalytic Applications of the Polynomial Method for Solving Multivariate Equation Systems over GF(2)* | EUROCRYPT 2021 | 5 |
| Liu, Isobe, Meier, Yang, *Algebraic Attacks on Round-Reduced Keccak/Xoodoo* | ePrint 2020/346, inspected author manuscript | 5 |
| Rajasree, *Cryptanalysis of Round-Reduced KECCAK using Non-Linear Structures* | ePrint 2019/884, inspected author manuscript | 7 |
| Li, Sun, *Preimage Attacks on Round-reduced Keccak-224/256 via an Allocating Approach* | EUROCRYPT 2019 | 19 |
| Kumar, Mittal, Singh, *Cryptanalysis of 2-round KECCAK-384* | ePrint 2018/1191, inspected author manuscript | 1 |
| Li, Sun, Liao, Wang, *Preimage Attacks on the Round-reduced Keccak with Cross-linear Structures* | ToSC 2017(4) | 6 |
| Qiao, Song, Liu, Guo, *New Collision Attacks on Round-Reduced Keccak* | EUROCRYPT 2017 | 4 |
| Song, Liao, Guo, *Non-Full Sbox Linearization: Applications to Collision Attacks on Round-Reduced Keccak* | CRYPTO 2017 | 2 |
| Guo, Liu, Song, *Linear Structures: Applications to Cryptanalysis of Round-Reduced Keccak* | ASIACRYPT 2016 | 17 |
| Dinur, Dunkelman, Shamir, *Collision Attacks on Up to 5 Rounds of SHA-3 Using Generalized Internal Differentials* | FSE 2013; proceedings 2014 | 4 |
| Dinur, Dunkelman, Shamir, *New Attacks on Keccak-224 and Keccak-256* | FSE 2012 | 2 |

The initial ten-paper batch contributes 93 configurations; the FSE/ToSC
continuation adds 42: seven SHA3, one SHAKE and 34 original-padding Keccak
configurations. The November 29 continuations add nineteen configurations from
four research works. The first November 30 continuation adds nine collision
configurations from two works. The second adds eleven configurations from one
paper and two from official challenge submissions. The third adds nineteen
preimage configurations from three author manuscripts. The December 11 continuation
adds seven original-source preimage configurations. The December 12 continuation
adds the original two-round slice-merging preimage claim. The cumulative 203
configurations comprise 40 SHA3, 49 SHAKE and 114 original-padding Keccak results.
Thirteen explicit parameterized families retain 46 points; the other 157 points
are standalone configurations. All 203 have detailed records and
reference-only index entries. The source registry in
`data/cryptanalysis-public/sources.json` carries publication identifiers, primary
locations and inspected-version hashes; NIST FIPS 202 is an additional definition
source, not one of the thirty-two research papers. The Weng et al. article and
its separately fingerprinted supplement count as one work. The combined 2026
extension counts separately for its new contributions: equating it with both
predecessors would incorrectly merge two distinct conference works. Repeated
predecessor results are not duplicated, and the extension remains labeled a preprint.
Wishful Cryptanalysis and its pinned artifact versions count as one paper; the
official contest submission is an additional provenance source, not a paper.
The inspected YBL26 edition is the author full version, not the SAC proceedings PDF.
Older scientific records, entries
and source metadata were preserved during the continuation; later corrections
are linked as explicit coverage issues rather than silent historical rewrites.

## Target and cost boundaries

- **SHA3** uses the standardized fixed output widths and domain suffix `01`.
- **SHAKE** uses suffix `1111`; every configuration specifies a numeric output
  length `d`. SHAKE128 does not implicitly mean a 128-bit digest.
- **Keccak (Original Padding)** keeps the original hashing convention separate
  from SHA3 and from the public Keccak permutation entry.
- **Small-width Keccak hashes** name state, rate, capacity and output separately.
  The 200-/400-/800-bit Crunchy preimage targets have only an 80-bit output;
  the 200-bit, rate-40 target requires two squeeze blocks. The new 400-/800-bit
  collision targets instead request 160 bits. The 1600-bit, rate-1440,
  capacity-160 contest targets use separate 160-bit collision and 80-bit preimage
  outputs; their full state width does not make them SHA3-1600. The
  algebraic inner-collision constructions use separate 200-/400-bit targets;
  their deterministic padded-message conversion supports full-digest collisions.
  The two non-contest `d=c` instances are explicit projections of that general
  reduction, not separately printed digest-specific source rows.
- Round counts refer to a source-defined interval per permutation invocation.
  The 2026 five-round challenge starts at zero-based index 5, covering indices
  5–9. The 2025 ToSC four-round, 800-bit challenge starts at 0; the DCC
  four-round, 400-bit target starts at 5, and its two-round, 200-bit target starts
  at 3. Where a source omits numeric
  endpoints while explaining round-constant independence, that gap is recorded
  rather than replaced with an assumed initial/final-round convention. These
  are reduced-round results, not breaks of full-round standardized functions.

Reported linear-system solves, bit operations, reduced-round evaluations,
message-pair evaluations and hardware timings retain their original units.
Connector generation and online search remain distinguishable. Coupled table
parameters cannot be combined into a coordinate-wise minimum.

The three quantum collision models keep symbolic hardware parameter `S` and
the source's time/size tradeoff. They are public-function evaluations, not
secret-key Q1/Q2 experiments. No qRAM model or implementation-resource count is
inferred for those collision records. Six additional rotational preimage claims
explicitly require qRAM for eigenpoint metadata. They retain public-function
access tags, not Q1/Q2 secret-key tags, and do not equate that metadata with total
quantum memory. Classical and quantum results occupy separate sections.

## Evidence status and open work

Primary success is unquantified for 191 configurations. Ten retain the first
batch's 2025 conditional author-model probability; one additional configuration
retains the 2026 paper's approximately 80% random-graph extrapolation, explicitly
distinguished from a proved bound or repeated full-size experiment. One retains
a pending, disputed 2023 birthday-model claim. Component filter
probabilities and smaller-width experiments do not fill unknown whole-attack
success fields.

Forty-two records carry explicit field conflicts. In addition to the initial
batch's nine discrepancies, twelve algebraic inner-collision configurations
retain the 2021 source's birthday-budget normalization issue; the 2022 SHA3-384
record retains memory, experimental-denominator and padding-indexing discrepancies;
and the 2025 low-memory Keccak-384 record preserves the appendix exponent 361
alongside the main-text/formula exponent 371. The latter is not a separate
lower-cost attack point. Three 2026 contest collision configurations retain
conflicting period labels, and one 2025 weak-digest MITM configuration retains a
first-block budget/success conflict. The later SAT table adds a connector-cost
discrepancy, and a challenge submission has an extra displayed witness byte.
Six rotational preimage claims retain target/applicability issues; three MQ
solver choices retain padding, accounting and experimental-denominator conflicts;
one algebraic result retains a printed base-three/base-two discrepancy.
Two original-source Rajasree records retain the gain-exponent typo and the
four-round discrepancy with later accounting. The KMS18 slice-merging claim
retains a disagreement between its input-state diagram and final-padding remark.
Author clarification or a corrected edition remains
the next step where the source is unresolved.

The continuation also links HLY21's padding correction to the older LS19 setup
costs, while preserving the earlier source values. HLY21's random-digest gain
frequencies are components, not whole-preimage success. Its practical partial
pseudo-preimage, BNR21's partial-state experiment and HBDM22's semi-free internal
collision are not labeled as completed standard full-hash attacks.

The QZH25 low-memory SHA3-384 adaptation remains an evidence task: its padded
rank accounting is not established by the inspected proof for a different
characteristic. The SHA3-512 reuse is supported through the explicitly reused
QHD23 characteristic and both primary sources. Rounded 504 versus 504.58 time
exponents are not treated as a demonstrated additional speedup.

Same-instance, same-goal, same-setting and same-method checks certify no Pareto
frontier or dominance in this collection: all 203 points retain unresolved comparison
status. Missing normalized resources, symbolic models and success qualifications
remain visible. The method inventory is 93 algebraic, 74 differential, 23
meet-in-the-middle, six quantum-search and seven broadly classified collision-based configurations.
The latter preserve reported experiments without guessing a finer attack method.

This extraction checked selected primary passages, not full-paper audit and
forward-literature gates. Permutation zero sums, keyed sponge results, unrelated
primitives, generic solver theorems, near-collisions and quantum implementation-only
results remain outside the extracted inventory. Only selected small-width
challenge configurations are covered. The existing AES search cutoff and audit
history are unchanged.

## November 29 Chronological Continuation

The HLY26 records use the three-author, 27-page publisher PDF dated February 18,
2026 (DOI `10.1007/s10623-025-01780-z`), independently of the earlier four-author
ePrint edition. Its native cost model includes both expected equation-system
trials and the estimated cost of each solve:

| Original-padding target | Rounds | Expected trials | Equivalent reduced-round Keccak calls |
| --- | ---: | ---: | ---: |
| Keccak-384 | 2 | 2^28 | 2^39 |
| Keccak-512 | 2 | 2^193 | 2^204 |
| Keccak-384 | 3 | 2^258 | 2^270 |
| Keccak-512 | 3 | 2^412 | 2^424 |

Records preserve the coupled allocation parameters, qualitative memory statement,
unknown fixed-budget success and generic round-index uncertainty. The all-zero
digest example is a reported witness, not a success-frequency estimate or an
independent reproduction.

The subsequent three-work extraction adds fifteen configurations:

| Work | Extracted configurations | Preserved distinctions |
| --- | ---: | --- |
| ZHL26 combined extension | 4 | Six-round SHAKE128 full-state collision, shown at `d=256`; three 160-bit-output contest collisions; explicit four-block padding construction |
| WWJ+25 MITM | 3 | Arbitrary versus weak digests; 57-/12-bit target restrictions; mixed bit-operation/call accounting; disputed weak-384 cost |
| LHL+25 internal differential structure | 8 | Period-16/32 time-memory choices; four-/five-round 224-/256-bit targets; shifted 400-/200-bit challenges |

ZHL26's small-width characteristic periods are 8 and 16 in Appendix B, while
Table 7 prints 32. Its five-round 400-bit calculation also alternates between
`2^63` and `2^62` required messages. The SHAKE128 time estimate includes a
dagger-marked bit-operation term; it is not silently converted into permutation
calls. The shifted six-round SHAKE256 claim remains unextracted pending padded
degree-of-freedom clarification. Inherited five-round headlines of `2^96.67`
are unchanged: later prose prints `2^92.67`, while its displayed formula evaluates
to `2^92.17`. These differences do not establish a new improvement.

WWJ+25's weak-digest fractions describe applicability, not success for a prescribed
target. The weak-384 point retains the author's `2^376.1` time and `2^73` entry
memory with a visible conflict: the source tests `2^104` first blocks while
requiring 284 independent capacity conditions. Under that model the expected
number of suitable first blocks is only `2^-180`; a large conditional second-block
space does not establish constant whole-attack success. The official supplement
confirms that schedule. All three MITM points retain unresolved final-padding
ranks and numeric round endpoints; the supplement's controlled three-round
experiment is not a four-round attack reproduction.

LHL+25's approximately 90% statement concerns the full 37-characteristic candidate
domain, not the headline expected-work budget. Its large-table solving-time
estimates exclude lookup overhead. The 400-bit challenge distinguishes theoretical
`2^38.8`-bit storage from the reported implementation's roughly 300 GB, while
the 200-bit challenge keeps both output squeeze blocks and the shifted round
constants. Earlier source records and payload hashes remain unchanged.

## November 30 Collision Continuation

YBL26 refines the five-round SHA3-384 TIDA connector using simulated annealing
and a harmonic estimator. Its `2^164.11` leading estimate retains the additional
`2^113.38 * 2^q` verification term and `2^151.38` message work. The inspected cost
paragraph does not fix `q` or establish an exact permutation-call conversion.
The `2^14` component samples, `2^28` affine scans and inherited `p2=2^-10.58`
are not a full-collision experiment. The earlier ZHL24 result is preserved.

Wishful Cryptanalysis contributes eight distinct nominal collision configurations:

| State width | Rounds / zero-based interval | Message lengths before padding | Retained scope |
| ---: | --- | --- | --- |
| 800 | 6 / 14–19 | 638 / 638 bits | Complete 160-bit digest; author estimate `2^49.46` equivalent calls |
| 800 | 5 / 0–4 | 638 / 638 bits | Single-block digest collision; author run 30.2886 seconds |
| 800 | 5 / 0–4 | 1278 / 1278 bits | Two-block digest collision; author run 0.009443 seconds |
| 1600 | 6 / 0–5 and separately 18–23 | 1438 / 1438 bits | Two configurations; author estimate `2^38.52` equivalent calls |
| 1600 | 5 / 0–4 | 1438 / 1438 bits | Single-block digest collision; author run 0.000899 seconds |
| 1600 | 5 / 0–4 | 2878 / 2878 bits | Digest collision with an additional full-state equality claim; 0.000187 seconds |
| 200 | 2 / 9–10 | 1080 / 6040 bits | Unequal-length digest collision with an additional full-state equality claim; 622.277781 seconds |

Exact starts, lengths and precise timings cite the separately hashed author
artifacts at commit `46bd25d63c7c8825692ab612dbf33f272b8e4062`.
Requested output remains 160 bits even where the author reports a stronger
internal-state equality. The 800-bit two-block result establishes only digest
equality in the inspected evidence. Distinct message domains and round windows
are not merged into one configuration or parameterized family.

The 800-bit six-round fixture's 6093.071-second time and the official submission's
approximately 16-hour, 1000-core report have unreconciled measurement scopes.
Both observations remain separate from the paper's normalized cost estimate.
Successful author witnesses have not been independently reproduced and do not
provide a repeated-trial success rate.

The 477-bit two-round preimage has a precise complete-digest target but lacks
sufficient method evidence for classification; its predecessor's method and time
are not transferred. Preimages at starts 93 and 73 use extended round-constant
windows and require separate construction identities. They are not recorded as
nominal Keccak-f results. Two witnessed six-round boundary windows likewise do
not certify the paper's claimed coverage of all nineteen windows.

## November 30 SAT and Challenge Continuation

TSW+26 contributes an eight-point table family for six-round SHAKE128 with
`d=160`, two single-block SHAKE256 configurations with `d=512`, and one
six-round original-padding Keccak contest collision. All use the initial rounds.
The family retains every row for 15–22 absorbed connector constraints, including
the source's selected 18-constraint point. Its total is the sum of connector and
search work; generated message pairs are not a memory budget.

One row has a local discrepancy: at 17 constraints, Table 13 prints connector
cost `2^35.81`, while its `2^55.81` candidates, dimension 36 and the stated
`2^15` per-connector model imply `2^34.81`. The record preserves the printed
value and exposes the discrepancy. The `2^7` early-abort factor remains an
author-calibrated estimate, not a proven reduction or a reproduced mean runtime.

The SHAKE256 headlines `2^16` and `2^36` count candidate-pair tests. The records
also retain the separately timed connector work: approximately 0.1 seconds for
one construction, or `2^24 * 0.14` seconds for repeated construction. They do not
present those mixed units as normalized total hash evaluations. Reported per-pair
hit rates and six connector experiments remain distinct from complete-attack
success at the headline budget.

The SHAKE128 witness collides on all 160 requested bits, but differs in eight
bits when read at `d=256`. The SHA3-224/256 claims are likewise near-collisions,
not full-digest collisions. The separate theoretical full-256-bit headline lacks
a complete matching parameter assignment. None is silently added to the complete
collision table. The Keccak witness occupies one padded rate block per message;
equal unpadded lengths are not assumed.

Two further configurations cite Stefan Kölbl's official contest submissions:

| Submission | Exact target | Retained result |
| --- | --- | --- |
| November 19, 2026 | Keccak `b=1600, r=1440, c=160, d=80`; rounds 9–13 | 20-block prescribed-digest preimage; approximately `2^52` five-round evaluations and `2^32` table entries |
| October 31, 2026 | Keccak `b=400, r=240, c=160, d=160`; rounds 0–4 | Three-block differential collision; author reports approximately 30 minutes on a 64-core machine |

Both use the fixed zero IV and original `pad10*1`. The preimage submission's
`2^50` backward and `2^51` forward phase estimates are retained alongside its
coarsely rounded total. Table entries are not converted into bytes. Its nominal
round window is distinct from the extended start-73 Wishful preimage.

The collision submission specifies 712 significant bits for both inputs. Its
displayed first-message hex string contains an extra trailing byte, while the
verification snippet supplies 89-byte arrays and explicit 712-bit lengths.
The source discrepancy is visible; it does not create a second 720-bit result.
These are author-reported submissions with inspected definitions, not independent
witness verification, peer-reviewed papers or certified frontier improvements.

## November 30 Quantum and Algebraic Preimage Continuation

Three inspected ePrint manuscripts add nineteen configurations. Their exact
PDF versions are identified separately from any proceedings editions.

| Work | Extracted configurations | Main distinction |
| --- | ---: | --- |
| WLG+22, ePrint 2022/013 | 6 | Four Grover-with-Grover and two SKW-with-Grover claims; explicit SHA3 suffix and qRAM |
| WWF+21, ePrint 2021/732 | 8 | Five standard-target claims and three solver choices for the 80-bit Keccak challenge |
| LIMY20, ePrint 2020/346 | 5 | Two-/three-/four-round original-padding preimages with equation-solving work included |

WLG+22 calls its targets Keccak, but Section 2.1 explicitly appends `01`.
The claims therefore appear under SHA3, with visible unresolved applicability:
the rate-sized message description does not specify a complete padded-input
embedding or rotational closure, and the inverse-chi argument does not establish
all required coordinates from a truncated digest. No missing block count or
round-constant interval is supplied by inference.

The four printed Grover costs are `2^112.57`, `2^128.57`, `2^191.49` and
`2^255.08`; the two printed SKW costs are `2^192.49` and `2^256.08`.
These conservative estimates omit the theorem's `3/4` coefficient; the original
formula and lower-order precheck/verification terms remain in the accounting
notes. SKW's single-run author probability `1/2` is a component, while its
headline cost includes expected retries. The appendix's claim that two runs
ensure recovery is retained as a conflict, not converted into success `1`.

WWF+21's original-padding Keccak-224/256 costs retain both phases:
`2^129 + 2^182` and `2^193 + 2^214` reduced-round evaluations. Its explicitly
stated SHA3-224, SHA3-256 and SHAKE256 extensions retain their time estimates;
unreported suffix-specific parameters and memory are not copied from the
original-padding construction. SHAKE256 fixes the requested output to 256 bits.

The three challenge solver choices form one discrete family. Crossbred D=2
retains the theoretical `2^58` cost and its 223 GPU-year extrapolation as two
cost views of one configuration; D=3 and FES retain 308 and 253 GPU-years in
native units. All refer to four CPU cores and one Tesla V100. Equation (18)
sets two coordinates to both zero and one, and the implementation prose
conflates 53 linearization guesses with the 32-bit residual digest factor.
These conflicts remain explicit. The measured 50-GPU run found two distance-2
near-preimages, not a complete 80-bit match. Table 6's rows sum to 495,609
while its printed total is 425,279; neither is used as a verified success
denominator.

LIMY20's final cost exponents are 104, 270, 283, 452 and 375, including the
source-calibrated cost of solving each linear system. The three-round
Keccak-384 record also retains its `2^258` first-block term. Section 5's
printed `2^(366+9)=3^375` conflicts with Table 1 and the preceding product;
the record exposes the typo while retaining the supported `2^375` estimate.
The paper's later cost interpretation of four GLS16 attacks is linked without
changing their original `linear-system-solves` units or counting them twice.

All nineteen primary fixed-budget success probabilities remain unquantified.
Independent targeted reviews checked the consequential conflicts; no full-paper
audit, attack reproduction or certified frontier improvement was completed.

## December 11 Original-Source Preimage Continuation

Rajasree's ePrint 2019/884 contributes seven original-padding Keccak configurations,
including two intermediate constructions absent from its summary table:

| Target | Rounds | Source trial counts |
| --- | ---: | --- |
| Keccak-512 | 2 | `2^337`, `2^321` — different variable-column layouts |
| Keccak-384 | 2 | `2^113` — printed intermediate arithmetic is inconsistent |
| Keccak-384 | 3 | `2^321`, with separate `2^256` first-block work |
| Keccak-512 | 3 | `2^481`, `2^475` — two linearization choices in one family |
| Keccak-384 | 4 | `2^371`, with separate `2^128` first-block work; later-source discrepancy |

These exponents count structure/linear-system trials, not normalized hash evaluations.
LIMY20 Table 1 separately calibrates equation-solving costs for five headline points;
those views do not create five additional results. In particular, LIMY20 attributes
`2^375` guessing trials to the four-round Keccak-384 construction, while the inspected
original states `2^371`. The difference remains an explicit source conflict, not a
silent correction or a certified improvement over the later work.

The original manuscript uses the fixed zero IV and `pad10*1` without the SHA3 suffix.
It does not pin an absolute round-constant interval. Its constant-space description
is preserved without inventing a concrete peak-memory amount. Conditional single-trial
probabilities remain separate from unquantified fixed-budget whole-preimage success.
Independent targeted review checked the consequential conflicts; extraction does not
claim a completed full-paper audit or reproduced attacks.

## December 12 Slice-Merging Predecessor

Kumar, Mittal and Singh's ePrint 2018/1191 contributes one two-round Keccak-384
preimage claim: `2^89` source-native list work and `2^87` stored partial-solution
entries. The `2^88` core estimate precedes the author's padding adjustment; it is
not a second configuration. Neither cost is converted to hash evaluations or bytes.

The target has a fixed zero IV, one padded rate block and a complete 384-bit
digest. Figure 6 places `c2` in the final rate lane, but the final remark checks
`c1[63]` for padding. The record retains this discrepancy and the unknown absolute
round interval. Its conditional padding probability `1/2` is not a quantified
whole-attack success rate. The intended original Keccak claim is not relabeled
as a standard SHA3-384 attack. Suggested smaller-width adaptations remain future
work rather than extracted configurations.
