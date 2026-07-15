import type { MetadataRoute } from "next";
import { getSeries } from "@/lib/episodes";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const { note_ka } = getSeries();
  return {
    name: "Life with Louie - ლუი ანდერსონი ქართულად",
    short_name: "Life with Louie",
    description: note_ka,
    lang: "ka",
    start_url: "/",
    display: "standalone",
    background_color: "#f4ead6",
    theme_color: "#f4ead6",
    categories: ["entertainment"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
