import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
    subsets: ["latin"],
    variable: "--font-jakarta",
    weight: ["400", "500", "600", "700"],
});

const instrumentSerif = Instrument_Serif({
    subsets: ["latin"],
    variable: "--font-instrument",
    weight: "400",
});

const jetbrainsMono = JetBrains_Mono({
    subsets: ["latin"],
    variable: "--font-jetbrains",
    weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
    title: "FOLIO // 01 — Gestión de Gastos PWA",
    description: "Libro mayor personal offline-first",
    appleWebApp: {
        capable: true,
        statusBarStyle: "black-translucent",
        title: "FOLIO 01",
    },
};

export const viewport: Viewport = {
    themeColor: "#141414",
    width: "device-width",
    initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html
            lang="es"
            className={`${jakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} dark`}
        >
            <body className="bg-[#141414] text-[#F4F4F5] font-sans antialiased selection:bg-[#6366F1] selection:text-white">
                {children}
            </body>
        </html>
    );
}