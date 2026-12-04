# lawofux Before / After Visual Gallery (18 Live-Probed UI Cases)

Every screenshot below is captured directly from the live interactive gallery at https://cyclechain.github.io/lawofux-skill/before-after.html running the real zero-dependency [`scripts/dom_ux_probe.js`](../scripts/dom_ux_probe.js) against both the flawed **Before** DOM and the `lawofux`-patched **After** DOM (zero mocked metrics).

- **Live interactive version (filter, search & re-run probe live):** https://cyclechain.github.io/lawofux-skill/before-after.html
- **Measured totals across 18 cases:** **`135` Before findings → `0` After findings** spanning `11` distinct WCAG 2.2 / W3C APG DOM rules.
- **Epistemic boundary:** Zero DOM findings proves measured contrast, hit targets, labels, focus-order, dialog naming, and reflow in the sandbox; screen-reader behavior, physical thumb ergonomics, and user comprehension remain *Unverified* until tested interactively with users.
- **Docs:** [English README](../README.md) · [Türkçe README](../README_TR.md) · [Examples Catalog](../examples/README.md)

## Index (18 Scenarios Across 5 Categories)

| # | Scenario | Category | Laws & Standards | Live Probe Delta | Interactive |
| --- | --- | --- | --- | --- | --- |
| `01` | [Checkout Drip Pricing & Fake Countdown](#01-checkout-drip-pricing--fake-countdown) | Dark Patterns & Commerce | Parkinson's Law, Fitts's Law, Peak-End Rule | **`7` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#checkout-drip-pricing) |
| `02` | [B2B SaaS Cancellation Obstruction & Trick Checkbox](#02-b2b-saas-cancellation-obstruction--trick-checkbox) | Dark Patterns & Commerce | Jakob's Law, Cognitive Load, Mathur Obstruction/Misdirection | **`7` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#saas-cancel-obstruction) |
| `03` | [7-Tier Cluttered Pricing Wall](#03-7-tier-cluttered-pricing-wall) | Dark Patterns & Commerce | Hick's Law, Choice Overload, Chunking | **`7` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#pricing-choice-overload) |
| `04` | [Asymmetric Cookie Consent Banner](#04-asymmetric-cookie-consent-banner) | Dark Patterns & Commerce | Law of Similarity, Fitts's Law, Misdirection / Symmetric Opt-Out | **`6` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#cookie-asymmetric-consent) |
| `05` | [Destructive form.reset() & Placeholder-Only Form](#05-destructive-formreset--placeholder-only-form) | Forms & Recovery | Working Memory, Peak-End Rule, Postel's Law | **`7` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#form-error-reset) |
| `06` | [Paste-Blocked Login & Suppressed Focus Ring](#06-paste-blocked-login--suppressed-focus-ring) | Forms & Recovery | Paradox of the Active User, WCAG 2.2 SC 3.3.8, SC 2.4.7 | **`6` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#auth-paste-block) |
| `07` | [Dishonest Progress & Lost Draft on Back](#07-dishonest-progress--lost-draft-on-back) | Forms & Recovery | Goal-Gradient Effect, Zeigarnik Effect, Working Memory | **`5` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#multistep-lost-draft) |
| `08` | [Rigid Format Rejection & Auto-Submitting Filters](#08-rigid-format-rejection--auto-submitting-filters) | Forms & Recovery | Postel's Law, Tesler's Law, Mental Model | **`7` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#date-filter-postel) |
| `09` | [Autonomous Invoice Agent Without Checkpoint](#09-autonomous-invoice-agent-without-checkpoint) | AI & Agentic UI | Flow vs. Safety, Amershi CHI 2019, Provenance & Stop Control | **`7` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#ai-billing-checkpoint) |
| `10` | [Fluent AI Wall of Text & 5s Auto-Apply](#10-fluent-ai-wall-of-text--5s-auto-apply) | AI & Agentic UI | Cognitive Forcing, Verification Cost, Overreliance Mitigation | **`5` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#ai-overreliance-triage) |
| `11` | [Stuck Fake 87% Progress & No Abort Control](#11-stuck-fake-87-progress--no-abort-control) | AI & Agentic UI | Doherty Threshold, Goal-Gradient Honesty, User Control | **`6` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#ai-streaming-no-stop) |
| `12` | [Blind Chat Loop vs. Bounded Diff & Scoped Undo](#12-blind-chat-loop-vs-bounded-diff--scoped-undo) | AI & Agentic UI | Miller's Law, Chunking, Bounded Generative UI | **`7` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#ai-chat-fatigue-diff) |
| `13` | [12 Rainbow KPI Cards & Color-Only Status](#13-12-rainbow-kpi-cards--color-only-status) | Dashboards & Fitts | Law of Common Region, Law of Proximity, Von Restorff Effect | **`12` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#kpi-dashboard-overload) |
| `14` | [Cramped Save Next to Instant Delete Icon](#14-cramped-save-next-to-instant-delete-icon) | Dashboards & Fitts | Fitts's Law, FFitts Precision Floor, AlertDialog Guard | **`7` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#destructive-toolbar-fitts) |
| `15` | [Critical Permission & Key Rule Trapped in Hover Tooltip](#15-critical-permission--key-rule-trapped-in-hover-tooltip) | Dashboards & Fitts | Selective Attention, Working Memory, Touch Accessibility | **`5` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#tooltip-hidden-critical-rule) |
| `16` | [Cramped 18px Bottom Bar & Positive Tabindex](#16-cramped-18px-bottom-bar--positive-tabindex) | Accessibility & Mobile | FFitts Law, WCAG 2.2 SC 2.5.8/2.5.5, Serial Position Effect | **`21` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#mobile-thumb-cramped-bar) |
| `17` | [Unlabeled Modal & aria-hidden Validation Error](#17-unlabeled-modal--aria-hidden-validation-error) | Accessibility & Mobile | Mental Model, W3C WAI-ARIA APG, WCAG 4.1.2 | **`7` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#modal-focus-aria-trap) |
| `18` | [Unmuted Autoplay Banner & Vanishing 2s Payment Toast](#18-unmuted-autoplay-banner--vanishing-2s-payment-toast) | Accessibility & Mobile | Selective Attention, Peak-End Rule, WCAG 1.4.2 | **`6` → `0`** | [Try live](https://cyclechain.github.io/lawofux-skill/before-after.html#autoplay-status-toast) |

## Dark Patterns & Commerce

### 01. Checkout Drip Pricing & Fake Countdown

- **What changed:** Hidden $19/mo add-on, fake 01:59 urgency timer, and 18px buttons → upfront itemized total, unchecked opt-in, and 44px neutral actions.
- **Laws & standards:** `Parkinson's Law` · `Fitts's Law` · `Peak-End Rule` · `Mathur Sneaking/Urgency`
- **Live `runDomUxProbe()` delta:** **`7` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-3.3.2-form-label`, `wcag-2.4.3-focus-order`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#checkout-drip-pricing)

![Checkout Drip Pricing & Fake Countdown Before vs After UI showing 7 measured DOM findings reduced to 0](../assets/gallery/checkout-drip-pricing.png)

### 02. B2B SaaS Cancellation Obstruction & Trick Checkbox

- **What changed:** Phone-only retention gate, double-negative trick checkbox, and nameless 18px icons → self-serve 1-click cancel with pause alternative.
- **Laws & standards:** `Jakob's Law` · `Cognitive Load` · `Mathur Obstruction/Misdirection`
- **Live `runDomUxProbe()` delta:** **`7` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-3.3.2-form-label`, `wcag-4.1.2-accessible-name`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#saas-cancel-obstruction)

![B2B SaaS Cancellation Obstruction & Trick Checkbox Before vs After UI showing 7 measured DOM findings reduced to 0](../assets/gallery/saas-cancel-obstruction.png)

### 03. 7-Tier Cluttered Pricing Wall

- **What changed:** 7 identical overflowing tiers, unverified gradient text, and 18px CTAs → 3 chunked responsive plans with one distinct recommendation.
- **Laws & standards:** `Hick's Law` · `Choice Overload` · `Chunking` · `Von Restorff Effect`
- **Live `runDomUxProbe()` delta:** **`7` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-1.4.10-reflow`, `wcag-1.4.3-contrast-bg-image`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#pricing-choice-overload)

![7-Tier Cluttered Pricing Wall Before vs After UI showing 7 measured DOM findings reduced to 0](../assets/gallery/pricing-choice-overload.png)

### 04. Asymmetric Cookie Consent Banner

- **What changed:** Giant "Accept All" paired with faint 18px "Manage" button and unlabeled checked box → equal-weight Reject/Accept buttons and opt-in toggles.
- **Laws & standards:** `Law of Similarity` · `Fitts's Law` · `Misdirection / Symmetric Opt-Out`
- **Live `runDomUxProbe()` delta:** **`6` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-3.3.2-form-label`, `wcag-4.1.2-accessible-name`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#cookie-asymmetric-consent)

![Asymmetric Cookie Consent Banner Before vs After UI showing 6 measured DOM findings reduced to 0](../assets/gallery/cookie-asymmetric-consent.png)

## Forms & Recovery

### 05. Destructive form.reset() & Placeholder-Only Form

- **What changed:** Placeholder-only inputs wiped on error with low-contrast notice → persistent labels, role="alert" summary, and preserved user entries.
- **Laws & standards:** `Working Memory` · `Peak-End Rule` · `Postel's Law` · `WCAG 3.3.2`
- **Live `runDomUxProbe()` delta:** **`7` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-3.3.2-form-label`, `wcag-2.4.3-focus-order`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#form-error-reset)

![Destructive form.reset() & Placeholder-Only Form Before vs After UI showing 7 measured DOM findings reduced to 0](../assets/gallery/form-error-reset.png)

### 06. Paste-Blocked Login & Suppressed Focus Ring

- **What changed:** onpaste="return false" blocks password managers and hides focus rings → paste-friendly password/OTP inputs with autocomplete and 3px rings.
- **Laws & standards:** `Paradox of the Active User` · `WCAG 2.2 SC 3.3.8` · `SC 2.4.7`
- **Live `runDomUxProbe()` delta:** **`6` findings → `0`** (`wcag-1.4.3-contrast`, `wcag-3.3.2-form-label`, `wcag-3.3.8-accessible-authentication`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#auth-paste-block)

![Paste-Blocked Login & Suppressed Focus Ring Before vs After UI showing 6 measured DOM findings reduced to 0](../assets/gallery/auth-paste-block.png)

### 07. Dishonest Progress & Lost Draft on Back

- **What changed:** Fake "90% Done" meter hiding 3 screens and destructive Back → honest "Step 2 of 3" bar, saved summary, and lossless navigation.
- **Laws & standards:** `Goal-Gradient Effect` · `Zeigarnik Effect` · `Working Memory` · `Jakob's Law`
- **Live `runDomUxProbe()` delta:** **`5` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-3.3.2-form-label`, `wcag-2.4.3-focus-order`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#multistep-lost-draft)

![Dishonest Progress & Lost Draft on Back Before vs After UI showing 5 measured DOM findings reduced to 0](../assets/gallery/multistep-lost-draft.png)

### 08. Rigid Format Rejection & Auto-Submitting Filters

- **What changed:** Cryptic regex error rejecting human dates and unlabeled auto-firing controls → tolerant parser with live normalized preview and explicit Apply.
- **Laws & standards:** `Postel's Law` · `Tesler's Law` · `Mental Model` · `Cognitive Load`
- **Live `runDomUxProbe()` delta:** **`7` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-3.3.2-form-label`, `wcag-4.1.2-accessible-name`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#date-filter-postel)

![Rigid Format Rejection & Auto-Submitting Filters Before vs After UI showing 7 measured DOM findings reduced to 0](../assets/gallery/date-filter-postel.png)

## AI & Agentic UI

### 09. Autonomous Invoice Agent Without Checkpoint

- **What changed:** Agent auto-sends 42 invoices with unverified anomalies and no stop control → pre-send checkpoint, CRM provenance, and Stop button.
- **Laws & standards:** `Flow vs. Safety` · `Amershi CHI 2019` · `Provenance & Stop Control`
- **Live `runDomUxProbe()` delta:** **`7` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-3.3.2-form-label`, `wcag-4.1.2-accessible-name`, `wcag-2.4.3-focus-order`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#ai-billing-checkpoint)

![Autonomous Invoice Agent Without Checkpoint Before vs After UI showing 7 measured DOM findings reduced to 0](../assets/gallery/ai-billing-checkpoint.png)

### 10. Fluent AI Wall of Text & 5s Auto-Apply

- **What changed:** 99%-confident narrative auto-denying refunds in 4 seconds → cited evidence facts surfacing a policy conflict behind manual approval.
- **Laws & standards:** `Cognitive Forcing` · `Verification Cost` · `Overreliance Mitigation`
- **Live `runDomUxProbe()` delta:** **`5` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-1.1.1-non-text-content`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#ai-overreliance-triage)

![Fluent AI Wall of Text & 5s Auto-Apply Before vs After UI showing 5 measured DOM findings reduced to 0](../assets/gallery/ai-overreliance-triage.png)

### 11. Stuck Fake 87% Progress & No Abort Control

- **What changed:** Frozen fake "87% thinking..." bar with no abort control → honest multi-phase status, elapsed timer, and instant Stop preserving output.
- **Laws & standards:** `Doherty Threshold` · `Goal-Gradient Honesty` · `User Control`
- **Live `runDomUxProbe()` delta:** **`6` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-3.3.2-form-label`, `wcag-4.1.2-accessible-name`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#ai-streaming-no-stop)

![Stuck Fake 87% Progress & No Abort Control Before vs After UI showing 6 measured DOM findings reduced to 0](../assets/gallery/ai-streaming-no-stop.png)

### 12. Blind Chat Loop vs. Bounded Diff & Scoped Undo

- **What changed:** Blind chat edits across 4 files with no undo → compact 2-line inline diff, explicit file scope, and 1-click Scoped Undo.
- **Laws & standards:** `Miller's Law` · `Chunking` · `Bounded Generative UI`
- **Live `runDomUxProbe()` delta:** **`7` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-3.3.2-form-label`, `wcag-4.1.2-accessible-name`, `wcag-2.4.3-focus-order`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#ai-chat-fatigue-diff)

![Blind Chat Loop vs. Bounded Diff & Scoped Undo Before vs After UI showing 7 measured DOM findings reduced to 0](../assets/gallery/ai-chat-fatigue-diff.png)

## Dashboards & Fitts

### 13. 12 Rainbow KPI Cards & Color-Only Status

- **What changed:** 12 rainbow tiles with gradient contrast hazards and color-only dots → 3 grouped KPI regions with icon+text status badges and one alert focus.
- **Laws & standards:** `Law of Common Region` · `Law of Proximity` · `Von Restorff Effect` · `WCAG 1.4.1`
- **Live `runDomUxProbe()` delta:** **`12` findings → `0`** (`wcag-1.4.3-contrast`, `wcag-3.3.2-form-label`, `wcag-1.4.3-contrast-bg-image`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#kpi-dashboard-overload)

![12 Rainbow KPI Cards & Color-Only Status Before vs After UI showing 12 measured DOM findings reduced to 0](../assets/gallery/kpi-dashboard-overload.png)

### 14. Cramped Save Next to Instant Delete Icon

- **What changed:** 18px nameless Save and instant Delete icons packed 2px apart → 44px Save toolbar spatially isolated from a confirmed Danger Zone.
- **Laws & standards:** `Fitts's Law` · `FFitts Precision Floor` · `AlertDialog Guard`
- **Live `runDomUxProbe()` delta:** **`7` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-4.1.2-accessible-name`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#destructive-toolbar-fitts)

![Cramped Save Next to Instant Delete Icon Before vs After UI showing 7 measured DOM findings reduced to 0](../assets/gallery/destructive-toolbar-fitts.png)

### 15. Critical Permission & Key Rule Trapped in Hover Tooltip

- **What changed:** Billing & delete-permission rules hidden inside a tiny 18px hover icon → always-visible inline rule linked via aria-describedby.
- **Laws & standards:** `Selective Attention` · `Working Memory` · `Touch Accessibility`
- **Live `runDomUxProbe()` delta:** **`5` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-3.3.2-form-label`, `wcag-4.1.2-accessible-name`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#tooltip-hidden-critical-rule)

![Critical Permission & Key Rule Trapped in Hover Tooltip Before vs After UI showing 5 measured DOM findings reduced to 0](../assets/gallery/tooltip-hidden-critical-rule.png)

## Accessibility & Mobile

### 16. Cramped 18px Bottom Bar & Positive Tabindex

- **What changed:** 5 packed 18px icon-only tabs with scrambled tabindex=1..5 and missing alt → 4 labeled 48px thumb-zone tabs in natural DOM order.
- **Laws & standards:** `FFitts Law` · `WCAG 2.2 SC 2.5.8/2.5.5` · `Serial Position Effect`
- **Live `runDomUxProbe()` delta:** **`21` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-4.1.2-accessible-name`, `wcag-2.4.3-focus-order`, `wcag-1.1.1-non-text-content`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#mobile-thumb-cramped-bar)

![Cramped 18px Bottom Bar & Positive Tabindex Before vs After UI showing 21 measured DOM findings reduced to 0](../assets/gallery/mobile-thumb-cramped-bar.png)

### 17. Unlabeled Modal & aria-hidden Validation Error

- **What changed:** Open dialog missing aria-labelledby, nameless 18px close button, and aria-hidden error → labeled alertdialog with role="alert" validation.
- **Laws & standards:** `Mental Model` · `W3C WAI-ARIA APG` · `WCAG 4.1.2`
- **Live `runDomUxProbe()` delta:** **`7` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-3.3.2-form-label`, `wcag-4.1.2-accessible-name`, `apg-dialog-accessible-name`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#modal-focus-aria-trap)

![Unlabeled Modal & aria-hidden Validation Error Before vs After UI showing 7 measured DOM findings reduced to 0](../assets/gallery/modal-focus-aria-trap.png)

### 18. Unmuted Autoplay Banner & Vanishing 2s Payment Toast

- **What changed:** Unmuted autoplay video lacking controls plus faint 2s vanishing error toast → paused opt-in muted preview and persistent retry alert.
- **Laws & standards:** `Selective Attention` · `Peak-End Rule` · `WCAG 1.4.2`
- **Live `runDomUxProbe()` delta:** **`6` findings → `0`** (`wcag-2.5.8-target-size`, `wcag-1.4.3-contrast`, `wcag-4.1.2-accessible-name`, `wcag-1.4.2-audio-control`) · [Open live interactive sandbox](https://cyclechain.github.io/lawofux-skill/before-after.html#autoplay-status-toast)

![Unmuted Autoplay Banner & Vanishing 2s Payment Toast Before vs After UI showing 6 measured DOM findings reduced to 0](../assets/gallery/autoplay-status-toast.png)
