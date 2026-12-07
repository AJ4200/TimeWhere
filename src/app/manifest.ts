import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TimeWhere",
    short_name: "TimeWhere",
    description: "A calmer way to know the time, anywhere.",
    start_url: "/",
    display: "standalone",
    background_color: "#8fb3bb",
    theme_color: "#102027",
    categories: ["productivity", "utilities", "lifestyle"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Open world clocks",
        short_name: "World clocks",
        url: "/#world",
      },
      {
        name: "Open the time bridge",
        short_name: "Time bridge",
        url: "/#bridge",
      },
    ],
  };
}
