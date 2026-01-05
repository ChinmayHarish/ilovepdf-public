"use client";

/**
 * @file page.tsx
 * @description The landing page of the application.
 * Displays the hero section and a grid of all available PDF tools.
 * Uses i18n for text content.
 */

import { ToolCard } from "@/components/ui/ToolCard";
import {
    Merge, Split, Minimize2,
    Image, FileText, Globe,
    RotateCw, Stamp,
    Files, Hash, Crop, ScanText, QrCode
} from "lucide-react";
import { useTranslation } from "@/lib/i18n";


export default function Home() {
    const { t } = useTranslation();

    const TOOLS = [
        {
            category: t('tools_organize'),
            items: [
                {
                    title: t('nav_merge'),
                    description: "Combine multiple PDF files into one unified document.",
                    icon: Merge,
                    href: "/merge-pdf",
                    color: "text-red-500",
                },
                {
                    title: t('nav_split'),
                    description: "Separate one page or a whole set for easy conversion into independent PDF files.",
                    icon: Split,
                    href: "/split-pdf",
                    color: "text-red-500",
                },
                {
                    title: "Organize PDF",
                    description: "Sort pages of your PDF file however you like. Delete PDF pages or add PDF pages.",
                    icon: Files,
                    href: "/organize-pdf",
                    color: "text-red-500",
                },
            ]
        },
        {
            category: t('tools_optimize'),
            items: [
                {
                    title: t('nav_compress'),
                    description: "Reduce file size while optimizing for maximal PDF quality.",
                    icon: Minimize2,
                    href: "/compress-pdf",
                    color: "text-green-500",
                },
            ]
        },
        {
            category: t('tools_convert_to'),
            items: [
                {
                    title: "JPG to PDF",
                    description: "Convert JPG images to PDF in seconds. Easily adjust orientation and margins.",
                    icon: Image,
                    href: "/jpg-to-pdf",
                    color: "text-amber-500",
                },
                {
                    title: "HTML to PDF",
                    description: "Convert web pages to high-quality PDF documents.",
                    icon: Globe,
                    href: "/html-to-pdf",
                    color: "text-amber-500",
                },
                {
                    title: "Word to PDF",
                    description: "Make DOC and DOCX files easy to read by converting them to PDF.",
                    icon: FileText,
                    href: "/word-to-pdf",
                    color: "text-amber-500",
                },
                {
                    title: "PowerPoint to PDF",
                    description: "Make PPT and PPTX presentations easy to read by converting them to PDF.",
                    icon: FileText,
                    href: "/powerpoint-to-pdf",
                    color: "text-amber-500",
                },
                {
                    title: "Excel to PDF",
                    description: "Make EXCEL spreadsheets easy to read by converting them to PDF.",
                    icon: FileText,
                    href: "/excel-to-pdf",
                    color: "text-amber-500",
                },
            ]
        },
        {
            category: t('tools_convert_from'),
            items: [
                {
                    title: "PDF to JPG",
                    description: "Convert each PDF page into a JPG or extract all images contained in a PDF.",
                    icon: FileText,
                    href: "/pdf-to-jpg",
                    color: "text-amber-500",
                },
                {
                    title: "PDF to Word",
                    description: "Convert your PDF to WORD documents with incredible accuracy.",
                    icon: FileText,
                    href: "/pdf-to-word",
                    color: "text-amber-500",
                },
                {
                    title: "PDF to PowerPoint",
                    description: "Turn your PDF presentations back into editable PPTX slides.",
                    icon: FileText,
                    href: "/pdf-to-powerpoint",
                    color: "text-amber-500",
                },
                {
                    title: "PDF to Excel",
                    description: "Convert PDF data to EXCEL spreadsheets instantly.",
                    icon: FileText,
                    href: "/pdf-to-excel",
                    color: "text-amber-500",
                },

            ]
        },
        {
            category: t('tools_edit'),
            items: [
                {
                    title: "Rotate PDF",
                    description: "Rotate your PDFs the way you need them. You can even rotate multiple PDFs at once!",
                    icon: RotateCw,
                    href: "/rotate-pdf",
                    color: "text-blue-500",
                },
                {
                    title: "Page Numbers",
                    description: "Add page numbers into your PDF documents easily. Choose your position, dimensions, typography.",
                    icon: Hash,
                    href: "/page-numbers",
                    color: "text-blue-500",
                },
                {
                    title: "Watermark",
                    description: "Stamp an image or text over your PDF in seconds. Choose the typography, transparency and position.",
                    icon: Stamp,
                    href: "/watermark-pdf",
                    color: "text-blue-500",
                },
                {
                    title: "Crop PDF",
                    description: "Trim PDF margins, change page size, or cut out specific areas.",
                    icon: Crop,
                    href: "/crop-pdf",
                    color: "text-blue-500",
                },

                {
                    title: "OCR PDF",
                    description: "Convert scanned PDF files to searchable text.",
                    icon: ScanText,
                    href: "/ocr-pdf",
                    color: "text-blue-500",
                },
                {
                    title: t('tools_qrcode'),
                    description: "Create custom QR codes for URLs, text, and more.",
                    icon: QrCode,
                    href: "/qrcode",
                    color: "text-blue-500",
                },
            ]
        },

    ];

    return (
        <div className="flex flex-col min-h-screen">
            {/* Hero Section */}
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-b from-red-50/50 via-white to-white pt-32 pb-24 px-4 md:px-8 text-center scroll-smooth">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-100/40 via-transparent to-transparent opacity-50 pointer-events-none" />

                <div className="relative z-10 max-w-5xl mx-auto">
                    <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 mb-8 tracking-tight leading-[1.1]">
                        Every tool you need to work with PDFs in one place
                    </h1>
                    <p className="text-xl md:text-2xl text-gray-600 max-w-3xl mx-auto mb-12 leading-relaxed">
                        {t('home_subtitle') || "Every tool you need to use PDFs, at your fingertips. All are 100% FREE and easy to use! Merge, split, compress, convert, rotate, unlock and watermark PDFs with just a few clicks."}
                    </p>

                    <div className="flex justify-center gap-4">
                        <a href="#tools-grid" className="inline-flex items-center justify-center px-8 py-4 text-lg font-semibold text-white transition-all bg-red-600 rounded-full hover:bg-red-700 hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">
                            Explore All PDF Tools
                        </a>
                    </div>
                </div>
            </section>



            {/* Tools Grid Section */}
            <section id="tools-grid" className="max-w-7xl mx-auto px-4 py-16 w-full">
                <div className="flex flex-col gap-12">
                    {TOOLS.map((category) => (
                        <div key={category.category}>
                            <h2 className="text-xl font-bold text-gray-800 mb-6 pl-2 border-l-4 border-primary">
                                {category.category}
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {category.items.map((tool) => (
                                    <ToolCard key={tool.href} {...tool} />
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
