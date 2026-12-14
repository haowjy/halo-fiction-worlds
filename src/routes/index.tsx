import { createFileRoute } from "@tanstack/react-router";
import { Explorer } from "@/explorer/Explorer";

const TITLE = "Halo Fiction Worlds";
const DESCRIPTION =
  "Explore fictional worlds, read the conversations that shaped them, and co-write your own version with AI.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Explorer,
});
