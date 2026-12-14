import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { slugSchema, snapshotSchema } from "./conversation-schema";

export const loadConversation = createServerFn({ method: "GET" })
  .inputValidator(z.object({ slug: slugSchema }))
  .handler(async ({ data }) => {
    const { browserOwner } = await import("./browser-owner.server");
    const owner = await browserOwner(true);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("browser_conversations")
      .select("snapshot")
      .eq("browser_hash", owner)
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw new Error("Your saved conversation could not be loaded. Try again.");
    return row ? snapshotSchema.parse(row.snapshot) : null;
  });

export const listConversations = createServerFn({ method: "GET" }).handler(async () => {
  const { browserOwner } = await import("./browser-owner.server");
  const owner = await browserOwner(true);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: rows, error } = await supabaseAdmin
    .from("browser_conversations")
    .select("slug")
    .eq("browser_hash", owner)
    .limit(1000);
  if (error) throw new Error("Your saved chats could not be listed. Try again.");
  return rows.map((row) => row.slug);
});

export const saveConversation = createServerFn({ method: "POST" })
  .inputValidator(z.object({ slug: slugSchema, snapshot: snapshotSchema }))
  .handler(async ({ data }) => {
    const { browserOwner } = await import("./browser-owner.server");
    const owner = await browserOwner();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("browser_conversations").upsert({
      browser_hash: owner,
      slug: data.slug,
      snapshot: data.snapshot,
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error("Your conversation could not be saved. Try again.");
    return { ok: true };
  });

export const clearConversations = createServerFn({ method: "POST" }).handler(async () => {
  const { browserOwner } = await import("./browser-owner.server");
  const owner = await browserOwner();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin
    .from("browser_conversations")
    .delete()
    .eq("browser_hash", owner);
  if (error) throw new Error("Saved data could not be cleared. Try again.");
  return { ok: true };
});
