/**
 * lawofux Example — Multi-Step Checkout Wizard (React + TypeScript + Mantine v7)
 * Stack: Mantine v7 (unbundled stack — see extensions/README.md)
 *
 * Before: fake 65% progress bar, Back wipes prior inputs, hidden fees + pre-checked upsells, notifications.show-only failures.
 * Principles: Goal-Gradient Effect (honest Step N of 3 count), Working Memory (persistent prior-step summary + lossless Back),
 * Fitts's Law / WCAG (size="md" >=44px targets + aria-describedby), Transparent Pricing (unchecked optional add-on), Peak-End Alert.
 */
import * as React from 'react';
import { Alert, Button, Checkbox, Group, Paper, Stack, Stepper, Text, TextInput } from '@mantine/core';

export interface WizardCheckoutData {
  workspaceName: string;
  billingEmail: string;
  auditArchiveAddon: boolean;
}

export interface CheckoutWizardProps {
  basePriceUsd?: number;
  addonPriceUsd?: number;
  onSubmit: (data: WizardCheckoutData) => Promise<void>;
}

const TOTAL_STEPS = 3;
const tabularStyle: React.CSSProperties = { fontVariantNumeric: 'tabular-nums' };

export function CheckoutWizardStepper({ basePriceUsd = 49, addonPriceUsd = 9, onSubmit }: CheckoutWizardProps) {
  const [step, setStep] = React.useState(0);
  const [data, setData] = React.useState<WizardCheckoutData>({
    workspaceName: '', billingEmail: '', auditArchiveAddon: false, // Unchecked by default: zero pre-selected add-ons
  });
  const [fieldErrors, setFieldErrors] = React.useState<{ workspaceName?: string; billingEmail?: string }>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [submittedTotal, setSubmittedTotal] = React.useState<number | null>(null);

  const totalUsd = basePriceUsd + (data.auditArchiveAddon ? addonPriceUsd : 0);

  const handleNext = () => {
    if (step === 0 && !data.workspaceName.trim()) {
      setFieldErrors({ workspaceName: 'Enter a workspace name before continuing.' }); return;
    }
    if (step === 1 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.billingEmail.trim())) {
      setFieldErrors({ billingEmail: 'Enter a valid billing email such as billing@company.com.' }); return;
    }
    setFieldErrors({}); setSubmitError(null); setStep((prev) => Math.min(prev + 1, TOTAL_STEPS - 1));
  };

  const handleBack = () => { setSubmitError(null); setFieldErrors({}); setStep((prev) => Math.max(prev - 1, 0)); };

  const handleFinalSubmit = async () => {
    setSubmitting(true); setSubmitError(null);
    try {
      await onSubmit({ workspaceName: data.workspaceName.trim(), billingEmail: data.billingEmail.trim(), auditArchiveAddon: data.auditArchiveAddon });
      setSubmittedTotal(totalUsd);
    } catch (err) {
      const detail = err instanceof Error ? err.message : 'Payment authorization could not be completed.';
      setSubmitError(`${detail} All entered workspace and billing details were preserved.`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Stack gap="md" component="section" aria-labelledby="wizard-step-status">
      {/* Goal-Gradient Effect: honest discrete step counter, never fake pre-filled percentages */}
      <Text id="wizard-step-status" size="sm" fw={600} role="status" aria-live="polite" style={tabularStyle}>
        {submittedTotal !== null ? `Completed · Charged $${submittedTotal.toFixed(2)}` : `Step ${step + 1} of ${TOTAL_STEPS}`}
      </Text>

      <Stepper active={step} onStepClick={(next) => next < step && setStep(next)} allowNextStepsSelect={false}>
        <Stepper.Step label="Workspace" description="Account identity">
          <Stack gap="sm" mt="md">
            <TextInput
              id="wiz-workspace" label="Workspace name" description="Printed verbatim on tax invoices." size="md"
              styles={{ input: { minHeight: 44 } }} aria-describedby="wiz-workspace-note"
              value={data.workspaceName} error={fieldErrors.workspaceName}
              onChange={(e) => { setData((d) => ({ ...d, workspaceName: e.currentTarget.value })); setFieldErrors({}); }}
            />
            <Text id="wiz-workspace-note" size="sm" c="dimmed">Going back later keeps every value you enter.</Text>
          </Stack>
        </Stepper.Step>

        <Stepper.Step label="Billing" description="Receipt contact">
          <Stack gap="sm" mt="md">
            <TextInput
              id="wiz-email" type="email" label="Billing email" description="Receives invoice PDFs and renewal notices." size="md"
              styles={{ input: { minHeight: 44 } }} aria-describedby="wiz-prior-summary"
              value={data.billingEmail} error={fieldErrors.billingEmail}
              onChange={(e) => { setData((d) => ({ ...d, billingEmail: e.currentTarget.value })); setFieldErrors({}); }}
            />
          </Stack>
        </Stepper.Step>

        <Stepper.Step label="Review & Pay" description="Confirm total">
          <Stack gap="md" mt="md">
            <Checkbox
              id="wiz-addon" size="md" checked={data.auditArchiveAddon} aria-describedby="wiz-pricing-summary"
              onChange={(e) => setData((d) => ({ ...d, auditArchiveAddon: e.currentTarget.checked }))}
              label={`Add 7-year audit receipt archive (+$${addonPriceUsd.toFixed(2)} one-time, optional)`}
              description="Unchecked by default. Skip if standard 1-year history is enough."
              styles={{ body: { alignItems: 'flex-start', minHeight: 44 } }}
            />
            <Paper id="wiz-pricing-summary" withBorder p="md" radius="md" aria-live="polite">
              <Stack gap="xs">
                <Group justify="space-between" style={tabularStyle}><Text size="sm">Team license (one-time)</Text><Text size="sm">${basePriceUsd.toFixed(2)}</Text></Group>
                <Group justify="space-between" style={tabularStyle}><Text size="sm">Audit archive (optional)</Text><Text size="sm">${(data.auditArchiveAddon ? addonPriceUsd : 0).toFixed(2)}</Text></Group>
                <Group justify="space-between" pt="xs" style={{ ...tabularStyle, borderTop: '1px solid var(--mantine-color-default-border)' }}>
                  <Text fw={700}>Total due today</Text><Text fw={700}>${totalUsd.toFixed(2)}</Text>
                </Group>
                <Text size="xs" c="dimmed">One-time charge. No automatic renewal or hidden service fees.</Text>
              </Stack>
            </Paper>
          </Stack>
        </Stepper.Step>
      </Stepper>

      {/* Working Memory: keep prior-step choices visible on steps 2-3 */}
      {step > 0 && (
        <Paper id="wiz-prior-summary" withBorder p="sm" radius="md">
          <Text size="sm">
            <strong>Entered so far:</strong> Workspace <em>{data.workspaceName.trim()}</em>
            {step === 2 && data.billingEmail.trim() ? ` · Billing email ${data.billingEmail.trim()}` : ''}
          </Text>
        </Paper>
      )}

      {/* Persistent blocking error (never auto-hiding notifications.show alone) */}
      {submitError && <Alert color="red" role="alert" variant="light" title="Submission failed">{submitError}</Alert>}

      <Group justify="space-between" wrap="wrap" gap="sm">
        <Button type="button" variant="default" size="md" mih={44} disabled={step === 0 || submitting} onClick={handleBack}>Back</Button>
        {step < TOTAL_STEPS - 1 ? (
          <Button type="button" size="md" mih={44} onClick={handleNext}>Continue</Button>
        ) : (
          <Button type="button" size="md" mih={44} loading={submitting} onClick={handleFinalSubmit} style={tabularStyle}>Pay ${totalUsd.toFixed(2)}</Button>
        )}
      </Group>
    </Stack>
  );
}
