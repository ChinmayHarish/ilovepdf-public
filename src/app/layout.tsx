import type { Metadata } from "next";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Providers } from "@/components/providers/Providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

// Font loading failed in build, using system sans-serif for stability
// const inter = Inter({
//     subsets: ["latin"],
//     variable: "--font-inter",
//     display: "swap",
// });

export const metadata: Metadata = {
    title: {
        default: "iLovePDF Clone - Online PDF Tools for PDF Lovers",
        template: "%s | iLovePDF Clone"
    },
    description: "Every tool you need to work with PDFs in one place. Merge, split, compress, convert, rotate, unlock and watermark PDFs with just a few clicks.",
    keywords: ["pdf", "merge pdf", "split pdf", "compress pdf", "convert pdf", "ocr pdf", "edit pdf"],
    authors: [{ name: "Chinmay Harish" }],
    openGraph: {
        type: "website",
        locale: "en_US",
        url: "https://ilovepdf-clone.vercel.app",
        siteName: "iLovePDF Clone",
        images: [
            {
                url: "/og-image.jpg",
                width: 1200,
                height: 630,
                alt: "iLovePDF Clone Preview",
            },
        ],
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body className={cn("font-sans antialiased")}>
                <Providers>
                    <div className="flex min-h-screen flex-col">
                        <Header />
                        <main className="flex-1">
                            {children}
                        </main>
                        <Footer />
                    </div>
                </Providers>
            </body>
        </html>
    );
}
