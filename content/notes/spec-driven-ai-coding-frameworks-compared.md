---
title: "Spec-Driven AI Coding Frameworks Compared: OpenSpec, Spec Kit, EGM & Superpowers"
seoTitle: "OpenSpec vs Spec Kit vs EGM vs Superpowers (2026 Dev Guide)"
date: "2026-12-11"
updatedAt: "2026-12-11"
summary: "Compare OpenSpec, GitHub Spec Kit, Google EGM, Superpowers, and BMAD across brownfield fit, fresh-context design reviews, TDD rigor, and token cost."
category: ".NET & Architecture"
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
    answer: "OpenSpec is strongest for brownfield enterprise repositories because it separates long-lived system specs from small, per-change delta folders (~250 lines). Instead of regenerating entire feature specifications on every pull request, engineers express only ADDED, MODIFIED, and REMOVED requirements, keeping context windows lean and Git diffs reviewable."
  - question: "How does Google's Elephant-Goldfish Model prevent AI bias?"
    answer: "Google's Elephant-Goldfish Model (EGM) isolates long-term codebase memory from design and code critique. The Elephant session holds repository history and implementation decisions, while the Goldfish reviewer spawns with a fresh context containing only the spec, diff, and invariants—eliminating confirmation bias and conversational anchoring."
  - question: "Why do multi-agent frameworks burn so many tokens?"
    answer: "Multi-agent methodologies like BMAD assign distinct personas—Analyst, PM, Architect, Scrum Master, and Developer—into separate agent turns. Each handoff reloads repository context, prior artifacts, and system prompts, multiplying input token volume by 3x to 5x compared with single-agent delta workflows that reuse concise Markdown specs."
  - question: "Can teams mix OpenSpec with TDD skills?"
    answer: "Yes, combining a portable spec format like OpenSpec with a behavioral discipline skill like Superpowers is one of the highest-leverage setups available. OpenSpec governs what changes in Git (`specs/` and `changes/`), while Superpowers governs how the coding agent builds each task through strict Red-Green-Refactor TDD loops."
---

In [Part 1 of this series](/notes/spec-driven-development-enterprise-ai/), we examined why prompt-first "vibe coding" breaks on enterprise codebases: context amnesia, silent architectural drift, and unreviewable PRs. Once teams adopt Spec-Driven Development (SDD), the next failure mode is tool confusion—comparing file formats against execution habits as if they solved the same problem.

Evaluating **OpenSpec**, **GitHub Spec Kit**, **Google's Elephant-Goldfish Model (EGM)**, **Superpowers**, and **BMAD** requires separating *what* lives in Git from *how* an agent reasons, reviews, and tests.

## Three Distinct Layers (Don't Compare Apples to Oranges)

Spec-driven AI tooling spans three distinct architectural layers: portable spec formats that persist intent in Git, phase-gated methodologies that orchestrate multi-role discovery and planning, and behavioral discipline skills that constrain how an agent reasons and writes tests. Treating a format as a workflow guarantees misaligned expectations.

### 1. Portable Spec Formats (`OpenSpec`, `GitHub Spec Kit`)

Portable spec formats define Markdown schemas and change layouts committed directly into Git. Their job is **tool-agnostic persistence**: whether engineers use Claude Code, Codex, Cursor, or Antigravity, everyone reads the same structured truth.

- **OpenSpec** targets existing systems by separating baseline capabilities from proposed change deltas.
- **GitHub Spec Kit** targets greenfield delivery through a sequential `.specify/` pipeline (`constitution` -> `spec` -> `plan` -> `tasks`).

### 2. Phase-Gated Methodologies (`BMAD`, `GSD`)

Phase-gated methodologies wrap delivery in structured stages and specialized roles. **BMAD** splits work across Analyst, PM, Architect, Scrum Master, and Developer personas with formal handoff artifacts. **GSD** (Get Shit Done) isolates research, planning, execution, and verification into fresh subagent phases so context rot never degrades code mid-sprint.

### 3. Behavioral Discipline Skills (`Superpowers`, `/grill-me`, `EGM`)

Behavioral skills define no permanent repository folder schema; they constrain execution habits at runtime:

- **Superpowers** enforces pre-code brainstorming, subagent-per-task isolation, strict Red-Green-Refactor TDD, and verification-before-completion gates.
- **Socratic `/grill-me` interviews** interrogate edge cases, failure modes, and invariants before planning starts.
- **Google's Elephant-Goldfish Model (EGM)** splits long-term memory ("Elephant") from stateless critique ("Goldfish") so one context never grades its own work.

## Head-to-Head Comparison Matrix

Each SDD framework makes deliberate trade-offs across codebase mapping, requirement shaping, design critique, build rigor, drift detection, and token cost. Formats like OpenSpec and Spec Kit excel at Git-backed traceability, while Superpowers and EGM harden execution and review quality at lower token overhead than full multi-persona suites like BMAD.

| Framework | Primary Layer | Codebase Mapping | Requirement Shaping | Design Critique | Build Discipline | Drift Detection | Token Overhead |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **OpenSpec** | Portable Spec Format | Living `openspec/specs/` baseline | Scoped `proposal.md` + delta specs | Human PR review of ~250-line diffs | Delegate to dev / skill | Explicit archive merge into `specs/` | **Low (1x)** |
| **GitHub Spec Kit** | Portable Spec Format | `constitution.md` + `plan.md` | `/speckit.specify` user journeys | `/speckit.clarify` checklist gate | Task list execution (`/speckit.implement`) | Manual re-sync of `spec.md` | **Low–Med (1.5x)** |
| **Google EGM** | Context / Review Pattern | Elephant retains repo mental model | Socratic alignment in Elephant | Fresh-context Goldfish adversarial review | Enforced via Goldfish diff check | Goldfish audits diff vs. invariants | **Medium (2x)** |
| **Superpowers** | Behavioral Skill | Reads target files per subagent | Mandatory pre-code design interview | Subagent spec-compliance check | **Strict per-task Red-Green-Refactor TDD** | Verification gate before claiming done | **Medium (2x)** |
| **BMAD** | Phase-Gated Methodology | Analyst + Architect discovery docs | PM PRD + epic/story sharding | Architect + PO cross-check gates | Dev persona implements sharded stories | Scrum Master story-state tracking | **High (3x–5x)** |

Notice the gaps in every row. **OpenSpec** keeps diffs small, yet will not stop an agent from skipping tests. **Superpowers** enforces strict TDD, yet leaves no durable capability tree after merge unless paired with a spec format. **BMAD** covers nearly every stage natively, but pays a heavy token tax on routine changes.

## Greenfield vs. Brownfield Trade-Offs

Brownfield enterprise repositories reward lightweight delta formats like OpenSpec (~250 lines per change) over full-feature re-specifications like Spec Kit, which shine on greenfield builds. Regardless of format, pairing implementation with EGM's stateless "Goldfish" review eliminates confirmation bias, while Superpowers enforces strict per-task TDD execution.

### Why OpenSpec Fits Brownfield Enterprise Repos

In a mature .NET monolith or TypeScript platform, teams cannot rewrite full-system docs before shipping a webhook fix. **OpenSpec** solves brownfield adoption with two folders: `openspec/specs/` holds accepted system truth per domain, while `openspec/changes/<change-id>/` isolates only what the active PR modifies.

```text
my-enterprise-service/
├── AGENTS.md
├── openspec/
│   ├── project.md
│   ├── specs/
│   │   ├── auth/spec.md              # Current production truth
│   │   └── billing-webhooks/spec.md
│   └── changes/
│       └── add-idempotency-key/
│           ├── proposal.md           # Why + scope (~40 lines)
│           ├── design.md             # Trade-offs (~80 lines)
│           ├── tasks.md              # Atomic steps (~40 lines)
│           └── specs/
│               └── billing-webhooks/
│                   └── spec.md       # ADDED/MODIFIED/REMOVED deltas (~90 lines)
└── src/
```

A typical OpenSpec change totals **~250 lines across four small files**, keeping human reviews and LLM context windows bounded. Inside `changes/add-idempotency-key/specs/billing-webhooks/spec.md`, the agent writes surgical deltas instead of regenerating the entire billing specification:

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

After merge, `openspec archive` folds those deltas back into `openspec/specs/billing-webhooks/spec.md`, keeping living specs accurate without stalling delivery.

### Why GitHub Spec Kit Fits Greenfield Builds

**GitHub Spec Kit** organizes delivery under `.specify/`: a permanent `memory/constitution.md` plus per-feature `spec.md`, `plan.md`, and `tasks.md` driven by slash commands (`/speckit.constitution`, `/speckit.specify`, `/speckit.plan`, `/speckit.tasks`, `/speckit.implement`).

On greenfield microservices or clean bounded contexts, this top-down funnel shines: teams lock stack rules in `constitution.md` and validate user journeys before writing architecture plans. On brownfield repos, generating full-feature `spec.md` bundles for small fixes adds heavy ceremony.

### How Google's Elephant-Goldfish Model (EGM) Kills Confirmation Bias

When one session designs a schema, writes code, and reviews its own PR, **conversational anchoring** sets in: the model remembers its earlier shortcuts and rationalizes away edge-case bugs.

Google's **Elephant-Goldfish Model (EGM)** prevents self-approval through context asymmetry:

1. **Elephant (Builder):** Retains full repo history, ADR context, and implementation trade-offs across the build session.
2. **Goldfish (Critic):** Spawns with zero conversation history, receiving strictly three inputs—the approved spec delta, the constitution, and `git diff`.

Without memory of the Elephant's rationalizations, the Goldfish audits the diff like an external principal engineer, catching missing auth checks and contract mismatches.

### Why Superpowers Enforces Strict Per-Task TDD

Left unconstrained, coding agents write hundreds of implementation lines first and backfill tests that merely mirror their own bugs. **Superpowers** blocks that behavior with three hard gates:

- **Failing test first:** Write the test, run it, and observe the expected failure before editing production code.
- **Subagent per task:** Execute each step in `tasks.md` inside a clean subagent, followed by spec-compliance and code-quality reviews.
- **Fresh verification:** Never claim completion without fresh passing test output.

When teams suffer from brittle happy-path code, Superpowers delivers higher reliability per token than adding extra planning personas.

## The Cost of Mixing Tools (And What Dev Frameworks Miss)

Mixing multiple SDD frameworks creates folder portability traps and duplicate sources of truth that confuse coding agents and inflate token spend. Worse, dev-focused frameworks still leave security boundaries and independent QA validation exposed—gaps that require dedicated verification pipelines covered in Part 3.

### Folder Portability Traps and Duplicate Truths

Installing multiple spec frameworks in one repository creates conflicting truth trees. When `.specify/`, `openspec/`, and `_bmad-output/` coexist on `main`, agents read stale `plan.md` files alongside active `changes/` deltas and invent contradictory constraints.

Enforce one rule: **one repo-committed spec format, one behavioral execution layer.** For enterprise brownfield teams, pairing **OpenSpec + Superpowers + EGM review** inside `AGENTS.md` keeps workflows portable across IDEs without folder bloat:

```markdown
# AGENTS.md (Repository Constitution)
## Spec & Change Workflow
- Source of truth for existing behavior: `openspec/specs/`
- Every feature or non-trivial fix starts with an approved delta under `openspec/changes/<id>/`
- Do NOT create `.specify/` or duplicate `PRD.md` files outside `openspec/`

## Build & Review Discipline
- Follow Red-Green-Refactor TDD per task in `tasks.md`: observe a failing test before writing production code
- Before opening a PR, run a fresh-context review comparing ONLY `openspec/changes/<id>/specs/` + `git diff` against this constitution
```

### Token Economics: Single-Delta vs. Multi-Persona Swarms

Token spend grows nonlinearly with handoffs. A BMAD pipeline cycling through Analyst, PM, Architect, Scrum Master, and Dev reloads large context payloads across five or more sessions before code compiles—justified mainly for ambiguous greenfield discovery. For routine brownfield work, a ~250-line OpenSpec delta plus per-task TDD subagents achieves higher correctness at roughly one-third to one-half the token cost.

### What Dev Frameworks Still Miss: Security and Independent QA

Even OpenSpec, Superpowers, and EGM together optimize **implementation alignment**, not **adversarial QA or security gates**. When one repo workflow generates both feature code and unit tests from the same delta, teams still risk circular validation, RBAC gaps, and broken cross-repo contracts.

In [Part 3: Beyond Vibe Testing: Spec-Driven AI QA, Playwright Agents & Contract Gates](/notes/spec-driven-ai-qa-testing-frameworks/), we cover how Playwright Test Agents, BMAD TEA, and OpenAPI contract gates close that verification gap. Then, in [Part 4: The Enterprise Pick: A Scalable Spec-Driven AI Dev & QA Architecture](/notes/enterprise-spec-driven-ai-architecture-blueprint/), we combine all layers into a 30-day enterprise rollout blueprint.
