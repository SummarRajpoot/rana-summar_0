import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rana Summar",
    short_name: "Rana Summar",
    description:
      "Rana Summar (M. Summar Usman Nasir) — Software Engineer & Full-Stack AI Developer specializing in autonomous AI agents, LLM architectures, Next.js, and FastAPI.",
    start_url: "/",
    display: "standalone",
    background_color: "#040B14",
    theme_color: "#040B14",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/favicon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
