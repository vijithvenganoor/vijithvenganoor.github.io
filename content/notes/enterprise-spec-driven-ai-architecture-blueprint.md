---
title: "The Enterprise Pick: A Scalable Spec-Driven AI Dev & QA Architecture"
seoTitle: "Enterprise AI Development Stack: Spec-Driven Dev & QA Blueprint"
date: "2026-12-14"
updatedAt: "2026-12-14"
summary: "A pragmatic 3-layer enterprise AI engineering stack combining repo constitutions, OpenSpec PR deltas, OpenAPI contracts, and Playwright CI gates."
category: "AI Engineering"
tags:
  - "Enterprise Architecture"
  - "Spec-Driven Development"
  - "DevOps"
  - "QA Automation"
  - "Playwright"
featured: false
series:
  name: "Enterprise Spec-Driven AI Engineering"
  part: 4
  total: 4
relatedTools:
  - "json-to-csharp-ts"
  - "uuid-generator"
  - "hash-generator"
faqs:
  - question: "How long does it take an enterprise team to adopt Spec-Driven Development?"
    answer: "A single squad can pilot the core workflow—an AGENTS.md constitution, OpenSpec PR deltas, and one OpenAPI contract check—within one sprint without pausing feature work. Rolling those habits out across multiple squads and separate QA repositories typically takes four to six weeks as teams tune CI gates and risk thresholds."
  - question: "How do enterprises prevent AI agents from leaking secrets or breaking auth?"
    answer: "Treat AI instructions as advisory and enforce security deterministically outside the prompt. Use pre-commit and CI secret scanners like Gitleaks, lock authentication and schema folders behind CODEOWNERS, run automated RBAC negative tests in CI, and issue short-lived synthetic tokens to QA runners."
  - question: "What is the ROI of OpenSpec and contract testing in CI/CD?"
    answer: "Small OpenSpec deltas reduce PR review back-and-forth because design edge cases are resolved before code generation starts, while OpenAPI contract checks catch payload and status-code breaks on pull requests instead of staging. You also avoid wasting LLM tokens re-indexing entire repositories on routine tickets."
  - question: "Should every Jira ticket require a full spec?"
    answer: "No. Forcing specs onto copy changes, dependency bumps, or one-line bug fixes creates process fatigue and leads engineers to ignore the workflow. Apply a simple risk filter: P3 patches use normal PR descriptions and unit tests, while API changes, schema migrations, and auth updates start with an OpenSpec delta."
---

Scaling solo AI coding habits across a 50-person engineering org breaks down fast. Earlier in this series, we covered [why ad-hoc prompting fails on enterprise codebases](/notes/spec-driven-development-enterprise-ai/), compared [dev-focused SDD tools](/notes/spec-driven-ai-coding-frameworks-compared/), and evaluated [independent AI QA and contract gates](/notes/spec-driven-ai-qa-testing-frameworks/).

This blueprint pulls those pieces into a **3-layer Spec-Driven Development (SDD) stack** designed for brownfield monoliths and services, split Dev and QA repositories, strict RBAC rules, and predictable LLM spend.

## Four Constraints That Break Solo AI Workflows in Enterprises

Solo AI workflows fail in enterprise organizations because four real-world constraints invalidate single-developer habits: brownfield legacy codebases, separate Dev and QA repository ownership, strict security and RBAC governance, and uncontrolled token budgets when dozens of engineers run agents in parallel.

A solo founder building a greenfield app can keep the entire design in one chat window and start over when an agent drifts. Platform and product teams do not have that luxury:

1. **Brownfield Legacy Monoliths:** Core revenue logic usually lives in ten-year-old .NET, Java, or TypeScript services surrounded by newer APIs. Without hard repository boundaries, agents duplicate DTOs, skip domain invariants, and silently break backward compatibility.
2. **Multi-Repo Dev and QA Ownership:** Service code lives in one repository while Playwright suites and compliance tracking live in a separate QA repository. Without a shared machine-readable contract, Dev behavior and QA expectations drift out of sync.
3. **Strict Security and RBAC Compliance:** Regulated teams cannot rely on polite prompts telling an agent not to weaken `[Authorize]` checks or log PII. Security boundaries have to be enforced deterministically by hooks, `CODEOWNERS`, and CI gates.
4. **Predictable Token Budgets Across Squads:** Multi-agent loops that re-read whole repositories on trivial tickets burn through team quotas quickly. Token usage should track change complexity, not repository size.

## Decision Matrix by Organization Stage

The right Spec-Driven Development setup depends on team size, repo layout, and compliance requirements. Small startups only need a clean constitution and unit tests, growth teams benefit from PR spec deltas and schema checks, and regulated enterprises add formal risk tiers, `CODEOWNERS` auth locks, and audit traceability.

| Dimension | Solo / Early Startup (1–5 devs) | Growth Team (6–30 devs) | Regulated Enterprise (30–200+ devs) |
| :--- | :--- | :--- | :--- |
| **Spec Format** | Root `AGENTS.md` + issue notes | `OpenSpec` deltas (`specs/` + `changes/`) | `OpenSpec` deltas + ADRs + `OpenAPI` contracts |
| **QA Gate** | Unit tests + deploy smoke checks | PR contract tests + Playwright `@P0` suite | `BMAD TEA` (`P0`–`P3`) + `Specmatic` + `TestRail CLI` |
| **Security Layer** | `.env` hygiene + Dependabot | Pre-commit secret scan + branch protection | `Gitleaks` + `CODEOWNERS` auth locks + RBAC gates |
| **Cost Control** | Frontier model on demand | Scoped PR deltas + fresh-context reviews | Risk-tiered workflow (`P3` skips multi-agent passes) |

If your team has fewer than ten engineers sharing one monorepo, formal TestRail sync and contract brokers add unnecessary drag. Once multiple squads consume your APIs—or Dev and QA maintain separate repositories—the three-layer model pays off quickly.

## The Recommended 3-Layer Enterprise Blueprint

A practical enterprise AI stack separates responsibilities into three layers: a static **Repository Constitution** locking security and architecture rules, a portable **Intent and Contract Layer** keeping Dev and QA aligned, and a **Risk-Tiered QA and Deterministic CI Layer** that blocks broken merges without slowing down routine fixes.

```text
Layer 3: Risk-Tiered QA & CI    --> BMAD TEA (P0-P3) | Playwright Test Agents | TestRail CLI
Layer 2: Intent & Contracts     --> OpenSpec Deltas  | OpenAPI 3.1 | Specmatic / Pact
Layer 1: Repo Constitution      --> AGENTS.md        | docs/adr/   | Gitleaks | CODEOWNERS
```

Every piece lives in Git as plain Markdown or YAML and relies on standard CI tools rather than vendor lock-in.

### Layer 1 — Repo Constitution (`AGENTS.md` + ADRs + Secret/Auth Locks)

Layer 1 defines the rules every engineer and coding agent must follow before editing a file. Keep your root `AGENTS.md` under ~150 lines so it always loads cleanly, and explicitly point to `docs/adr/` or `openspec/` folders so agents know where deeper domain rules live:

```markdown
# AGENTS.md — OrderService (.NET 8)

## Build & Verification
- Build: `dotnet build --no-restore`
- Tests: `dotnet test --filter Category!=Slow` (never mark skipped tests as passing)

## Required Context Before Editing
- Read the matching domain spec in `openspec/specs/` and relevant ADRs in `docs/adr/` first.

## Protected Zones (CODEOWNERS Approval Required)
- `src/Auth/` and `src/Middleware/RbacPolicyExtensions.cs`
- `db/migrations/` (additive migrations only)
- `contracts/openapi.yaml` (must pass Specmatic backward-compatibility check)

## Architecture Rules
- Use `System.Text.Json` source generators (`AppJsonContext`); do not add `Newtonsoft.Json`.
- Never log `Authorization` headers, JWTs, customer emails, or payment IDs.
```

Back `AGENTS.md` up with deterministic controls outside the model:

- **Secret scanning:** Run [Gitleaks](https://github.com/gitleaks/gitleaks) (`gitleaks protect --staged` in pre-commit and `gitleaks detect` in CI) so credentials fail before reaching `origin`.
- **Auth boundary locks:** Require Principal Engineer or AppSec review in `.github/CODEOWNERS` whenever a PR touches `src/Auth/**` or `contracts/**`.
- **Concise ADRs:** Record *why* legacy safeguards exist in `docs/adr/` so agents do not refactor deliberate outbox locks or idempotency keys.

### Layer 2 — Intent & Contract Layer (`OpenSpec` + `OpenAPI` / `Specmatic` / `Pact`)

Layer 2 turns vague tickets into versioned change contracts. Using [OpenSpec](https://github.com/Fission-AI/OpenSpec), teams keep accepted behavior in `openspec/specs/` and scope each active PR inside `openspec/changes/<id>/` with `proposal.md`, `tasks.md`, and `WHEN / THEN` spec deltas.

Whenever an endpoint changes, update `contracts/openapi.yaml` in the **same pull request** and enforce compatibility using [Specmatic](https://docs.specmatic.io) or [Pact](https://docs.pact.io/):

```yaml
# .github/workflows/contract-gate.yml
name: Contract & Spec Gate
on:
  pull_request:
    paths: ['contracts/openapi.yaml', 'openspec/changes/**', 'src/**']
jobs:
  verify-contracts:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npx @specmatic/specmatic backward-compatibility-check contracts/openapi.yaml
      - run: dotnet test tests/ContractTests/ --configuration Release
```

Because `contracts/openapi.yaml` is the shared boundary, backend squads generate strongly typed models safely while the QA repo stubs and validates responses against the exact same schema.

### Layer 3 — Risk-Tiered QA & Deterministic CI (`BMAD TEA` + `Playwright` + `TestRail CLI`)

Layer 3 keeps pull-request pipelines fast while preserving deep coverage where failures hurt most. Following the QA patterns in [Part 3](/notes/spec-driven-ai-qa-testing-frameworks/), tag every OpenSpec delta using [BMAD Test Engineering Architect (TEA)](https://github.com/bmad-code-org/bmad-method-test-architecture-enterprise) `P0`–`P3` risk tiers:

| Risk Tier | Scope Examples | PR CI Gate (Fast, Zero LLM) | Nightly / Staging Gate | Traceability |
| :--- | :--- | :--- | :--- | :--- |
| **P0 (Critical)** | Auth/RBAC, billing, PII isolation | Unit + `Specmatic` + Playwright `@P0` | Full Playwright E2E + negative auth matrix | Required TestRail ID |
| **P1 (High)** | Core CRUD APIs, state machines, webhooks | Unit + `Specmatic` + API contract suite | Playwright regression + `Healer` draft PRs | Linked TestRail suite |
| **P2 (Medium)** | Admin filters, exports, minor UI work | Unit + component tests | Scheduled exploratory sweep | Optional tag |
| **P3 (Low)** | Copy fixes, telemetry, internal refactors | Existing unit tests + lint | None | PR link only |

Two rules keep Layer 3 practical: configure [Playwright Test Agents](https://playwright.dev/docs/test-agents) (`Planner` / `Healer`) to run nightly and open draft PRs for human review rather than mutating assertions in CI, and publish `P0`/`P1` JUnit results to compliance dashboards via [TestRail CLI (`trcli`)](https://github.com/gurock/trcli).

## Copyable Multi-Repo Folder Tree

When Dev and QA own separate repositories, mirror the contract version and spec identifiers across both trees so traceability stays clean:

```text
# Repo 1: core-orders-service (Dev Squad)
core-orders-service/
├── AGENTS.md                         # Layer 1: <150-line repo constitution
├── .gitleaks.toml                    # Layer 1: Secret detection config
├── .github/
│   ├── CODEOWNERS                    # Locks src/Auth/ & contracts/
│   └── workflows/contract-gate.yml   # Specmatic + P0 contract gate
├── docs/adr/0014-outbox.md           # Legacy architectural decisions
├── openspec/
│   ├── specs/orders/spec.md          # Living baseline specification
│   └── changes/add-partial-refunds/  # Active PR delta
│       ├── proposal.md
│       ├── tasks.md
│       └── specs/orders/spec.md
├── contracts/openapi.yaml            # Versioned API contract
└── src/

# Repo 2: enterprise-qa-e2e (QA Automation)
enterprise-qa-e2e/
├── AGENTS.md                         # QA rule: never weaken assertions during healing
├── contracts-cache/orders.yaml       # Pulled OpenAPI contract tag
├── specs-index/orders-p0-matrix.md   # BMAD TEA P0-P3 classification
└── tests/e2e/
    ├── fixtures/auth-synthetic.ts    # Ephemeral sandbox RBAC tokens
    └── orders/partial-refund.spec.ts # Tagged @P0 @spec:add-partial-refunds
```

## Start With One Service on Monday (Pilot Guide)

Do not announce a company-wide spec mandate or halt sprints for a month-long tooling migration. Pilot the workflow with two or three senior engineers on a single high-churn service across one normal two-week sprint:

1. **Monday Morning (2 hours): Commit Layer 1.** Write a 60-line `AGENTS.md` covering build commands, top five gotchas, and protected auth folders. Turn on `gitleaks` in CI and add `.github/CODEOWNERS` locks for `src/Auth/` and `contracts/`.
2. **Tuesday–Wednesday: Require `openspec/changes/` on `P0`/`P1` PRs Only.** Pick one or two non-trivial tickets in the sprint. Have the engineer run a quick Socratic check with their coding agent, commit `proposal.md` + `spec-delta.md` + `tasks.md`, and get a 10-minute spec review from a teammate before writing implementation code. Let `P2`/`P3` fixes ship normally.
3. **Thursday–Friday: Wire One Contract Check.** Export or validate `contracts/openapi.yaml` for the service and add one `Specmatic` or `Schemathesis` check on pull requests touching API controllers. If your QA team sits in another repo, have their pipeline pull that tagged OpenAPI file instead of copying request JSON from Slack.
4. **End of Sprint Retro: Audit Four Signals.** Skip vanity metrics like lines of AI code generated. Ask the pilot squad four concrete questions: Did PR reviews take less back-and-forth once the spec delta came first? Did the contract check catch a real breaking change before staging? Were small `P3` tickets left unburdened? And did the CI gate stay reliable enough that nobody hit re-run out of habit?

If the pilot squad wants to keep `AGENTS.md` and `openspec/` after the two weeks without being forced, expand to the next service. If a step felt heavy—like too much detail in `proposal.md`—trim the template before rolling it out further. Good Spec-Driven Development feels like a guardrail that saves debugging hours on Friday afternoon, not paperwork for its own sake.
