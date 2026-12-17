# Interface design

## Heading Case

Authored English interface headings and navigation use Title Case: Open Questions,
Symmetric Cryptanalysis, Hard Problems and Public-Key Encryption. Minor connecting
words remain lowercase. Preserve original paper titles, research record text,
formulas, identifiers and mixed-case names such as qRAM and ePrint. Do not apply a
global CSS capitalization rule. Display-only formatting of taxonomy and structure
view labels must not rewrite the underlying scientific records or figure sources.

Hard Problems is the first asymmetric directory section. Its cards share the
algorithm-card hierarchy but show available formulations instead of instance
counts. Detail pages pair the definition with a parameter panel, stacked on small
screens, followed by related entries and source references.

The interface combines an editorial heading hierarchy with compact research
controls. The masthead, English cover titles, page and chapter headings and
question titles use self-hosted Source Serif 4 Bold (700). Plate numbers and
secondary reading headings use Semibold (600). Navigation uses 600 and marks
the active page with 700 and an underline. Chinese headings use a separate size
scale and system sans-serif fonts, with weight synthesis available on devices
with only regular CJK glyphs. Body text stays at regular weight. KaTeX keeps its
own fonts with synthesis disabled.

The interface uses warm paper (`#FBF9F5`), charcoal headings (`#252225`), deep
gray body text (`#393433`), muted labels (`#59524F`) and crimson
accents (`#A32638`) for links, focus, active navigation and the Atlas wordmark.
Tables use neutral rules and pale headers. Amber flags qualifications and brick
marks conflicts. Labels and icons carry the meaning independently of color.
The question reader uses the same paper and text colors as the index.

Home and AI Progress use a near-white background (`#FEFEFD`), dark ink
(`#20232C`) and light gray rules. Below the masthead, AI Progress links to
the timeline and the two latest summaries. If more papers share the last
visible date, a count links to the next one. At 590 CSS pixels and below,
plain-text previews show up to three lines. Summaries containing formulas
stay intact. Every preview leads to the full entry.

Three illustrated covers pair a single motif with a live HTML heading.
Open Questions uses a question mark on a manuscript against pale blue
(`#EDF4FF`). Symmetric Cryptanalysis frames one lock with two arrows on
lemon (`#FFF7DC`). Asymmetric Cryptanalysis pairs two different keys on
lavender (`#F1EFFF`). A smaller chip marks the planned Implementation row.
At 760 CSS pixels and below, covers stack with the artwork to the right of
the title. Keyboard focus and hover lift the illustrations slightly unless
the reader prefers reduced motion. The images ignore pointer input and
have empty alt text. Each primary heading names its link in either language.

Run `node scripts/build-covers.mjs` with Playwright Chromium installed to
regenerate the four transparent 1200 by 800 WebP images in `src/assets/home/`.
The script draws the geometry at twice the export resolution. The website
loads only the exports. The original upload stays outside the application.
Browser checks verify that all four assets load, the
primary headings sit inside the artwork bounds and the planned row stays
clear of the chip. They sample the rendered pixels behind each primary title
line with the text hidden and require a contrast ratio of at least 4.5 to 1.

The primitive directory uses section rules and larger chapter headings, two
columns on wide screens and one on narrow screens. A singleton category uses a
horizontal entry on desktop. Symmetric cards give the number of instances and
count each browsable configuration ID once across those instances. A withdrawal
badge carries text and retains its full label as a title.

Directories with more than 48 entries use a compact layout. The unfiltered
overview shows at most six families per category, a quiet category index and
explicit View All links. Category views show 24 families per page with URL-backed
pagination; query/category changes reset the page. Families with recorded results
come first, followed by name order. This is a navigation order, not a security
ranking. Small directories retain their full category layout and authored order,
including Hard Problems first.

Search covers all family aliases and instance names, not only the current cards.
Filtered overviews keep the six-per-category limit and link to any remaining
matches. The selected category and query survive pagination and reloads. Large
families use an instance select instead of an unbounded navigation strip. Empty
result counts and bibliometric badges are omitted from the compact cards;
citation observations remain available in specification disclosures. No new tabs,
hero copy or attack filters are introduced into the directory.

The global header has a persistent external GitHub repository link beside the
three dialog tools. It uses the same configured URL as the footer and remains
keyboard-accessible with a descriptive name when its visible label is hidden.

Below 1351 CSS pixels the primary navigation becomes a labelled disclosure.
It retains the same links and supports keyboard activation, Escape, outside
pointer dismissal, route changes and breakpoint changes. Secondary navigation
can scroll horizontally, without widening the page. Scientific routes, query
state and comparison semantics are unchanged.

## AI Progress

The timeline at `#/ai-progress` uses one date marker for all papers on a day.
Each row shows the summary, one topic, AI tools, publication status and links.
Expanding the row reveals the title, authors, research areas and other topics.
An active topic takes the place of the first topic in the summary. The paper
link remains visible alongside any Atlas link. A single linked result opens
directly. For multiple results the link opens the source page listing all of
them. Month-only and year-only dates retain their precision.

Area and tool filters allow multiple selections within each group. A paper
must match at least one selection per active group. On narrow screens, the
Filters button shows how many tool, status and Atlas filters are active.
Search and research areas stay visible. The query, other filters
and expanded paper are part of the URL. Interface labels follow the selected
language, while summaries and bibliographic details retain the source text.

## Open Question Reading Blocks

Necessary definitions, constructions and propositions precede the question.
Source-backed mathematical blocks use a restrained left rule, a descriptive
serif heading and ordinary upright prose. Source numbering belongs to the
compact reference line, not an unexplained heading or badge. These blocks have
no card shadow, full enclosing border, proof-status icon or additional tab.
Background concepts, parameter descriptions and historical examples share one
Definitions & Notation disclosure. All conditions needed to read the question
remain visible in the essential setup or statement.

Inline mathematics stays in normal text flow. Display equations have enough
vertical space for scripts, fractions and delimiters; related expressions use
authored mathematical alignment. Horizontal scrolling is a single-equation
fallback, never a default rectangle around every symbol. Do not mask overflow
by clipping content or hiding required scrolling controls. Formula layout checks
include narrow screens, text zoom, font loading and expanded definitions.

## Analysis instance pages

The heading summarizes the instance using parameters appropriate to its target.
Family and instance pages open with the structure overview expanded, including
instances with browsable results. Readers can jump straight to the results or
collapse the diagram. Filtering and returning from a result or comparison
preserve the reader's choice.

Directory counts, matrix cells and result lists use the same active record IDs.
A default matrix link carries `result_scope=cost` alongside the key model and
either `rounds` or `scope=variable`. A specific goal uses `goal` instead.
An unfiltered instance URL includes structural properties and bounds. Historical
records remain accessible through their detail URLs and audit coverage remains
separate. Section publication counts use distinct publication URLs.

The list reports matching configurations and display groups separately. A family
can split across groups when conditions differ. Pagination keeps each group
intact. Only the current 24-group page of each open section mounts a table.
A single matching section opens automatically. Changing filters or sorting resets
pages and retains matching open sections. Narrow screens keep search and active
conditions visible while the filter controls are closed.

History entries store section pages, open rows, parameter choices and structure
views. Detail and comparison links carry the originating view through browser
history. Restoration checks the data revision, instance and filter scope before
placing focus on the originating link. If the link is unavailable, focus falls
back to its section or the results heading.

## Analysis attack surfaces

Instance result pages show all attack surfaces together, with no attack-surface
tabs or selector. Algorithmic, Side-channel and Fault injection are section
headings, not navigation modes. Search and filters apply across the whole instance.

Every result section is keyed by attack surface and method or structural kind.
Each surface has its own heading. Supporting properties and bounds remain
inside their own surface, and fault methods retain individual subsections.
Scientific methods, result IDs, costs and source-native conditions are unchanged.

Old `attack_surface` URL parameters are ignored by list, detail and comparison
pages and are not propagated by their generated links. Other filters, exact IDs
and comparison selections remain intact. Clearing filters restores the whole
instance. Section expansion and pagination remain independent. The low-level
filter still supports explicit surface queries for research tools; only the UI's
retired tab state is discarded.

Side-channel method labels identify the leakage-assisted setting. Recorded power
or EM access stays visible beside the costs; full cipher rounds are not replaced
by leakage-observation depth. Partial recovery retains its stated output width.
Comparisons preserve the scientific comparator's cross-surface rejection.

## Review

Hard-problem result tables use four columns with type-specific meanings: algorithms
show problem/conditions, resources and guarantees; reductions show directed
endpoints, overhead and conditional guarantees; computations show instances,
environments, resources and observed outcomes. The existing vertical sections
remain, without additional tabs, filters or promotional panels.

Reviewed presentation annotations may provide a short title, applicability notes,
a guarantee summary and a qualified time headline. A headline never replaces the
source expression, its units, bound/estimate qualifier or accounting. Missing
annotations fall back to the recorded scientific text, not title/ID heuristics.
All supplied resource coordinates remain visible, including memory, logical
qubits, unknowns and conflicts. Overflowing resource expressions move to a
full-width row immediately below their result, using the shared glyph-measurement
hook; they are mounted once and never hidden behind a disclosure.

Citation and research provenance share a quiet metadata line. Proved results do
not receive a generic Theorem badge; their basis remains in detail metadata.
Conditional, heuristic, oracle, memory-model and conflict qualifications remain
visible. Resource details precede parameters. Source theorem identifiers stay in
the scientific record and evidence, while explicit display titles may omit them.
No cross-model winner or automatic complexity class is inferred.

- Check English and Chinese at 320, 375, 768 and 1440 pixels.
- Confirm chapter/entry hierarchy in color and grayscale.
- Check complete long names, status labels and public/internal counts.
- Test navigation, keyboard focus, font fallback and reduced motion.
- Verify public and local builds and affected browser regressions.

## Font provenance

Source Serif 4 is distributed unmodified under its bundled SIL Open Font License
1.1. Both files come from `WOFF2/OTF/` in `adobe-fonts/source-serif`, commit
`80d3f8894c09c937bebfa9011247d2e1c79fd6f4` (font version 4.327).
The fonts and complete upstream license live in `public/fonts/source-serif/`.
Unit tests verify the license bytes and both font checksums.

| Font | SHA-256 |
| --- | --- |
| `SourceSerif4-Semibold.otf.woff2` | `7eff2d2fde32c42992e723eb24dcc6dc5b640ef0da97ce373cd38e0604202e30` |
| `SourceSerif4-Bold.otf.woff2` | `c1c3741a0292062e9694c927cf483fa24d725b4e5a64b5af73f411e2a0a631ce` |

The license is also included in the generated distribution notices. Browsing
and ordinary builds never download a font from a third-party service.
