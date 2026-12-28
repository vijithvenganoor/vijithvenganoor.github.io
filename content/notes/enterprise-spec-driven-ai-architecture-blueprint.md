---
title: "The Enterprise Pick: A Spec-Driven AI Dev & QA Blueprint and 90-Day Pilot"
seoTitle: "Spec-Driven Development Adoption Blueprint for Enterprises"
date: "2026-12-14"
updatedAt: "2026-12-28"
factsCheckedAt: "2026-12-28"
coverAlt: "Title card reading 'The Enterprise Pick: A Spec-Driven AI Dev & QA Blueprint and 90-Day Pilot', marked Part 4 of 4, beside a line drawing of a hexagonal network on a parchment background"
summary: "A three-layer SDD blueprint for enterprise Dev and QA teams: repo rules, OpenSpec changes, OpenAPI contracts, risk-tiered CI and a 90-day pilot."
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
    answer: "Plan on 90 days for one squad to pilot the core workflow (an AGENTS.md file, OpenSpec deltas, and one OpenAPI contract check) without pausing feature work. Rolling it out to more squads and separate QA repositories depends on team count and CI maturity, so plan in 30-day phases and decide with data."
  - question: "How do enterprises prevent AI agents from leaking secrets or breaking auth?"
    answer: "Treat AI instructions as advisory and enforce security deterministically outside the prompt. Use pre-commit and CI secret scanners like Gitleaks, require code-owner review on authentication and schema folders through branch protection, run automated RBAC negative tests in CI, and issue short-lived synthetic tokens to QA runners."
  - question: "What is the ROI of OpenSpec and contract testing in CI/CD?"
    answer: "Small OpenSpec deltas are meant to reduce PR review back-and-forth by settling edge cases before code generation starts, and OpenAPI contract checks are meant to catch payload and status-code breaks on pull requests instead of staging. Measure review rounds and escaped defects before and after; we do not have published ROI figures."
  - question: "Should every Jira ticket require a full spec?"
    answer: "No. Forcing specs onto copy changes, dependency bumps, or one-line bug fixes creates process fatigue and leads engineers to ignore the workflow. Apply a simple risk filter: R3 patches use normal PR descriptions and a regression test, while API changes, schema migrations, and auth updates (R0 and R1) start with an OpenSpec delta."
---

Scaling solo AI coding habits across a 50-person engineering org breaks down fast. Earlier in this series, we covered [why ad-hoc prompting fails on enterprise codebases](/notes/spec-driven-development-enterprise-ai/), compared [dev-focused SDD tools](/notes/spec-driven-ai-coding-frameworks-compared/), and evaluated [independent AI QA and contract gates](/notes/spec-driven-ai-qa-testing-frameworks/).

This blueprint pulls those pieces into a **3-layer Spec-Driven Development (SDD) stack** designed for brownfield monoliths and services, split Dev and QA repositories, strict RBAC rules, and predictable LLM spend.

*Code, endpoints, and file names in this series are illustrative examples. They are not taken from any employer or client system.*

> **New to Spec-Driven Development? Start here.**
>
> - **CTO:** Part 1 ([evidence](/notes/spec-driven-development-enterprise-ai/#what-the-evidence-says-and-doesnt), [when not to use SDD](/notes/spec-driven-development-enterprise-ai/#when-not-to-use-sdd-yet)), then Part 4 ([pilot](/notes/enterprise-spec-driven-ai-architecture-blueprint/#306090-day-pilot), [exit criteria](/notes/enterprise-spec-driven-ai-architecture-blueprint/#exit-criteria)).
> - **Architect:** [Part 1](/notes/spec-driven-development-enterprise-ai/), then [Part 2](/notes/spec-driven-ai-coding-frameworks-compared/), then [Part 4](/notes/enterprise-spec-driven-ai-architecture-blueprint/).
> - **Engineering manager:** [Part 4](/notes/enterprise-spec-driven-ai-architecture-blueprint/).
> - **Developer:** [Part 1](/notes/spec-driven-development-enterprise-ai/), then [Part 2](/notes/spec-driven-ai-coding-frameworks-compared/).
> - **QA / SDET:** [Part 3](/notes/spec-driven-ai-qa-testing-frameworks/), then [Part 4, Layer 3](/notes/enterprise-spec-driven-ai-architecture-blueprint/#layer-3--risk-tiered-qa--deterministic-ci-bmad-tea--playwright--testrail-cli).
> - **Security:** Part 4 ([governance](/notes/enterprise-spec-driven-ai-architecture-blueprint/#governance--audit-evidence)), then Part 3 ([credentials and traces](/notes/spec-driven-ai-qa-testing-frameworks/#2-isolate-test-credentials-and-scrub-traces)).

## Four Constraints That Break Solo AI Workflows in Enterprises

Solo AI workflows fail in enterprise organizations because four real-world constraints invalidate single-developer habits: brownfield legacy codebases, separate Dev and QA repository ownership, strict security and RBAC governance, and uncontrolled token budgets when dozens of engineers run agents in parallel.

A solo founder building a greenfield app can keep the entire design in one chat window and start over when an agent drifts. Platform and product teams do not have that luxury:

1. **Brownfield Legacy Monoliths:** Core revenue logic usually lives in ten-year-old .NET, Java, or TypeScript services surrounded by newer APIs. Without hard repository boundaries, agents duplicate DTOs, skip domain invariants, and silently break backward compatibility.
2. **Multi-Repo Dev and QA Ownership:** Service code lives in one repository while Playwright suites and compliance tracking live in a separate QA repository. Without a shared machine-readable contract, Dev behavior and QA expectations drift out of sync.
3. **Strict Security and RBAC Compliance:** Regulated teams cannot rely on polite prompts telling an agent not to weaken `[Authorize]` checks or log PII. Security boundaries have to be enforced outside the prompt by CI gates, branch protection, and required code-owner review.
4. **Predictable Token Budgets Across Squads:** Multi-agent loops that re-read whole repositories on trivial tickets burn through team quotas quickly. Token usage should track change complexity, not repository size.

## Decision Matrix by Organization Stage

The right Spec-Driven Development setup depends on team size, repo layout, and compliance requirements. Small teams only need clean repo rules and unit tests, growing organizations benefit from PR spec deltas and schema checks, and large or regulated ones add formal risk tiers, required code-owner review on auth paths, and audit traceability.

| Dimension | Small team (1–5 devs) | Growing org (6–30) | Large or regulated org (30+) |
| :--- | :--- | :--- | :--- |
| **Spec Format** | Root `AGENTS.md` + issue notes | `OpenSpec` deltas (`specs/` + `changes/`) | `OpenSpec` deltas + ADRs + `OpenAPI` contracts |
| **QA Gate** | Unit tests + deploy smoke checks | PR contract tests + Playwright `@P0` suite | `BMAD TEA` (`P0`–`P3`) + `Specmatic` + `TestRail CLI` |
| **Security Layer** | `.env` hygiene + Dependabot | Pre-commit secret scan + branch protection | `Gitleaks` + required code-owner review on auth paths + RBAC gates |
| **Cost Control** | Per-seat tool plans; watch usage | Scoped PR deltas + fresh-context reviews | Risk-tiered workflow (`R3` skips multi-agent passes) |

Regulation, not headcount, decides whether you need audit traceability.

If your team has fewer than ten engineers sharing one monorepo, formal TestRail sync and contract brokers add unnecessary drag. Once multiple squads consume your APIs—or Dev and QA maintain separate repositories—the three-layer model starts to earn its overhead.

## The Recommended 3-Layer Enterprise Blueprint

A practical enterprise AI stack separates responsibilities into three layers: a **Repo Rules Layer** that writes down security and architecture rules and backs them with enforced checks, a portable **Intent and Contract Layer** keeping Dev and QA aligned, and a **Risk-Tiered QA and Deterministic CI Layer** that blocks broken merges without slowing down routine fixes.

```text
Layer 3: Risk-Tiered QA & CI    --> BMAD TEA (P0-P3) | Playwright Test Agents | TestRail CLI
Layer 2: Intent & Contracts     --> OpenSpec Deltas  | OpenAPI 3.1 | Specmatic / Pact
Layer 1: Repo Rules             --> AGENTS.md        | docs/adr/   | Gitleaks | CODEOWNERS
```

Every piece lives in Git as plain Markdown or YAML, and the core relies on open-source CLI tools. TestRail is commercial, and some Specmatic features need its paid edition, so treat those as swappable.

### Layer 1 — Repo Rules (`AGENTS.md` + ADRs + Secret and Auth Controls)

Layer 1 defines the rules every engineer and coding agent must follow before editing a file. Keep your root `AGENTS.md` short (a heuristic: under ~150 lines) and limited to rules an agent cannot infer; [research](https://arxiv.org/abs/2602.11988) found extra context raises cost without generally improving success ([see Part 1](/notes/spec-driven-development-enterprise-ai/#what-the-evidence-says-and-doesnt)). Explicitly point to `docs/adr/` or `openspec/` folders so agents know where deeper domain rules live:

```markdown
# AGENTS.md — OrderService (.NET 10)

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

The sample targets .NET 10, the current LTS release, because .NET 8 and 9 [went out of support on November 10, 2026](https://devblogs.microsoft.com/dotnet/dotnet-8-9-end-of-support/).

Back `AGENTS.md` up with controls outside the model:

- **Secret scanning:** Run [Gitleaks](https://github.com/gitleaks/gitleaks) twice: as a pre-commit hook (config below), which runs `gitleaks git --pre-commit --redact --staged --verbose`, and in CI with `gitleaks git` over the full history (`fetch-depth: 0`). Older guides use `protect` and `detect`, which have been deprecated since v8.19.0. Hooks can be skipped with `--no-verify`, so the CI scan is the real control.
- **Auth boundary review:** List Principal Engineer or AppSec owners in `.github/CODEOWNERS` for `src/Auth/**` and `contracts/**`, and turn on branch protection or a ruleset that requires code-owner review. Without it, `CODEOWNERS` only requests reviewers.
- **Concise ADRs:** Record *why* legacy safeguards exist in `docs/adr/` so agents do not refactor deliberate outbox locks or idempotency keys.

```yaml
# .pre-commit-config.yaml
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: v8.30.1   # check for the latest release
    hooks:
      - id: gitleaks
```

### Layer 2 — Intent & Contract Layer (`OpenSpec` + `OpenAPI` / `Specmatic` / `Pact`)

Layer 2 turns vague tickets into versioned change contracts. Using [OpenSpec](https://github.com/Fission-AI/OpenSpec), teams keep accepted behavior in `openspec/specs/` and scope each active PR inside `openspec/changes/<id>/` with `proposal.md`, `tasks.md`, (optional) `design.md`, and `WHEN / THEN` spec deltas.

Whenever an endpoint changes, update `contracts/openapi.yaml` in the **same pull request** and enforce compatibility using [Specmatic](https://docs.specmatic.io) or [Pact](https://docs.pact.io/). Specmatic works from the OpenAPI file. Pact is consumer-driven: consumers publish expectations that providers verify. Pick one model per API boundary. With Specmatic, the gate looks like this:

```yaml
# .github/workflows/contract-gate.yml
name: Contract & Spec Gate
on:
  pull_request:
    paths: ['contracts/openapi.yaml', 'openspec/changes/**', 'src/**']
permissions: { contents: read }
jobs:
  verify-contracts:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }   # the check compares against the base branch
      - name: OpenAPI backward-compatibility check
        run: |                     # pin the image tag in real pipelines
          docker run --rm -v "$PWD:/usr/src/app" --user "$(id -u):$(id -g)" \
            specmatic/specmatic backward-compatibility-check \
            --base-branch="origin/$GITHUB_BASE_REF" \
            --target-path=contracts/openapi.yaml
      - uses: actions/setup-dotnet@v4
        with: { dotnet-version: '10.0.x' }
      - run: dotnet test tests/ContractTests/ --configuration Release
```

Before you rely on this gate, open a test PR that removes a response field and confirm the job **fails**. The [Specmatic docs](https://docs.specmatic.io/contract_driven_development/backward_compatibility) list the other options.

Because `contracts/openapi.yaml` is the shared boundary, backend squads generate strongly typed models safely while the QA repo stubs and validates responses against the exact same schema.

### Layer 3 — Risk-Tiered QA & Deterministic CI (`BMAD TEA` + `Playwright` + `TestRail CLI`)

Layer 3 keeps pull-request pipelines fast while preserving deep coverage where failures hurt most. Following the QA patterns in [Part 3](/notes/spec-driven-ai-qa-testing-frameworks/), tag every OpenSpec change with a change risk tier ([R0–R3, defined in Part 1](/notes/spec-driven-development-enterprise-ai/#change-risk-tiers-r0r3)), and use [BMAD Test Engineering Architect (TEA)](https://github.com/bmad-code-org/bmad-method-test-architecture-enterprise) to set `P0`–`P3` test priorities inside it. The tier decides how much process a change gets; the priority decides which tests run when:

| Change Tier | Scope Examples | PR CI Gate (Fast, Zero LLM) | Nightly / Staging Gate | Traceability |
| :--- | :--- | :--- | :--- | :--- |
| **R0 (Critical)** | Auth/RBAC, payments, PII, schema migrations | Unit + `Specmatic` + Playwright `@P0` | Full Playwright E2E + negative auth matrix | Required TestRail ID |
| **R1 (High)** | Public API changes, state machines, cross-module work | Unit + `Specmatic` + API contract suite | Playwright regression + `Healer` draft PRs | Linked TestRail suite |
| **R2 (Medium)** | Internal features, admin screens | Unit + component tests | Scheduled exploratory sweep | Optional tag |
| **R3 (Low)** | Copy, CSS, logs, dependency patches | Existing unit tests + lint + regression test for fixes | None | PR link only |

Two rules keep Layer 3 practical: configure [Playwright Test Agents](https://playwright.dev/docs/test-agents) (`Planner` / `Healer`) to run nightly and open draft PRs for human review rather than mutating assertions in CI, and publish JUnit results for `R0`/`R1` changes to compliance dashboards via [TestRail CLI (`trcli`)](https://github.com/gurock/trcli).

## Copyable Multi-Repo Folder Tree

When Dev and QA own separate repositories, mirror the contract version and spec identifiers across both trees so traceability stays clean:

```text
# Repo 1: core-orders-service (Dev Squad)
core-orders-service/
├── AGENTS.md                         # Layer 1: short repo rules
├── .pre-commit-config.yaml           # Layer 1: Gitleaks hook
├── .gitleaks.toml                    # Layer 1: Secret detection config
├── .github/
│   ├── CODEOWNERS                    # Owners for src/Auth/ & contracts/ (require their review)
│   └── workflows/contract-gate.yml   # Specmatic + contract tests
├── docs/adr/0014-outbox-idempotency.md # Legacy architectural decisions
├── openspec/
│   ├── config.yaml                   # Project context and rules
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
├── specs-index/orders-p0-matrix.md   # BMAD TEA P0-P3 test priorities
└── tests/e2e/
    ├── fixtures/auth-synthetic.ts    # Ephemeral sandbox RBAC tokens
    └── orders/partial-refund.spec.ts # Tagged @P0 @spec:add-partial-refunds
```

## 30/60/90-Day Pilot

Do not announce a company-wide spec mandate or halt sprints for a tooling migration. Pilot the workflow with one squad on one service, and decide with numbers at the end. If you are not sure the timing is right, run the [readiness check in Part 1](/notes/spec-driven-development-enterprise-ai/#are-you-ready-to-pilot-sdd) first.

### Days 0–30: Set Up and Baseline

- Choose a service that changes every sprint, has real API consumers and working CI, and is owned by one team with a willing tech lead. Do not start with your most regulated system.
- Record a baseline from the last 60–90 days: median PR review time, review rounds per PR, reverts and hotfixes, escaped defects, and CI re-run rate.
- Commit a short `AGENTS.md`, secret scanning in CI, and `.github/CODEOWNERS` entries for `src/Auth/` and `contracts/`, with branch protection or a ruleset that requires code-owner review.
- Write specs for R0/R1 changes only: commit `proposal.md`, `tasks.md`, and the delta spec under `openspec/changes/<id>/specs/` (OpenSpec's `/openspec-propose` drafts these), and get a short spec review from a teammate before writing code. Let R2/R3 work ship normally.

### Days 31–60: Contracts and QA

- Add an OpenAPI lint and a backward-compatibility check on pull requests.
- Let QA consume the tagged contract instead of copying request JSON from Slack.
- Run Playwright agents on a schedule, behind draft PRs.

### Days 61–90: Decide

- Compare against the baseline you recorded before the pilot, and survey the squad.
- Expand to the next service only if none of the [exit criteria](#exit-criteria) below apply. Otherwise trim the templates or stop.

## Roles & Ownership

Every artifact needs one owner, or it goes stale:

| Artifact | Owner | Reviewer |
| :--- | :--- | :--- |
| `AGENTS.md`, ADRs | Tech lead | Architect |
| Spec delta | Engineer doing the change | Teammate (R0: plus domain owner) |
| `contracts/openapi.yaml` | Service team | API consumers / QA |
| Test priorities (P0–P3) | QA lead | Product owner |
| Auth paths, secrets policy | AppSec | Principal engineer |
| Pilot metrics | Engineering manager | CTO |

## Governance & Audit Evidence

- Treat `AGENTS.md` as guidance. Enforce with CI, rulesets, required reviews, and secret scanning.
- Decide which code and data may go to which AI providers, and check contracts for data retention and training use.
- Keep spec deltas, PR reviews, CI results, and test reports as audit evidence. They support controls but do not replace them.
- In regulated industries, involve compliance before the pilot. This series is not legal or compliance advice.

## Measuring Success

Track the same five numbers before and after:

1. Median PR review time
2. Review rounds per PR
3. Change failure rate (reverts and hotfixes)
4. Escaped defects
5. CI re-run rate

Add one survey question: "Did writing the spec first save or cost you time this sprint?" Do not use "lines of AI code." The [evidence in Part 1](/notes/spec-driven-development-enterprise-ai/#what-the-evidence-says-and-doesnt) shows why a survey alone is not enough: developers can feel faster while measuring slower.

## Costs, Training, and Objections

**Costs:** tool seats or API usage, planning and review time, and CI minutes. Measure usage per merged PR, and keep multi-agent or multi-stage reviews for R0/R1.

**Training:** a one-hour kickoff on one real spec delta, then pair on the first two changes.

**Objections you will hear:**

- **"This is Waterfall again."** Each spec covers one PR.
- **"It slows us down."** Possibly. R3 skips it, R2 keeps it light, and the pilot measures it.
- **"Agents ignore rules anyway."** That is why the rules that matter are enforced in CI.
- **"QA will be replaced."** QA owns the independent inputs that make AI testing trustworthy.

## Exit Criteria

Stop or roll back after 90 days if any of these are true:

- Review time or change failure rate is worse than baseline with no offsetting gain.
- Engineers write specs after the code just to tick the checklist.
- CI re-runs increase.

Rolling back is cheap: keep `AGENTS.md`, secret scanning, and contract checks, and remove the spec requirement from the PR template. Good Spec-Driven Development feels like a guardrail that saves debugging hours on Friday afternoon, not paperwork for its own sake.

**Back to the start:** [Part 1: What Is Spec-Driven Development?](/notes/spec-driven-development-enterprise-ai/)
