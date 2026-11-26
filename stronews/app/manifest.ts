import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Stronews | Real-time News and Trends",
    short_name: "Stronews",
    description:
      "Latest news, technology, finance, markets, and breaking updates from India and the world.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f6f2",
    theme_color: "#1c1917",
    icons: [
      {
        src: "/stronews-icon.png?v=2",
        sizes: "256x256",
        type: "image/png",
      },
    ],
  };
}
