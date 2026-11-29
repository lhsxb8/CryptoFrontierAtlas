# SHA3 Analysis Coverage

Extraction date: **November 29, 2026**. This is a bounded collection of twenty-four
papers from CRYPTO, EUROCRYPT, ASIACRYPT, FSE, ToSC and Designs, Codes and
Cryptography, together with an explicitly identified combined ePrint extension
(2012–2026), not an
exhaustive venue search or a best-known-security claim. Each inspected full PDF has a
pinned hash; the records cite the checked definition, cost and success passages.
Author manuscripts are identified separately from publisher editions.

## Papers and extracted configurations

| Paper | Publication / Event | Configurations |
| --- | --- | ---: |
| Zhang, Hou, Liu, *Internal Differential Collision Attacks against Round-Reduced SHA-3* | ePrint 2026/3041, combined expanded work | 4 |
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
| Lin, He, Yu, *Improved Preimage Attacks on 3-Round Keccak-224/256* | ToSC 2021(3) | 3 |
| He, Lin, Yu, *Improved Preimage Attacks on 4-Round Keccak-224/256* | ToSC 2021(1) | 4 |
| Heim Boissier, Noûs, Rotella, *Algebraic Collision Attacks on Keccak* | ToSC 2021(1) | 12 |
| Dinur, *Cryptanalytic Applications of the Polynomial Method for Solving Multivariate Equation Systems over GF(2)* | EUROCRYPT 2021 | 5 |
| Li, Sun, *Preimage Attacks on Round-reduced Keccak-224/256 via an Allocating Approach* | EUROCRYPT 2019 | 19 |
| Li, Sun, Liao, Wang, *Preimage Attacks on the Round-reduced Keccak with Cross-linear Structures* | ToSC 2017(4) | 6 |
| Qiao, Song, Liu, Guo, *New Collision Attacks on Round-Reduced Keccak* | EUROCRYPT 2017 | 4 |
| Song, Liao, Guo, *Non-Full Sbox Linearization: Applications to Collision Attacks on Round-Reduced Keccak* | CRYPTO 2017 | 2 |
| Guo, Liu, Song, *Linear Structures: Applications to Cryptanalysis of Round-Reduced Keccak* | ASIACRYPT 2016 | 17 |
| Dinur, Dunkelman, Shamir, *Collision Attacks on Up to 5 Rounds of SHA-3 Using Generalized Internal Differentials* | FSE 2013; proceedings 2014 | 4 |
| Dinur, Dunkelman, Shamir, *New Attacks on Keccak-224 and Keccak-256* | FSE 2012 | 2 |

The initial ten-paper batch contributes 93 configurations; the FSE/ToSC
continuation adds 42: seven SHA3, one SHAKE and 34 original-padding Keccak
configurations. The November 29 continuations add nineteen configurations from
four research works. The cumulative 154 configurations comprise 31 SHA3, 38 SHAKE
and 85 original-padding Keccak results. Ten explicit parameterized families
retain 33 points; the other 121 points are standalone configurations.
All 154 have detailed records and
reference-only index entries. The source registry in
`data/cryptanalysis-public/sources.json` carries publication identifiers, primary
locations and inspected-version hashes; NIST FIPS 202 is an additional definition
source, not one of the twenty-four research papers. The Weng et al. article and
its separately fingerprinted supplement count as one work. The combined 2026
extension counts separately for its new contributions: equating it with both
predecessors would incorrectly merge two distinct conference works. Repeated
predecessor results are not duplicated, and the extension remains labeled a preprint.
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
  collision targets instead request 160 bits. The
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
inferred. Classical and quantum results occupy separate sections.

## Evidence status and open work

Primary success is unquantified for 142 configurations. Ten retain the first
batch's 2025 conditional author-model probability; one additional configuration
retains the 2026 paper's approximately 80% random-graph extrapolation, explicitly
distinguished from a proved bound or repeated full-size experiment. One retains
a pending, disputed 2023 birthday-model claim. Component filter
probabilities and smaller-width experiments do not fill unknown whole-attack
success fields.

Twenty-seven records carry explicit field conflicts. In addition to the initial
batch's nine discrepancies, twelve algebraic inner-collision configurations
retain the 2021 source's birthday-budget normalization issue; the 2022 SHA3-384
record retains memory, experimental-denominator and padding-indexing discrepancies;
and the 2025 low-memory Keccak-384 record preserves the appendix exponent 361
alongside the main-text/formula exponent 371. The latter is not a separate
lower-cost attack point. Three 2026 contest collision configurations retain
conflicting period labels, and one 2025 weak-digest MITM configuration retains a
first-block budget/success conflict. Author clarification or a corrected edition remains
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
frontier or dominance in this collection: all 154 points retain unresolved comparison
status. Missing normalized resources, symbolic models and success qualifications
remain visible. The method inventory is 72 algebraic, 60 differential and 22
meet-in-the-middle configurations.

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
