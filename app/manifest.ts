import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "찰떡정처기",
    short_name: "찰떡정처기",
    description: "합격에 찰싹 붙는 정보처리기사 준비",
    start_url: "/",
    display: "standalone",
    background_color: "#101318",
    theme_color: "#101318",
    lang: "ko",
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
