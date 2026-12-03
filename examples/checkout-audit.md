# Example: E-Commerce Checkout Audit (`lawofux`)

> **Illustrative synthetic example:** This checkout snippet, audit report, and patch demonstrate end-to-end `lawofux` output formatting. All metrics and code are synthetic; do not cite them as empirical study data.

## Input Under Review (Synthetic HTML/JS Snippet)

```html
<section class="checkout-modal">
  <button class="icon-close" style="width:18px;height:18px" onclick="closeModal()">×</button>
  <p class="urgency">Offer expires in <span id="timer">04:59</span>!</p>
  <form id="pay-form" onsubmit="submitOrder(event)">
    <input name="email" placeholder="Email" required />
    <input name="card" placeholder="Card number" required />
    <p>Total due today: <strong>$29.00</strong></p>
    <small style="color:#999;font-size:10px">Includes Care+ auto-renewing at $19/mo after 7 days.</small>
    <button type="submit" class="btn-primary">Pay $29.00</button>
    <button type="button" class="link-muted" onclick="decline()">
      No thanks, I prefer paying full price and losing warranty protection
    </button>
  </form>
</section>
<script>
  let s = 299; setInterval(() => { s = s > 0 ? s - 1 : 299; timer.textContent = `0${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`; }, 1000);
  async function submitOrder(e) {
    e.preventDefault();
    const res = await fetch('/api/pay', { method: 'POST', body: new FormData(e.target) });
    if (!res.ok) { e.target.reset(); alert('Payment failed. Try again.'); }
  }
</script>
```

## Audit Output

### 1. Bottom Line
Fix four severe usability, accessibility, and deceptive-design defects before launch: hidden recurring billing (`$19/mo` Care+), form reset on server failure, an undersized unlabeled `18×18 px` close control, and fake urgency paired with confirmshaming copy.

### 2. Scope & Evidence
- **Input:** Static HTML/JS snippet (desktop + mobile checkout modal); task = complete or safely exit payment.
- **Evidence boundaries:** Code structure and inline dimensions (`18×18 px`) are **Observation**; simulated runtime measurements are absent until rendered. Computed contrast of `.btn-primary`/`.link-muted`, keyboard focus ring visibility, 320px horizontal overflow, live screen-reader announcements, and real checkout drop-off rate are **Unverified** (run `scripts/dom_ux_probe.js` on the rendered DOM to turn target size, contrast, missing labels, and 320px overflow into **Measurement**).

### 3. Priority Findings

| ID & Location | Evidence | User Impact | Principle / Research | Priority | Change | Trade-off | Acceptance & Test |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `F-01` Recurring Care+ fee (`<small>`) | **Observation** (code); conversion impact **Hypothesis** | Users unknowingly enroll in a `$19/mo` subscription hidden in 10px muted text. | **Mental Model**, **Selective Attention**; Mathur 2019 (*Sneaking*); Pellkvist 2026 (*Hidden Information* / WCAG-EAA risk). | `S4 Blocker` · Scope: all buyers · Confidence: High · Cost: Small (est.) | Make Care+ an unchecked opt-in with itemized `$29.00` one-time vs. `$19/mo` recurring breakdown above CTA. | Lower short-term add-on attach rate; fewer chargebacks and higher trust. | Total line shows one-time amount; recurring terms only apply after explicit opt-in checkbox. Verify via checkout flow test. |
| `F-02` `e.target.reset()` on `!res.ok` | **Observation** (code); abandonment lift **Hypothesis** | A transient decline or typo wipes every field, forcing full re-entry at the highest-friction moment. | **Peak-End Rule**, **Working Memory**, **Cognitive Load**; WCAG 2.2 SC 3.3.1 (Error Identification). | `S4 Blocker` · Scope: all error paths · Confidence: High · Cost: Small (est.) | Remove `reset()`, preserve non-sensitive input (keep email; clear CVV only if PCI requires), render inline `role="alert"` error linked to failing field. | Requires explicit field-level error payload from `/api/pay`. | Trigger mocked HTTP 422: email persists, inline error focuses or links via `aria-describedby`, keyboard user edits and resubmits. |
| `F-03` `.icon-close` (`18×18 px`, `×` only) | **Observation** (inline `18px`); touch miss rate **Hypothesis** | Hard to tap on mobile/motor-impaired devices; screen readers announce "times" instead of "Close checkout". | **Fitts's Law** (FFitts touch floor, Bi 2013); WCAG 2.2 SC 2.5.8 (≥24×24 px; aim 44×44 px touch) & SC 4.1.2. | `S3 Serious` · Scope: mobile & AT users · Confidence: High · Cost: Small (est.) | Resize hit area to `44×44 px`, add `type="button"` and `aria-label="Close checkout"`, mark `×` `aria-hidden="true"`. | Takes slightly more header height. | `scripts/dom_ux_probe.js` reports `targetSize >= 24px` (44×44 measured) and non-empty accessible name on close button. |
| `F-04` Looping countdown + confirmshaming button | **Observation** (timer loops at 0); stress impact **Hypothesis** | Fake time pressure harms cognitive/screen-reader users; guilt-tripping opt-out undermines autonomy. | **Parkinson's Law** (no artificial pressure); Mathur 2019 (*Urgency*, *Misdirection*); Pellkvist 2026 (*Countdown Timer* / WCAG 2.2 SC 2.2.1). | `S2 Moderate` · Scope: all buyers, elevated for cognitive/older users · Confidence: High · Cost: Small (est.) | Remove looping fake timer; replace decline label with neutral `"Cancel and return to cart"`. | Removes artificial urgency lift. | No looping timer in DOM; decline button states outcome neutrally without guilt framing; verified by copy + code review. |

### 4. Minimal Patched Implementation

```diff
-  <button class="icon-close" style="width:18px;height:18px" onclick="closeModal()">×</button>
-  <p class="urgency">Offer expires in <span id="timer">04:59</span>!</p>
+  <button type="button" class="icon-close" style="min-width:44px;min-height:44px" aria-label="Close checkout" onclick="closeModal()">
+    <span aria-hidden="true">×</span>
+  </button>
   <form id="pay-form" onsubmit="submitOrder(event)">
-    <input name="email" placeholder="Email" required />
-    <input name="card" placeholder="Card number" required />
+    <label for="email">Email</label>
+    <input id="email" name="email" type="email" autocomplete="email" required />
+    <label for="card">Card number</label>
+    <input id="card" name="card" inputmode="numeric" autocomplete="cc-number" required />
+    <label><input type="checkbox" name="carePlus" /> Add Care+ warranty ($19/mo, auto-renews after 7 days; cancel anytime)</label>
     <p>Total due today: <strong>$29.00</strong></p>
-    <small style="color:#999;font-size:10px">Includes Care+ auto-renewing at $19/mo after 7 days.</small>
+    <div id="pay-error" role="alert" aria-live="assertive"></div>
     <button type="submit" class="btn-primary">Pay $29.00</button>
-    <button type="button" class="link-muted" onclick="decline()">
-      No thanks, I prefer paying full price and losing warranty protection
-    </button>
+    <button type="button" class="link-muted" onclick="decline()">Cancel and return to cart</button>
   </form>
```

And in `submitOrder`: remove `e.target.reset()` and the looping `setInterval`, populate `#pay-error` with actionable text (e.g., *"Card declined—check the number or try another card."*), and move focus to the invalid field.

### 5. Verification Plan
- **Automated DOM check:** Render the patched modal at `320×568` and `1280×800`, run `scripts/dom_ux_probe.js`, and verify zero `< 24px` targets, zero missing labels, contrast `≥ 4.5:1`, and zero horizontal overflow.
- **Interactive check:** Complete keyboard-only submission with mocked HTTP 422 and verify values persist, error is announced, and retry succeeds without losing context.

### 6. Sources
- [Laws of UX](https://lawsofux.com/) (`Fitts's Law`, `Peak-End Rule`, `Working Memory`, `Mental Model`, `Parkinson's Law`)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) (SC 2.2.1, 2.5.8, 3.3.1, 4.1.2)
- [Mathur et al., CSCW 2019](https://arxiv.org/abs/1907.07032); [Pellkvist et al., 2026 (preprint)](https://arxiv.org/abs/2604.15338); [Bi, Li & Zhai, CHI 2013](https://doi.org/10.1145/2470654.2466180)
