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
controls. English page and chapter headings use the self-hosted Source Serif 4
Semibold face. Primitive names, controls, metadata and scientific body text use
the existing system sans-serif stack. Chinese headings use the system UI stack
with a separate size scale. Mathematical typography remains unchanged.

The home masthead contains only the project title and a divider, followed by three
primary collection cards and an implementation entrance marked TBD. Collection artwork is
decorative and hidden from assistive technology.
The four locally bundled WebP illustrations in `src/assets/home/` share muted
colors, fine contours and shallow, matte dimensionality. Open questions uses a
folded mathematical surface; symmetric cryptanalysis uses a Feistel-round motif;
asymmetric cryptanalysis uses a lattice with an off-lattice target; implementation
uses an exploded chip. These are thematic illustrations, not theorem statements,
measured results or complete cipher specifications.

Artwork occupies a separate upper-right area, clear of the HTML heading and TBD
badge. Planned cards keep smaller, quieter illustrations and remain labelled TBD.
Primary artwork lifts slightly on hover or keyboard focus; reduced-motion mode
disables the movement. Every image has empty alt text and ignores pointer input;
the link's real heading remains its accessible label. No promotional paragraphs
or aggregate research statistics are added to the home page.

Images are generated offline, with transparent backgrounds and a common 1200 by
800 canvas. No image API or credential is used in the website. The user's original
upload is retained but not imported; replaced generated art and generation
records remain local. Browser checks verify all four assets load and their visible
pixels stay clear of headings at narrow and wide viewport sizes.

The primitive directory uses section rules and larger chapter headings, two
columns on wide screens and one on narrow screens. A singleton category uses a
horizontal entry on desktop. Instance and result counts remain distinct; a
withdrawal badge carries text and retains its full label as a title.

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
1.1. The upstream file is `WOFF2/OTF/SourceSerif4-Semibold.otf.woff2` at
`adobe-fonts/source-serif`, commit
`80d3f8894c09c937bebfa9011247d2e1c79fd6f4` (font version 4.327).
The font and complete upstream license live in `public/fonts/source-serif/`.
The font SHA-256 is
`7eff2d2fde32c42992e723eb24dcc6dc5b640ef0da97ce373cd38e0604202e30`;
unit tests verify both the original font and license bytes.
The license is also included in the generated distribution notices. Browsing
and ordinary builds never download a font from a third-party service.
