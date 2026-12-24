import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/app",
    name: "Whereabouts",
    short_name: "Whereabouts",
    description: "Who's free, who's in class, and which room on Campus 25.",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: "#f2f5f2",
    theme_color: "#f2f5f2",
    categories: ["education", "social"],
    icons: [
      { src: "/icons/192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Android shows these in the install sheet. Demo people, not real ones.
    screenshots: [
      { src: "/screens/now.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Who's free now" },
      { src: "/screens/week.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "When everyone is free" },
      { src: "/screens/map.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Which room they're in" },
    ],
    // Long-press the icon.
    shortcuts: [
      { name: "Week", url: "/app/week" },
      { name: "Map", url: "/app/map" },
      { name: "Friends", url: "/app/friends" },
    ],
  };
}
