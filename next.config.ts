import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    serverExternalPackages: ["pdfjs-dist", "canvas", "pdf-lib"],
};

export default nextConfig;
