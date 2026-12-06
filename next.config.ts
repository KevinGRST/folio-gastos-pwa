import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
    dest: "public",
    register: true,
    disable: process.env.NODE_ENV === "development",
    cacheStartUrl: true,
    dynamicStartUrl: false,
    cacheOnFrontEndNav: true,
    aggressiveFrontEndNavCaching: true,
    workboxOptions: {
        skipWaiting: true,
    },
});

const nextConfig: NextConfig = {
    reactStrictMode: true,
};

export default withPWA(nextConfig);