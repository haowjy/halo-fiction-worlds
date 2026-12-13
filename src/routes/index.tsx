import { createFileRoute } from "@tanstack/react-router";
import { Explorer } from "@/explorer/Explorer";

const TITLE = "Fiction workspace · Inkling-2-Mini / Halo";
const DESCRIPTION =
  "Explore eight fiction worlds, read recorded co-writing runs on 41 tasks, and co-write live with Inkling-2-Mini.";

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
