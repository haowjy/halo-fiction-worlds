import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useIndex } from "@/explorer/data";

afterEach(() => vi.unstubAllGlobals());

describe("Recorded data requests", () => {
  it("does not request JSON-only negotiation and reports missing files without fallback data", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response("<!DOCTYPE html>", { status: 404 }));
    vi.stubGlobal("fetch", fetch);
    const { result } = renderHook(() => useIndex(0));
    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(fetch).toHaveBeenCalledWith("/data/index.json", {
      signal: expect.any(AbortSignal),
      cache: "no-cache",
    });
    expect(result.current).toEqual({
      status: "error",
      message: "Couldn't load /data/index.json: the file is not published here yet (HTTP 404).",
    });
  });
});