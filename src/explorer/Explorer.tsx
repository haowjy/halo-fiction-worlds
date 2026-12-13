import { useEffect, useMemo, useState } from "react";
import { ChevronRight, ListTree } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useHashSlug, useIndex } from "./data";
import { Disclosure } from "./parts";
import {
  formatReward,
  groupByWorld,
  humanize,
  percent,
  statusOf,
  summarize,
  type Row,
} from "./summary";
import { TaskView } from "./TaskView";
import { DEFAULT_SLUG, type Mode, type Task } from "./types";

const LINKS = [
  { label: "Writeup", href: "https://huggingface.co/spaces/haowjy/writing-assistant-halo-writeup" },
  { label: "Data", href: "https://huggingface.co/datasets/haowjy/writing-assistant-halo-dataset" },
  { label: "Adapter", href: "https://huggingface.co/haowjy/inkling-2-mini-writing-assistant-lora" },
  { label: "Reproduce", href: "https://github.com/haowjy/halo/tree/writing-assistant/stage2-cp" },
];

const SHORTCUTS = [
  { label: "Read a scene", slug: "devtavern6-001--proposed-2" },
  { label: "Build from notes", slug: "dev4-001--build_world" },
  { label: "45 searches, no edit", slug: "dev4-000--proposed-3" },
];

function Header() {
  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-2.5 lg:px-6">
        <h1 className="text-sm font-semibold">Fiction workspace · Inkling-2-Mini / Halo</h1>
        <nav aria-label="Project links" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {LINKS.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="text-link">
              {l.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

function StatusLine({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="status" className="py-6 text-sm">
      <p className="text-muted-foreground">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-3" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

function mean(v: number | null) {
  return v === null ? "n/a" : formatReward(v);
}

function ResultsTable({ rows }: { rows: Row[] }) {
  return (
    <div className="overflow-x-auto">
      <Table className="tabular-nums">
        <TableHeader>
          <TableRow>
            <TableHead>Tasks</TableHead>
            <TableHead className="text-right">Hosted solved</TableHead>
            <TableHead className="text-right">Hosted truncated</TableHead>
            <TableHead className="text-right">Hosted mean reward</TableHead>
            <TableHead className="text-right">Halo solved</TableHead>
            <TableHead className="text-right">Halo truncated</TableHead>
            <TableHead className="text-right">Halo mean reward</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.label}>
              <TableCell className="font-medium">{r.label}</TableCell>
              <TableCell className="text-right">
                {r.base.solved}/{r.n}
              </TableCell>
              <TableCell className="text-right">{r.base.truncated}</TableCell>
              <TableCell className="text-right">{mean(r.base.meanReward)}</TableCell>
              <TableCell className="text-right">
                {r.trained.solved}/{r.n}
              </TableCell>
              <TableCell className="text-right">{r.trained.truncated}</TableCell>
              <TableCell className="text-right">{mean(r.trained.meanReward)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function Summary({ tasks }: { tasks: Task[] }) {
  const s = useMemo(() => summarize(tasks), [tasks]);
  const side = (name: string, r: Row["base"]) =>
    `${name} ${r.solved} solved (${percent(r.solved, s.all.n)}), ${r.truncated} cut off`;
  return (
    <section aria-label="All-task summary" className="border-b py-3">
      <p className="text-sm tabular-nums">
        <span className="font-semibold">All {s.all.n}</span> · {side("Hosted", s.all.base)} ·{" "}
        {side("Halo", s.all.trained)}
      </p>
      <Disclosure title="Results">
        <ResultsTable rows={[s.all, ...s.kinds, s.paired]} />
        <div className="mt-3 max-w-[75ch] space-y-2 text-sm text-muted-foreground">
          <p>
            The LoRA trained with a learning rate too low for LoRA, so its change sits below bf16
            rounding and checkpoint-5 behaves like base. The gaps between columns come from the
            harnesses and sampling, not training: Hosted ran base Inkling-2-Mini with a 64
            model-call cap; Halo ran checkpoint-5 with 48 calls, length-cutoff recovery and a loop
            breaker (65k context, 32k per turn). Same weights, build_world 1/8 vs 5/8.
          </p>
          <p>
            Paired {s.paired.n} excludes any task where either run or the GLM-5.2 reference
            truncated. One run each; these worlds weren't used for training. Hosted runs were
            regraded with the Halo judges where eligible. The writeup reports seven judge calls
            ran out of tokens and gave no penalty, separate from skipped episodes.
          </p>
        </div>
      </Disclosure>
      <nav aria-label="Shortcuts" className="mt-1 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {SHORTCUTS.map((sc) => (
          <a key={sc.slug} href={`#${sc.slug}`} className="text-link">
            {sc.label}
          </a>
        ))}
      </nav>
    </section>
  );
}

function Rail({
  tasks,
  current,
  onNavigate,
}: {
  tasks: Task[];
  current: string;
  onNavigate?: () => void;
}) {
  const groups = useMemo(() => groupByWorld(tasks), [tasks]);
  const currentWorld = tasks.find((t) => t.slug === current)?.world;
  const [open, setOpen] = useState<string[]>(currentWorld ? [currentWorld] : []);
  useEffect(() => {
    if (currentWorld) setOpen((o) => (o.includes(currentWorld) ? o : [...o, currentWorld]));
  }, [currentWorld]);

  return (
    <nav aria-label="Worlds and tasks">
      {groups.map((g) => {
        const isOpen = open.includes(g.world);
        return (
          <Collapsible
            key={g.world}
            open={isOpen}
            onOpenChange={(v) =>
              setOpen((o) => (v ? [...o, g.world] : o.filter((w) => w !== g.world)))
            }
            className="border-b"
          >
            <CollapsibleTrigger className="flex w-full items-start gap-1.5 rounded-sm px-1 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring">
              <ChevronRight
                aria-hidden
                className={cn("mt-0.5 size-4 shrink-0 transition-transform", isOpen && "rotate-90")}
              />
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{g.label}</span>
                <span className="path-text block text-muted-foreground">
                  {g.world} · {g.tasks.length} tasks
                </span>
              </span>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ul className="pb-2">
                {g.tasks.map((t) => {
                  const active = t.slug === current;
                  return (
                    <li key={t.slug}>
                      <a
                        href={`#${t.slug}`}
                        aria-current={active ? "page" : undefined}
                        onClick={onNavigate}
                        className={cn(
                          "block rounded-sm border-l-2 border-transparent py-1.5 pr-1 pl-3 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
                          active && "border-primary bg-accent",
                        )}
                      >
                        <span className={cn("block text-sm", active && "font-semibold")}>
                          {t.title}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {humanize(t.kind)}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          Hosted: {statusOf(t.base)} · Halo: {statusOf(t.trained)}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </CollapsibleContent>
          </Collapsible>
        );
      })}
    </nav>
  );
}

export function Explorer() {
  const [indexNonce, setIndexNonce] = useState(0);
  const index = useIndex(indexNonce);
  const hash = useHashSlug();
  const slug = hash === "" ? DEFAULT_SLUG : hash;
  const [mode, setMode] = useState<Mode>("compare");
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <Header />
      <div className="mx-auto max-w-[1500px] px-4 lg:px-6">
        {index.status === "loading" && <StatusLine message="Loading the task index…" />}
        {index.status === "error" && (
          <StatusLine message={index.message} onRetry={() => setIndexNonce((n) => n + 1)} />
        )}
        {index.status === "ready" &&
          (() => {
            const tasks = index.data.tasks;
            const task = tasks.find((t) => t.slug === slug) ?? null;
            return (
              <>
                <Summary tasks={tasks} />
                <div className="lg:grid lg:grid-cols-[255px_minmax(0,1fr)] lg:gap-8">
                  <aside className="hidden lg:block">
                    <ScrollArea className="sticky top-0 h-screen py-2 pr-2">
                      <Rail tasks={tasks} current={slug} />
                    </ScrollArea>
                  </aside>
                  <main className="min-w-0 py-4">
                    <div className="mb-3 lg:hidden">
                      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                        <SheetTrigger asChild>
                          <Button variant="outline" size="sm">
                            <ListTree aria-hidden />
                            Choose a task
                          </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-[min(22rem,90vw)] overflow-y-auto p-4">
                          <SheetHeader className="p-0 text-left">
                            <SheetTitle>Tasks by world</SheetTitle>
                            <SheetDescription>
                              {tasks.length} tasks. Pick one to read its runs.
                            </SheetDescription>
                          </SheetHeader>
                          <Rail tasks={tasks} current={slug} onNavigate={() => setSheetOpen(false)} />
                        </SheetContent>
                      </Sheet>
                    </div>
                    {task ? (
                      <TaskView key={task.slug} task={task} mode={mode} onModeChange={setMode} />
                    ) : (
                      <div role="status" className="py-6">
                        <h2 className="text-lg font-semibold">Task not found</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                          No task in the index matches{" "}
                          <span className="path-text">#{slug}</span>.
                        </p>
                        <a href={`#${DEFAULT_SLUG}`} className="mt-3 inline-block text-sm text-link">
                          Return to the opening scene
                        </a>
                      </div>
                    )}
                  </main>
                </div>
              </>
            );
          })()}
      </div>
    </div>
  );
}
