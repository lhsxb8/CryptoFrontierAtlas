# SHA3 Analysis Coverage

Extraction date: **November 28, 2026**. This is a bounded collection of twenty
papers from CRYPTO, EUROCRYPT, ASIACRYPT, FSE and ToSC (2012–2026), not an
exhaustive venue search or a best-known-security claim. Each inspected full PDF has a
pinned hash; the records cite the checked definition, cost and success passages.
Author manuscripts are identified separately from publisher editions.

## Papers and extracted configurations

| Paper | Publication / Event | Configurations |
| --- | --- | ---: |
| Guo, Liu, Song, *Linear Structures: Applications to Cryptanalysis of Round-Reduced Keccak* | ASIACRYPT 2016 | 17 |
| Qiao, Song, Liu, Guo, *New Collision Attacks on Round-Reduced Keccak* | EUROCRYPT 2017 | 4 |
| Song, Liao, Guo, *Non-Full Sbox Linearization: Applications to Collision Attacks on Round-Reduced Keccak* | CRYPTO 2017 | 2 |
| Li, Sun, *Preimage Attacks on Round-reduced Keccak-224/256 via an Allocating Approach* | EUROCRYPT 2019 | 19 |
| Dinur, *Cryptanalytic Applications of the Polynomial Method for Solving Multivariate Equation Systems over GF(2)* | EUROCRYPT 2021 | 5 |
| Guo, Liu, Song, Tu, *Exploring SAT for Cryptanalysis: (Quantum) Collision Attacks against 6-Round SHA-3* | ASIACRYPT 2022 | 14 |
| Qin, Hua, Dong, Yan, Wang, *Meet-in-the-Middle Preimage Attacks on Sponge-based Hashing* | EUROCRYPT 2023 | 2 |
| Zhang, Hou, Liu, *Collision Attacks on Round-Reduced SHA-3 Using Conditional Internal Differentials* | EUROCRYPT 2023 | 12 |
| Zhang, Hou, Liu, *Probabilistic Linearization: Internal Differential Collisions in up to 6 Rounds of SHA-3* | CRYPTO 2024 | 8 |
| Zhang, Hou, Liu, *Preimage Attacks on up to 5 Rounds of SHA-3 Using Internal Differentials* | EUROCRYPT 2025 | 10 |
| Dinur, Dunkelman, Shamir, *New Attacks on Keccak-224 and Keccak-256* | FSE 2012 | 2 |
| Dinur, Dunkelman, Shamir, *Collision Attacks on Up to 5 Rounds of SHA-3 Using Generalized Internal Differentials* | FSE 2013; proceedings 2014 | 4 |
| Li, Sun, Liao, Wang, *Preimage Attacks on the Round-reduced Keccak with Cross-linear Structures* | ToSC 2017(4) | 6 |
| He, Lin, Yu, *Improved Preimage Attacks on 4-Round Keccak-224/256* | ToSC 2021(1) | 4 |
| Lin, He, Yu, *Improved Preimage Attacks on 3-Round Keccak-224/256* | ToSC 2021(3) | 3 |
| Heim Boissier, Noûs, Rotella, *Algebraic Collision Attacks on Keccak* | ToSC 2021(1) | 12 |
| Huang, Agmon Ben-Yehuda, Dunkelman, Maximov, *Finding Collisions against 4-Round SHA-3-384 in Practical Time* | ToSC 2022(3) | 1 |
| Lin, He, Yu, *Practical Preimage Attacks on 3-Round Keccak-256 and 4-Round Keccak[r=640, c=160]* | ToSC 2025(1) | 2 |
| Qin et al., *Linear Cancellations in the MitM Attacks on Sponge Functions* | ToSC 2025(3) | 7 |
| Lin et al., *Practical Preimage Attack on 5-Round Keccak[r=640, c=160]* | ToSC 2026(1) | 1 |

The initial ten-paper batch contributes 93 configurations; the FSE/ToSC
continuation adds 42: seven SHA3, one SHAKE and 34 original-padding Keccak
configurations. The cumulative 135 configurations comprise 31 SHA3, 37 SHAKE
and 67 original-padding Keccak results. Ten explicit parameterized families
retain 33 points; the other 102 points are standalone configurations.
All 135 have detailed records and
reference-only index entries. The source registry in
`data/cryptanalysis-public/sources.json` carries publication identifiers, primary
locations and inspected-version hashes; NIST FIPS 202 is an additional definition
source, not one of the twenty research papers. Older scientific records, entries
and source metadata were preserved during the continuation; later corrections
are linked as explicit coverage issues rather than silent historical rewrites.

## Target and cost boundaries

- **SHA3** uses the standardized fixed output widths and domain suffix `01`.
- **SHAKE** uses suffix `1111`; every configuration specifies a numeric output
  length `d`. SHAKE128 does not implicitly mean a 128-bit digest.
- **Keccak (Original Padding)** keeps the original hashing convention separate
  from SHA3 and from the public Keccak permutation entry.
- **Small-width Keccak hashes** name state, rate, capacity and output separately.
  The 400-/800-bit Crunchy preimage targets have only an 80-bit output. The
  algebraic inner-collision constructions use separate 200-/400-bit targets;
  their deterministic padded-message conversion supports full-digest collisions.
  The two non-contest `d=c` instances are explicit projections of that general
  reduction, not separately printed digest-specific source rows.
- Round counts refer to a source-defined interval per permutation invocation.
  The 2026 five-round challenge starts at zero-based index 5, covering indices
  5–9; the 2025 four-round challenge starts at 0. Where a source omits numeric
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

Primary success is unquantified for 123 configurations. Ten retain the first
batch's 2025 conditional author-model probability; one additional configuration
retains the 2026 paper's approximately 80% random-graph extrapolation, explicitly
distinguished from a proved bound or repeated full-size experiment. One retains
a pending, disputed 2023 birthday-model claim. Component filter
probabilities and smaller-width experiments do not fill unknown whole-attack
success fields.

Twenty-three records carry explicit field conflicts. In addition to the initial
batch's nine discrepancies, twelve algebraic inner-collision configurations
retain the 2021 source's birthday-budget normalization issue; the 2022 SHA3-384
record retains memory, experimental-denominator and padding-indexing discrepancies;
and the 2025 low-memory Keccak-384 record preserves the appendix exponent 361
alongside the main-text/formula exponent 371. The latter is not a separate
lower-cost attack point. Author clarification or a corrected edition remains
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
frontier or dominance in this collection: all 135 points retain unresolved comparison
status. Missing normalized resources, symbolic models and success qualifications
remain visible. The method inventory is 68 algebraic, 48 differential and 19
meet-in-the-middle configurations.

This extraction checked selected primary passages, not full-paper audit and
forward-literature gates. Permutation zero sums, keyed sponge results, unrelated
primitives, generic solver theorems, near-collisions and quantum implementation-only
results remain outside the extracted inventory. Only selected small-width
challenge configurations are covered. The existing AES search cutoff and audit
history are unchanged.
