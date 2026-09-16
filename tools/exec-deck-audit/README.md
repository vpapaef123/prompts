# Kiln Gate Review

An executive-committee audit tool for corporate presentations in heavy building
materials (cement and clinker, ready-mix, aggregates, dry mortars and building
chemicals).

`index.html` is a self-contained page published as a private Claude Artifact.

## What it does

1. **Intake** — drop a PDF, PPTX, DOCX or TXT (text is extracted in the browser
   via pdf.js and JSZip) or paste the deck text, then state the ask: capital,
   hurdle rate, decision requested, minutes in the room, who is in the room.
2. **Pre-flight scan** — deterministic, no model. Thirty evidence markers across
   financial case, evidence quality, sector exposure and execution, plus a count
   of unearned language. Runs as you type.
3. **Committee verdict** — approve / approve with conditions / rework / reject,
   with a board-readiness score and a nine-dimension weighted scorecard
   (financial case 18%, baseline evidence 12%, risk and downside 12%,
   delivery 12%, decarbonisation and regulatory 10%, and so on).
4. **Findings** — what holds up, what gets attacked (each with the exact missing
   number and unit), approval risks by severity, the questions each executive
   will ask, a fix list ordered by decision impact, missing slides, numbers to
   produce, and next actions with owners and deadlines.
5. **Export** — markdown report via the `downloads` capability.

The AI review runs through the artifact `sample` capability in two parallel
passes. `Copy full prompt` emits the whole reviewer prompt so the deck can be
reviewed with the original file attached in a Claude conversation, which sees
charts and layout that text extraction drops.

## Sector reference ranges

The prompt carries industry typicals for cement and aggregates (specific thermal
energy, clinker factor, thermal substitution rate, capital intensity per annual
tonne, market radius, reserve life, ETS/CBAM phasing). They are reference points
for challenging a deck's numbers, not verified figures for any company.
