# Kiln Gate Review

An executive-committee audit tool for corporate presentations in heavy building
materials (cement and clinker, ready-mix, aggregates, dry mortars and building
chemicals).

`index.html` is a self-contained page published as a private Claude Artifact.

## What it does

1. **Intake** — drop a PDF, PPTX, DOCX or TXT (text is extracted in the browser
   via pdf.js and JSZip) or paste the deck text, then state the ask: capital,
   hurdle rate, decision requested, minutes in the room, who is in the room, and
   the regulatory jurisdiction (EU, US, both, neither).
2. **Pre-flight scan** — deterministic, no model. Thirty evidence markers across
   financial case, evidence quality, sector exposure and execution, plus a count
   of unearned language. Runs as you type.
3. **Committee verdict** — approve / approve with conditions / rework / reject,
   with a board-readiness score and a nine-dimension weighted scorecard
   (financial case 18%, baseline evidence 12%, risk and downside 12%,
   delivery 12%, decarbonisation and regulatory 10%, and so on).
4. **Room plan** — the tool assumes you are the one presenting upward: an
   opening line, a minute-by-minute sequence that fits the stated slot, what to
   pre-empt, what to park in the appendix, and what to ask for if the slot
   collapses to five minutes.
5. **Findings** — what holds up, what gets attacked (each with the exact missing
   number and unit), approval risks by severity, the questions each executive
   will ask, a fix list ordered by decision impact, missing slides, numbers to
   produce, and next actions with owners and deadlines.
6. **Export** — markdown report via the `downloads` capability.

The AI review runs through the artifact `sample` capability in two parallel
passes. `Copy full prompt` emits the whole reviewer prompt so the deck can be
reviewed with the original file attached in a Claude conversation, which sees
charts and layout that text extraction drops.

## Jurisdiction

The jurisdiction selector switches three things: the pre-flight markers, the
standing question bank, and the regulatory block appended to the reviewer prompt.

- **EU** — ETS free allocation phase-down to 2034, CBAM on cement and clinker
  including the export side, carbon price paths rather than a spot number, IED
  permits and BAT conclusions on the critical path, CSRD scope, ETS2 demand
  effects.
- **US** — no federal carbon price, so the case must name its state programme,
  procurement rule or tax credit; NSR/PSD as the schedule risk on any throughput
  increase; Portland-limestone cement as baseline rather than innovation; NESHAP
  stack compliance on fuel changes; landed import parity as the price ceiling;
  after-tax returns with MACRS; EPC and long-lead capacity; MSHA.

Every policy item is framed as "verify current status". Both regimes have moved
repeatedly, and a deck that treats either as static is itself a finding.

## Sector reference ranges

The prompt carries industry typicals for cement and aggregates (specific thermal
energy, clinker factor, thermal substitution rate, capital intensity per annual
tonne, market radius, reserve life). They are reference points for challenging a
deck's numbers, not verified figures for any company.
