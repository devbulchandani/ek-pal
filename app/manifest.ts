import type { MetadataRoute } from "next";
import { getPublicAppName } from "@/lib/app-config";

export default function manifest(): MetadataRoute.Manifest {
  const appName = getPublicAppName();
  return {
    name: `${appName} — Pause before you pay`,
    short_name: appName,
    description:
      "UPI is instant. Take one pause. A voice-first pause button before impulse spending.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#F7F1E5",
    theme_color: "#F2A33A",
    lang: "en-IN",
    categories: ["finance", "lifestyle"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
