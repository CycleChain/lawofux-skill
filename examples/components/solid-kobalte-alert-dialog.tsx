/**
 * lawofux Example — Irreversible Production Database Wipe Dialog (SolidJS + Kobalte)
 * Stack: SolidJS + @kobalte/core/alert-dialog + @kobalte/core/text-field
 * Docs: https://kobalte.dev/docs/core/components/alert-dialog
 *
 * Before: instant wipe beside Cancel, cleared input on typo, toast-only errors, custom div modal
 * missing focus trap, Esc close, and trigger focus return.
 * Principles: W3C APG AlertDialog (focus trap, Esc return, title/description wiring), Working Memory
 * (typed confirmation only for irreversible wipe; preserve input on error), Fitts's Law (min-h-11).
 */
import { createSignal, Show } from "solid-js";
import { AlertDialog } from "@kobalte/core/alert-dialog";
import { TextField } from "@kobalte/core/text-field";

export interface WipeDatabaseDialogProps {
  databaseName: string;
  affectedRecords: number;
  onConfirmWipe: (databaseName: string) => Promise<void>;
}

export function WipeDatabaseDialog(props: WipeDatabaseDialogProps) {
  const [open, setOpen] = createSignal(false);
  const [typedName, setTypedName] = createSignal("");
  const [wiping, setWiping] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [statusNote, setStatusNote] = createSignal<string | null>(null);
  let inputRef: HTMLInputElement | undefined;

  const isExactMatch = () => typedName().trim() === props.databaseName;

  const handleOpenChange = (nextOpen: boolean) => {
    if (wiping()) return; // Block Esc/overlay dismissal while destructive wipe is in flight.
    setOpen(nextOpen);
    if (!nextOpen) { setTypedName(""); setError(null); }
  };

  const handleInputChange = (value: string) => {
    setTypedName(value);
    if (error() && value.trim() === props.databaseName) setError(null);
  };

  const handleWipeSubmit = async (event: SubmitEvent) => {
    event.preventDefault();
    if (wiping()) return;
    if (!isExactMatch()) {
      // Working Memory: preserve typedName verbatim so user edits typo instead of retyping.
      setError(`Expected "${props.databaseName}". Review your spelling and try again.`);
      inputRef?.focus();
      return;
    }

    setError(null);
    setWiping(true);
    try {
      await props.onConfirmWipe(props.databaseName);
      setOpen(false);
      setTypedName("");
      setStatusNote(`Wiped production database "${props.databaseName}".`);
    } catch (err) {
      const detail = err instanceof Error ? err.message : "Database wipe request failed.";
      setError(`${detail} Your typed input was preserved — retry or cancel safely.`);
      inputRef?.focus();
    } finally {
      setWiping(false);
    }
  };

  return (
    <section class="rounded-lg border border-red-300 bg-red-50/40 p-5" aria-labelledby="danger-zone-heading">
      <h2 id="danger-zone-heading" class="text-base font-semibold text-red-900">Danger Zone</h2>
      <p class="mt-1 text-sm text-neutral-700">
        Permanently delete <strong>{props.databaseName}</strong> ({props.affectedRecords.toLocaleString()} records).
        No automated undo exists after deletion.
      </p>

      <Show when={statusNote()}>
        {(note) => (
          <p role="status" class="mt-3 rounded border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-800">
            {note()}
          </p>
        )}
      </Show>

      <AlertDialog open={open()} onOpenChange={handleOpenChange}>
        <AlertDialog.Trigger class="mt-4 inline-flex min-h-11 items-center rounded-md border border-red-700 bg-white px-4 text-sm font-medium text-red-800 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700">
          Wipe production database...
        </AlertDialog.Trigger>

        <AlertDialog.Portal>
          <AlertDialog.Overlay class="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px]" />
          <div class="fixed inset-0 z-50 flex items-center justify-center p-4">
            <AlertDialog.Content class="w-full max-w-md rounded-xl border border-neutral-200 bg-white p-6 shadow-xl focus:outline-none">
              <AlertDialog.Title class="text-lg font-semibold text-neutral-900">
                Wipe "{props.databaseName}" permanently?
              </AlertDialog.Title>
              <AlertDialog.Description class="mt-2 text-sm text-neutral-700">
                Irreversibly destroys {props.affectedRecords.toLocaleString()} production records and drops active connections.
              </AlertDialog.Description>

              <form onSubmit={handleWipeSubmit} class="mt-4 space-y-4" novalidate>
                <TextField value={typedName()} onChange={handleInputChange} validationState={error() ? "invalid" : "valid"} disabled={wiping()}>
                  <TextField.Label class="block text-sm font-medium text-neutral-900">
                    Type <code class="rounded bg-neutral-100 px-1.5 py-0.5 font-mono">{props.databaseName}</code> to confirm
                  </TextField.Label>
                  <TextField.Input
                    ref={inputRef} autocomplete="off" spellcheck={false}
                    class="mt-1.5 block min-h-11 w-full rounded-md border border-neutral-400 px-3 text-sm text-neutral-900 focus-visible:outline-2 focus-visible:outline-blue-700 data-[invalid]:border-red-700"
                  />
                  {/* Persistent role="alert" keeps validation & server errors visible without clearing input. */}
                  <TextField.ErrorMessage role="alert" class="mt-2 rounded-md border border-red-300 bg-red-50 p-2.5 text-sm font-medium text-red-900">
                    {error()}
                  </TextField.ErrorMessage>
                </TextField>

                <div class="flex flex-wrap items-center justify-between gap-4 pt-2">
                  {/* Non-destructive CloseButton shares Esc focus return to AlertDialog.Trigger. */}
                  <AlertDialog.CloseButton
                    type="button" disabled={wiping()}
                    class="inline-flex min-h-11 items-center rounded-md border border-neutral-400 bg-white px-4 text-sm font-medium text-neutral-900 hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                  >
                    Cancel
                  </AlertDialog.CloseButton>
                  <button
                    type="submit" disabled={wiping()} aria-busy={wiping()}
                    class="inline-flex min-h-11 items-center rounded-md bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
                  >
                    {wiping() ? "Wiping database..." : "Wipe Permanently"}
                  </button>
                </div>
              </form>
            </AlertDialog.Content>
          </div>
        </AlertDialog.Portal>
      </AlertDialog>
    </section>
  );
}
