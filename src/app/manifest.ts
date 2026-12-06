import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "FOLIO // 01 — Libro Mayor de Gastos",
        short_name: "FOLIO 01",
        description: "Cartera personal offline-first con control de presupuesto y alertas.",
        start_url: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#141414",
        theme_color: "#141414",
        icons: [
            {
                src: "/icons/icon-192x192.png",
                sizes: "192x192",
                type: "image/png",
            },
            {
                src: "/icons/icon-512x512.png",
                sizes: "512x512",
                type: "image/png",
                purpose: "maskable",
            },
        ],
    };
}