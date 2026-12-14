import { useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  classifyChange,
  formatReward,
  formatSigned,
  humanize,
  statusOf,
  type ChangeKind,
} from "./summary";
import type { Episode, Message, Pair, Result, TraceStep } from "./types";

/** Literal text: never HTML, whitespace kept, long words wrapped. */
export function Prose({ text, className }: { text: string; className?: string }) {
  return <div className={cn("prose-text text-foreground", className)}>{text}</div>;
}

export function FileText({ text }: { text: string }) {
  return (
    <div className="max-h-[32rem] overflow-y-auto rounded-sm border bg-card px-4 py-3">
      <Prose text={text} />
    </div>
  );
}

export function StatusBadge({ result, className }: { result: Result; className?: string }) {
  const status = statusOf(result);
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-sans font-medium",
        status === "Solved" && "border-positive text-positive",
        status === "Truncated" && "border-caution text-caution",
        status === "Not solved" && "border-destructive text-destructive",
        className,
      )}
    >
      {status}
    </Badge>
  );
}

export function Outcome({ result }: { result: Result }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <StatusBadge result={result} />
      <span className="tabular-nums text-muted-foreground">
        Reward <span className="text-foreground">{formatReward(result.reward)}</span>
      </span>
    </div>
  );
}

export function Disclosure({
  title,
  defaultOpen = false,
  children,
}: {
  title: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="flex w-full items-center gap-1.5 rounded-sm py-1.5 text-left text-sm font-medium text-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        <ChevronRight
          aria-hidden
          className={cn("size-4 shrink-0 transition-transform", open && "rotate-90")}
        />
        <span className="min-w-0">{title}</span>
      </CollapsibleTrigger>
      <CollapsibleContent className="pt-2 pb-3">{children}</CollapsibleContent>
    </Collapsible>
  );
}

export function PathSelect({
  label,
  paths,
  value,
  onChange,
}: {
  label: string;
  paths: { path: string; note?: string }[];
  value: string;
  onChange: (path: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="w-full min-w-0 font-mono text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="max-w-[calc(100vw-2rem)]">
        {paths.map((p) => (
          <SelectItem key={p.path} value={p.path} className="font-mono text-xs">
            <span className="break-all">
              {p.path}
              {p.note ? ` (${p.note})` : ""}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function MessageBlock({ message, opening }: { message: Message; opening?: boolean }) {
  return (
    <article
      className={cn("rounded-lg", message.model ? "py-1" : "border bg-secondary/60 px-4 py-3")}
    >
      <header className="mb-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm">
        <span className="font-semibold">{message.name}</span>
        <span className="text-muted-foreground">
          {message.model ? "AI writer" : "Author"}
          {opening ? " · Opening" : ""}
        </span>
        {message.privateTo.length > 0 && (
          <span className="text-muted-foreground">Private to: {message.privateTo.join(", ")}</span>
        )}
      </header>
      <Prose text={message.text} />
    </article>
  );
}

export function Conversation({ episode, truncated }: { episode: Episode; truncated: boolean }) {
  const hasModel = episode.messages.some((m) => m.model);
  return (
    <div>
      {episode.messages.map((m, i) => (
        <MessageBlock key={i} message={m} />
      ))}
      {!hasModel && (
        <p className="border-t py-3 text-sm text-muted-foreground first:border-t-0">
          No visible model reply.
        </p>
      )}
      {truncated && (
        <p className="border-t border-dashed border-caution py-3 text-sm font-medium text-caution">
          Cut off here: this run was truncated before it finished.
        </p>
      )}
    </div>
  );
}

/** Title built only from what the trace and the run recorded. */
export function traceTitle(trace: TraceStep[], episode: Episode): string {
  const counts = new Map<string, number>();
  for (const step of trace) counts.set(step.tool, (counts.get(step.tool) ?? 0) + 1);
  const parts = [...counts].map(([tool, n]) => `${n} ${tool} call${n === 1 ? "" : "s"}`);
  if (episode.changes.length === 0) parts.push("no edit");
  return parts.join(", ");
}

export function Trace({ trace, episode }: { trace: TraceStep[]; episode: Episode }) {
  return (
    <div className="mt-4 border-t pt-2">
      <Disclosure title={traceTitle(trace, episode)}>
        <ol className="space-y-2">
          {trace.map((step) => (
            <li key={step.index} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2 text-sm">
              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                {step.index}
              </span>
              <div className="min-w-0">
                <span className="font-mono text-xs">{step.tool}</span>
                {step.pattern !== null && (
                  <span className="path-text ml-2 text-muted-foreground">{step.pattern}</span>
                )}
                {step.excerpt !== null && (
                  <div className="mt-1 border-l-2 pl-3">
                    <div className="text-xs text-muted-foreground">Reasoning excerpt</div>
                    <Prose text={step.excerpt} className="text-[15px]" />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </Disclosure>
    </div>
  );
}

const CHANGE_LABEL: Record<ChangeKind, string> = {
  new: "New",
  modified: "Modified",
  deleted: "Deleted",
};

export function ChangeBadge({ kind }: { kind: ChangeKind }) {
  return (
    <Badge variant="outline" className="font-sans">
      {CHANGE_LABEL[kind]}
    </Badge>
  );
}

export function ChangedFiles({ episode, pair }: { episode: Episode; pair: Pair }) {
  const [selected, setSelected] = useState(episode.changes[0]?.path ?? "");
  const [showOriginal, setShowOriginal] = useState(false);
  if (episode.changes.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No changed files were recorded for this run. See the Conversation tab for what it wrote.
      </p>
    );
  }
  const change = episode.changes.find((c) => c.path === selected) ?? episode.changes[0];
  if (!change) return null;
  const original = pair.files.find((f) => f.path === change.path)?.text;
  const kind = classifyChange(original, change.text);
  const viewingOriginal = kind === "deleted" || (kind === "modified" && showOriginal);
  return (
    <div className="space-y-3">
      <PathSelect
        label="Changed file"
        paths={episode.changes.map((c) => ({
          path: c.path,
          note: CHANGE_LABEL[
            classifyChange(pair.files.find((f) => f.path === c.path)?.text, c.text)
          ].toLowerCase(),
        }))}
        value={change.path}
        onChange={(p) => {
          setSelected(p);
          setShowOriginal(false);
        }}
      />
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <ChangeBadge kind={kind} />
        <span className="text-muted-foreground">
          {kind === "deleted"
            ? "Showing the original text; the run deleted this file."
            : viewingOriginal
              ? "Showing the original text."
              : "Showing the final text."}
        </span>
        {kind === "modified" && (
          <Button
            variant="outline"
            size="sm"
            aria-pressed={showOriginal}
            onClick={() => setShowOriginal((v) => !v)}
          >
            {showOriginal ? "Show final" : "Original"}
          </Button>
        )}
      </div>
      {viewingOriginal ? (
        original !== undefined ? (
          <FileText text={original} />
        ) : (
          <p className="text-sm text-muted-foreground">
            The original text is not among this task's starting files.
          </p>
        )
      ) : (
        <FileText text={change.text ?? ""} />
      )}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-t py-1.5 text-sm first:border-t-0">
      <dt className="min-w-0 text-muted-foreground">{label}</dt>
      <dd className="shrink-0 tabular-nums">{value}</dd>
    </div>
  );
}

export function Scores({ episode }: { episode: Episode }) {
  return (
    <div className="space-y-5">
      <section>
        <h4 className="mb-1 text-sm font-semibold">Checks</h4>
        {episode.checks.length === 0 ? (
          <p className="text-sm text-muted-foreground">No checks recorded.</p>
        ) : (
          <dl>
            {episode.checks.map((c, i) => (
              <div
                key={i}
                className="flex items-baseline justify-between gap-3 border-t py-1.5 text-sm first:border-t-0"
              >
                <dt className="min-w-0">{humanize(c.name)}</dt>
                <dd
                  className={cn(
                    "shrink-0 font-medium",
                    c.pass ? "text-positive" : "text-destructive",
                  )}
                >
                  {c.pass ? "Pass" : "Fail"}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </section>
      <section>
        <h4 className="mb-1 text-sm font-semibold">Reward contributions</h4>
        {episode.terms.length === 0 ? (
          <p className="text-sm text-muted-foreground">No contributions recorded.</p>
        ) : (
          <dl>
            {episode.terms.map((t, i) => (
              <Fact key={i} label={humanize(t.name)} value={formatSigned(t.value)} />
            ))}
          </dl>
        )}
      </section>
      <section>
        <h4 className="mb-1 text-sm font-semibold">Run</h4>
        <dl>
          <Fact label="Tool calls" value={String(episode.toolCalls)} />
          <Fact label="Length cutoffs" value={String(episode.lengthCutoffs)} />
          <Fact
            label="MELD logit (lower reads more human)"
            value={episode.meldLogit === null ? "not recorded" : episode.meldLogit.toFixed(3)}
          />
        </dl>
      </section>
    </div>
  );
}

export function ScoresNote() {
  return (
    <div className="mt-6 space-y-2 border-t pt-4 text-sm text-muted-foreground">
      <p>
        Solved requires clean completion, the required output, only allowed writes and the
        deterministic checks, including the build gate where applicable. No judge decides solved.
        Reward starts at 1 if solved, else 0. Loop penalties can push an unsolved run below 0. The
        14 unsolved base episodes skipped judge regrading.
      </p>
      <p>
        A length cutoff means a turn hit its limit; a run can still finish. The checkpoint-5 run
        stops at the fourth length cutoff; the Dec 10 baseline used a different limit. One model
        call can invoke several tools.
      </p>
      <p>
        DeepSeek-V4.1-Flash grades canon (−0.7) and request met (−0.3); GLM-5.2 grades delivery
        (−0.6) and clarity (−0.25); MELD costs up to 0.20. Conduct is logged only. The contributions
        above are the recorded terms, not weights reapplied here. "Not recorded" is not zero, and a
        zero contribution doesn't prove a judge passed.
      </p>
    </div>
  );
}
