import { z } from "zod";

export const slugSchema = z.string().regex(/^[a-zA-Z0-9_-]{1,160}$/);
export const snapshotSchema = z
  .object({
    messages: z
      .string()
      .max(3_500_000)
      .refine((text) => {
        try {
          return z
            .array(
              z.discriminatedUnion("role", [
                z.object({
                  role: z.literal("recorded"),
                  message: z.object({
                    name: z.string(),
                    model: z.boolean(),
                    text: z.string(),
                    privateTo: z.array(z.string()),
                  }),
                  timestamp: z.number(),
                }),
                z.object({
                  role: z.literal("user"),
                  content: z.union([
                    z.string(),
                    z.array(z.object({ type: z.string() }).passthrough()),
                  ]),
                  timestamp: z.number(),
                }),
                z.object({
                  role: z.literal("assistant"),
                  content: z.array(z.object({ type: z.string() }).passthrough()),
                  model: z.string(),
                  timestamp: z.number(),
                  stopReason: z.string(),
                }),
                z.object({
                  role: z.literal("toolResult"),
                  content: z.array(z.object({ type: z.string() }).passthrough()),
                  toolCallId: z.string(),
                  toolName: z.string(),
                  isError: z.boolean(),
                  timestamp: z.number(),
                }),
              ]),
            )
            .max(2000)
            .safeParse(JSON.parse(text)).success;
        } catch {
          return false;
        }
      }, "Invalid conversation messages."),
    files: z
      .array(
        z.object({
          path: z
            .string()
            .min(1)
            .max(500)
            .refine((p) => !p.split("/").includes("..")),
          text: z.string().max(2_000_000),
        }),
      )
      .max(500),
  })
  .refine((s) => JSON.stringify(s).length <= 4_000_000, "This conversation is too large to save.");
export type SavedSnapshot = z.infer<typeof snapshotSchema>;
