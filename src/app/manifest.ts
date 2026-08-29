import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cadence — 28-day training blocks",
    short_name: "Cadence",
    description:
      "Guided training blocks with illustrated exercises, built-in rest days, and meals that follow the day's session.",
    start_url: "/",
    scope: "/",
    id: "/",
    display: "standalone",
    background_color: "#f2f3f0",
    theme_color: "#f2f3f0",
    orientation: "portrait-primary",
    categories: ["fitness", "health", "lifestyle", "sports"],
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
        src: "/icons/icon-maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Today's Session",
        short_name: "Today",
        description: "Open today's workout departure",
        url: "/?utm_source=pwa_shortcut",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Training Programs",
        short_name: "Programs",
        description: "View all 28-day training lines",
        url: "/programs",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Nutrition Guide",
        short_name: "Nutrition",
        description: "Meals paired to today's training focus",
        url: "/nutrition",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Ticket Punch Progress",
        short_name: "Progress",
        description: "Log weight and review punch card history",
        url: "/progress",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Exercise Catalog",
        short_name: "Exercises",
        description: "Browse 302 illustrated exercise movements",
        url: "/library",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
