# Kiln Gate Review

An executive-committee audit tool for corporate presentations in heavy building
materials (cement and clinker, ready-mix, aggregates, dry mortars and building
chemicals).

`index.html` is a self-contained page published as a private Claude Artifact.

## What it does

1. **Intake** — drop a PDF, PPTX, DOCX or TXT (text is extracted in the browser
   via pdf.js and JSZip) or paste the deck text, then state the ask: capital,
   hurdle rate, decision requested, minutes in the room, who is in the room, and
   which committee you are facing (EU, US, group board) and the return basis
   the deck uses.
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

## Capital convention

The review enforces one house rule, and flags every departure from it:

- **One group hurdle, applied after-tax, in nominal terms, to after-tax free
  cash flow.** Regional committees sit separately, but an Ohio project and a
  Bavarian project must stay comparable at group level, or capital is allocated
  on differences in convention rather than differences in merit.
- **Jurisdiction differences belong in the cash flows, never in the discount
  rate.** Tax rates, MACRS, carbon cost, permit delay and credit income are
  modelled cash items. Moving a tax shield into a lower hurdle hides the
  assumption where nobody can test it.
- **No double counting.** A country risk premium is legitimate only where that
  risk is not already in the cash flows. Applying both manufactures 200-400bp of
  phantom hurdle.
- **Real and nominal must not be mixed**, and the deck must say which it is.
- **Pre-tax IRR is a secondary figure only**, never the one compared to a hurdle.

Because the EU and US committees sit separately, the review also names the
structural blind spot that creates: neither room is positioned to ask whether
this is the best use of the group's next hundred million, only whether it beats
its regional peers.

## Committee and jurisdiction

The committee selector switches three things: the pre-flight markers, the
standing question bank, and the regulatory block appended to the reviewer prompt.

- **EU committee** — ETS free allocation phase-down to 2034, CBAM on cement and clinker
  including the export side, carbon price paths rather than a spot number, IED
  permits and BAT conclusions on the critical path, CSRD scope, ETS2 demand
  effects.
- **US committee** — no federal carbon price, so the case must name its state programme,
  procurement rule or tax credit; NSR/PSD as the schedule risk on any throughput
  increase; Portland-limestone cement as baseline rather than innovation; NESHAP
  stack compliance on fuel changes; landed import parity as the price ceiling;
  after-tax returns with MACRS; EPC and long-lead capacity; MSHA.

Every policy item is framed as "verify current status". Both regimes have moved
repeatedly, and a deck that treats either as static is itself a finding.

## Microsoft Copilot export

`copilot/` carries the same reviewer as a Microsoft 365 agent: a paste-ready
prompt, Copilot Studio instructions, and a packaged declarative agent
(`kiln-gate-review-agent.zip`). The prompt layer ports in full and gains the
ability to read the real PPTX or PDF including charts. The deterministic
pre-flight scan does not port — it is regex, and an agent judging the same
checklist will not score the same deck identically twice. See `copilot/README.md`.

## Sector reference ranges

The prompt carries industry typicals for cement and aggregates (specific thermal
energy, clinker factor, thermal substitution rate, capital intensity per annual
tonne, market radius, reserve life). They are reference points for challenging a
deck's numbers, not verified figures for any company.
