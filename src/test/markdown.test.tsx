import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MarkdownText } from "@/explorer/MarkdownText";

afterEach(cleanup);
describe("safe world and chat Markdown", () => {
  it("never executes raw HTML", () => {
    const { container } = render(
      <MarkdownText text={'<script>alert(1)</script>\n\n<img src="x" onerror="alert(1)">'} />,
    );
    expect(container.querySelector("script, img")).toBeNull();
    expect(container.textContent).toContain("<script>");
  });
  it("rejects executable links and does not load embedded media", () => {
    const { container } = render(
      <MarkdownText
        text={
          "[unsafe](javascript:alert%281%29)\n\n![Story image](https://example.com/track.png)\n\n[safe](https://example.com)"
        }
      />,
    );
    expect(container.querySelector('a[href^="javascript:"]')).toBeNull();
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector('a[href="https://example.com"]')).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });
});
