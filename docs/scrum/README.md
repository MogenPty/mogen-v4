# Website Enquiry Conversion — Scrum Workspace

## Purpose
Organize delivery of the improvements in [`../PLAN.md`](../PLAN.md) using a product backlog and time-boxed sprints. This is a planning workspace; sprint dates, estimates, and owners remain unset until the team agrees them.

## Artifact hierarchy

```text
Product vision / PRD
└── Product backlog
    └── Epics
        └── Features
            └── User stories
                └── Tasks
└── Release roadmap
    └── Sprints
        └── Sprint goal + selected stories
            └── Tasks
```

Epics group outcomes, features group coherent capabilities within an epic, stories describe user value and acceptance criteria, and tasks describe implementable work. Sprints are time-boxed selections from the product backlog; they do not own or duplicate the canonical stories.

## Start here
1. Read [`PRD.md`](PRD.md) and [`product-backlog.md`](product-backlog.md).
2. Review the epic and feature definitions in [`epics/`](epics/).
3. Refine stories in [`stories/`](stories/), including dependencies and acceptance criteria.
4. Agree sprint length, capacity, owners, and priorities before scheduling [`sprints/`](sprints/).
5. Create sprint task checklists by referencing story IDs; keep the story as the acceptance-criteria source of truth.

## Conventions
- Stable IDs: `EPIC-###`, `FEAT-###`, `US-###`, `TASK-###`, `SPRINT-###`.
- Use Markdown; link artifacts by relative paths and IDs.
- Priorities: `P0` release blocker, `P1` high, `P2` normal, `P3` later.
- Status values: `Proposed`, `Ready`, `In Progress`, `Blocked`, `Done`, `Deferred`.
- Do not invent client proof, results, prices, terms, or analytics baselines. Obtain verified inputs and approvals where noted.
- Definition of Done: acceptance criteria met, responsive/accessibility expectations checked, relevant analytics verified, content/prices fact-checked, and changes reviewed.

## Current planning state
All backlog items are proposed. No sprint commitments or delivery dates are set. The reported 98% same-page exit observation is a discovery input, not a validated baseline or causal diagnosis.
