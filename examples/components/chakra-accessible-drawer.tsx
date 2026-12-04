/**
 * lawofux Example — Accessible Settings Drawer with Dirty-State Guard (React + TypeScript + Chakra UI v3)
 * Stack: Chakra UI v3 (unbundled stack — see extensions/README.md)
 *
 * Before: backdrop/Escape silently wipes unsaved edits, 32px unlabeled close icon, toaster-only 422 errors clearing inputs.
 * Principles: Working Memory (dirty-state close guard + HTTP 422 input preservation), Fitts's Law (>=44x44px CloseButton & actions),
 * Peak-End & Error Recovery (persistent Alert.Root + first-error focus), semantic tokens (verify fg.muted AA contrast via dom_ux_probe.js).
 */
import * as React from 'react';
import { Alert, Button, CloseButton, Drawer, Field, Input, Portal, Stack } from '@chakra-ui/react';

export interface WorkspaceSettings {
  workspaceName: string;
  billingEmail: string;
}

export interface SaveSettingsError {
  status?: number;
  message: string;
  fieldErrors?: Partial<Record<keyof WorkspaceSettings, string>>;
}

export interface WorkspaceSettingsDrawerProps {
  initialValues: WorkspaceSettings;
  onSave: (next: WorkspaceSettings) => Promise<void>;
}

export function WorkspaceSettingsDrawer({ initialValues, onSave }: WorkspaceSettingsDrawerProps) {
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState<WorkspaceSettings>(initialValues);
  const [saving, setSaving] = React.useState(false);
  const [confirmDiscard, setConfirmDiscard] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Partial<Record<keyof WorkspaceSettings, string>>>({});
  const nameRef = React.useRef<HTMLInputElement>(null);
  const emailRef = React.useRef<HTMLInputElement>(null);
  const keepEditingRef = React.useRef<HTMLButtonElement>(null);
  const isDirty = draft.workspaceName !== initialValues.workspaceName || draft.billingEmail !== initialValues.billingEmail;
  const resetAndToggle = (nextOpen: boolean) => { setDraft(initialValues); setConfirmDiscard(false); setFormError(null); setFieldErrors({}); setOpen(nextOpen); };
  const requestClose = () => {
    if (saving) return;
    if (isDirty) { setConfirmDiscard(true); queueMicrotask(() => keepEditingRef.current?.focus()); return; }
    resetAndToggle(false);
  };
  const updateField = (key: keyof WorkspaceSettings, value: string) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setConfirmDiscard(false);
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true); setConfirmDiscard(false); setFormError(null); setFieldErrors({});
    try {
      await onSave({ workspaceName: draft.workspaceName.trim(), billingEmail: draft.billingEmail.trim() });
      setOpen(false);
    } catch (err) {
      // HTTP 422 / rejection: preserve entered values and surface persistent Alert.Root (never toaster-only)
      const parsed = (err && typeof err === 'object' ? err : {}) as Partial<SaveSettingsError>;
      const nextErrors = parsed.fieldErrors ?? {};
      setFieldErrors(nextErrors);
      setFormError(`${parsed.status === 422 ? 'HTTP 422: ' : ''}${parsed.message || 'Could not save settings.'} Your edits were preserved.`);
      if (nextErrors.workspaceName) nameRef.current?.focus();
      else if (nextErrors.billingEmail) emailRef.current?.focus();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer.Root open={open} onOpenChange={({ open: next }) => (next ? resetAndToggle(true) : requestClose())} placement="end" size="md">
      <Drawer.Trigger asChild>
        <Button type="button" variant="outline" minH="44px" minW="44px">Edit workspace settings</Button>
      </Drawer.Trigger>
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content bg="bg.panel">
            <Drawer.Header>
              <Drawer.Title>Workspace settings</Drawer.Title>
              <Drawer.CloseTrigger asChild>
                <CloseButton size="md" minH="44px" minW="44px" aria-label="Close workspace settings" />
              </Drawer.CloseTrigger>
            </Drawer.Header>
            <Drawer.Body>
              <Stack gap="4">
                {confirmDiscard && isDirty && (
                  <Alert.Root status="warning" role="alert">
                    <Alert.Indicator />
                    <Alert.Content>
                      <Alert.Title>Discard unsaved changes?</Alert.Title>
                      <Alert.Description>Closing now will lose edits to workspace name or billing email.</Alert.Description>
                      <Stack direction="row" gap="2" mt="3" wrap="wrap">
                        <Button ref={keepEditingRef} type="button" variant="outline" minH="44px" onClick={() => setConfirmDiscard(false)}>Keep editing</Button>
                        <Button type="button" colorPalette="red" minH="44px" onClick={() => resetAndToggle(false)}>Discard changes</Button>
                      </Stack>
                    </Alert.Content>
                  </Alert.Root>
                )}
                {formError && (
                  <Alert.Root status="error" role="alert">
                    <Alert.Indicator />
                    <Alert.Content><Alert.Title>Save blocked</Alert.Title><Alert.Description>{formError}</Alert.Description></Alert.Content>
                  </Alert.Root>
                )}
                <form id="workspace-settings-form" onSubmit={handleSubmit} noValidate>
                  <Stack gap="4">
                    <Field.Root required invalid={Boolean(fieldErrors.workspaceName)}>
                      <Field.Label>Workspace name</Field.Label>
                      <Input ref={nameRef} minH="44px" value={draft.workspaceName} onChange={(e) => updateField('workspaceName', e.target.value)} />
                      <Field.HelperText color="fg.muted">Shown on invoices and invites (verify AA contrast in dark mode).</Field.HelperText>
                      <Field.ErrorText>{fieldErrors.workspaceName}</Field.ErrorText>
                    </Field.Root>
                    <Field.Root required invalid={Boolean(fieldErrors.billingEmail)}>
                      <Field.Label>Billing email</Field.Label>
                      <Input ref={emailRef} type="email" minH="44px" autoComplete="email" value={draft.billingEmail} onChange={(e) => updateField('billingEmail', e.target.value)} />
                      <Field.HelperText color="fg.muted">Receives receipts and inline HTTP 422 validation errors.</Field.HelperText>
                      <Field.ErrorText>{fieldErrors.billingEmail}</Field.ErrorText>
                    </Field.Root>
                  </Stack>
                </form>
              </Stack>
            </Drawer.Body>
            <Drawer.Footer>
              <Button type="button" variant="outline" minH="44px" onClick={requestClose} disabled={saving}>Cancel</Button>
              <Button type="submit" form="workspace-settings-form" minH="44px" loading={saving} disabled={!isDirty}>Save settings</Button>
            </Drawer.Footer>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}
