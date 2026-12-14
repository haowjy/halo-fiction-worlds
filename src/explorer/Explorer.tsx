import { useEffect, useMemo, useState } from "react";
import { ChevronRight, ListTree, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useHashSlug, useIndex } from "./data";
import { groupByWorld, humanize } from "./summary";
import { TaskView } from "./TaskView";
import { DEFAULT_SLUG, type Task } from "./types";
import { SettingsProvider, useSettings } from "./SettingsContext";

function Header({ tasks, current }: { tasks?: Task[]; current: string }) {
  const [worldsOpen, setWorldsOpen] = useState(false);
  const task = tasks?.find((item) => item.slug === current);
  const settings = useSettings();
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-[1800px] items-center gap-2 px-4 py-2 sm:px-6">
        <h1 className="shrink-0 font-serif text-lg tracking-tight">
          Halo <span className="hidden text-muted-foreground sm:inline">/ Fiction Worlds</span>
        </h1>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-1">
          {tasks && (
            <Popover open={worldsOpen} onOpenChange={setWorldsOpen}>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="min-w-0" title={task?.title}>
                  <ListTree aria-hidden className="shrink-0" />
                  <span className="truncate">{task?.title ?? "Choose a world"}</span>
                  <ChevronRight aria-hidden className="size-3 rotate-90 shrink-0" />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                align="end"
                className="max-h-[min(32rem,75dvh)] w-[min(22rem,90vw)] overflow-y-auto p-3"
              >
                <h2 className="mb-2 px-1 text-xs font-medium text-muted-foreground">
                  Explore the worlds
                </h2>
                <Rail tasks={tasks} current={current} onNavigate={() => setWorldsOpen(false)} />
              </PopoverContent>
            </Popover>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="shrink-0"
            disabled={!task}
            onClick={() => settings.setOpen(true)}
          >
            <Settings aria-hidden className="size-4" />
            <span className="hidden sm:inline">Settings</span>
            <span className="sr-only sm:hidden">Settings</span>
          </Button>
        </div>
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
            className="mb-2"
          >
            <CollapsibleTrigger className="flex w-full items-start gap-1.5 rounded-sm px-1 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring">
              <ChevronRight
                aria-hidden
                className={cn("mt-0.5 size-4 shrink-0 transition-transform", isOpen && "rotate-90")}
              />
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{g.label}</span>
                <span className="path-text block text-muted-foreground">
                  {g.tasks.length} writing sessions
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

  const tasks = index.status === "ready" ? index.data.tasks : undefined;
  const task = tasks?.find((t) => t.slug === slug) ?? null;
  return (
    <SettingsProvider>
      <div className="explorer-shell bg-background text-foreground">
        <Header current={slug} {...(tasks ? { tasks } : {})} />
        <div className="explorer-body mx-auto w-full max-w-[1800px]">
          {index.status === "loading" && (
            <div className="px-7">
              <StatusLine message="Opening the worlds…" />
            </div>
          )}
          {index.status === "error" && (
            <div className="px-7">
              <StatusLine message={index.message} onRetry={() => setIndexNonce((n) => n + 1)} />
            </div>
          )}
          {tasks && (
            <div className="explorer-columns xl:grid xl:grid-cols-[220px_minmax(0,1fr)]">
              <aside className="hidden border-r bg-sidebar xl:block">
                <ScrollArea className="h-full px-4 py-3">
                  <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                    Your next world
                  </p>
                  <p className="mb-5 text-xs text-muted-foreground">
                    Pick a place, then a writing session.
                  </p>
                  <Rail tasks={tasks} current={slug} />
                </ScrollArea>
              </aside>
              <main className="min-h-0 min-w-0">
                {task ? (
                  <TaskView key={task.slug} task={task} />
                ) : (
                  <div role="status" className="py-6">
                    <h2 className="text-lg font-semibold">World session not found</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      No session matches <span className="path-text">#{slug}</span>.
                    </p>
                    <a href={`#${DEFAULT_SLUG}`} className="mt-3 inline-block text-sm text-link">
                      Return to the opening scene
                    </a>
                  </div>
                )}
              </main>
            </div>
          )}
        </div>
      </div>
    </SettingsProvider>
  );
}
