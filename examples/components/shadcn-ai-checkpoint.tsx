/**
 * lawofux Example — Agentic 4-State Checkpoint Card (React + TypeScript + shadcn/ui tokens)
 *
 * Before: Enter auto-executes external writes, shows opaque "Working...", omits provenance, pushes sycophantic upsells.
 * Principles & Research:
 * - Scoping before writes & autonomy bounds (Wang et al., 2026)
 * - Proportionate cognitive forcing: exceptions start unchecked & expanded (Buçinca et al., CSCW 2021)
 * - Low-cost verification via source provenance + retrieved/proposed diff (Vasconcelos et al., CSCW 2023)
 * - Honest step counter & accessible Stop control in aria-live="polite" (Amershi et al., CHI 2019)
 * - Explicit outcomes, undo recovery & neutral follow-ups (Shi et al., CHI 2026)
 *
 * Portability: standalone React-only import using shadcn semantic Tailwind classes (`bg-card`, `text-card-foreground`,
 * `ring-ring`, `min-h-11`); in a shadcn/ui app map controls 1:1 to `@/components/ui/{card,button,checkbox,badge,alert-dialog}` (`extensions/shadcn.md`).
 */
import * as React from 'react';

export interface ProposedAction {
  id: string;
  title: string;
  sourceLabel: string;
  sourceUrl: string;
  currentValue: string;
  proposedChange: string;
  risk: 'routine' | 'exception';
  exceptionReason?: string;
}

export interface AgentCheckpointCardProps {
  scopeSummary: string;
  items: ProposedAction[];
  onExecuteItem: (item: ProposedAction, signal: AbortSignal) => Promise<void>;
  onUndo?: (executedIds: string[]) => Promise<void>;
  onFollowUp?: (intent: 'inspect-skipped' | 'export-log') => void;
  onCancel?: () => void;
}

type Phase = 'scoping' | 'checkpoint' | 'executing' | 'done';

const btn = 'inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-4 text-sm font-medium ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50';

export function AgentCheckpointCard({ scopeSummary, items, onExecuteItem, onUndo, onFollowUp, onCancel }: AgentCheckpointCardProps) {
  const [phase, setPhase] = React.useState<Phase>('scoping');
  const [selected, setSelected] = React.useState<Set<string>>(() => new Set(items.filter((i) => i.risk === 'routine').map((i) => i.id)));
  const [expanded, setExpanded] = React.useState<Set<string>>(() => new Set(items.filter((i) => i.risk === 'exception').map((i) => i.id)));
  const [step, setStep] = React.useState({ current: 0, total: 0, label: '' });
  const [outcome, setOutcome] = React.useState<{ executed: string[]; halted: number; failed: string[] }>({ executed: [], halted: 0, failed: [] });
  const [undone, setUndone] = React.useState(false);
  const abortRef = React.useRef<AbortController | null>(null);

  const approved = items.filter((i) => selected.has(i.id));
  const exceptionCount = items.filter((i) => i.risk === 'exception').length;
  const stop = React.useCallback(() => abortRef.current?.abort(), []);
  React.useEffect(() => {
    if (phase !== 'executing') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') stop(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, stop]);
  const toggle = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, id: string) =>
    setter((prev) => { const next = new Set(prev); next.has(id) ? next.delete(id) : next.add(id); return next; });
  async function runApproved() {
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase('executing');
    setUndone(false);
    const executed: string[] = [];
    const failed: string[] = [];
    for (let i = 0; i < approved.length; i++) {
      if (controller.signal.aborted) break;
      const item = approved[i];
      setStep({ current: i + 1, total: approved.length, label: item.title });
      try { await onExecuteItem(item, controller.signal); executed.push(item.id); }
      catch { if (controller.signal.aborted) break; failed.push(item.title); }
    }
    setOutcome({ executed, halted: Math.max(0, approved.length - executed.length - failed.length), failed });
    setPhase('done');
  }

  return (
    <section aria-label="Agent action checkpoint" className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">State: {phase} · Read-only until approved</p>
          <h2 className="text-base font-semibold">{scopeSummary}</h2>
        </div>
        <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
          {items.length} proposed · {exceptionCount} exceptions
        </span>
      </header>

      {phase === 'scoping' && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Dry-run preview only—no external writes have occurred. Routine actions start checked; flagged exceptions require explicit selection.
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => setPhase('checkpoint')} className={`${btn} bg-primary text-primary-foreground`}>Review {items.length} proposed actions</button>
            {onCancel && <button type="button" onClick={onCancel} className={`${btn} border border-border bg-secondary text-secondary-foreground`}>Cancel draft</button>}
          </div>
        </div>
      )}

      {phase === 'checkpoint' && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Autonomy scope: {approved.length} of {items.length} approved. Unchecked items remain untouched.</p>
          <ul className="space-y-2.5">
            {items.map((item) => {
              const isException = item.risk === 'exception';
              const isOpen = expanded.has(item.id);
              return (
                <li key={item.id} className={`rounded-lg border p-3 ${isException ? 'border-destructive/50 bg-destructive/5' : 'border-border bg-muted/30'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
                      <input type="checkbox" checked={selected.has(item.id)} onChange={() => toggle(setSelected, item.id)} className="h-5 w-5 rounded border-border" />
                      <span>{item.title}</span>
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      {isException && <span className="rounded bg-destructive px-2 py-0.5 text-xs font-medium text-destructive-foreground">Exception · unchecked</span>}
                      <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded border border-border bg-background px-2.5 text-xs font-medium underline underline-offset-2">
                        Source: {item.sourceLabel}
                      </a>
                      <button type="button" aria-expanded={isOpen} onClick={() => toggle(setExpanded, item.id)} className={`${btn} border border-border bg-background px-3 text-xs`}>
                        {isOpen ? 'Hide diff' : 'Inspect diff'}
                      </button>
                    </div>
                  </div>
                  {isOpen && (
                    <dl className="mt-2 grid gap-1 border-t border-border pt-2 text-xs text-muted-foreground">
                      {item.exceptionReason && <p className="font-medium text-destructive">Check required: {item.exceptionReason}</p>}
                      <div><dt className="inline font-medium text-foreground">Retrieved: </dt><dd className="inline">{item.currentValue}</dd></div>
                      <div><dt className="inline font-medium text-foreground">Proposed: </dt><dd className="inline">{item.proposedChange}</dd></div>
                    </dl>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap gap-3">
            <button type="button" disabled={approved.length === 0} onClick={runApproved} className={`${btn} bg-primary text-primary-foreground`}>Approve &amp; Run ({approved.length})</button>
            <button type="button" onClick={() => (onCancel ? onCancel() : setPhase('scoping'))} className={`${btn} border border-border bg-secondary text-secondary-foreground`}>Cancel draft</button>
          </div>
        </div>
      )}

      {phase === 'executing' && (
        <div className="space-y-4" role="status" aria-live="polite" aria-atomic="true">
          <p className="text-sm font-medium">Step {step.current} of {step.total}: {step.label}</p>
          <p className="text-xs text-muted-foreground">Press Escape or select Stop remaining to halt queued actions.</p>
          <button type="button" onClick={stop} className={`${btn} bg-destructive text-destructive-foreground`}>Stop remaining</button>
        </div>
      )}

      {phase === 'done' && (
        <div className="space-y-4" aria-live="polite">
          <p className="text-sm font-medium">
            Completed: {outcome.executed.length} executed, {outcome.halted} halted, {outcome.failed.length} failed.{undone && ' Executed actions voided.'}
          </p>
          {outcome.failed.length > 0 && <p className="text-xs text-destructive">Failed: {outcome.failed.join(', ')}</p>}
          <div className="flex flex-wrap gap-3">
            {onUndo && outcome.executed.length > 0 && (
              <button type="button" disabled={undone} onClick={async () => { await onUndo(outcome.executed); setUndone(true); }} className={`${btn} border border-border bg-secondary text-secondary-foreground`}>
                {undone ? 'Batch voided' : `Undo ${outcome.executed.length} executed`}
              </button>
            )}
            {onFollowUp && (
              <>
                <button type="button" onClick={() => onFollowUp('inspect-skipped')} className={`${btn} border border-border bg-background`}>Inspect skipped ({items.length - outcome.executed.length})</button>
                <button type="button" onClick={() => onFollowUp('export-log')} className={`${btn} border border-border bg-background`}>Export audit log</button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
