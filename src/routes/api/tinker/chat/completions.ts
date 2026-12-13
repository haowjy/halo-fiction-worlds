import { createFileRoute } from "@tanstack/react-router";
import { TINKER_BASE_HEADER, tinkerUpstream } from "@/live/relay";

const MAX_BODY_BYTES = 2_000_000;

function fail(status: number, message: string) {
  return Response.json({ error: { message } }, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * Pass-through relay for Tinker only. It forwards the visitor's own request
 * and key to Tinker and streams the answer back. Nothing is stored or logged,
 * and no key of ours is added, so the relay gives a caller nothing they could
 * not already do with their own Tinker key.
 */
export const Route = createFileRoute("/api/tinker/chat/completions")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const upstream = tinkerUpstream(request.headers.get(TINKER_BASE_HEADER));
        if (!upstream) return fail(400, "The relay only forwards to Tinker addresses.");
        const authorization = request.headers.get("authorization");
        if (!authorization) return fail(401, "A Tinker key is required.");
        if (!(request.headers.get("content-type") ?? "").includes("application/json")) {
          return fail(415, "The relay only accepts JSON requests.");
        }
        const body = await request.text();
        if (body.length > MAX_BODY_BYTES) return fail(413, "The request is too large.");

        let response: Response;
        try {
          response = await fetch(upstream, {
            method: "POST",
            headers: {
              Authorization: authorization,
              "Content-Type": "application/json",
              Accept: request.headers.get("accept") ?? "application/json",
            },
            body,
            signal: request.signal,
          });
        } catch {
          return fail(502, "Tinker could not be reached.");
        }
        return new Response(response.body, {
          status: response.status,
          headers: {
            "Content-Type": response.headers.get("content-type") ?? "application/json",
            "Cache-Control": "no-store",
          },
        });
      },
    },
  },
});
