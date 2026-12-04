<!--
  lawofux Example — Workspace Settings & Safe Key Revocation (Vue 3 + TypeScript + Nuxt UI v3)
  Before: auto-hiding toast on HTTP 422 wiping valid fields, flat revoke action beside Save, placeholder-only inputs, 32px targets.
  Principles: Working Memory, Peak-End Rule, Flow vs. Safety (irreversible modal gate), Fitts's Law (>=44x44px / min-h-11), WCAG 2.2 AA.
-->
<script setup lang="ts">
import { nextTick, reactive, ref } from 'vue';

export interface SettingsState { workspaceName: string; billingEmail: string; webhookUrl: string; }
type FieldKey = keyof SettingsState;
export interface SaveResult { ok: boolean; status: number; summary?: string; fieldErrors?: Partial<Record<FieldKey, string>>; }

const props = withDefaults(defineProps<{
  initial?: Partial<SettingsState>;
  apiKeyPreview?: string;
  onSave?: (payload: SettingsState) => Promise<SaveResult>;
  onRevokeKey?: () => Promise<void>;
}>(), { apiKeyPreview: 'sk_live_••••94a2' });

const state = reactive<SettingsState>({
  workspaceName: props.initial?.workspaceName ?? 'Northwind Labs',
  billingEmail: props.initial?.billingEmail ?? 'billing@northwind.example',
  webhookUrl: props.initial?.webhookUrl ?? 'https://hooks.northwind.example/events',
});
const fieldErrors = reactive<Partial<Record<FieldKey, string>>>({});
const formError = ref<string | null>(null);
const statusMessage = ref('');
const saving = ref(false);
const revokeModalOpen = ref(false);
const revoking = ref(false);
const keyRevoked = ref(false);

const focusFirstInvalid = (errors: Partial<Record<FieldKey, string>>) => {
  const first = (['workspaceName', 'billingEmail', 'webhookUrl'] as const).find((k) => Boolean(errors[k]));
  if (first) nextTick(() => document.getElementById(`field-${first}`)?.focus());
};

const defaultSave = async (payload: SettingsState): Promise<SaveResult> => {
  await new Promise((r) => setTimeout(r, 120));
  if (payload.billingEmail.trim().toLowerCase() === 'taken@example.com') {
    return {
      ok: false, status: 422,
      summary: 'HTTP 422: Billing email is already assigned to another workspace. Other fields were preserved.',
      fieldErrors: { billingEmail: 'Enter an unused billing email address.' },
    };
  }
  return { ok: true, status: 200 };
};

const handleSubmit = async () => {
  formError.value = null;
  Object.assign(fieldErrors, { workspaceName: undefined, billingEmail: undefined, webhookUrl: undefined });
  if (!state.workspaceName.trim()) fieldErrors.workspaceName = 'Enter a workspace name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.billingEmail.trim())) fieldErrors.billingEmail = 'Enter a valid email address.';
  if (!/^https:\/\/.+/.test(state.webhookUrl.trim())) fieldErrors.webhookUrl = 'Webhook URL must begin with https://.';
  if (fieldErrors.workspaceName || fieldErrors.billingEmail || fieldErrors.webhookUrl) {
    formError.value = 'Fix the highlighted field below. Valid inputs were kept.';
    return focusFirstInvalid(fieldErrors);
  }
  saving.value = true;
  statusMessage.value = 'Saving workspace settings...';
  try {
    const res = await (props.onSave ?? defaultSave)({ ...state });
    if (!res.ok) {
      // Preserve reactive state on HTTP 422; never wipe valid user input.
      Object.assign(fieldErrors, res.fieldErrors);
      formError.value = res.summary ?? `HTTP ${res.status}: Could not save settings. Your inputs were preserved.`;
      statusMessage.value = '';
      return focusFirstInvalid(fieldErrors);
    }
    statusMessage.value = `Saved settings for ${state.workspaceName.trim()}.`;
  } finally { saving.value = false; }
};

const simulate422 = () => {
  if (!state.workspaceName.trim()) state.workspaceName = 'Northwind Labs';
  state.billingEmail = 'taken@example.com';
  void handleSubmit();
};

const confirmRevoke = async () => {
  revoking.value = true;
  try {
    await (props.onRevokeKey ? props.onRevokeKey() : new Promise((r) => setTimeout(r, 120)));
    keyRevoked.value = true;
    revokeModalOpen.value = false;
    statusMessage.value = `Revoked production key ${props.apiKeyPreview}. Active clients must rotate keys.`;
  } finally { revoking.value = false; }
};
</script>

<template>
  <UCard class="mx-auto max-w-lg">
    <template #header>
      <h1 class="text-lg font-semibold text-highlighted">Workspace settings</h1>
      <p class="mt-1 text-sm text-muted">Routine edits save inline; HTTP 422 preserves every valid field.</p>
    </template>

    <UAlert v-if="formError" color="error" variant="subtle" role="alert" title="Changes not saved" :description="formError" class="mb-4" />
    <p role="status" aria-live="polite" :class="statusMessage ? 'mb-4 text-sm font-medium text-emerald-800 dark:text-emerald-300' : 'sr-only'">{{ statusMessage }}</p>

    <UForm :state="state" class="space-y-4" @submit="handleSubmit">
      <UFormField label="Workspace name" name="workspaceName" hint="Shown on invoices" :error="fieldErrors.workspaceName" required>
        <UInput id="field-workspaceName" v-model="state.workspaceName" autocomplete="organization" class="w-full" :ui="{ base: 'min-h-11' }" />
      </UFormField>
      <UFormField label="Billing email" name="billingEmail" hint="Use taken@example.com for 422" :error="fieldErrors.billingEmail" required>
        <UInput id="field-billingEmail" v-model="state.billingEmail" type="email" autocomplete="email" class="w-full" :ui="{ base: 'min-h-11' }" />
      </UFormField>
      <UFormField label="Webhook endpoint" name="webhookUrl" hint="HTTPS URL" :error="fieldErrors.webhookUrl" required>
        <UInput id="field-webhookUrl" v-model="state.webhookUrl" type="url" class="w-full" :ui="{ base: 'min-h-11' }" />
      </UFormField>
      <div class="flex flex-wrap gap-3 pt-2">
        <UButton type="submit" color="primary" :loading="saving" class="min-h-11 min-w-11 px-5">Save settings</UButton>
        <UButton type="button" color="neutral" variant="outline" :disabled="saving" class="min-h-11 min-w-11" @click="simulate422">Simulate 422</UButton>
      </div>
    </UForm>

    <USeparator class="my-6" />

    <!-- Spatially separated destructive zone: irreversible write requires explicit modal confirmation -->
    <section aria-labelledby="danger-heading" class="rounded-lg border border-red-300 bg-red-50/70 p-4 dark:border-red-900 dark:bg-red-950/30">
      <h2 id="danger-heading" class="text-sm font-semibold text-red-900 dark:text-red-200">Danger zone</h2>
      <p class="mt-1 text-sm text-red-800 dark:text-red-300">Revoking <code>{{ apiKeyPreview }}</code> immediately stops API requests using this key.</p>
      <UButton type="button" color="error" variant="soft" :disabled="keyRevoked" class="mt-3 min-h-11 min-w-11" @click="revokeModalOpen = true">
        {{ keyRevoked ? 'Production key revoked' : 'Revoke production API key' }}
      </UButton>
    </section>

    <UModal v-model:open="revokeModalOpen" title="Revoke production API key?" description="Requests using this key will fail with HTTP 401 immediately. This cannot be undone.">
      <template #footer>
        <div class="flex flex-wrap justify-end gap-3">
          <UButton type="button" color="neutral" variant="outline" class="min-h-11 min-w-11" @click="revokeModalOpen = false">Cancel</UButton>
          <UButton type="button" color="error" :loading="revoking" class="min-h-11 min-w-11" @click="confirmRevoke">Revoke key permanently</UButton>
        </div>
      </template>
    </UModal>
  </UCard>
</template>
