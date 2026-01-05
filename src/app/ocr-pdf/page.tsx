"use client";

import dynamic from 'next/dynamic';
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"

const OcrClient = dynamic(() => import('@/components/tools/OcrClient'), {
    ssr: false,
});

export default function OcrPdfPage() {
    return (
        <ToolPageLayout
            title="OCR PDF"
            description="Convert scanned PDF and images into editable text files."
        >
            <OcrClient />
        </ToolPageLayout>
    )
}
