import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PaperGen AI — Lesson to Model Paper",
    short_name: "PaperGen AI",
    description: "Turn lesson PDFs into editable model papers and answer guides.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f8fc",
    theme_color: "#24205f",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}