import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FileExplorer } from "@/live/FileExplorer";
import { Workspace } from "@/live/workspace";

afterEach(cleanup);
describe("AI-only world drafting", () => {
  it("opens drafting in chat without inventing or creating a document", () => {
    const workspace = new Workspace([]);
    const onDraft = vi.fn();
    render(<FileExplorer workspace={workspace} onDraft={onDraft} />);
    fireEvent.click(screen.getByRole("button", { name: "Draft the opening in chat" }));
    expect(onDraft).toHaveBeenCalledOnce();
    expect(workspace.snapshot()).toEqual([]);
  });
  it("keeps existing world documents read-only", () => {
    const workspace = new Workspace([{ path: "opening.md", text: "# Opening" }]);
    render(<FileExplorer workspace={workspace} />);
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(workspace.read("opening.md")).toBe("# Opening");
  });
});
