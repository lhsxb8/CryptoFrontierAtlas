# Literature Coverage and Collection

The README table counts unique research works cited by published question and
analysis records. Open Questions includes the source, restatement and progress
papers cited by its records. Symmetric Cryptanalysis includes detailed results
and compact configurations. Asymmetric Cryptanalysis includes hard-problem
results. Each work contributes at most once to an area; the all-area total is a
union, not a sum of the four rows.

The Questions / Results column counts published question records for Open
Questions and distinct recorded configurations for cryptanalysis. Detailed
results and compact index entries with the same stable result ID count once;
compact-only configurations and detailed records without index entries also
count. Each parameter assignment has its own result ID, so a parameterized
family can contribute several configurations. Hard-problem results contribute
to Asymmetric Cryptanalysis. Implementation currently has zero records.

These are collected-record counts, including retained historical configurations;
their review status and eligibility for active analysis tables stay attached to
the records. Paper identities and record identities are independent: a paper can
contribute multiple questions or configurations, and several sources can support
one record.

## Paper identities

DOIs, ePrint identifiers and arXiv identifiers connect registered editions.
Exact registered article URLs provide additional identity links. Reviewed
exceptions in `data/literature/paper-identities.json` connect editions whose
identifiers differ and distinguish papers sharing a proceedings-volume URL.
Titles alone never merge works. A supplementary artifact linked to a paper
contributes to that paper's identity rather than an extra count.

Standards, design specifications, theses, unresolved bibliography pointers and
candidate papers are outside this research-paper counter. Algorithm-directory
references document definitions; analysis-paper counts come from the published
question and analysis records. A paper count records representation in the atlas,
independently of full-paper audit or reproduction status.

```sh
npm run update:coverage
npm run check:coverage
npm run report:coverage
```

The same public-only counter generates and checks the README. A clean checkout
can reproduce every number without the research workspace. CI rejects stale
counts. Scientific source versions, hashes and result identities stay intact.

## Collection order

The default collection order is descending publication year, then descending
journal volume and issue. Conference collections use the event year and the
official proceedings order. Publication and event years remain distinct. ToSC
publication and its associated FSE presentation identify one work. Online-first
papers retain their publication date and receive an issue assignment when known.

Start from the latest publicly available contents at the batch's dated search
cutoff, then work backwards. Reuse existing paper packets and reviewed records;
carry unresolved access, extraction and correction tasks forward. Existing
historical cutoffs and receipts retain their dates. Previously completed work is
reopened for a specific version change, correction or new evidence.

The current analysis track is SHA3/SHAKE/Keccak, with CRYPTO, EUROCRYPT,
ASIACRYPT and ToSC/FSE contents as discovery sources. Designs, Codes and
Cryptography supplies explicitly identified journal follow-up. Question extraction follows
its existing IACR and TIT checkpoints. Hard-problem discovery additionally uses
TCC, PKC and Journal of Cryptology. Every track retains its own scope and cutoff.

Maintain dated contents inventories and per-paper states in the local collection
queue: discovered, screened, extraction in progress, extracted, access pending,
or excluded with a reason. Full-paper audit and reproduction have their own
states. Process five to ten papers per batch, preserving the next source and
issue position. A contents scan, targeted extraction and complete audit are
separate milestones. Public data contains accepted scientific evidence; local
queues, downloaded papers and review notes stay in the research workspace.

The local queue is `.local/literature/queue.json`. It references existing IACR,
TIT and AES checkpoints without rewriting them. These maintainer commands validate
its states and print the next bounded batch; public builds need no local queue:

```sh
npm run check:literature-queue
npm run next:literature
```

At a fixed year, venues form separate sequences; their volume numbers are never
compared with one another. Issue and publication dates order each venue's queue.

Questions and results follow their respective review workflows. Bind costs,
success events and assumptions to the same parameter assignment; register exact
source editions and locators. After a batch, validate the corpus, export the
public snapshot and refresh the README counts.
