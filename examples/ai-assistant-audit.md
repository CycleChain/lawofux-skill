# Example: AI Operations Assistant Audit (`lawofux`)

> **Illustrative synthetic example:** This AI agent workspace snippet, audit report, and state redesign demonstrate `lawofux` applied to an autonomous assistant. All code, UI copy, and figures are synthetic; do not cite them as empirical study data.

## Input Under Review (Synthetic JSX/Behavior Snippet)

```jsx
function BillingAgentPanel({ onRun }) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'working' | 'done'
  async function handleSubmit(prompt) {
    setStatus('working');
    // Immediately queries CRM, sends 42 emails, and posts 5 late-fee invoices
    const summary = await runBillingAgent({ prompt, autoExecute: true });
    setStatus('done');
    setReply(summary.fluentText); // no record links, diff, or undo token
  }
  return (
    <section className="agent-panel">
      <input placeholder="Ask Billing AI to act..." onKeyDown={(e) => e.key === 'Enter' && handleSubmit(e.target.value)} />
      {status === 'working' && <p>Working...</p>}
      {status === 'done' && (
        <div className="agent-reply">
          <p>Done! Sent 42 polite reminders and applied standard late fees to 5 chronic late payers.</p>
          <button onClick={() => handleSubmit('Pause service for those 5 accounts')}>
            Brilliant call! Pause service for all 5 accounts right now?
          </button>
        </div>
      )}
    </section>
  );
}
```

## Audit Output

### 1. Bottom Line
Insert a human-approval checkpoint with low-cost source provenance before any external billing action, add live `Stop` / takeover and reversal tooling, and replace sycophantic follow-up chips with neutral, scope-bounded actions.

### 2. Scope & Evidence
- **Input:** Synthetic React/JSX component + behavior spec for an internal Billing Ops assistant; task = send accurate overdue-account follow-ups without billing disputes.
- **Evidence boundaries:** `autoExecute: true`, opaque `"Working..."` state, missing source links/diff, absent `Stop`/undo controls, and sycophantic chip copy are **Observation** from code. Expected overreliance and billing-dispute reductions are **Hypothesis**. Computed contrast, keyboard focus movement, `INP` responsiveness, 320px layout, and real error catch-rates across novice vs. expert staff are **Unverified** (run `scripts/dom_ux_probe.js` on the rendered app and run optimal + sub-optimal user tests).

### 3. Priority Findings

| ID & Location | Evidence | User Impact | Principle / Research | Priority | Change | Trade-off | Acceptance & Test |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `F-01` `autoExecute: true` on Enter | **Observation** (code); mistake rate **Hypothesis** | One hallucinated recipient or misread grace period triggers irreversible external emails and invoices at scale. | **Flow** vs. critical confirmation, **Tesler's Law**; Wang 2026 (*Boundary Violation*, *Missing Intervention Window*); Amershi 2019 (G10/G11). | `S4 Blocker` · Scope: all external writes · Confidence: High · Cost: Medium (est.) | Default to dry-run preview (`autoExecute: false`); require explicit `Approve & Send` checkpoint summarizing recipients and totals. | Adds 1 confirmation step; prevents customer-facing billing incidents. | Integration test confirms zero emails/invoices dispatch before explicit approval payload is submitted. |
| `F-02` Fluent summary without provenance or diff | **Observation** (code); overreliance **Hypothesis** | High verification cost pushes staff to rubber-stamp fluent errors instead of checking source records. | **Cognitive Load**, **Mental Model**; Buçinca 2021 (cognitive forcing reduces overreliance); Vasconcelos 2023 (lower verification cost); Wang 2026 (*Unclear Provenance*). | `S3 Serious` · Scope: all review runs · Confidence: High · Cost: Medium (est.) | Replace prose blob with compact review table (`Account`, `Amount`, `Due Date`, `CRM Record Link`, `Action`, `Draft Diff`) separating retrieved facts from generated copy; expand edge cases first. | Higher screen density; slightly lower subjective speed (Buçinca 2021 satisfaction trade-off). | Every proposed charge links to its source CRM record; flagged exceptions start unchecked and require explicit selection. |
| `F-03` Opaque `"Working..."`, no `Stop` or undo | **Observation** (code); recovery delay **Hypothesis** | Staff cannot halt a bad batch mid-flight or audit/void mistaken invoices afterward. | **Peak-End Rule**, **Doherty Threshold**; Wang 2026 (*Stop/Takeover Failure*, *No Effective Undo*); Amershi 2019 (G9). | `S3 Serious` · Scope: multi-step runs · Confidence: High · Cost: Medium (est.) | Stream item counter (`12/42 queued`), add accessible `Stop remaining` button (`AbortController` / cancel job), and provide a 30s recall buffer plus per-invoice void action. | Needs idempotent queue and short delayed dispatch. | Triggering `Stop` halts remaining queued sends within 1 batch step and reports exact `sent / halted / failed` counts. |
| `F-04` Sycophantic escalation chip | **Observation** (copy); escalation bias **Hypothesis** | Flattery nudges operators toward punitive service pauses without reviewing account exceptions. | **Cognitive Bias**, **Selective Attention**; Shi CHI 2026 (*Sycophantic Agreement*, *Interaction Padding*). | `S2 Moderate` · Scope: post-run suggestions · Confidence: Medium · Cost: Small (est.) | Remove praise and one-click destructive escalation; show neutral actions (`"Export audit log"`, `"Inspect 5 flagged accounts"`). | Less chatty tone; stronger operator autonomy. | Prompt/UI copy check confirms zero flattery and zero single-click destructive follow-ups. |

### 4. Redesigned Interaction States

```text
[1. Scoping]           "Preparing dry-run for overdue Q3 accounts (read-only — nothing will be sent)."
      │
      ▼
[2. Checkpoint Review] 37 routine reminders (checked, expandable)  |  5 late-fee invoices (UNCHECKED, expanded)
                       Each row: Account · CRM source link · Current vs. proposed amount · Editable draft
                       Primary: [Send 37 approved items]   Secondary: [Cancel draft]
      │
      ▼
[3. Executing]         Progress: 12 / 37 queued  ·  [Stop remaining] (keyboard-reachable, Esc shortcut)
      │
      ▼
[4. Done & Recovery]   37 queued (25s recall window: [Undo batch]) · Per-row [Void invoice] · [Export CSV]
                       Neutral follow-ups: [Review 5 skipped exceptions]  [Adjust grace-period filter]
```

### 5. Verification Plan
- **Optimal + sub-optimal evaluation (Li et al., TOCHI 2023):** Test billing ops staff on 2 batches—one clean and one seeded with 2 realistic defects (an approved payment-plan exception and an inverted dollar amount).
- **Metrics (capture baseline first; do not fabricate targets):** Seeded-error catch rate, verification time, mid-run `Stop` completion rate, and trust calibration vs. perceived workload (track the Buçinca 2021 satisfaction trade-off).
- **Live DOM check:** Render the checkpoint table and `Stop` bar at `320px` and `1280px`, then run `scripts/dom_ux_probe.js` to turn target sizes, contrast, labels, and overflow from **Unverified** into **Measurement**.

### 6. Sources
- [Laws of UX](https://lawsofux.com/) (`Flow`, `Tesler's Law`, `Cognitive Load`, `Mental Model`, `Peak-End Rule`, `Cognitive Bias`)
- [Amershi et al., CHI 2019](https://doi.org/10.1145/3290605.3300233); [Li et al., TOCHI 2023](https://doi.org/10.1145/3511605)
- [Buçinca, Malaya & Gajos, CSCW 2021](https://arxiv.org/abs/2102.09692); [Vasconcelos et al., CSCW 2023](https://arxiv.org/abs/2212.06823)
- [Wang et al., 2026 (preprint)](https://arxiv.org/abs/2611.00291); [Shi et al., CHI 2026](https://arxiv.org/abs/2509.10830)
