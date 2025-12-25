import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: "autoUpdate",
            includeAssets: ["favicon.svg", "robots.txt"],
            manifest: {
                name: "QR Scanner",
                short_name: "QRScan",
                description: "PWA para escanear códigos QR en cámara o imagen.",
                theme_color: "#0f172a",
                background_color: "#0b1120",
                display: "standalone",
                scope: "/",
                start_url: "/",
                icons: [
                    {
                        src: "/favicon.svg",
                        sizes: "192x192",
                        type: "image/svg+xml",
                        purpose: "any"
                    },
                    {
                        src: "/favicon.svg",
                        sizes: "512x512",
                        type: "image/svg+xml",
                        purpose: "any"
                    }
                ]
            },
            workbox: {
                globPatterns: ["**/*.{js,css,html,ico,png,svg,webp}"]
            }
        })
    ]
});
