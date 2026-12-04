/**
 * lawofux Example — Accessible Form with HTTP 422 Server Recovery (React + TypeScript + React Aria Components)
 * Stack: react-aria-components (https://react-aria.adobe.com/Form) + GOV.UK Error Summary pattern
 *
 * Before: toast-only 422 errors clearing form state, placeholder-only inputs, missing focus recovery, 32px targets.
 * Principles: Working Memory (preserve all values on HTTP 422), Error Recovery (GOV.UK role="alert" summary matching
 * inline <FieldError> copy verbatim + first-invalid focus), Fitts's Law (>=44x44px / min-h-11), WCAG 2.2 AA.
 */
import * as React from 'react';
import { Button, FieldError, Form, Input, Label, Text, TextField } from 'react-aria-components';

export interface AccountProfile { fullName: string; workEmail: string; organization: string; }
type FieldKey = keyof AccountProfile;
type FieldErrors = Partial<Record<FieldKey, string>>;
export interface ProfileSaveResponse { ok: boolean; status: number; fieldErrors?: FieldErrors; }
export interface ReactAriaAccessibleFormProps {
  initialValues?: Partial<AccountProfile>;
  onSaveProfile: (values: AccountProfile) => Promise<ProfileSaveResponse>;
}

const FIELDS: ReadonlyArray<{
  key: FieldKey; id: string; label: string; hint?: string; type?: 'text' | 'email'; autoComplete: string;
}> = [
  { key: 'fullName', id: 'profile-full-name', label: 'Full name', hint: 'Shown on invoices and audit logs.', autoComplete: 'name' },
  { key: 'workEmail', id: 'profile-work-email', label: 'Work email', hint: 'Used for security alerts and billing receipts.', type: 'email', autoComplete: 'email' },
  { key: 'organization', id: 'profile-organization', label: 'Organization', autoComplete: 'organization' },
];

const inputCls =
  'w-full min-h-11 rounded-md border border-slate-500 bg-white px-3 text-base text-slate-900 ' +
  'data-[invalid]:border-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700';

export function ReactAriaAccessibleForm({ initialValues, onSaveProfile }: ReactAriaAccessibleFormProps) {
  const [values, setValues] = React.useState<AccountProfile>({
    fullName: initialValues?.fullName ?? '',
    workEmail: initialValues?.workEmail ?? '',
    organization: initialValues?.organization ?? '',
  });
  const [validationErrors, setValidationErrors] = React.useState<FieldErrors>({});
  const [statusMessage, setStatusMessage] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const errorEntries = FIELDS.flatMap((f) =>
    validationErrors[f.key] ? [[f.key, f.id, validationErrors[f.key] as string] as const] : [],
  );
  const focusFieldById = (id: string) => document.getElementById(id)?.focus();

  function updateField(key: FieldKey, nextValue: string) {
    setValues((prev) => ({ ...prev, [key]: nextValue }));
    if (validationErrors[key]) {
      setValidationErrors((prev) => { const next = { ...prev }; delete next[key]; return next; });
    }
  }

  function validateClient(draft: AccountProfile): FieldErrors {
    const errors: FieldErrors = {};
    if (!draft.fullName.trim()) errors.fullName = 'Enter your full name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.workEmail.trim())) {
      errors.workEmail = 'Enter a valid work email address, like name@company.com';
    }
    if (!draft.organization.trim()) errors.organization = 'Enter your organization name';
    return errors;
  }

  function applyErrorsAndFocus(errors: FieldErrors) {
    setValidationErrors(errors);
    const first = FIELDS.find((f) => Boolean(errors[f.key]));
    if (first) requestAnimationFrame(() => focusFieldById(first.id));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatusMessage('');
    const clientErrors = validateClient(values);
    if (Object.keys(clientErrors).length > 0) return applyErrorsAndFocus(clientErrors);

    setIsSubmitting(true);
    try {
      const response = await onSaveProfile(values);
      if (!response.ok) {
        // Preserve all entered values on HTTP 422; React Aria binds validationErrors to <FieldError> and aria-invalid.
        applyErrorsAndFocus(response.fieldErrors ?? {
          workEmail: `Request failed (HTTP ${response.status}). Review your details and try again.`,
        });
        return;
      }
      setValidationErrors({});
      setStatusMessage('Profile changes saved.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section aria-labelledby="profile-form-heading" className="mx-auto max-w-lg rounded-xl border border-slate-300 bg-white p-6">
      <h1 id="profile-form-heading" className="text-xl font-semibold text-slate-900">Team profile</h1>

      {errorEntries.length > 0 && (
        <div role="alert" className="mt-4 rounded-lg border-2 border-red-700 bg-red-50 p-4 text-red-900">
          <h2 className="text-base font-semibold">There is a problem</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {errorEntries.map(([key, id, message]) => (
              <li key={key}>
                <a href={`#${id}`} onClick={(e) => { e.preventDefault(); focusFieldById(id); }} className="inline-flex min-h-11 items-center font-medium underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {statusMessage && <p role="status" aria-live="polite" className="mt-4 rounded-md border border-emerald-700 bg-emerald-50 p-3 text-sm font-medium text-emerald-900">{statusMessage}</p>}

      <Form validationBehavior="aria" validationErrors={validationErrors} onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4" noValidate>
        {FIELDS.map((field) => (
          <TextField key={field.key} name={field.key} type={field.type ?? 'text'} value={values[field.key]} onChange={(v) => updateField(field.key, v)} isRequired className="flex flex-col gap-1">
            <Label className="text-sm font-medium text-slate-900">{field.label}</Label>
            {field.hint && <Text slot="description" className="text-sm text-slate-600">{field.hint}</Text>}
            <Input id={field.id} autoComplete={field.autoComplete} className={inputCls} />
            <FieldError className="text-sm font-medium text-red-800" />
          </TextField>
        ))}

        <div className="mt-2 flex flex-wrap gap-3">
          <Button type="submit" isDisabled={isSubmitting} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-blue-700 px-5 text-base font-semibold text-white disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
            {isSubmitting ? 'Saving profile...' : 'Save profile'}
          </Button>
        </div>
      </Form>
    </section>
  );
}
