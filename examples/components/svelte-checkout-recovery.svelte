<!--
  lawofux Example — Transparent Checkout & HTTP 422 Recovery (Svelte 5 Runes)
  Before: hidden shipping at final step, pre-checked warranty, rigid phone/promo regex, modal nag on promo removal, form reset on 422.
  Principles: Anti-Dark-Pattern Pricing (Mathur 2019), Postel's Law, Flow + Undo, Working Memory, Peak-End Rule, Fitts's Law (>=44x44px), WCAG 2.2 AA.
-->
<script lang="ts">
  import { tick } from 'svelte';

  const BASE = 49, SHIPPING = 8, WARRANTY = 12;
  const PROMOS: Record<string, number> = { SAVE10: 10, TEAM5: 5 };

  let email = $state(''), phone = $state(''), promoInput = $state('');
  let appliedPromo = $state<string | null>('SAVE10'), removedPromo = $state<string | null>(null);
  let warranty = $state(false); // Unchecked optional add-on (Mathur 2019)
  let submitting = $state(false), alertMsg = $state(''), statusMsg = $state('');
  let errors = $state<{ email?: string; phone?: string; promo?: string }>({});
  let emailEl: HTMLInputElement | undefined, phoneEl: HTMLInputElement | undefined;

  // Postel's Law: normalize formatting transparently without guessing ambiguous intent.
  let normalizedPhone = $derived.by(() => {
    const d = phone.replace(/\D/g, '');
    if (d.length === 10) return `+1 ${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
    if (d.length === 11 && d[0] === '1') return `+1 ${d.slice(1, 4)}-${d.slice(4, 7)}-${d.slice(7)}`;
    return null;
  });
  let normalizedPromo = $derived(promoInput.replace(/[^a-z0-9]/gi, '').toUpperCase());
  let discount = $derived(appliedPromo ? (PROMOS[appliedPromo] ?? 0) : 0);
  let total = $derived(BASE + SHIPPING + (warranty ? WARRANTY : 0) - discount);

  function applyPromo() {
    if (!normalizedPromo || !(normalizedPromo in PROMOS)) {
      errors = { ...errors, promo: 'Unrecognized code. Try SAVE10 or TEAM5.' };
      return;
    }
    errors = { ...errors, promo: undefined };
    appliedPromo = normalizedPromo; removedPromo = null; promoInput = '';
    statusMsg = `Applied promo ${appliedPromo} (-$${PROMOS[appliedPromo].toFixed(2)}).`;
  }
  function removePromo() {
    removedPromo = appliedPromo; appliedPromo = null;
    statusMsg = removedPromo ? `Removed promo ${removedPromo}.` : '';
  }
  function undoRemovePromo() {
    if (!removedPromo) return;
    appliedPromo = removedPromo; statusMsg = `Restored promo ${removedPromo}.`; removedPromo = null;
  }

  async function submitOrder(event?: SubmitEvent) {
    event?.preventDefault();
    alertMsg = ''; statusMsg = '';
    const next: { email?: string; phone?: string } = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email such as alex@company.com.';
    if (phone.trim() && !normalizedPhone) next.phone = 'Enter a 10-digit US phone number, or leave blank.';
    errors = next;
    if (next.email || next.phone) {
      alertMsg = 'Fix the highlighted field below. All checkout details were kept.';
      await tick();
      return (next.email ? emailEl : phoneEl)?.focus();
    }
    submitting = true;
    await new Promise((r) => setTimeout(r, 120));
    submitting = false;
    if (email.trim().toLowerCase() === 'taken@example.com') {
      errors = { email: 'HTTP 422: This email already has an unpaid invoice on hold.' };
      alertMsg = 'HTTP 422: Update Receipt email below. Phone, promo, and warranty selections were preserved.';
      await tick();
      return emailEl?.focus();
    }
    statusMsg = `Order confirmed for $${total.toFixed(2)}. Receipt sent to ${email.trim()}.`;
  }

  function simulate422() {
    if (!phone.trim()) phone = '(415) 555-0192';
    email = 'taken@example.com';
    void submitOrder();
  }
</script>

<section class="card" aria-labelledby="checkout-heading">
  <h1 id="checkout-heading">Complete order</h1>
  <p class="lead">Item price and shipping are shown upfront before payment.</p>
  {#if alertMsg}<div class="banner error" role="alert">{alertMsg}</div>{/if}
  <div class="banner info" role="status" aria-live="polite" hidden={!statusMsg && !removedPromo}>
    <span>{statusMsg}</span>
    {#if removedPromo}<button type="button" class="btn secondary" onclick={undoRemovePromo}>Undo</button>{/if}
  </div>
  <div class="summary" aria-label="Order price summary">
    <div class="row"><span>Hardware Starter Kit</span><span>${BASE.toFixed(2)}</span></div>
    <div class="row"><span>Standard shipping (upfront)</span><span>${SHIPPING.toFixed(2)}</span></div>
    {#if warranty}<div class="row"><span>2-year extended warranty</span><span>${WARRANTY.toFixed(2)}</span></div>{/if}
    {#if appliedPromo}
      <div class="row"><span>Promo {appliedPromo} <button type="button" class="btn secondary" onclick={removePromo}>Remove</button></span><span>-${discount.toFixed(2)}</span></div>
    {/if}
    <div class="row total"><span>Total due</span><span>${total.toFixed(2)}</span></div>
  </div>
  <form onsubmit={submitOrder} novalidate>
    <div class="field">
      <label for="co-email">Receipt email</label>
      <input id="co-email" bind:this={emailEl} bind:value={email} type="email" autocomplete="email" required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'co-email-hint co-email-err' : 'co-email-hint'} />
      <p id="co-email-hint" class="hint">Submit <code>taken@example.com</code> or click Simulate 422.</p>
      {#if errors.email}<p id="co-email-err" class="err">{errors.email}</p>{/if}
    </div>
    <div class="field">
      <label for="co-phone">Delivery phone (optional)</label>
      <input id="co-phone" bind:this={phoneEl} bind:value={phone} type="tel" autocomplete="tel" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? 'co-phone-hint co-phone-err' : 'co-phone-hint'} />
      <p id="co-phone-hint" class="hint">{#if normalizedPhone}Normalized as <strong>{normalizedPhone}</strong>.{:else}Spaces, dashes, or parentheses accepted.{/if}</p>
      {#if errors.phone}<p id="co-phone-err" class="err">{errors.phone}</p>{/if}
    </div>
    <div class="field">
      <label for="co-promo">Promo code</label>
      <div class="row-wrap"><input id="co-promo" bind:value={promoInput} type="text" aria-invalid={Boolean(errors.promo)} aria-describedby={errors.promo ? 'co-promo-hint co-promo-err' : 'co-promo-hint'} /><button type="button" class="btn secondary" onclick={applyPromo}>Apply</button></div>
      <p id="co-promo-hint" class="hint">{#if normalizedPromo}Will apply as <code>{normalizedPromo}</code>.{:else}Try SAVE10 or TEAM5.{/if}</p>
      {#if errors.promo}<p id="co-promo-err" class="err">{errors.promo}</p>{/if}
    </div>
    <label class="check"><input type="checkbox" bind:checked={warranty} /><span>Add optional 2-year extended warranty (+${WARRANTY.toFixed(2)})</span></label>
    <div class="row-wrap"><button type="submit" class="btn primary" disabled={submitting}>{submitting ? 'Submitting...' : `Pay $${total.toFixed(2)}`}</button><button type="button" class="btn secondary" onclick={simulate422}>Simulate 422</button></div>
  </form>
</section>

<style>
  .card { max-width: 460px; margin: 16px auto; padding: 20px; background: #fff; color: #0f172a; border: 1px solid #cbd5e1; border-radius: 12px; font: 16px/1.5 system-ui, sans-serif; }
  .lead, .hint { color: #475569; font-size: 0.875rem; margin: 4px 0 0; }
  .summary { background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; margin: 14px 0; font-variant-numeric: tabular-nums; }
  .row, .banner { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
  .total { margin-top: 8px; padding-top: 8px; border-top: 1px solid #cbd5e1; font-weight: 700; }
  .field { margin-bottom: 14px; } label { display: block; font-weight: 600; margin-bottom: 4px; }
  input[type='email'], input[type='tel'], input[type='text'] { width: 100%; min-height: 44px; padding: 10px 12px; border: 1.5px solid #475569; border-radius: 8px; font: inherit; box-sizing: border-box; }
  input[aria-invalid='true'] { border-color: #b91c1c; background: #fef2f2; }
  .row-wrap { display: flex; flex-wrap: wrap; gap: 10px; } .row-wrap input { flex: 1 1 160px; }
  .check { display: flex; align-items: center; gap: 6px; min-height: 44px; margin-bottom: 14px; font-weight: 500; cursor: pointer; }
  .check input { width: 44px; height: 44px; flex: 0 0 44px; padding: 11px; margin: 0; accent-color: #1d4ed8; }
  .btn { min-height: 44px; min-width: 44px; padding: 8px 14px; border-radius: 8px; font: inherit; font-weight: 600; cursor: pointer; border: 1.5px solid transparent; }
  .primary { background: #1d4ed8; color: #fff; } .secondary { background: #fff; color: #0f172a; border-color: #475569; }
  .banner { padding: 10px 12px; border-radius: 8px; margin-bottom: 12px; border: 1.5px solid; } .banner[hidden] { display: none; }
  .banner.error { color: #991b1b; background: #fef2f2; border-color: #b91c1c; } .banner.info { color: #166534; background: #f0fdf4; border-color: #15803d; }
  .err { color: #b91c1c; font-size: 0.875rem; font-weight: 500; margin: 4px 0 0; }
  :is(input, button):focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
  @media (prefers-reduced-motion: reduce) { * { transition-duration: 0.01ms !important; } }
</style>
