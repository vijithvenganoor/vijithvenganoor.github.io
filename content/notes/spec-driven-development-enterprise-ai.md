---
title: "What Is Spec-Driven Development? Why Enterprise AI Coding Breaks Down Without It"
seoTitle: "What Is Spec-Driven Development (SDD)? Enterprise Guide"
date: "2026-12-11"
updatedAt: "2026-12-28"
factsCheckedAt: "2026-12-28"
coverAlt: "Title card reading 'What Is Spec-Driven Development? Why Enterprise AI Coding Breaks Down Without It', marked Part 1 of 4, beside a line drawing of a hexagonal network on a parchment background"
summary: "Spec-Driven Development (SDD) explained for enterprise teams: what it is, where AI coding breaks without it, the evidence, and when to skip it."
category: "AI Engineering"
tags:
  - "Spec-Driven Development"
  - "Enterprise AI"
  - "AI Software Engineering"
  - "Architecture"
featured: true
series:
  name: "Enterprise Spec-Driven AI Engineering"
  part: 1
  total: 4
relatedTools:
  - "json-to-csharp-ts"
  - "json-formatter"
  - "text-diff"
faqs:
  - question: "Is Spec-Driven Development just Waterfall?"
    answer: "No. Waterfall locks a multi-month requirements document before any code runs and separates specification authors from builders. Spec-Driven Development uses small, Git-versioned change specs scoped to a single pull request. They are short, live beside the code, and the tests derived from them run in CI on every commit."
  - question: "Does SDD slow down small bug fixes?"
    answer: "Only if you force every ticket through the same ceremony. Small fixes should skip specs and ship as a normal pull request with a regression test. See the section \"When to Skip SDD\" for the risk tiers that decide which changes need a spec."
  - question: "Can SDD work on legacy brownfield repositories?"
    answer: "Yes, and legacy repositories often have the most to gain, because their rules are rarely written down. You do not document the whole codebase upfront. Start with a short AGENTS.md file listing existing auth rules, serialization quirks, and database constraints, then write small change deltas only for the endpoints or modules your squad touches next."
  - question: "Do we need special AI models to use SDD?"
    answer: "No. Spec-Driven Development is plain Markdown and YAML inside Git, so it works with any coding agent or model. In practice, clear specs reduce how much guessing the model has to do, which may let teams use smaller, cheaper models for routine tasks. Test that on your own work before you rely on it."
---

Ad-hoc AI prompting works well for greenfield prototypes, single-file utilities, and weekend demos. Drop an engineer into a ten-year-old .NET or TypeScript monorepo with strict SLAs, legacy database triggers, and multiple teams shipping into the same codebase, and prompt-and-pray workflows fall apart quickly. You do not fix that with a smarter autocomplete prompt; you fix it by writing down what the system must do before any agent starts editing files. That practice is **Spec-Driven Development (SDD)**.

*Code, endpoints, and file names in this series are illustrative examples. They are not taken from any employer or client system.*

> **New to Spec-Driven Development? Start here.**
>
> - **CTO:** Part 1 ([evidence](/notes/spec-driven-development-enterprise-ai/#what-the-evidence-says-and-doesnt), [when not to use SDD](/notes/spec-driven-development-enterprise-ai/#when-not-to-use-sdd-yet)), then Part 4 ([pilot](/notes/enterprise-spec-driven-ai-architecture-blueprint/#306090-day-pilot), [exit criteria](/notes/enterprise-spec-driven-ai-architecture-blueprint/#exit-criteria)).
> - **Architect:** [Part 1](/notes/spec-driven-development-enterprise-ai/), then [Part 2](/notes/spec-driven-ai-coding-frameworks-compared/), then [Part 4](/notes/enterprise-spec-driven-ai-architecture-blueprint/).
> - **Engineering manager:** [Part 4](/notes/enterprise-spec-driven-ai-architecture-blueprint/).
> - **Developer:** [Part 1](/notes/spec-driven-development-enterprise-ai/), then [Part 2](/notes/spec-driven-ai-coding-frameworks-compared/).
> - **QA / SDET:** [Part 3](/notes/spec-driven-ai-qa-testing-frameworks/), then [Part 4, Layer 3](/notes/enterprise-spec-driven-ai-architecture-blueprint/#layer-3--risk-tiered-qa--deterministic-ci-bmad-tea--playwright--testrail-cli).
> - **Security:** Part 4 ([governance](/notes/enterprise-spec-driven-ai-architecture-blueprint/#governance--audit-evidence)), then Part 3 ([credentials and traces](/notes/spec-driven-ai-qa-testing-frameworks/#2-isolate-test-credentials-and-scrub-traces)).

## What Is Spec-Driven Development (SDD)?

Spec-Driven Development (SDD) is an engineering workflow where short, versioned specifications in Git act as the source of truth before an AI coding agent writes implementation code. Instead of burying requirements inside disposable chat threads, teams store architectural constraints, change deltas, and acceptance scenarios alongside the code so both humans and agents work from the same contract.

If you have lived through long Product Requirements Documents (PRDs) sitting stale in Confluence, it is fair to be skeptical. SDD is intentionally smaller and closer to the code. As a rule of thumb, aim for 50 to 150 lines of Markdown scoped to one pull request. It states what is changing, what must stay untouched, and what passing looks like.

Three habits separate SDD from old wiki specs:

- **Co-located in Git:** Specs sit in the same branch and pull request as the code they govern, so reviewers inspect intent and implementation together.
- **Written for constrained reading:** Rules and deltas are short enough for a coding agent to load cleanly without guessing conventions from ten unrelated files.
- **Verified by execution:** Every requirement ties to a unit test, API contract check, or browser assertion. A task is done when the test suite passes, not when the chat window says so.

## Why "Vibe Coding" Breaks in Enterprise Codebases

Prompt-first "vibe coding" breaks in enterprise repositories because IDE chat sessions have no organizational memory and no awareness of downstream callers. Without written constraints in the repository, AI assistants optimize for code that compiles in the current file while quietly breaking architectural boundaries, public contracts, and reviewer bandwidth across the team.

On a production codebase shared by several teams, ad-hoc prompting tends to cause five recurring problems:

### 1. Context Amnesia Across Sessions

An LLM context window is not team memory. Yesterday's chat where you explained why `OrderTotal` must stay `decimal(18,4)` or why tenant filtering happens inside a repository base class vanishes as soon as you open a fresh session. The next engineer or agent run rediscovers that constraint only after breaking staging.

### 2. Silent Architectural Drift

Left without explicit boundaries, coding agents fall back on patterns they learned in training or happen to see nearby. Picture a typical week: Monday's PR introduces a MediatR handler, Wednesday's puts validation inside a controller, and Friday's adds a second HTTP client wrapper because the agent did not spot the existing one. Six months later, nobody knows which pattern is canonical.

### 3. Decisions Lost in Chat History

In prompt-first workflows, critical design choices happen inside private IDE sidebars. Why did we pick idempotency keys over a distributed lock? Why does this endpoint return `202 Accepted` instead of `200 OK`? When that reasoning disappears with the chat tab, future engineers and agents have no idea which weird code paths are deliberate safeguards and happily "clean" them away.

### 4. Bloated, Unreviewable Pull Requests

An AI agent can touch a dozen files and produce hundreds of lines of plausible code in minutes. Without a short spec stating the intended behavior change and explicit non-goals, reviewers have to reverse-engineer what the author actually wanted. Review queues back up, people start rubber-stamping large diffs, and bugs slip into `main`.

### 5. Broken Backward Compatibility in Brownfield APIs

Enterprise services rarely own all their callers. Renaming a JSON field, tightening nullability on a webhook payload, or changing an error status code can break mobile apps and partner integrations overnight. An agent can easily "tidy up" a legacy DTO field that looks unused unless a contract file marks it as part of the public API.

## Prompt-First vs. Spec-Driven Development

Prompt-first coding optimizes for getting code onto the screen quickly in one sitting, while Spec-Driven Development optimizes for predictable behavior across multiple sessions, teams, and repositories. Moving constraints out of chat history and into Git changes how teams review diffs, protect legacy APIs, and onboard new contributors.

| Engineering Dimension | Prompt-First ("Vibe Coding") | Spec-Driven Development (SDD) |
| :--- | :--- | :--- |
| **Context Persistence** | Ephemeral; resets every new chat or IDE restart. | Stored in Git as repo rules and living spec files. |
| **PR Reviewability** | Reviewers read large diffs trying to guess original intent. | Reviewers read a short spec delta first, then verify the code matches. |
| **Brownfield Safety** | Nothing stops an agent from changing legacy APIs, schemas, or side effects. | Explicit invariants and contract files bound what edits are allowed. |
| **Security & Compliance** | Auth checks and PII rules hold only if someone remembers to prompt them. | Rules are written down in `AGENTS.md` (guidance only); enforcement comes from CI checks, branch protection, and required reviews. |
| **Team Onboarding** | Domain rules stay trapped in senior engineers' heads and Slack. | New hires and AI agents read the same canonical specs on day one. |

## The 4-Stage Spec-Driven Lifecycle

The Spec-Driven Development lifecycle replaces open-ended chat prompts with four concrete stages: **1. Repo Rules & Context -> 2. Socratic Specification -> 3. Scoped Implementation -> 4. Automated Verification & Living Specs**. Each stage produces a small Git artifact that removes ambiguity before the next stage edits production code.

### Stage 1: Repo Rules & Context

Before touching feature work, the repository needs a short set of **repo rules** that every agent reads: usually a root `AGENTS.md` file. (GitHub Spec Kit calls its version a *constitution*, stored in `.specify/memory/constitution.md`; OpenSpec keeps project context in `openspec/config.yaml`.) Keep it short, and document stack versions, auth rules, serialization constraints, forbidden libraries, and exact build/test commands.

A practical layout separates long-lived system truth from active pull-request deltas. This one follows [OpenSpec's](https://github.com/Fission-AI/OpenSpec) conventions (simplified). [Part 2](/notes/spec-driven-ai-coding-frameworks-compared/) compares OpenSpec with other tools; the ideas here work with any of them.

```text
repo-root/
├── AGENTS.md                           # Repo-wide agent rules: invariants, stack, build/test commands
├── docs/adr/0014-outbox-idempotency.md # Why deliberate safeguards exist
├── openspec/
│   ├── config.yaml                     # OpenSpec project context and per-artifact rules
│   ├── specs/                          # Current accepted behavior per capability
│   │   ├── orders/spec.md
│   │   └── payments/spec.md
│   └── changes/add-payment-idempotency/
│       ├── proposal.md                 # Why, scope, non-goals
│       ├── design.md                   # Optional: trade-offs
│       ├── tasks.md                    # Implementation checklist
│       └── specs/payments/spec.md      # ADDED / MODIFIED / REMOVED requirements
└── contracts/openapi.yaml              # Machine-checked API wire contract
```

Here is a minimal `AGENTS.md` you can drop into an existing service without reorganizing your repo:

```markdown
# AGENTS.md — Repository Rules

## Non-Negotiable Invariants
- Never alter existing fields in `contracts/openapi.yaml` without a version bump or additive change.
- All queries in `src/Infrastructure/` must filter by `TenantId` via `ICurrentTenant`.
- Use `System.Text.Json` source generators (`AppJsonContext`); do not add `Newtonsoft.Json`.
- Never commit secrets, mock production tokens, or remove `[Authorize]` attributes or authorization
  policies from controllers, actions, or endpoints (or the custom attribute your MediatR pipeline uses).

## Required Verification Commands
- Build & Typecheck: `dotnet build --no-restore`
- Unit & Contract Tests: `dotnet test --filter "Category!=Slow"`
```

Keep this file to rules an agent cannot infer from the code. A [2026 study of AGENTS.md-style context files](https://arxiv.org/abs/2602.11988) found they generally did not improve task success and raised inference cost by over 20% on average. Agents followed the instructions, but repository overviews did not help.

### Stage 2: Socratic Specification

Instead of telling an agent to "add safe retries to payment creation," spend a few minutes running a structured Q&A first. Point the agent at `AGENTS.md` and the current spec, and ask it to surface edge cases before writing code: key expiry, concurrent retries, body fingerprinting, and older clients that send no key.

Capture those answers in Git rather than letting them vanish in chat. The proposal holds the scope and non-goals:

```markdown
<!-- openspec/changes/add-payment-idempotency/proposal.md -->
## Why
Clients retry `POST /v2/payments` after timeouts, and a blind retry can charge a customer twice.

## What Changes
- **In scope:** safe retries for `POST /v2/payments`.
- **Out of scope:** inbound provider webhooks (deduplicated by provider event ID)
  and the legacy `/v1/billing/hook`.
```

The **spec delta** holds the behavior, one scenario per edge case:

```markdown
<!-- openspec/changes/add-payment-idempotency/specs/payments/spec.md -->
## ADDED Requirements

### Requirement: Idempotent Payment Creation
`POST /v2/payments` MUST accept an `Idempotency-Key` request header and MUST keep each key,
with a fingerprint of the request body, for 24 hours.

#### Scenario: Retry with the same key and the same body
- **WHEN** a client repeats `POST /v2/payments` with an `Idempotency-Key` used in the last 24 hours and an identical body
- **THEN** the service returns the stored response of the first request and creates no second payment

#### Scenario: Same key with a different body
- **WHEN** a client reuses an `Idempotency-Key` from the last 24 hours with a different body
- **THEN** the service returns `422 Unprocessable Content` as RFC 9457 problem details and creates no payment

#### Scenario: Retry while the first request is still running
- **WHEN** a request arrives with an `Idempotency-Key` whose first request has not finished
- **THEN** the service returns `409 Conflict` as RFC 9457 problem details

#### Scenario: Missing key
- **WHEN** a client calls `POST /v2/payments` without an `Idempotency-Key` header
- **THEN** the service returns `400 Bad Request` as RFC 9457 problem details
```

The header name and status codes follow the IETF HTTPAPI draft [*The Idempotency-Key HTTP Header Field*](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) (revision 09, November 2026), which is still a draft, not an RFC. Rejecting requests that have no key breaks existing clients, so on a live API make that choice on purpose and announce it first.

Once written, any engineer or model knows the exact headers, status codes, and out-of-bounds areas before a single line of application code changes.

### Stage 3: Scoped Implementation

With the spec delta agreed on, the coding agent works through an ordered task checklist tied strictly to that delta. Because invariants and edge cases are already pinned, implementation prompts stay short and changes remain isolated to the files listed in the plan. Reviewers also gain an unexpected perk: if an engineer needs to hand a half-finished branch to a teammate or switch models mid-ticket, the next session picks up cleanly from the checklist.

### Stage 4: Automated Verification & Living Specs

Code is never done just because an agent reports that it followed the plan. Stage 4 runs compiler checks, unit and integration tests mapped to each `WHEN / THEN` scenario, OpenAPI schema validation, and end-to-end checks where UI flows changed.

Once CI passes and the PR merges, the delta is archived: its requirements merge into the main spec (`openspec/specs/payments/spec.md`), and the change folder moves to `openspec/changes/archive/YYYY-MM-DD-<id>/`. Living documentation stays accurate because updating it happens inside the same merge routine.

## What the Evidence Says (and Doesn't)

Independent evidence on SDD is thin and mixed:

- **Practitioner study:** [Agarwal, Singhal, Macvean, Vasilescu, and Breaux (2026)](https://arxiv.org/abs/2608.25202) combined interviews with 21 practitioners (eight of whom build SDD tools), Reddit discussions, and 266 active repositories. Practitioners reported more reliable agent behavior, but also more planning and review work. Most used SDD selectively, mainly for new features, and detailed specs tended to go stale.
- **Context files:** [Gloaguen et al. (2026)](https://arxiv.org/abs/2602.11988) found that AGENTS.md-style files generally did not improve task success, while raising inference cost by over 20% on average.
- **Fresh-context design review:** a [single-author preprint on Google's Elephant-Goldfish Model](https://arxiv.org/abs/2611.32668) (Farrag, November 2026) found that its five-stage review took 9.03 minutes against 1.81 for one fresh reviewer, and caught fewer of the seeded defects.
- **Spec overhead:** in [Birgitta Böckeler's review of Kiro, Spec Kit, and Tessl](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html) (October 2025), Kiro turned a small bug into four user stories with 16 acceptance criteria.
- **Perception versus measurement:** [METR's randomized trial](https://arxiv.org/abs/2507.09089) (July 2025; 16 developers, 246 tasks) found experienced open-source developers took 19% longer with early-2025 AI tools. They had forecast a 24% speedup and afterwards still believed AI had saved them 20%. METR's [February 2026 update](https://metr.org/blog/2026-02-24-uplift-update/) says newer tools probably do speed developers up, but that selection effects hide by how much. Neither is an SDD study, but they show why you should measure your pilot instead of trusting how it feels.

Our reading: SDD is a reasonable bet where a missed rule is expensive. It is not proven to speed teams up. Pilot it and measure it.

## Are You Ready to Pilot SDD?

You are a good candidate if most of these are true:

- Engineers already use AI coding agents on real tickets.
- CI runs on every PR, and reviewers actually read diffs.
- At least one service has public APIs, shared schemas, or auth rules that break things when changed carelessly.
- A tech lead can give the pilot a few hours a week for 90 days.
- You can roughly measure review time, rework, and escaped defects today.

### When Not to Use SDD (Yet)

Hold off if you are building throwaway prototypes, have no CI or tests, have requirements that change daily with nobody to maintain specs, or work somewhere that will turn specs into sign-off paperwork. SDD adds planning and review work, and pays off only when that work replaces rework you already have.

## When to Skip SDD (And a 60-Second PR Checklist)

Spec-Driven Development is overhead if you apply it blindly to trivial work. Skip spec deltas for one-line bug fixes, CSS tweaks, log message updates, dependency patches, or throwaway spikes where no external behavior or architectural contract changes. Use SDD when a change touches public APIs, database schemas, auth boundaries, or more than two or three interacting modules.

### Change Risk Tiers (R0–R3)

A simple tier per change tells everyone how much process it needs. The rest of this series uses these tiers:

| Tier | Examples | Process |
| :--- | :--- | :--- |
| **R0** | Auth/RBAC, payments, PII, schema migrations | Spec delta + design review + contract check + security owner review |
| **R1** | Public API changes, state machines, cross-module work | Spec delta + contract check + peer spec review |
| **R2** | Internal features, admin screens | Short spec delta or detailed PR description |
| **R3** | Copy, CSS, logs, dependency patches | Normal PR + regression test |

### The PR Checklist

For teams starting out, add this 60-second check to `.github/pull_request_template.md` so reviewers catch drift early:

```markdown
### Spec & Contract Check (skip for trivial changes; see "When to Skip SDD")
- [ ] **Spec Delta:** Linked `openspec/changes/<id>/` (or stated why this PR is trivial/no-spec).
- [ ] **Non-Goals Respected:** Diff contains no unrequested refactors outside approved scope.
- [ ] **Contracts & Auth:** OpenAPI/schema diffs and `[Authorize]` / RBAC boundaries checked.
- [ ] **Independent Tests:** New behavior is tested against `WHEN / THEN` scenarios, not mocked away.
```

## Glossary

- **Spec delta:** the ADDED, MODIFIED, and REMOVED requirements for one change.
- **Living spec:** the accepted behavior, updated each time a change is archived.
- **AGENTS.md:** repo instructions for coding agents. Guidance, not enforcement.
- **Constitution:** Spec Kit's name for project principles.
- **Contract test:** a check that an API matches its contract.
- **Circular testing:** tests written from the same assumptions as the code.
- **Fresh-context review:** a review by a session that has not seen the authoring conversation.
- **Change risk tier (R0–R3):** how much process a change needs ([table above](#change-risk-tiers-r0r3)).
- **Test priority (P0–P3):** how important a test is, set by QA ([Part 3](/notes/spec-driven-ai-qa-testing-frameworks/)).

## Where to Go Next

Once your team buys into writing specs before code, the harder engineering decisions are picking tools that fit existing repositories, wiring independent QA gates, and rolling the workflow out without slowing feature sprints:

- **Part 2 — Tooling & Coding Frameworks:** Read [Spec-Driven AI Coding Frameworks Compared: OpenSpec, Spec Kit, EGM, Superpowers & BMAD](/notes/spec-driven-ai-coding-frameworks-compared/) to compare spec formats, review patterns, and TDD skills without getting trapped in tool hype.
- **Part 3 — AI QA & Contract Gates:** Read [Beyond Vibe Testing: Spec-Driven AI QA, Playwright Agents & Contract Gates](/notes/spec-driven-ai-qa-testing-frameworks/) to see how Playwright Test Agents, BMAD TEA test priorities, and OpenAPI checks catch what self-written AI unit tests miss.
- **Part 4 — Production Blueprint:** Read [The Enterprise Pick: A Spec-Driven AI Dev & QA Blueprint and 90-Day Pilot](/notes/enterprise-spec-driven-ai-architecture-blueprint/) for a three-layer architecture and a 90-day pilot plan for a single service, with metrics and exit criteria.
