import { useState } from "react";
import { Check, ChevronDown, ChevronRight, FileText, Folder, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type Entry = { path: string; note?: string };
type Node = { name: string; path: string; children: Node[]; file?: Entry };

function fileTree(paths: Entry[]): Node[] {
  const roots: Node[] = [];
  for (const file of paths) {
    let level = roots;
    let parent = "";
    const segments = file.path.split("/").filter(Boolean);
    segments.forEach((name, index) => {
      const path = parent ? `${parent}/${name}` : name;
      const leaf = index === segments.length - 1;
      let node = level.find((item) => item.path === path && Boolean(item.file) === leaf);
      if (!node) {
        node = { name, path, children: [], ...(leaf ? { file } : {}) };
        level.push(node);
      }
      level = node.children;
      parent = path;
    });
  }
  const sort = (nodes: Node[]): Node[] =>
    nodes
      .sort(
        (a, b) => Number(Boolean(a.file)) - Number(Boolean(b.file)) || a.name.localeCompare(b.name),
      )
      .map((node) => ({ ...node, children: sort(node.children) }));
  return sort(roots);
}

function TreeFolder({
  node,
  value,
  onSelect,
}: {
  node: Node;
  value: string;
  onSelect: (path: string) => void;
}) {
  const [open, setOpen] = useState(value.startsWith(`${node.path}/`));
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger
        aria-label={`${open ? "Collapse" : "Expand"} folder ${node.path}`}
        className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-xs hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
      >
        <ChevronRight aria-hidden className={cn("size-3 shrink-0", open && "rotate-90")} />
        {open ? (
          <FolderOpen aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        ) : (
          <Folder aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        )}
        <span className="truncate font-mono">{node.name}</span>
      </CollapsibleTrigger>
      <CollapsibleContent className="ml-4 border-l pl-1">
        <TreeNodes nodes={node.children} value={value} onSelect={onSelect} />
      </CollapsibleContent>
    </Collapsible>
  );
}

function TreeNodes({
  nodes,
  value,
  onSelect,
}: {
  nodes: Node[];
  value: string;
  onSelect: (path: string) => void;
}) {
  return (
    <ul>
      {nodes.map((node) => (
        <li key={`${node.path}-${Boolean(node.file)}`}>
          {node.file ? (
            <button
              type="button"
              aria-label={`Open file ${node.file.path}`}
              aria-current={node.file.path === value ? "true" : undefined}
              onClick={() => node.file && onSelect(node.file.path)}
              title={node.file.path}
              className={cn(
                "flex w-full items-center gap-2 rounded-sm py-1.5 pr-2 pl-7 text-left text-xs hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring",
                node.file.path === value && "bg-accent text-accent-foreground",
              )}
            >
              <FileText aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate font-mono">{node.name}</span>
              {node.file.note && (
                <span className="shrink-0 text-[10px] text-muted-foreground">{node.file.note}</span>
              )}
              {node.file.path === value && <Check aria-hidden className="size-3 shrink-0" />}
            </button>
          ) : (
            <TreeFolder node={node} value={value} onSelect={onSelect} />
          )}
        </li>
      ))}
    </ul>
  );
}

export function FileTreePicker({
  label,
  paths,
  value,
  onChange,
}: {
  label: string;
  paths: Entry[];
  value: string;
  onChange: (path: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          aria-label={label}
          title={value}
          className="h-7 w-full min-w-0 justify-start gap-2 px-1 font-mono text-xs font-normal"
        >
          <FileText aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate text-left">{value}</span>
          <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        aria-label={`${label} files`}
        className="max-h-[min(28rem,var(--radix-popover-content-available-height))] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto p-2"
      >
        <nav aria-label="File tree">
          <TreeNodes
            nodes={fileTree(paths)}
            value={value}
            onSelect={(path) => {
              onChange(path);
              setOpen(false);
            }}
          />
        </nav>
      </PopoverContent>
    </Popover>
  );
}
