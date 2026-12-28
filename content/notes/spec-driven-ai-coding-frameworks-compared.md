---
title: "Spec-Driven AI Coding Frameworks Compared: OpenSpec, Spec Kit, EGM, Superpowers & BMAD"
seoTitle: "OpenSpec vs Spec Kit vs EGM vs Superpowers vs BMAD"
date: "2026-12-12"
updatedAt: "2026-12-28"
factsCheckedAt: "2026-12-28"
coverAlt: "Title card reading 'Spec-Driven AI Coding Frameworks Compared: OpenSpec, Spec Kit, EGM, Superpowers & BMAD', marked Part 2 of 4, beside a line drawing of a hexagonal network on a parchment background"
summary: "Compare OpenSpec, GitHub Spec Kit, Google's EGM, Superpowers and BMAD by layer, brownfield fit, review model, test discipline and ceremony."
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
  - question: "How does Google's Elephant-Goldfish Model reduce AI review bias?"
    answer: "Google's Elephant-Goldfish Model (EGM) splits long-term project memory from critique. The Elephant session carries the context and drafts a design document, while a fresh Goldfish session reviews the design document (and any referenced code) with no prior chat history, before implementation starts. That reduces, but does not remove, the risk of a session approving its own reasoning."
  - question: "Why can multi-agent frameworks use more tokens?"
    answer: "Multi-persona methodologies like BMAD pass work through several roles, such as Analyst, Product Manager, Architect, and Developer. Each handoff can re-read repository context, system instructions, and earlier documents, which adds token use and latency compared to a single coding session reading one compact spec delta."
  - question: "Can teams mix OpenSpec with TDD skills?"
    answer: "Yes, and that combination works well in practice because the two tools do different jobs. OpenSpec manages the Git artifacts (`openspec/specs/` and `openspec/changes/`) so teams agree on what changes, while Superpowers enforces how the coding agent executes each task using strict Red-Green-Refactor TDD."
---

In [Part 1 of this series](/notes/spec-driven-development-enterprise-ai/), we looked at why prompt-first AI coding breaks down in large codebases: context vanishes between sessions, architecture drifts, and reviewers drown in bloated diffs. Once an engineering team decides to try Spec-Driven Development (SDD), the next headache is sorting through tools that look similar in blog posts yet operate at completely different layers.

*Code, endpoints, and file names in this series are illustrative examples. They are not taken from any employer or client system.*

> **New to Spec-Driven Development? Start here.**
>
> - **CTO:** Part 1 ([evidence](/notes/spec-driven-development-enterprise-ai/#what-the-evidence-says-and-doesnt), [when not to use SDD](/notes/spec-driven-development-enterprise-ai/#when-not-to-use-sdd-yet)), then Part 4 ([pilot](/notes/enterprise-spec-driven-ai-architecture-blueprint/#306090-day-pilot), [exit criteria](/notes/enterprise-spec-driven-ai-architecture-blueprint/#exit-criteria)).
> - **Architect:** [Part 1](/notes/spec-driven-development-enterprise-ai/), then [Part 2](/notes/spec-driven-ai-coding-frameworks-compared/), then [Part 4](/notes/enterprise-spec-driven-ai-architecture-blueprint/).
> - **Engineering manager:** [Part 4](/notes/enterprise-spec-driven-ai-architecture-blueprint/).
> - **Developer:** [Part 1](/notes/spec-driven-development-enterprise-ai/), then [Part 2](/notes/spec-driven-ai-coding-frameworks-compared/).
> - **QA / SDET:** [Part 3](/notes/spec-driven-ai-qa-testing-frameworks/), then [Part 4, Layer 3](/notes/enterprise-spec-driven-ai-architecture-blueprint/#layer-3--risk-tiered-qa--deterministic-ci-bmad-tea--playwright--testrail-cli).
> - **Security:** Part 4 ([governance](/notes/enterprise-spec-driven-ai-architecture-blueprint/#governance--audit-evidence)), then Part 3 ([credentials and traces](/notes/spec-driven-ai-qa-testing-frameworks/#2-isolate-test-credentials-and-scrub-traces)).

Comparing **OpenSpec**, **GitHub Spec Kit**, **Google's Elephant-Goldfish Model (EGM)**, **Superpowers**, and **BMAD** only makes sense once you separate *what* gets committed to Git from *how* an agent plans, reviews, and codes.

## Three Distinct Layers (Don't Compare Apples to Oranges)

Spec-driven AI tooling falls into three distinct layers: portable spec formats stored in Git, phase-gated methodologies that coordinate multi-role workflows, and behavioral and review skills that shape how an agent designs, writes, and tests code. Comparing a Markdown folder convention directly against a TDD execution skill leads teams to pick overlapping tools or miss obvious gaps.

### 1. Portable Spec Formats (`OpenSpec`, `GitHub Spec Kit`)

Portable spec formats define Markdown schemas and directory conventions checked straight into Git. Their value is tool independence: whether one engineer uses Cursor, another uses Claude Code, and a third uses Antigravity, everyone reads the same files.

- **OpenSpec** targets existing systems by splitting baseline specs (`specs/`) from small PR-scoped deltas (`changes/`).
- **GitHub Spec Kit** targets greenfield builds with a top-down `.specify/` pipeline (`constitution` -> `spec` -> `plan` -> `tasks`).

### 2. Phase-Gated Methodologies (`BMAD`, `GSD`)

Phase-gated methodologies wrap software delivery in structured stages and role handoffs. **BMAD** splits planning and implementation across Analyst, Product Manager, Product Owner, UX, Architect, and Developer agents (older guides also show Scrum Master and QA), with formal documents between stages. **GSD** (Get Shit Done) runs research, planning, execution, and verification inside isolated subagent phases to limit context rot over long tasks. Its original repository was archived in June 2026 and it continues as [GSD Core](https://github.com/open-gsd/gsd-core); we mention it for completeness and do not compare it in the matrix.

### 3. Behavioral and Review Skills (`Superpowers`, `/grill-me`, `EGM`)

These skills impose no permanent folder layout on your repo; they govern runtime habits:

- **[Superpowers](https://github.com/obra/superpowers)** requires a design check before coding, a written plan, strict Red-Green-Refactor TDD, and verified test output before claiming completion.
- **Socratic [`/grill-me`](https://github.com/mattpocock/skills) interviews** (a skill by Matt Pocock) push the engineer to resolve edge cases and failure modes before an implementation plan gets written.
- **Google's Elephant-Goldfish Model (EGM)** pairs a memory-rich design session ("Elephant") with zero-history reviewers ("Goldfish") so a design gets a cold read before anyone codes it.

## Head-to-Head Comparison Matrix

Each framework trades off ceremony, review rigor, and token cost differently. Lightweight formats like OpenSpec keep brownfield diffs readable, Spec Kit guides greenfield structure, EGM adds a cold design review, and Superpowers tightens test discipline. None of those four needs full multi-persona orchestration on every pull request.

| Framework | Layer & Best Fit | How It Shapes & Reviews | Build Discipline | Cost & Friction |
| :--- | :--- | :--- | :--- | :--- |
| **OpenSpec** | Portable Spec Format; brownfield services & monorepos | Living `openspec/specs/` + per-change `proposal.md`, `tasks.md`, optional `design.md`, and delta specs under `changes/<id>/specs/` | Delegates build habits to the developer or an attached TDD skill | **Low ceremony**; change size varies; archiving merges deltas into `specs/` |
| **GitHub Spec Kit** | Portable Spec Format; greenfield apps & new services | `.specify/memory/constitution.md` + `/speckit.specify` -> `/speckit.clarify` -> `/speckit.plan` -> `/speckit.tasks` | `/speckit.implement`, then `/speckit.converge` | **Low–medium cost**; full feature specs feel heavy on small brownfield fixes |
| **Google EGM** | Design-review plugin; risky designs before coding | Elephant session drafts a design doc; fresh Goldfish sessions review the doc (and referenced code) in five stages | None in the core workflow; hands the approved design to your coding agent | **Medium–high cost**; a full review runs several fresh reviewer sessions |
| **Superpowers** | Behavioral Discipline Skill; teams battling sloppy AI code | Mandatory pre-code design Q&A + per-task spec-compliance subagent review (in subagent-driven mode) | **Strict Red-Green-Refactor TDD**; must observe failing test first | **Medium cost**; strict gates slow down trivial throwaway edits |
| **BMAD** | Phase-Gated Methodology; ambiguous greenfield epics | Multi-role Analyst, PM, PO, UX, and Architect alignment artifacts | Developer agent implements stories from planning artifacts | **High cost & ceremony**; multi-persona handoffs can cause review fatigue on routine tickets |

Look at what each row leaves uncovered. **OpenSpec** keeps specs concise, yet will not stop an agent from writing tests after the fact. **Superpowers** enforces test-first discipline, yet leaves no durable capability tree after a branch merges unless paired with a spec format. **BMAD** covers discovery through delivery, but running several personas for a normal API ticket costs both tokens and reviewer patience. **EGM** reviews the design only, so you still need code review and tests.

## Greenfield vs. Brownfield Trade-Offs

Brownfield enterprise repositories favor delta-based formats like OpenSpec over full-feature specifications like Spec Kit, which perform best when building new services from scratch. Regardless of the file format you pick, adding an EGM-style cold design review before coding reduces self-approval of designs, while Superpowers keeps per-task TDD honest.

### Why OpenSpec Fits Brownfield Enterprise Repos

In a live .NET monolith or TypeScript platform, nobody has time to document forty existing endpoints before fixing one billing bug. **OpenSpec** fits brownfield work because `openspec/specs/` holds only the domains you have touched, while `openspec/changes/<id>/` isolates the delta for the active PR:

```text
my-enterprise-service/
├── AGENTS.md
├── openspec/
│   ├── config.yaml                   # Project context + per-artifact rules (replaced project.md)
│   ├── specs/
│   │   ├── auth/spec.md              # Accepted behavior for touched domains
│   │   └── payments/spec.md
│   └── changes/
│       └── add-payment-idempotency/
│           ├── proposal.md           # Scope + non-goals
│           ├── design.md             # Optional: trade-offs
│           ├── tasks.md              # Implementation checklist
│           └── specs/
│               └── payments/
│                   └── spec.md       # ADDED/MODIFIED/REMOVED deltas
└── src/
```

Instead of rewriting an entire domain spec, the agent writes only what changes:

```markdown
## ADDED Requirements
### Requirement: Idempotent Payment Creation
`POST /v2/payments` MUST accept an `Idempotency-Key` header and keep each key with a body fingerprint for 24 hours.

#### Scenario: Retry with the same key returns the first result
- **WHEN** a client repeats `POST /v2/payments` with a previously used `Idempotency-Key` and an identical body
- **THEN** the service returns the stored first response and creates no second payment

## MODIFIED Requirements
### Requirement: Payment Request Validation
`POST /v2/payments` MUST validate the request body before the idempotency lookup and MUST return
`400 Bad Request` as RFC 9457 problem details for invalid bodies.

#### Scenario: Invalid body is rejected before idempotency lookup
- **WHEN** a request has an `Idempotency-Key` and an invalid body
- **THEN** the service returns `400 Bad Request` and stores no idempotency record
```

Two rules trip people up. Every requirement needs at least one `#### Scenario:`, and a MODIFIED block replaces the whole requirement, so copy across any existing scenarios you want to keep. `openspec validate <id> --strict` catches both.

After merge, archiving the change merges those deltas into `openspec/specs/payments/spec.md`, keeping the baseline spec current. In OpenSpec 2.x the workflow is `/openspec-propose`, `/openspec-apply-change`, and `/openspec-archive-change`. Exact syntax varies by agent, and older 1.x guides show the same steps as `/opsx:propose`, `/opsx:apply`, and `/opsx:archive`.

### Why GitHub Spec Kit Fits Greenfield Builds

**[GitHub Spec Kit](https://github.com/github/spec-kit)** installs with `uv tool install specify-cli` and `specify init`. It keeps project principles in `.specify/memory/constitution.md` and creates `spec.md`, `plan.md`, and `tasks.md` in a numbered folder per feature, such as `specs/001-user-login/`. The full path is `/speckit.constitution` -> `/speckit.specify` -> `/speckit.clarify` -> `/speckit.plan` -> `/speckit.checklist` -> `/speckit.tasks` -> `/speckit.analyze` -> `/speckit.implement` -> `/speckit.converge`. The clarify, checklist, and analyze steps are optional, and some agents, including Claude Code, show the commands as `/speckit-specify`.

For a new service, forcing user journeys and plans up front pays off. On legacy codebases, a full feature spec is still heavy for small tickets.

### How Google's Elephant-Goldfish Model (EGM) Adds a Cold Design Review

When one AI session designs a change and then judges it, it tends to accept its own reasoning. [EGM](https://github.com/google/elephant-goldfish-model), an [open-source plugin from Google](https://opensource.googleblog.com/2026/10/introducing-elephant-goldfish-model-plugin.html) (Apache 2.0, and not an officially supported Google product), separates the two jobs before any code is written:

1. **Elephant (designer):** a long-running session where you and the agent explore the problem and draft a design document. No code is written here.
2. **Goldfish (reviewers):** fresh sessions that read the design document and its referenced source material, without the earlier conversation. The `egm-review` skill runs five stages: an initial zoom-out review, a comprehension review, a design critique, an intermediate zoom-out review, and an implementation-readiness check.

You resolve the findings, approve the design, then ask your normal coding agent to build it. It is a design review, so it does not replace code review or tests.

**Evidence so far:** a [November 2026 preprint](https://arxiv.org/abs/2611.32668) (single author, not peer-reviewed) seeded defects into 47 design documents. When reviewers saw only the document, EGM's five-stage review took about five times as long as one fresh reviewer (9.03 vs 1.81 minutes) and found fewer seeded defects (44.9% vs 50.4%). A document-only reviewer caught 62.4% of omitted decisions, against 94.8% when it was also given the drafting conversation. Use EGM for a cold read of risky designs, and keep a written decision record next to the spec. [Part 1](/notes/spec-driven-development-enterprise-ai/#what-the-evidence-says-and-doesnt) covers the wider evidence on SDD.

### Why Superpowers Enforces Strict Per-Task TDD

Coding agents often write the implementation first and then add tests that mirror their own bugs. **Superpowers** interrupts that habit with hard execution rules: observe a failing test before writing production code, and require fresh passing test output before reporting completion. It works through its own written plan, either with a fresh subagent per task and a review after each (`subagent-driven-development`) or inline in one session with a review at the end (`executing-plans`, the cheaper option).

## Practical Gotchas and What Dev Frameworks Miss

Mixing multiple spec frameworks inside one repository creates conflicting folder trees, while skipping explicit `AGENTS.md` pointers means agents can miss nested documentation. Even a clean OpenSpec, Superpowers, and EGM setup still leaves security checks and independent QA validation outside the dev loop.

### 1. Agents Miss Nested Docs Unless `AGENTS.md` Points to Them

A common failure mode: engineers write great documentation in `docs/adr/` or `openspec/specs/`, commit it, and wonder why their coding agent keeps violating those rules. Many agents load the root instruction file automatically (`AGENTS.md`, or `CLAUDE.md` for Claude Code), but do not reliably read every nested Markdown file. Nested-file support varies by tool. Unless your root `AGENTS.md` explicitly tells the agent which `openspec/` folders and ADRs to read before editing a domain, the model can easily miss them.

### 2. Multi-Agent Ceremony Fatigue and Duplicate Truths

Do not install `.specify/`, `openspec/`, and `_bmad-output/` in the same repository. Agents can read conflicting plans across folders and produce contradictory requirements. Similarly, avoid forcing multi-persona BMAD ceremonies onto routine bug fixes; engineers start skimming AI-generated PRDs instead of reading them, which defeats the point of specifying intent.

Pick **one spec format** and **one execution discipline**. For brownfield services, tying **OpenSpec + Superpowers** together in `AGENTS.md`, with an **EGM design review** for the riskiest changes, stays lean:

```markdown
# AGENTS.md — Repository Rules
## Spec & Change Workflow
- Baseline specs live under `openspec/specs/` — read the matching domain spec before editing `src/`.
- Non-trivial changes require an approved delta under `openspec/changes/<id>/` before coding.
- Do NOT create duplicate `.specify/` or standalone `PRD.md` files.

## Build & Review Discipline
- Execute `tasks.md` with Red-Green-Refactor TDD: observe a failing test before writing production code.
- Before opening a PR, run a fresh-context code review (an EGM-style cold read; EGM itself reviews designs) comparing ONLY `openspec/changes/<id>/specs/` + `git diff` against this file.
```

### 3. Security and Independent QA Sit Outside Dev Frameworks

Dev-focused SDD frameworks align implementation with the developer's spec, but if one team's workflow writes both feature code and unit tests from the same delta, circular validation and cross-repo API drift still slip through. In [Part 3: Beyond Vibe Testing: Spec-Driven AI QA, Playwright Agents & Contract Gates](/notes/spec-driven-ai-qa-testing-frameworks/), we tackle how Playwright Test Agents, BMAD TEA test priorities, and OpenAPI contract gates verify software independently. In [Part 4: The Enterprise Pick: A Spec-Driven AI Dev & QA Blueprint and 90-Day Pilot](/notes/enterprise-spec-driven-ai-architecture-blueprint/), we put all of these pieces into a three-layer architecture and a 90-day pilot.

## Official Docs & Quick Install

Before adopting any tool across a team, read the upstream repository docs and test the workflow on a single non-critical branch:

- **OpenSpec** (MIT): [github.com/Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec) (`npm install -g @fission-ai/openspec@latest`, then `openspec init` in your repo)
- **GitHub Spec Kit** (MIT): [github.com/github/spec-kit](https://github.com/github/spec-kit) (`uv tool install specify-cli`, then `specify init`)
- **Google Elephant-Goldfish Model (EGM)** (Apache 2.0): [github.com/google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model) and [egm.dev](https://egm.dev/). Latest release at the time of writing: v0.2.0 (December 2026).
  - Claude Code: `claude plugin marketplace add google/elephant-goldfish-model`, then `claude plugin install egm@egm`
  - Codex CLI: `codex plugin marketplace add google/elephant-goldfish-model`, then `codex plugin add egm@egm`
- **Superpowers** (MIT): [github.com/obra/superpowers](https://github.com/obra/superpowers) (install as a skill/plugin in Claude Code, Codex, or Cursor)
- **BMAD Method** (MIT): [github.com/bmad-code-org/BMAD-METHOD](https://github.com/bmad-code-org/BMAD-METHOD) (`npx bmad-method install`, needs Node 22 or newer)
