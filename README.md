# CryptoFrontierAtlas

**[Visit the Atlas](https://lhsxb8.github.io/CryptoFrontierAtlas/)** · [Report an issue](https://github.com/lhsxb8/CryptoFrontierAtlas/issues/new/choose)

A source-backed cryptography research atlas with searchable open questions,
symmetric and asymmetric algorithm directories, and cryptanalytic result views.
The AI Progress timeline highlights AI-assisted research and links each paper
to its Atlas records when available.

## Why this project

Recent AI breakthroughs in mathematics have exceeded everyone's imagination.
Cryptography connects deep mathematical theory with real-world security: its
questions can be as abstract and demanding as those of pure mathematics, while
their answers shape the security of systems we rely on every day.

We built CryptoFrontierAtlas to bring more attention to this field and help
people follow progress in theoretical cryptanalysis clearly and efficiently.
The atlas connects precise open questions and cryptanalytic results to their
sources, making attack assumptions, complexity bounds, success probabilities
and unresolved issues easier to inspect.

No team can understand every research direction in cryptography equally well.
We sincerely invite researchers, students and other readers to help maintain
this resource by reporting omissions, correcting mistakes and suggesting
improvements through GitHub Issues. Our editorial priorities are traceable
sources, explicit assumptions and verifiable conclusions.

## Coverage

CryptoFrontierAtlas organizes open questions, cryptographic algorithms and hard
problems, and source-backed cryptanalytic results.

<!-- paper-coverage:start -->
| Area | Papers | Questions / Results |
| --- | ---: | ---: |
| Open Questions | 188 | 214 |
| Symmetric Cryptanalysis | 173 | 1823 |
| Asymmetric Cryptanalysis | 29 | 48 |
| Implementation | 0 | 0 |
<!-- paper-coverage:end -->

Papers count unique research works, grouping their editions. Questions / Results
counts question records for Open Questions and distinct recorded configurations
for cryptanalysis, deduplicating detailed records and index entries. Hard-problem
analyses contribute to Asymmetric Cryptanalysis.
See [coverage and collection](docs/literature-coverage.md).

Application version: **v1.0.6** · [Version policy](docs/versioning.md)

## Quick start

Use Node.js 24 LTS and npm:

```sh
npm ci
npm run dev
```

## Development

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run check` | Run tests, type checking and data validation |
| `npm run build` | Build the website in `dist/` |
| `npm run preview` | Validate and preview the public build on loopback |
| `npm run test:ui` | Run desktop and mobile browser tests |
| `npm run check:release` | Validate release files and assets |
| `npm run check:published-data` | Validate the included analysis snapshot |
| `npm run check:publication-fields` | Check independent field-publication permissions |
| `npm run update:coverage` | Refresh README paper and question/result counts from public records |

See [Contributing](CONTRIBUTING.md) for the development workflow and
[Cryptanalysis data](docs/cryptanalysis.md) for data tooling.

## Project layout

```text
src/             React application, feature views and shared components
lib/             scientific semantics and Node data adapters
build/           Vite integration and distribution assets
schemas/         data contracts and the result taxonomy
data/questions/  question records, manifest and taxonomy
data/primitives/ public primitive definitions, instances and specification links
data/cryptanalysis-public/ published analysis snapshot and content manifest
data/ai-progress.json      curated timeline of AI-assisted research
scripts/         checks and maintenance commands
tests/           unit, integration and browser tests
docs/            architecture, data contracts, contribution and release guides
```

## Contribute

Use **Report** in the website header or a GitHub Issue template to submit a
paper, a Lean formalization or a preprint, report a data correction or omission,
or suggest a website improvement. Research submissions identify the source
version, claim, assumptions, costs, success event and evidence. A simple
correction or website report uses a shorter form.

The project generally does not accept unsolicited external pull requests.
Please open an issue first: maintainers review the evidence and integrate
accepted updates into the maintained dataset and application. A maintainer may
invite a scoped pull request after discussion. Maintainer and dependency-update
pull requests remain part of the checked development workflow.

See the [submission guide](docs/result-submissions.md) and
[contributor guide](CONTRIBUTING.md). Report security vulnerabilities privately
as described in [SECURITY.md](SECURITY.md).

## Documentation

- [Architecture](docs/architecture.md)
- [Using the atlas](docs/usage.md)
- [Question dataset](docs/questions.md) and [data contract](docs/data-contract.md)
- [Analysis model](docs/data-model.md) and [cryptanalysis data](docs/cryptanalysis.md)
- [Published analysis data](docs/published-data.md)
- [Primitive directory](docs/primitives.md) and [version policy](docs/versioning.md)
- [Release guide](docs/releasing.md)
- [Security policy](SECURITY.md)

## License

Software and schemas: [Apache-2.0](LICENSE).
Original curated question and primitive-directory data: [CC BY 4.0](LICENSE-DATA.md).
Original curated analysis data uses the same CC BY 4.0 terms; see its
[scope notice](data/cryptanalysis-public/README.md).
Cited publications and external artifacts retain their own rights.
Website dependency licenses are included in [THIRD_PARTY_NOTICES.txt](THIRD_PARTY_NOTICES.txt).
