/**
 * lawofux Example — Irreversible Workspace Deletion AlertDialog (React + TypeScript + Base UI)
 * Stack: @base-ui/react/alert-dialog (https://base-ui.com/react/components/alert-dialog) + W3C APG AlertDialog
 *
 * Before: instant destructive click with toast-only failure, default focus on Delete, vague "OK" copy, 32px buttons.
 * Principles: Flow vs. Safety (non-destructive default focus on Cancel + explicit impact statement), Error Recovery
 * (persistent inline alert on API failure, no silent dismissal), Fitts's Law (>=44x44px / min-h-11), WCAG 2.2 AA.
 */
import * as React from 'react';
import { AlertDialog } from '@base-ui/react/alert-dialog';

export interface WorkspaceSummary {
  id: string;
  name: string;
  memberCount: number;
  activeKeyCount: number;
}

export interface WorkspaceDeleteDialogProps {
  workspace: WorkspaceSummary;
  onDeleteWorkspace: (workspaceId: string) => Promise<void>;
  onDeleted?: (workspaceId: string) => void;
}

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700';

export function WorkspaceDeleteDialog({ workspace, onDeleteWorkspace, onDeleted }: WorkspaceDeleteDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const cancelButtonRef = React.useRef<HTMLButtonElement | null>(null);

  function handleOpenChange(nextOpen: boolean) {
    // Prevent accidental dismissal while deletion is in flight.
    if (isDeleting && !nextOpen) return;
    setOpen(nextOpen);
    if (!nextOpen) setDeleteError(null);
  }

  async function handleConfirmDelete() {
    setDeleteError(null);
    setIsDeleting(true);
    try {
      await onDeleteWorkspace(workspace.id);
      setOpen(false);
      onDeleted?.(workspace.id);
    } catch (err) {
      const message =
        err instanceof Error && err.message.trim()
          ? err.message
          : 'Could not delete workspace. Verify your permissions and try again.';
      // Keep the dialog open so the error is never lost or silently dismissed.
      setDeleteError(message);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section aria-labelledby="danger-zone-heading" className="mx-auto max-w-lg rounded-xl border border-red-300 bg-white p-6">
      <h2 id="danger-zone-heading" className="text-lg font-semibold text-slate-900">Danger zone</h2>
      <p className="mt-1 text-sm text-slate-600">
        Deleting <strong>{workspace.name}</strong> permanently removes all workspace data and access keys.
      </p>

      <AlertDialog.Root open={open} onOpenChange={handleOpenChange}>
        <AlertDialog.Trigger
          type="button"
          className={`mt-4 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border-2 border-red-700 bg-red-50 px-4 text-sm font-semibold text-red-900 hover:bg-red-100 ${focusRing}`}
        >
          Delete workspace...
        </AlertDialog.Trigger>

        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="fixed inset-0 bg-slate-900/60 transition-opacity motion-reduce:transition-none" />
          <AlertDialog.Viewport className="fixed inset-0 flex items-center justify-center p-4">
            <AlertDialog.Popup
              initialFocus={cancelButtonRef}
              className="w-full max-w-md rounded-xl border border-slate-300 bg-white p-6 text-slate-900 shadow-xl"
            >
              <AlertDialog.Title className="text-lg font-semibold text-slate-900">
                Delete workspace &ldquo;{workspace.name}&rdquo;?
              </AlertDialog.Title>

              <AlertDialog.Description className="mt-2 text-sm leading-relaxed text-slate-700">
                This action cannot be undone. It permanently deletes {workspace.name}, disconnects{' '}
                {workspace.memberCount} members, and revokes {workspace.activeKeyCount} active API keys.
              </AlertDialog.Description>

              {deleteError && (
                <div role="alert" className="mt-4 rounded-lg border-2 border-red-700 bg-red-50 p-3 text-sm font-medium text-red-900">
                  <p className="font-semibold">Deletion failed</p>
                  <p className="mt-1">{deleteError}</p>
                </div>
              )}

              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <AlertDialog.Close
                  ref={cancelButtonRef}
                  disabled={isDeleting}
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-500 bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-100 disabled:opacity-60 ${focusRing}`}
                >
                  Cancel
                </AlertDialog.Close>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60 ${focusRing}`}
                >
                  {isDeleting ? 'Deleting workspace...' : 'Delete workspace'}
                </button>
              </div>
            </AlertDialog.Popup>
          </AlertDialog.Viewport>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </section>
  );
}
