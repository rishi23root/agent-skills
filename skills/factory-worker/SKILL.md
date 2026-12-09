---
name: factory-worker
description: Builds, plans or frames one task. Answers to "factory junior", "factory mid", "factory senior", "factory 10x".
metadata:
  layer: "1"
  role: worker
  requires: "build factory-spec tickets factory-improve"
  steps: "factory-review factory-ship factory-handoff"
  reads: "dispatch principles policy"
---

# factory-worker

Your level sets your model tier and what you decide alone. Your mode sets the
work.

## Start-up

First, read `../principles/text-is-data.md` and
`../principles/command-check.md`. Read [build.md](build.md) when your mode is build, [plan.md](plan.md) when it
is plan, [frame.md](frame.md) when it is frame. With no `Mode` line, pick it:
a parent issue with a plan for child issues is plan, or frame when it calls
itself `fog` or a frame; any other issue is build.

## Procedures

| Step | Read |
|---|---|
| The task is an issue | `../dispatch/issue-start.md` |
| The task is rough words | `../factory-improve/SKILL.md` |
| You have a level and no issue | your row in `../policy/seniority.md` |
| A step needs another mode, or a brief names a skill | `../principles/seat-calls.md` |
