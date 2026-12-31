---
name: feature-create-pr
description: Create or update a concise pull request for completed feature work. Communicate implementation outcomes through meaningful visuals, link source artifacts, and assess reversibility, blast radius, and validation.
---

# Feature Create PR

Create or update a pull request for completed feature work.

The PR description must help reviewers understand **what changed, how it fits together, and what risk merging it carries** without reading the implementation first.

## Inputs

Infer or obtain:

- Feature specification.
- Implementation plan.
- Source branch and target branch.
- Completed implementation diff.
- Relevant commits.
- Existing review artifacts, if available.
- Existing pull request, if applicable.

When both a specification and an implementation plan exist, verify that the plan belongs to the specification.

Read all relevant source artifacts, commits, and the final diff before creating or updating the PR.

Do not invent missing artifacts, implementation details, or validation results.

## Repository conventions

Discover and follow the repository's existing conventions for:

- Branch naming and target branches.
- Pull request titles and templates.
- Feature documentation and artifact locations.
- Labels and component ownership.
- Validation requirements.
- Review workflows.

Explicit user instructions take precedence over repository conventions.

When no target branch is specified, use the repository's established integration branch or default branch.

Do not assume the availability of specific review tools, bots, integrations, or automation.

## Core rules

### 1. Show, do not narrate

Include at least one concise visual representation of the implementation.

Choose the smallest useful format:

- Shallow file tree for ownership or structural changes.
- Call tree for execution flow.
- Mermaid diagram for interactions or data flow.
- `diff` sketch for before-and-after behavior or structure.
- Component tree for UI changes.
- State diagram for lifecycle or state transitions.
- Compact table for behavioral or contract changes.

Show only important boundaries, calls, components, states, or relationships.

Prefer one meaningful visual over multiple redundant visuals.

Use formats supported by the repository's pull request platform.

Do not generate visuals merely for decoration.

### 2. Summarize outcomes

Explain what capability now exists or what behavior has changed.

Focus on:

- User-facing or system-facing outcomes.
- Important architectural decisions.
- Changes to responsibilities or boundaries.
- Meaningful changes to existing behavior.

Do not list every changed file, describe implementation line by line, or restate every plan step.

### 3. Link source artifacts

Link relevant source artifacts using repository-relative Markdown links whenever possible.

Include:

- Specification, when available.
- Implementation plan, when available.
- Review artifacts, when available.

Include other artifacts only when they materially help reviewers understand the change.

If an expected specification or implementation plan is missing, state that explicitly.

Do not invent links or require review artifacts when no review workflow exists.

### 4. Door assessment — REQUIRED

Every PR must classify the change as exactly one:

- **Two-way door** — straightforward to revert without destructive cleanup, irreversible external effects, or difficult data recovery.
- **One-way door** — difficult or unsafe to revert because of data migrations, destructive changes, externally visible side effects, contract changes, irreversible operations, or similar constraints.

Assess the reversibility of the deployed change, not merely whether its Git commits can be reverted.

Consider:

- Persistent data changes.
- Schema migrations.
- External side effects.
- Public contracts.
- Compatibility with previous versions.
- Rollback and recovery requirements.

Explain the classification briefly.

Do not automatically default to `Two-way door`.

### 5. Blast radius — REQUIRED

Every PR must classify its blast radius as exactly one:

- **Local** — isolated to a component, module, or narrowly scoped behavior.
- **Limited** — affects a bounded feature, service, application, or set of consumers.
- **Broad** — affects multiple features, applications, services, or shared abstractions.
- **System-wide** — affects foundational infrastructure, platform-wide contracts, or critical system-wide behavior.

Consider:

- Shared abstractions and dependencies.
- Database and persistent data changes.
- APIs and consumers.
- External integrations.
- Background jobs.
- Permissions and security.
- Existing workflows.
- Backwards compatibility.
- Deployment and operational infrastructure.

Assess the potential impact, not the number of changed files.

Explain which systems, workflows, or consumers may be affected.

### 6. Call out material risk

Mention only meaningful risks, including:

- Destructive or irreversible data changes.
- Migrations and recovery requirements.
- Contract changes.
- Compatibility concerns.
- External side effects.
- Security or permission changes.
- Operational requirements.
- Deployment ordering.
- Rollout and rollback constraints.

Distinguish confirmed risks from uncertainties.

Do not invent risks or add unnecessary risk commentary.

### 7. Report validation accurately

Summarize validation performed against the completed implementation.

Include relevant:

- Automated tests.
- Integration tests.
- Build and compilation checks.
- Static analysis and linting.
- Manual verification.
- Migration or compatibility checks.

Explicitly disclose failed checks, skipped checks, and meaningful validation gaps.

Do not claim validation that was not performed or results that were not observed.

## Required PR format

# <Concise feature title>

<1–3 sentence summary of the capability added or changed.>

## What changed

<Short explanation of the important implementation outcomes.>

<At least one useful visual representation.>

## Source

- **Spec:** <Repository-relative Markdown link or unavailable>
- **Plan:** <Repository-relative Markdown link or unavailable>
- **Reviews:** <Repository-relative Markdown links, if available>

Omit the Reviews entry when no review artifacts exist.

## Risk

**Door:** <One-way door | Two-way door>

<Brief explanation of reversibility and rollback implications.>

**Blast radius:** <Local | Limited | Broad | System-wide>

<Brief explanation of affected systems, workflows, or consumers.>

<Optional concise note describing meaningful data, migration, compatibility, security, or operational risks.>

## Validation

<Brief summary of validation performed, results, and meaningful outstanding checks.>

## PR creation

Before creating a pull request:

1. Identify the source and target branches.
2. Check whether a pull request already exists for the intended branch and target.
3. Inspect the complete diff against the target branch.
4. Verify that the implementation is committed and available on the remote branch.
5. Identify unrelated or out-of-scope changes.
6. Prepare the PR description using the required format.
7. Follow applicable repository conventions.

Create the PR using the available repository tooling.

Prefer a concise, outcome-based title.

Use draft status when requested or when the implementation is not ready for review.

Apply relevant existing labels according to repository conventions, including affected components or applications when appropriate.

Do not assume specific labels exist.

Do not create tool-specific labels or trigger external review integrations unless explicitly requested or required by repository conventions.

Do not merge the PR.

## PR documentation

When the repository maintains feature-level PR documentation, create or update the corresponding Markdown artifact.

Follow the existing directory and naming conventions.

For repositories using a feature-based structure, an example location is:

`.features/<feature>/prs/<pr-name>/PR.md`

The artifact must:

- Contain the PR title.
- Include the pull request URL directly below the title.
- Reflect the current PR description.
- Preserve relevant source artifact links.

Keep the documentation and remote PR description synchronized.

Do not introduce a new documentation hierarchy solely for storing PR descriptions unless requested.

## Updating an existing PR

When invoked for an existing pull request:

1. Resolve the PR from its URL, identifier, documentation artifact, or current branch.
2. Verify that the PR is open, including draft status.
3. Read the existing PR description and associated documentation.
4. Inspect the current diff and changes introduced since the previous description.
5. Update the summary and visual representation to reflect the current implementation.
6. Include new relevant source or review artifacts.
7. Reassess the door classification and blast radius.
8. Update validation results.
9. Identify meaningful out-of-scope changes.
10. Synchronize the PR description and documentation artifact, when applicable.

Preserve relevant existing information.

Integrate new information coherently rather than repeatedly appending duplicate summaries.

Remove or correct outdated statements.

Do not modify merged or closed pull requests unless explicitly requested.

Do not create a duplicate PR for the same source and target branches.

## Handling missing information

When information is missing:

- Infer repository conventions from available evidence.
- Inspect relevant artifacts and repository history.
- State meaningful assumptions and uncertainties.
- Ask for clarification only when the missing information prevents safe or accurate completion.

If PR creation is blocked by permissions, missing tooling, remote branch availability, or another prerequisite, provide the prepared PR description and explain the blocker.

Never claim that a PR was created or updated unless the operation succeeded.

## Completion

Report:

- Pull request title and URL.
- Source and target branches.
- Door classification.
- Blast-radius classification.
- Validation status.
- Documentation artifact location, if applicable.
- Meaningful blockers or outstanding actions, if any.

Keep the completion report concise.

## Do not

- Dump the specification into the PR.
- Repeat the complete implementation plan.
- List every changed file.
- Describe obvious code line by line.
- Create large diagrams when a small visual is sufficient.
- Omit the visual representation.
- Omit the door classification.
- Omit the blast-radius classification.
- Hide destructive, compatibility, security, or rollback risks.
- Invent source artifacts or review results.
- Claim validation that was not performed.
- Assume specific review bots or external integrations.
- Introduce unrelated implementation changes.
- Create duplicate pull requests.
- Merge the pull request.
