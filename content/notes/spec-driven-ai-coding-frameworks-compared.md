---
title: "Spec-Driven AI Coding Frameworks Compared: OpenSpec, Spec Kit, EGM & Superpowers"
seoTitle: "OpenSpec vs Spec Kit vs EGM vs Superpowers (2026 Dev Guide)"
date: "2026-12-12"
updatedAt: "2026-12-12"
summary: "Compare OpenSpec, GitHub Spec Kit, Google EGM, Superpowers, and BMAD across brownfield fit, fresh-context design reviews, TDD rigor, and token cost."
category: "AI Engineering"
tags:
  - "OpenSpec"
  - "Spec Kit"
  - "AI Agents"
  - "Spec-Driven Development"
  - "Workflow"
featured: false
series:
  name: "Enterprise Spec-Driven AI Engineering"
  part: 2
  total: 4
relatedTools:
  - "json-to-csharp-ts"
  - "text-diff"
  - "yaml-json"
faqs:
  - question: "Which SDD framework is best for brownfield enterprise repos?"
    answer: "OpenSpec is usually the easiest fit for brownfield enterprise repositories because it separates long-lived baseline specs from small, per-PR change folders. Engineers only describe ADDED, MODIFIED, and REMOVED requirements for the active ticket instead of regenerating entire feature specifications every time a service changes."
  - question: "How does Google's Elephant-Goldfish Model prevent AI bias?"
    answer: "Google's Elephant-Goldfish Model (EGM) splits long-term codebase memory from critique. The Elephant session carries repository context and builds the change, while a fresh Goldfish session reviews only the spec, constitution, and git diff with zero prior chat history—eliminating conversational anchoring and self-justification."
  - question: "Why do multi-agent frameworks burn so many tokens?"
    answer: "Multi-persona methodologies like BMAD pass work sequentially through Analyst, PM, Architect, Scrum Master, and Developer turns. Each handoff re-reads repository context, system instructions, and earlier documents, multiplying token consumption and latency compared to a single coding session reading one compact spec delta."
  - question: "Can teams mix OpenSpec with TDD skills?"
    answer: "Yes, and that combination works well in practice because the two tools do different jobs. OpenSpec manages the Git artifacts (`openspec/specs/` and `openspec/changes/`) so teams agree on what changes, while Superpowers enforces how the coding agent executes each task using strict Red-Green-Refactor TDD."
---

In [Part 1 of this series](/notes/spec-driven-development-enterprise-ai/), we looked at why prompt-first AI coding breaks down in large codebases: context vanishes between sessions, architecture drifts, and reviewers drown in bloated diffs. Once an engineering team decides to try Spec-Driven Development (SDD), the next headache is sorting through tools that look similar in blog posts yet operate at completely different layers.

Comparing **OpenSpec**, **GitHub Spec Kit**, **Google's Elephant-Goldfish Model (EGM)**, **Superpowers**, and **BMAD** only makes sense once you separate *what* gets committed to Git from *how* an agent plans, codes, and critiques diffs.

## Three Distinct Layers (Don't Compare Apples to Oranges)

Spec-driven AI tooling falls into three distinct layers: portable spec formats stored in Git, phase-gated methodologies that coordinate multi-role workflows, and behavioral discipline skills that shape how an agent writes and tests code. Comparing a Markdown folder convention directly against a TDD execution skill leads teams to pick overlapping tools or miss obvious gaps.

### 1. Portable Spec Formats (`OpenSpec`, `GitHub Spec Kit`)

Portable spec formats define Markdown schemas and directory conventions checked straight into Git. Their value is tool independence: whether one engineer uses Cursor, another uses Claude Code, and a third uses Antigravity, everyone reads the same files.

- **OpenSpec** targets existing systems by splitting baseline specs (`specs/`) from small PR-scoped deltas (`changes/`).
- **GitHub Spec Kit** targets greenfield builds with a top-down `.specify/` pipeline (`constitution` -> `spec` -> `plan` -> `tasks`).

### 2. Phase-Gated Methodologies (`BMAD`, `GSD`)

Phase-gated methodologies wrap software delivery in structured stages and role handoffs. **BMAD** splits planning and implementation across Analyst, PM, Architect, Scrum Master, and Developer personas with formal documents between stages. **GSD** (Get Shit Done) runs research, planning, execution, and verification inside isolated subagent phases to prevent context rot over long tasks.

### 3. Behavioral Discipline Skills (`Superpowers`, `/grill-me`, `EGM`)

Behavioral skills impose no permanent folder layout on your repo; they govern runtime habits:

- **Superpowers** requires a design check before coding, isolated task execution, strict Red-Green-Refactor TDD, and verified test output before claiming completion.
- **Socratic `/grill-me` interviews** push the engineer to resolve edge cases and failure modes before an implementation plan gets written.
- **Google's Elephant-Goldfish Model (EGM)** pairs a memory-rich builder ("Elephant") with a zero-history reviewer ("Goldfish") so the same session never grades its own shortcuts.

## Head-to-Head Comparison Matrix

Each framework trades off ceremony, review rigor, and token cost differently. Lightweight formats like OpenSpec keep brownfield diffs readable, Spec Kit guides greenfield structure, while EGM and Superpowers tighten review and test discipline without requiring full multi-persona orchestration on every pull request.

| Framework | Layer & Best Fit | How It Shapes & Reviews | Build Discipline | Cost & Friction |
| :--- | :--- | :--- | :--- | :--- |
| **OpenSpec** | Portable Spec Format; brownfield services & monorepos | Living `specs/` + small `proposal.md` and `spec-delta.md` per PR; human or agent reviews compact diffs | Delegates build habits to the developer or an attached TDD skill | **Low cost, low friction**; ~250 lines per change, archives back into `specs/` |
| **GitHub Spec Kit** | Portable Spec Format; greenfield apps & new services | `constitution.md` + `/speckit.specify` -> `/speckit.clarify` -> `plan.md` | Drives `/speckit.implement` through generated `tasks.md` | **Low–medium cost**; full feature specs feel heavy on small brownfield fixes |
| **Google EGM** | Review & Context Pattern; high-risk diffs & architecture PRs | Elephant holds repo context; stateless Goldfish critiques only spec, constitution, and `git diff` | Enforces separation between author and critic at review time | **Medium cost**; requires spawning a clean review pass per milestone |
| **Superpowers** | Behavioral Discipline Skill; teams battling sloppy AI code | Mandatory pre-code design Q&A + per-task spec-compliance subagent review | **Strict Red-Green-Refactor TDD**; must observe failing test first | **Medium cost**; strict gates slow down trivial throwaway edits |
| **BMAD** | Phase-Gated Methodology; ambiguous greenfield epics | Multi-role Analyst, PM, Architect, and PO alignment artifacts | Dev persona builds sharded stories tracked by Scrum Master | **High cost & ceremony**; multi-persona handoffs cause review fatigue on routine tickets |

Look at what each row leaves uncovered. **OpenSpec** keeps specs concise, yet will not stop an agent from writing tests after the fact. **Superpowers** enforces test-first discipline, yet leaves no durable capability tree after a branch merges unless paired with a spec format. **BMAD** covers discovery through delivery, but running five personas for a normal API ticket burns both tokens and reviewer patience.

## Greenfield vs. Brownfield Trade-Offs

Brownfield enterprise repositories favor delta-based formats like OpenSpec over full-feature specifications like Spec Kit, which perform best when building new services from scratch. Regardless of the file format you pick, pairing execution with EGM's stateless Goldfish review reduces self-approval bias, while Superpowers keeps per-task TDD honest.

### Why OpenSpec Fits Brownfield Enterprise Repos

In a live .NET monolith or TypeScript platform, nobody has time to document forty existing endpoints before fixing one billing bug. **OpenSpec** fits brownfield work because `openspec/specs/` holds only the domains you have touched, while `openspec/changes/<id>/` isolates the delta for the active PR:

```text
my-enterprise-service/
├── AGENTS.md
├── openspec/
│   ├── project.md
│   ├── specs/
│   │   ├── auth/spec.md              # Accepted behavior for touched domains
│   │   └── billing-webhooks/spec.md
│   └── changes/
│       └── add-idempotency-key/
│           ├── proposal.md           # Scope + non-goals (~40 lines)
│           ├── design.md             # Trade-offs (~80 lines)
│           ├── tasks.md              # Step-by-step files (~40 lines)
│           └── specs/
│               └── billing-webhooks/
│                   └── spec.md       # ADDED/MODIFIED/REMOVED deltas (~90 lines)
└── src/
```

Instead of reloading an entire domain spec, the agent writes only what changes:

```markdown
## ADDED Requirements
### Requirement: Idempotent Webhook Ingestion
The ingestion endpoint MUST deduplicate retries using `X-Idempotency-Key` within 24 hours.

#### Scenario: Duplicate delivery returns cached acknowledgment
- **WHEN** `POST /webhooks/stripe` arrives with a previously processed `X-Idempotency-Key`
- **THEN** the service returns `200 OK` without re-enqueueing downstream ledger events

## MODIFIED Requirements
### Requirement: Missing Signature Header Handling
Requests lacking `X-Stripe-Signature` MUST return `401 Unauthorized` before idempotency lookup.
```

After merge, archiving the change merges those deltas into `openspec/specs/billing-webhooks/spec.md`, keeping the baseline spec current.

### Why GitHub Spec Kit Fits Greenfield Builds

**GitHub Spec Kit** structures work under `.specify/` with `memory/constitution.md` plus per-feature `spec.md`, `plan.md`, and `tasks.md` generated via `/speckit.constitution`, `/speckit.specify`, `/speckit.plan`, and `/speckit.tasks`. When standing up a new microservice with clean boundaries, forcing user journeys and architecture plans upfront pays off. On legacy codebases, writing full `spec.md` bundles for two-day tickets quickly feels bureaucratic.

### How Google's Elephant-Goldfish Model (EGM) Kills Confirmation Bias

When the same AI session picks an architecture, writes the code, and reviews the resulting PR, **conversational anchoring** kicks in. The model remembers why it skipped a validation check twenty turns ago and rationalizes the omission.

**EGM** breaks that bias using context asymmetry:

1. **Elephant (Builder):** Keeps the long-running repo mental model, trade-offs, and implementation thread.
2. **Goldfish (Critic):** Starts cold with zero chat history, seeing only the repo constitution, the approved spec delta, and `git diff`.

Because the Goldfish has no memory of the Elephant's rationalizations, it flags missing authorization checks, ignored invariants, and scope creep much like an external reviewer.

### Why Superpowers Enforces Strict Per-Task TDD

Left on their own, coding agents write 300 lines of implementation first and tack on tests that mirror their own bugs. **Superpowers** interrupts that habit with hard execution rules: observe a failing test before writing production code, run each `tasks.md` step in an isolated subagent, and require fresh passing test output before reporting completion.

## Practical Gotchas and What Dev Frameworks Miss

Mixing multiple spec frameworks inside one repository creates conflicting folder trees and stalls coding agents, while skipping explicit `AGENTS.md` pointers causes agents to ignore nested documentation. Even a clean OpenSpec, Superpowers, and EGM setup still leaves security checks and independent QA validation outside the dev loop.

### 1. Agents Ignore Nested READMEs Unless `AGENTS.md` Points to Them

One common failure mode in real teams: engineers write great documentation in `docs/adr/` or `openspec/specs/`, commit it, and wonder why their coding agent keeps violating those rules. Most agents only auto-load the root `AGENTS.md` (or `CLAUDE.md`) file. Unless your root `AGENTS.md` explicitly tells the agent which `openspec/` folders and ADRs to read before editing a domain, the model will happily ignore nested Markdown files.

### 2. Multi-Agent Ceremony Fatigue and Duplicate Truths

Do not install `.specify/`, `openspec/`, and `_bmad-output/` in the same repository. Agents read conflicting plans across folders and invent contradictory requirements. Similarly, avoid forcing multi-persona BMAD ceremonies onto routine bug fixes; engineers start skimming AI-generated PRDs instead of reading them, which defeats the point of specifying intent.

Pick **one spec format** and **one execution discipline**. For brownfield services, tying **OpenSpec + Superpowers + EGM review** together in `AGENTS.md` stays lean and works across IDEs:

```markdown
# AGENTS.md (Repository Constitution)
## Spec & Change Workflow
- Baseline specs live under `openspec/specs/` — read the matching domain spec before editing `src/`.
- Non-trivial changes require an approved delta under `openspec/changes/<id>/` before coding.
- Do NOT create duplicate `.specify/` or standalone `PRD.md` files.

## Build & Review Discipline
- Execute `tasks.md` with Red-Green-Refactor TDD: observe a failing test before writing production code.
- Before opening a PR, run a fresh-context review comparing ONLY `openspec/changes/<id>/specs/` + `git diff` against this file.
```

### 3. Security and Independent QA Sit Outside Dev Frameworks

Dev-focused SDD frameworks align implementation with the developer's spec, but if one team's workflow writes both feature code and unit tests from the same delta, circular validation and cross-repo API drift still slip through. In [Part 3: Beyond Vibe Testing: Spec-Driven AI QA, Playwright Agents & Contract Gates](/notes/spec-driven-ai-qa-testing-frameworks/), we tackle how Playwright Test Agents, BMAD TEA risk tiers, and OpenAPI contract gates verify software independently. In [Part 4: The Enterprise Pick: A Scalable Spec-Driven AI Dev & QA Architecture](/notes/enterprise-spec-driven-ai-architecture-blueprint/), we put all of these pieces into a three-layer architecture.

## Official Docs & Quick Install

Before adopting any tool across a team, read the upstream repository docs and test the workflow on a single non-critical branch:

- **OpenSpec:** [github.com/Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec) (`npm install -g @fission-ai/openspec@latest`)
- **GitHub Spec Kit:** [github.com/github/spec-kit](https://github.com/github/spec-kit) (`uv tool install specify-cli --from git+https://github.com/github/spec-kit.git`)
- **Google Elephant-Goldfish Model (EGM):** [egm.dev](https://egm.dev/) and [github.com/google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model)
- **Superpowers:** [github.com/obra/superpowers](https://github.com/obra/superpowers) (install as a skill/plugin in Claude Code, Codex, or Cursor)
- **BMAD Method:** [github.com/bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) (`npx bmad-method install`)
