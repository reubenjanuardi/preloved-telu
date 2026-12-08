import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PreLoved Tel-U",
    short_name: "PreLoved",
    description: "Jual beli barang preloved antar mahasiswa Telkom University",
    id: "/",
    start_url: "/",
    scope: "/",
    lang: "id",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#b5121b",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
