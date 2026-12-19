# Collaboration and review mode (planned)

**Status: not built yet.** This note records the direction so it shapes the decisions we make now.

## Why

A carbon project's documents pass through many hands. The proponent drafts them. A consultant edits them. Then they go to people outside the team:
- the auditor (VVB), who raises findings
- the landholder and the regulator (EAD), who confirm rights and permits
- MOCCAE, for an Article 6 authorisation
- the community, who comment on the stakeholder plan
- a buyer, who reviews before signing

Today Tidewise drafts each document on its own screen, and the user downloads it and sends it by email. Comments then come back in email threads and marked-up Word files, and the record of who asked for what is lost. That record is what an auditor checks.

## What we want

A review mode like Google Docs' suggestion mode, built into each document screen.

- **Share a document, not the project.** The proponent invites a person from the project's People list to one document, with a role:
  - *Reviewer:* reads and comments.
  - *Suggester:* proposes changes to fields.
  - *Editor:* internal team only.
- **External parties never edit directly.** They leave comments on a section or field, or suggest a new value. The proponent accepts or rejects each one, and Tidewise records who decided and when.
- **Every field already has a stable key.** Each `[To complete]` gap is a named field (`doc_inputs` in `app/documents.py`). Comments and suggestions can attach to a field key or a section heading, so they survive regeneration of the draft.
- **A version for each send.** Sending a document freezes a numbered version, e.g. `VCS_PD_DRAFT_…_v0.2`, following Verra's file naming. Reviews attach to the version they were made on.
- **Findings as threads.** An auditor's corrective action requests (CARs), clarification requests (CLs) and forward action requests (FARs) become comment threads with a status. The validation step on the workflow board shows how many are open.
- **An audit trail you can export.** A log of comments, decisions and versions, attachable to a registry submission or a stakeholder consultation report.

## Open questions

- Sign-in for outside parties: a magic link per invitation, or accounts? The hosted site sits behind one shared password today (`worker/auth.js`). That has to change before anyone outside the team is invited.
- Where the data lives: the Durable Object store holds projects now. Comments and versions need the same durability.
- Arabic: reviewers may comment in Arabic while the registry document stays in English.
- Privacy: sharing a document must not expose the rest of the project, and plot locations may be sensitive (see [before we charge customers](before-paying-customers.md)).
