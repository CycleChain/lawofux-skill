/**
 * lawofux Example — Billing Plan Reactive Form & HTTP 422 Recovery (Angular 19+ Standalone)
 * Before: form.reset() wiping valid controls on 422, placeholder-only fields, 28px buttons, confirmshaming cancel copy.
 * Principles: Working Memory, Peak-End Rule, Fitts's Law (>=44x44px), Transparent Pricing (tabular-nums), WCAG 2.2 SC 2.5.8 / 3.3.1 / 4.1.2.
 */
import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, output, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

type FieldName = 'organization' | 'billingEmail' | 'seats';

@Component({
  selector: 'app-billing-recovery-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card" aria-labelledby="plan-heading">
      <h1 id="plan-heading">Update billing plan</h1>
      <p class="lead">Valid entries stay preserved if the server returns HTTP 422.</p>
      @if (errorBanner()) { <div class="banner banner-error" role="alert">{{ errorBanner() }}</div> }
      @if (statusMessage()) { <div class="banner banner-ok" role="status" aria-live="polite">{{ statusMessage() }}</div> }
      <div class="preview" aria-label="Monthly billing preview">
        <div class="row"><span>Team seats ({{ seatCount() }} × \${{ seatPrice }})</span><span>\${{ subtotal().toFixed(2) }}/mo</span></div>
        <div class="row total"><span>Estimated monthly total</span><span>\${{ subtotal().toFixed(2) }}/mo</span></div>
      </div>
      <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
        <div class="field">
          <label for="org-name">Organization name</label>
          <input #orgInput id="org-name" type="text" formControlName="organization" autocomplete="organization"
            [attr.aria-invalid]="hasError('organization')" [attr.aria-describedby]="fieldError('organization') ? 'org-hint org-err' : 'org-hint'" />
          <p id="org-hint" class="hint">Printed verbatim on monthly tax invoices.</p>
          @if (fieldError('organization'); as msg) { <p id="org-err" class="err">{{ msg }}</p> }
        </div>
        <div class="field">
          <label for="billing-email">Billing email</label>
          <input #emailInput id="billing-email" type="email" formControlName="billingEmail" autocomplete="email"
            [attr.aria-invalid]="hasError('billingEmail')" [attr.aria-describedby]="fieldError('billingEmail') ? 'email-hint email-err' : 'email-hint'" />
          <p id="email-hint" class="hint">Submit <code>taken&#64;example.com</code> or click Simulate 422.</p>
          @if (fieldError('billingEmail'); as msg) { <p id="email-err" class="err">{{ msg }}</p> }
        </div>
        <div class="field">
          <label for="seat-count">Licensed seats (1–250)</label>
          <input #seatsInput id="seat-count" type="number" min="1" max="250" formControlName="seats" (input)="syncSeats()"
            [attr.aria-invalid]="hasError('seats')" [attr.aria-describedby]="fieldError('seats') ? 'seats-hint seats-err' : 'seats-hint'" />
          <p id="seats-hint" class="hint">Prorated immediately on your next billing cycle.</p>
          @if (fieldError('seats'); as msg) { <p id="seats-err" class="err">{{ msg }}</p> }
        </div>
        <div class="actions">
          <button type="submit" class="btn btn-primary" [disabled]="submitting()">{{ submitting() ? 'Saving...' : 'Save billing plan' }}</button>
          <button type="button" class="btn btn-secondary" (click)="simulate422()">Simulate 422</button>
          <!-- Neutral cancel action: zero confirmshaming -->
          <button type="button" class="btn btn-secondary" (click)="cancelled.emit()">Cancel</button>
        </div>
      </form>
    </section>
  `,
  styles: [`
    .card { max-width: 460px; margin: 16px auto; padding: 20px; background: #fff; color: #0f172a; border: 1px solid #cbd5e1; border-radius: 12px; font: 16px/1.5 system-ui, sans-serif; }
    .lead, .hint { color: #475569; font-size: 0.875rem; margin: 4px 0 0; }
    .preview { background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px; margin: 14px 0; font-variant-numeric: tabular-nums; }
    .row { display: flex; justify-content: space-between; gap: 12px; }
    .total { margin-top: 8px; padding-top: 8px; border-top: 1px solid #cbd5e1; font-weight: 700; }
    .field { margin-bottom: 14px; } label { display: block; font-weight: 600; margin-bottom: 4px; }
    input { width: 100%; min-height: 44px; padding: 10px 12px; border: 1.5px solid #475569; border-radius: 8px; font: inherit; box-sizing: border-box; }
    input[aria-invalid="true"] { border-color: #b91c1c; background: #fef2f2; }
    .err { color: #b91c1c; font-size: 0.875rem; font-weight: 500; margin: 4px 0 0; }
    .banner { padding: 10px 12px; border-radius: 8px; margin-bottom: 14px; border: 1.5px solid; font-size: 0.9375rem; }
    .banner-error { color: #991b1b; background: #fef2f2; border-color: #b91c1c; } .banner-ok { color: #166534; background: #f0fdf4; border-color: #15803d; }
    .actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 18px; }
    .btn { min-height: 44px; min-width: 44px; padding: 10px 16px; border-radius: 8px; font: inherit; font-weight: 600; cursor: pointer; border: 1.5px solid transparent; }
    .btn-primary { background: #1d4ed8; color: #fff; } .btn-secondary { background: #fff; color: #0f172a; border-color: #475569; }
    input:focus-visible, .btn:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
    @media (prefers-reduced-motion: reduce) { * { transition-duration: 0.01ms !important; } }
  `],
})
export class BillingRecoveryFormComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  readonly orgInput = viewChild<ElementRef<HTMLInputElement>>('orgInput');
  readonly emailInput = viewChild<ElementRef<HTMLInputElement>>('emailInput');
  readonly seatsInput = viewChild<ElementRef<HTMLInputElement>>('seatsInput');
  readonly cancelled = output<void>();

  readonly seatPrice = 15;
  readonly seatCount = signal(3);
  readonly subtotal = computed(() => Math.max(1, this.seatCount()) * this.seatPrice);
  readonly submitting = signal(false);
  readonly errorBanner = signal('');
  readonly statusMessage = signal('');
  readonly form = this.fb.group({
    organization: this.fb.control('Northwind Labs', [Validators.required]),
    billingEmail: this.fb.control('', [Validators.required, Validators.email]),
    seats: this.fb.control(3, [Validators.required, Validators.min(1), Validators.max(250)]),
  });

  syncSeats(): void {
    const raw = Number(this.form.controls.seats.value);
    this.seatCount.set(Number.isFinite(raw) && raw >= 1 ? Math.min(250, Math.trunc(raw)) : 1);
  }
  hasError(name: FieldName): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty || Boolean(c.errors?.['server']));
  }
  fieldError(name: FieldName): string | null {
    const e = this.form.controls[name].errors;
    if (!e || !this.hasError(name)) return null;
    if (typeof e['server'] === 'string') return e['server'];
    if (e['required']) return 'This field is required.';
    if (e['email']) return 'Enter a valid email such as billing@company.com.';
    return 'Enter a whole number between 1 and 250.';
  }
  private focusFirstInvalid(): void {
    const refs: [FieldName, ElementRef<HTMLInputElement> | undefined][] = [
      ['organization', this.orgInput()], ['billingEmail', this.emailInput()], ['seats', this.seatsInput()],
    ];
    refs.find(([key]) => this.form.controls[key].invalid)?.[1]?.nativeElement.focus();
  }

  async onSubmit(): Promise<void> {
    this.errorBanner.set(''); this.statusMessage.set('');
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.errorBanner.set('Fix the highlighted field below. Valid controls were kept.');
      return this.focusFirstInvalid();
    }
    this.submitting.set(true);
    await new Promise((r) => setTimeout(r, 120));
    this.submitting.set(false);
    const { organization, billingEmail } = this.form.getRawValue();
    if (billingEmail.trim().toLowerCase() === 'taken@example.com') {
      // Preserve valid controls on HTTP 422; never call form.reset().
      this.form.controls.billingEmail.setErrors({ server: 'HTTP 422: Billing email already belongs to another account.' });
      this.errorBanner.set('HTTP 422: Fix Billing email below. Organization name and seat count were preserved.');
      return this.focusFirstInvalid();
    }
    this.statusMessage.set(`Saved ${this.seatCount()} seats ($${this.subtotal().toFixed(2)}/mo) for ${organization.trim()}.`);
  }

  simulate422(): void {
    if (!this.form.controls.organization.value.trim()) this.form.controls.organization.setValue('Northwind Labs');
    this.form.controls.billingEmail.setValue('taken@example.com');
    void this.onSubmit();
  }
}
