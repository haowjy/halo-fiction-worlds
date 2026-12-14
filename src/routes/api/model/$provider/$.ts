import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { MODEL_BASE_HEADER, modelUpstream } from "@/live/relay";

const bodySchema = z
  .object({ model: z.string().min(1).max(500), messages: z.array(z.unknown()).max(2000) })
  .passthrough();
function fail(status: number, message: string) {
  return Response.json(
    { error: { message } },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}
export const Route = createFileRoute("/api/model/$provider/$")({
  server: {
    handlers: {
      POST: async ({ request, params }) => {
        const upstream = modelUpstream(
          params.provider,
          request.headers.get(MODEL_BASE_HEADER),
          params._splat ?? "",
        );
        if (!upstream) return fail(400, "Choose a supported provider address in Settings.");
        const key = request.headers.get("authorization") ?? request.headers.get("x-api-key");
        if (!key) return fail(401, "Add your API key in Settings.");
        if (!(request.headers.get("content-type") ?? "").includes("application/json"))
          return fail(415, "JSON is required.");
        const body = await request.text();
        if (new TextEncoder().encode(body).length > 4_000_000)
          return fail(413, "This conversation is too large to send.");
        try {
          bodySchema.parse(JSON.parse(body));
        } catch {
          return fail(400, "The model request is invalid.");
        }
        const headers = new Headers({ "Content-Type": "application/json" });
        for (const name of [
          "authorization",
          "x-api-key",
          "anthropic-version",
          "anthropic-beta",
          "accept",
        ]) {
          const value = request.headers.get(name);
          if (value) headers.set(name, value);
        }
        try {
          const response = await fetch(upstream, {
            method: "POST",
            headers,
            body,
            signal: request.signal,
            redirect: "manual",
          });
          if (!response.ok)
            return fail(
              response.status >= 300 && response.status < 400 ? 502 : response.status,
              "The provider rejected this request. Check your key, model ID, and account balance in Settings.",
            );
          return new Response(response.body, {
            status: response.status,
            headers: {
              "Content-Type": response.headers.get("content-type") ?? "text/event-stream",
              "Cache-Control": "no-store",
            },
          });
        } catch {
          return fail(502, "The model provider could not be reached. Try again.");
        }
      },
    },
  },
});
