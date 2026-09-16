# Kiln Gate Review — Microsoft Copilot export

Three ways to run this in Copilot, cheapest first.

## Option A — paste, install nothing (2 minutes)

Open Microsoft 365 Copilot, attach or reference your deck, and paste
`paste-into-copilot.md` as your first message. That file is the full reviewer
prompt plus the reference material in one piece.

Works today, no admin involvement, nothing to maintain. You re-paste every time.

## Option B — Copilot Studio agent (15 minutes, no packaging)

1. Open **Copilot Studio** → **Create** → **New agent**
2. Paste `instructions.md` into the agent's **Instructions** field
3. Under **Knowledge**, upload `knowledge/kiln-gate-review-reference.md`, or
   point it at a SharePoint folder containing that file
4. Add the conversation starters from `appPackage/declarativeAgent.json`
5. Publish, then share with yourself or your team

This is the version to use if you want the agent to keep learning your house
conventions — you edit instructions in the UI rather than re-packaging.

## Option C — declarative agent package (needs sideloading or admin upload)

`kiln-gate-review-agent.zip` is a Microsoft 365 declarative agent package
containing `manifest.json`, `declarativeAgent.json` and both icons.

**Before you upload, edit `appPackage/manifest.json`:**
- `developer.name` — your organisation
- `developer.websiteUrl`, `privacyUrl`, `termsOfUseUrl` — real URLs. Placeholder
  or unreachable URLs fail validation
- `packageName` — your reverse-domain identifier
- `id` — already a fresh GUID; generate a new one if you fork this

Then re-zip **the files, not the folder**:

```
cd appPackage && zip -X ../kiln-gate-review-agent.zip manifest.json declarativeAgent.json color.png outline.png
```

Upload one of these ways:
- **Teams / Copilot** → Apps → Manage your apps → Upload a custom app (needs
  custom app upload enabled for your tenant)
- **Microsoft 365 Admin Center** → Settings → Integrated apps → Upload custom app
- **Teams Toolkit** in VS Code → open this folder → Provision / Publish

Knowledge is not inside the package. After install, put
`knowledge/kiln-gate-review-reference.md` in a SharePoint library the agent can
reach, or add it as a knowledge source in the agent builder. The instructions
tell the agent to consult it.

## What ports and what does not

**Ports, and gets better**
- The reviewer role, the eight rules of engagement, the capital convention
- EU and US regulatory context and the sector benchmarks
- The nine-dimension weighted scorecard, findings, room plan, question bank
- **Reading the actual file.** Copilot reads the PPTX or PDF from SharePoint
  including charts, tables and figures. The web tool extracts text only, so this
  is a genuine upgrade, not a workaround

**Does not port**
- The deterministic pre-flight scan. In the web tool that is 30 regex markers
  producing a repeatable score. Here the agent reads the checklist and judges,
  so the same deck can score differently twice. Treat the Copilot pre-flight as
  indicative and the web tool's as the measurement
- The unearned-language count, for the same reason
- Live re-scoring as you edit

**Changes**
- Output is markdown tables in chat rather than a rendered page
- Cost and data handling move to your tenant's Copilot licensing and policy

## Schema versions

`declarativeAgent.json` targets schema **v1.2** and `manifest.json` targets Teams
manifest **1.19**. Both are deliberately conservative. If your tenant supports a
newer declarative agent schema and you want capabilities such as
`GraphConnectors` or scoped `OneDriveAndSharePoint` items, bump `$schema` and
`version` together and add the capability objects — do not bump one alone.

## Keep it honest

Every benchmark in the reference file is an industry typical, not a verified
figure for your business. The EU and US regulatory sections are explicitly
framed as verify-current-status, because both regimes have moved repeatedly.
Quoting any of it to a board without checking is the fastest way this tool
embarrasses you.
