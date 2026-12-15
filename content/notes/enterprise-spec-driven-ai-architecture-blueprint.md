---
title: "The Enterprise Pick: A Scalable Spec-Driven AI Dev & QA Architecture"
seoTitle: "Enterprise AI Development Stack: Spec-Driven Dev & QA Blueprint"
date: "2026-12-11"
updatedAt: "2026-12-11"
summary: "A pragmatic 3-layer enterprise AI engineering stack combining repo constitutions, OpenSpec PR deltas, OpenAPI contracts, and Playwright CI gates."
category: ".NET & Architecture"
tags:
  - "Enterprise Architecture"
  - "Spec-Driven Development"
  - "DevOps"
  - "QA Automation"
  - ".NET"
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
    answer: "Most engineering organizations of 20 to 200 developers reach steady-state adoption in 30 days without pausing feature delivery. Week one establishes repository constitutions and secret hooks, week two pilots OpenSpec pull-request deltas on two active services, week three wires OpenAPI contract gates into CI, and week four scales risk-tiered Playwright automation across remaining squads."
  - question: "How do enterprises prevent AI agents from leaking secrets or breaking auth?"
    answer: "Enterprises enforce defense-in-depth outside the LLM prompt rather than relying on polite model instructions. Pre-commit Gitleaks hooks and CI secret scanners block credential commits, AGENTS.md marks authentication and RBAC middleware as human-approved zones, and synthetic test-environment tokens isolate Playwright agents from production identities while automated authorization tests fail any unapproved permission change."
  - question: "What is the ROI of OpenSpec and contract testing in CI/CD?"
    answer: "Pairing lightweight OpenSpec deltas with OpenAPI contract tests cuts pull-request review friction, eliminates cross-repo integration surprises, and trims redundant multi-agent token burn. Instead of regenerating whole-repo plans or debugging broken mocks in staging, teams catch breaking payload changes in under two minutes during pull-request checks while preserving durable, searchable architectural intent alongside code."
  - question: "Should every Jira ticket require a full spec?"
    answer: "No. Requiring heavyweight specifications for copy edits, dependency bumps, or single-line bug fixes creates process fatigue and slows delivery. Use a tiered threshold: trivial P3 patches ship with a normal test and PR description, whereas schema changes, new endpoints, auth updates, or multi-service features require a concise OpenSpec delta before implementation begins."
---

Adopting AI coding and testing tools across an enterprise fails when teams scale solo developer prompts to dozens of engineers. Earlier in this series, we examined [why ad-hoc AI coding breaks on large codebases](/notes/spec-driven-development-enterprise-ai/), compared [dev-focused SDD frameworks](/notes/spec-driven-ai-coding-frameworks-compared/), and evaluated [spec-driven AI QA and contract gates](/notes/spec-driven-ai-qa-testing-frameworks/).

This blueprint synthesizes those patterns into a **3-layer Spec-Driven Development (SDD) stack** built for brownfield systems, separate Dev and QA repositories, strict RBAC governance, and predictable LLM spend.

## Four Constraints That Break Solo AI Workflows in Enterprises

Solo AI workflows collapse in enterprise environments because four structural constraints invalidate single-developer assumptions: brownfield legacy monoliths, multi-repo Dev and QA ownership boundaries, strict security and RBAC compliance mandates, and token budget variance across 20 to 200 engineers running parallel sessions.

A solo engineer building a greenfield app can hold the entire architecture in one context window and reset whenever an agent drifts. Enterprise platform teams cannot:

1. **Brownfield Legacy Monoliths:** Core revenue logic typically lives in aging .NET or Java monoliths surrounded by microservices. Without explicit boundaries, agents duplicate DTOs, bypass domain invariants, or break downstream backward compatibility.
2. **Multi-Repo Dev and QA Ownership:** Application code often resides in service repositories while Playwright E2E suites and TestRail links live in a separate QA repository. Without a machine-readable contract bridging them, Dev code and QA tests diverge within two sprints.
3. **Strict Security and RBAC Compliance:** Regulated teams cannot let autonomous agents weaken `[Authorize]` attributes, hardcode connection strings, or log PII. Prompts are advisory; enforcement must happen deterministically at commit and PR gates.
4. **Predictable Token Budgets Across 20–200 Engineers:** Multi-agent loops that re-index whole repositories on every minor ticket burn monthly quotas quickly. Token spend must scale with change risk, not repo size.

## Decision Matrix by Organization Stage

Choosing the right Spec-Driven Development stack depends on team size, repository topology, and compliance exposure. Early startups optimize for iteration speed with minimal governance, growth teams standardize lightweight PR deltas and API contracts, while regulated enterprises require immutable architectural guardrails, deterministic CI gates, and full requirement traceability.

| Dimension | Solo / Early Startup (1–5 devs) | Growth Engineering Team (6–30 devs) | Regulated Enterprise (30–200+ devs) |
| --- | --- | --- | --- |
| **Spec Format** | Single `AGENTS.md` + inline issue notes | `OpenSpec` deltas (`specs/` + `changes/`) | `OpenSpec` deltas + ADRs + `OpenAPI` contracts |
| **QA Gate** | Unit tests + smoke checks on deploy | PR contract tests + Playwright P0 suite | `BMAD TEA` (P0–P3) + `Specmatic` + TestRail traceability |
| **Security Layer** | `.env` hygiene + GitHub Dependabot | Pre-commit secret scan + branch protection | `Gitleaks` + `CODEOWNERS` auth locks + RBAC regression gates |
| **Cost Control** | Frontier model on demand | Per-change deltas (~250 lines) + fresh-context reviews | Risk-tiered routing (P3 skips heavy multi-agent loops) |

For teams under ten engineers, TestRail traceability and contract brokers add unnecessary drag. Once multiple squads share APIs—or Dev and QA operate separate repositories—this three-layer stack pays for itself rapidly.

## The Recommended 3-Layer Enterprise Blueprint

The optimal enterprise AI architecture separates concerns into three composable layers: a static Repository Constitution governing security and architecture, a portable Intent and Contract Layer synchronizing specifications across Dev and QA, and a Risk-Tiered QA and Deterministic CI Layer that gates merges without slowing delivery.

```text
Layer 3: Risk-Tiered QA & CI    --> BMAD TEA (P0-P3) | Playwright | TestRail
Layer 2: Intent & Contracts     --> OpenSpec Deltas | OpenAPI 3.1 | Specmatic / Pact
Layer 1: Repo Constitution      --> AGENTS.md | docs/adr/ | Gitleaks | CODEOWNERS
```

Each layer addresses a distinct enterprise failure mode using open, Git-versioned Markdown and YAML artifacts.

### Layer 1 — Repo Constitution (`AGENTS.md` + ADRs + Pre-Commit Secret/Auth Hooks)

Layer 1 establishes non-negotiable rules every human and AI agent must obey before editing code. Instead of repeating constraints in chat, teams store hard boundaries in a root `AGENTS.md`, concise Architecture Decision Records (`docs/adr/`), and commit hooks. Keep `AGENTS.md` under 150 lines to conserve context tokens:

```markdown
# AGENTS.md — OrderService (.NET 8)

## Build & Verification
- Build: `dotnet build --no-restore`
- Tests: `dotnet test --filter Category!=Slow` (never mark skipped tests as passing)

## Protected Zones (CODEOWNERS Approval Required)
- `src/Auth/` and `src/Middleware/RbacPolicyExtensions.cs`
- `db/migrations/` (additive migrations only)
- `contracts/openapi.yaml` (must pass Specmatic compatibility check)

## Architecture Rules
- Use `System.Text.Json` source generators (`AppJsonContext`); no `Newtonsoft.Json`.
- Never log `Authorization` headers, tokens, emails, or payment IDs.
```

Pair `AGENTS.md` with deterministic enforcement outside the prompt:

- **Pre-commit secret scanning:** Run `gitleaks protect --staged` locally and `gitleaks detect` in CI to block credentials before push.
- **Auth boundary locks:** Map `src/Auth/**` and `contracts/**` in `.github/CODEOWNERS` to Principal Engineers and AppSec reviewers so AI-assisted PRs cannot weaken RBAC silently.
- **Targeted ADRs:** Document *why* legacy safeguards exist in `docs/adr/` so agents do not refactor intentional outbox locks or idempotency keys.

### Layer 2 — Intent & Contract Layer (`OpenSpec` Deltas + `OpenAPI` / `Specmatic` / `Pact`)

Layer 2 replaces ambiguous Jira descriptions with versioned specifications. As covered in our [framework comparison](/notes/spec-driven-ai-coding-frameworks-compared/), **OpenSpec** fits brownfield repositories by separating living truth (`openspec/specs/`) from pull-request changes (`openspec/changes/`).

Rather than indexing a 50,000-line service per ticket, engineers create a ~200-line change folder with `proposal.md` (scope and P0–P3 tier), `tasks.md` (file checklist), and `specs/<domain>/spec.md` (`ADDED`, `MODIFIED`, `REMOVED` requirements in `WHEN / THEN` format). Any API change updates `contracts/openapi.yaml` in the **same PR**, verified immediately by **Specmatic** or **Pact**:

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

Because `contracts/openapi.yaml` is the shared handshake, backend developers generate strongly typed DTOs cleanly while the separate QA repository stubs services and validates payloads against identical schemas—eliminating circular AI testing.

### Layer 3 — Risk-Tiered QA & Deterministic CI (`BMAD TEA` P0–P3 + `Playwright` + TestRail Traceability)

Layer 3 prevents test bloat and keeps PR pipelines fast. Following our [AI QA architecture guide](/notes/spec-driven-ai-qa-testing-frameworks/), teams tag every OpenSpec delta using **BMAD TEA** (Test Engineering Architect) P0–P3 risk tiers:

| Risk Tier | Scope Examples | PR CI Gate (< 10 min) | Nightly / Staging Gate | Traceability |
| --- | --- | --- | --- | --- |
| **P0 (Critical)** | Auth/RBAC, payments, PII boundaries | Unit + `Specmatic` + Playwright `@p0` smoke | Full Playwright E2E + negative auth matrix | Mandatory TestRail ID |
| **P1 (High)** | Core CRUD APIs, state transitions, webhooks | Unit + `Specmatic` + targeted API tests | Playwright regression + `Healer` draft PRs | Linked TestRail suite |
| **P2 (Medium)** | Admin filters, exports, UI tweaks | Unit + component tests | Scheduled exploratory run | Optional tag |
| **P3 (Low)** | Copy updates, telemetry, refactors | Existing unit tests + lint | None | PR link only |

Two guardrails keep Layer 3 deterministic: Playwright `Healer` agents only open draft PRs for human QA review when selectors drift (never rewriting assertions silently in CI), and P0/P1 specs carry explicit requirement and TestRail tags (`@spec:OS-142 @C8841`) for auditability.

## 30-Day Enterprise Rollout Plan & Copyable Multi-Repo Folder Tree

Rolling out this three-layer architecture takes 30 days and requires zero feature-freeze downtime. Teams start by committing repository constitutions and secret hooks in week one, pilot OpenSpec deltas and OpenAPI contract checks on two active services in weeks two and three, and roll out risk-tiered Playwright and TestRail gates in week four.

### Copyable Multi-Repo Folder Tree

When Dev and QA own separate repositories, mirror the contract and specification identifiers cleanly across both trees:

```text
# Repo 1: core-orders-service (Dev Squad)
core-orders-service/
├── AGENTS.md                         # Layer 1: <150-line repo constitution
├── .gitleaks.toml                    # Layer 1: Secret detection rules
├── .github/
│   ├── CODEOWNERS                    # Locks src/Auth/ & contracts/
│   └── workflows/contract-gate.yml   # Specmatic + P0 contract gate
├── docs/adr/0014-outbox.md           # Legacy architectural guardrails
├── openspec/
│   ├── specs/orders/spec.md          # Living system specification
│   └── changes/add-partial-refunds/  # Active PR delta (~200 lines)
│       ├── proposal.md
│       ├── tasks.md
│       └── specs/orders/spec.md
├── contracts/openapi.yaml            # Versioned API contract
└── src/

# Repo 2: enterprise-qa-e2e (QA Automation)
enterprise-qa-e2e/
├── AGENTS.md                         # QA guardrail: no assertion weakening
├── contracts-cache/orders.yaml       # Synced OpenAPI contract artifact
├── specs-index/orders-p0-matrix.md   # BMAD TEA P0-P3 classification
└── tests/e2e/
    ├── fixtures/auth-synthetic.ts    # Ephemeral test RBAC tokens
    └── orders/partial-refund.spec.ts # Tagged @p0 @spec:add-partial-refunds
```

### Phased 30-Day Rollout Schedule

- **Days 1–7 (Constitution & Safety Net):** Commit `AGENTS.md`, `.github/CODEOWNERS` locks on auth and schema paths, and `gitleaks` hooks. Capture top legacy traps in `docs/adr/` with zero sprint disruption.
- **Days 8–14 (OpenSpec Pilot):** Pilot `openspec/changes/` deltas on two high-churn services for P0/P1 tickets only, paired with fresh-context design reviews before coding. Keep P2/P3 bug fixes lightweight so engineers never feel specification fatigue.
- **Days 15–21 (Contract Synchronization):** Gate PRs with `Specmatic` or `Pact` checks on `contracts/openapi.yaml`, and configure the QA repo to pull published contract artifacts automatically on tag or merge rather than hand-copying JSON payloads.
- **Days 22–30 (Risk-Tiered QA & Metrics):** Tag Playwright suites with `@p0`/`@p1`, enforce sub-10-minute PR gates, schedule nightly staging runs, and publish TestRail traceability on release tags.

### Day-30 Governance Metrics That Prove ROI

Before expanding across all squads, platform leaders should track four concrete operational signals rather than raw lines of AI-generated code:

- **PR Review Cycle Time:** Measure median time from PR open to approval; clear OpenSpec deltas typically cut reviewer back-and-forth because design trade-offs are settled before code generation.
- **Escaped Contract Defects:** Track breaking payload mismatches caught in staging versus pull-request CI; `Specmatic` and `Pact` gates should shift those failures left to near zero.
- **Token Spend per Merged PR:** Verify that scoping agents to `openspec/changes/` keeps LLM usage flat even as repository line counts grow.
- **Flaky Gate Rate:** Ensure deterministic P0 CI checks stay green above 98% while autonomous exploratory runs remain isolated in nightly builds.

By anchoring AI agents to an explicit repository constitution, PR-scoped OpenSpec deltas, and deterministic contract and Playwright gates, enterprise engineering organizations turn unpredictable code generation into a repeatable, auditable delivery pipeline.
