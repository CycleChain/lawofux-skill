<!--
  lawofux Example — Account Validation & Safe Deletion ConfirmDialog (Vue 3 + TypeScript + PrimeVue 4)
  Stack: PrimeVue 4 (https://primevue.dev/confirmdialog/) + GOV.UK Error Summary pattern
  Before: Toast-only 422 errors vanishing before read, input values reset on failure, default focus on Delete, 32px targets.
  Principles: Working Memory (preserve inputs on 422), Error Recovery (persistent <Message severity="error" role="alert">),
  Flow vs. Safety (ConfirmDialog defaultFocus="reject" + explicit impact statement), Fitts's Law (>=44x44px / min-h-11), WCAG 2.2 AA.
-->
<script setup lang="ts">
import { nextTick, reactive, ref } from 'vue';
import Button from 'primevue/button';
import ConfirmDialog from 'primevue/confirmdialog';
import InputText from 'primevue/inputtext';
import Message from 'primevue/message';
import { useConfirm } from 'primevue/useconfirm';

export interface AccountForm { accountName: string; contactEmail: string; }
type FieldKey = keyof AccountForm;
export interface SaveResponse { ok: boolean; status: number; fieldErrors?: Partial<Record<FieldKey, string>>; }

const props = withDefaults(defineProps<{
  initial?: Partial<AccountForm>;
  onSaveAccount?: (values: AccountForm) => Promise<SaveResponse>;
  onDeleteAccount?: () => Promise<void>;
}>(), { initial: () => ({ accountName: 'Acme Ops', contactEmail: 'ops@acme.example' }) });

const confirm = useConfirm();
const form = reactive<AccountForm>({
  accountName: props.initial?.accountName ?? 'Acme Ops',
  contactEmail: props.initial?.contactEmail ?? 'ops@acme.example',
});
const fieldErrors = reactive<Partial<Record<FieldKey, string>>>({});
const isSaving = ref(false);
const isDeleting = ref(false);
const statusNotice = ref('');
const deleteError = ref('');

const FIELD_ORDER: readonly FieldKey[] = ['accountName', 'contactEmail'];
const FIELD_IDS: Record<FieldKey, string> = { accountName: 'pv-account-name', contactEmail: 'pv-contact-email' };

const focusField = (field: FieldKey) => document.getElementById(FIELD_IDS[field])?.focus();
const clearFieldError = (field: FieldKey) => { delete fieldErrors[field]; };
const activeErrors = (): Array<[FieldKey, string]> =>
  FIELD_ORDER.flatMap((k) => (fieldErrors[k] ? [[k, fieldErrors[k] as string]] : []));

async function handleSave() {
  statusNotice.value = '';
  for (const key of FIELD_ORDER) delete fieldErrors[key];

  if (!form.accountName.trim()) fieldErrors.accountName = 'Enter an account name';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
    fieldErrors.contactEmail = 'Enter a valid contact email address';
  }
  if (activeErrors().length > 0) { await nextTick(); focusField(activeErrors()[0][0]); return; }

  isSaving.value = true;
  try {
    const res = props.onSaveAccount ? await props.onSaveAccount({ ...form }) : { ok: true, status: 200 };
    if (!res.ok) {
      // Preserve entered form values on HTTP 422 and keep a persistent inline error summary.
      Object.assign(fieldErrors, res.fieldErrors ?? {
        contactEmail: `Save failed (HTTP ${res.status}). Check your entries and retry.`,
      });
      await nextTick();
      const first = activeErrors()[0]?.[0];
      if (first) focusField(first);
      return;
    }
    statusNotice.value = 'Account details saved.';
  } finally {
    isSaving.value = false;
  }
}

function requestAccountDelete() {
  deleteError.value = '';
  confirm.require({
    group: 'account-delete',
    header: `Delete account "${form.accountName || 'this account'}"?`,
    message: 'This action cannot be undone. All billing history, webhooks, and API credentials will be permanently removed.',
    defaultFocus: 'reject',
    rejectProps: { label: 'Cancel', severity: 'secondary', variant: 'outlined', class: 'min-h-11 min-w-11' },
    acceptProps: { label: 'Delete account', severity: 'danger', class: 'min-h-11 min-w-11' },
    accept: async () => {
      isDeleting.value = true;
      try {
        await props.onDeleteAccount?.();
        statusNotice.value = 'Account permanently deleted.';
      } catch (err) {
        deleteError.value = err instanceof Error && err.message ? err.message : 'Could not delete account. Please retry.';
      } finally {
        isDeleting.value = false;
      }
    },
  });
}
</script>

<template>
  <section aria-labelledby="account-heading" class="mx-auto max-w-lg rounded-xl border border-slate-300 bg-white p-6">
    <ConfirmDialog group="account-delete" />
    <h1 id="account-heading" class="text-xl font-semibold text-slate-900">Account settings</h1>

    <!-- Persistent error summary (never Toast-only for blocking failures) -->
    <Message v-if="activeErrors().length > 0" severity="error" role="alert" class="mt-4">
      <div class="flex flex-col gap-1">
        <strong class="text-sm font-semibold">There is a problem</strong>
        <ul class="m-0 list-disc pl-5 text-sm">
          <li v-for="[field, message] in activeErrors()" :key="field">
            <a :href="`#${FIELD_IDS[field]}`" class="inline-flex min-h-11 items-center underline" @click.prevent="focusField(field)">{{ message }}</a>
          </li>
        </ul>
      </div>
    </Message>

    <Message v-if="deleteError" severity="error" role="alert" class="mt-4">{{ deleteError }}</Message>
    <Message v-if="statusNotice" severity="success" role="status" aria-live="polite" class="mt-4">{{ statusNotice }}</Message>

    <form class="mt-4 flex flex-col gap-4" novalidate @submit.prevent="handleSave">
      <div class="flex flex-col gap-1">
        <label :for="FIELD_IDS.accountName" class="text-sm font-medium text-slate-900">Account name</label>
        <InputText :id="FIELD_IDS.accountName" v-model="form.accountName" autocomplete="organization" class="min-h-11 w-full" :invalid="Boolean(fieldErrors.accountName)" @input="clearFieldError('accountName')" />
        <Message v-if="fieldErrors.accountName" severity="error" size="small" variant="simple">{{ fieldErrors.accountName }}</Message>
      </div>

      <div class="flex flex-col gap-1">
        <label :for="FIELD_IDS.contactEmail" class="text-sm font-medium text-slate-900">Contact email</label>
        <InputText :id="FIELD_IDS.contactEmail" v-model="form.contactEmail" type="email" autocomplete="email" class="min-h-11 w-full" :invalid="Boolean(fieldErrors.contactEmail)" @input="clearFieldError('contactEmail')" />
        <Message v-if="fieldErrors.contactEmail" severity="error" size="small" variant="simple">{{ fieldErrors.contactEmail }}</Message>
      </div>

      <div class="mt-2 flex flex-wrap items-center justify-between gap-3">
        <Button type="submit" label="Save changes" :loading="isSaving" class="min-h-11 min-w-11" />
        <Button type="button" label="Delete account..." severity="danger" variant="outlined" :disabled="isDeleting" class="min-h-11 min-w-11" @click="requestAccountDelete" />
      </div>
    </form>
  </section>
</template>
