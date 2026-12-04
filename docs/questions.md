# Question dataset

English-language records in `data/questions/problems/` describe source-backed
open questions and their public progress. `manifest.json` is the canonical list
and count. `taxonomy.json` defines the classification.

Every record has an atomic statement, scope, source lineage, independent status
dimensions, dated progress and relations. Each status update cites the supporting
publication or versioned artifact and identifies the exact scope established.

## Reading a question

The detail page presents **Setup → Question → Remaining Cases → Progress**.
Setup supplies the construction, mathematical objects and security experiment
needed to read the statement without opening another paper. A single closed
**Definitions & Notation** disclosure contains parameter descriptions, reusable
concepts and optional small examples. When a complete setup is present, the
record's condition list is retained in that disclosure instead of repeated
under the question. Essential assumptions must therefore appear in the visible
setup or statement. Records without reading context retain
their existing statement and a **Parameters & Domain** disclosure.

Shared definitions live in `data/questions/concepts/`; question-specific setup
stays with its record. Both use stable IDs and source references with an exact
edition and page, equation or definition locator. Definitions and parameter
meanings are searchable. Reading context now covers all 214 existing questions:
151 have visible setup and 63 have supplemental definitions only. A supplemental
definition does not certify a complete setup; those records retain their visible
conditions. Coverage of reading context does not certify a complete formulation
or a new current-status audit. Source discrepancies are identified explicitly;
their scientific reconciliation remains separate from definition maintenance.

## Maintaining reading context

Describe every object required by the question, including quantifiers, input
domains, equivalence relations, sampling and oracle access where relevant.
Replace unexplained references such as “the construction in Theorem 8” with its
source-supported definition. Keep essential assumptions visible in Setup or the
statement; folding material must not change what a reader thinks is being asked.
Use shared concepts for stable definitions, not paper-specific conventions.
Small examples illustrate a definition; they do not establish the general claim.

Reading blocks may declare `kind` as `definition`, `construction`, `proposition`
or `theorem`. Omitted kinds retain plain reading blocks. The kind identifies the
source-supported mathematical role, not review status or a research badge.
Use a descriptive title and a complete statement with its hypotheses and
conclusion; keep the source's numbering in the reference locator. A question
must refer to the objects actually defined on the page, not require the reader
to recover an unexplained proposition, equation or figure from another paper.
Restatements do not claim new proofs. Historical bounds retain their edition and
must not be presented as the current frontier.

If an inspected source has an unresolved boundary or notation issue, describe it
without silently repairing the scientific claim. Keep incomplete context as
supplemental definitions rather than presenting an unchecked proposition. Record
the follow-up audit locally; do not change research status or review dates as
part of a reading-layout edit.

Keep short formulas inline. Author long constructions as display equations,
using `aligned` at mathematical boundaries where useful. Do not split scripts,
change expressions, shrink the whole equation, or omit terms to fit a viewport.
Only genuinely oversized display formulas should need horizontal scrolling;
inline math must not become its own scroll container. Browser regressions check
local scrolling and clipping in addition to overall page width.

Inspect the cited edition before authoring explanations and record review work
only in the ignored local audit area. Definition maintenance does not update
mathematical status, `last_reviewed`, progress, or Lean verification. A statement
clarification requires a separate source comparison; historical bounds must be
labeled by edition and kept distinct from the recorded remaining cases.
Reading references do not increase the README's research-paper or result counts.

`npm run check:data` validates the schema, provenance, taxonomy, timeline,
citations, manifest, relations and reading context. It rejects dangling concept
IDs, duplicate local anchors, unsafe URLs, missing source locators and unpublished
fields. The frontend imports the same canonical JSON; integration tests check
exact equality and inclusion for questions and shared concepts. Run
`npm run check:publication-fields` whenever extending the context contract.

See the [data contract](data-contract.md), [submission guide](result-submissions.md)
and [dataset license](../LICENSE-DATA.md).
