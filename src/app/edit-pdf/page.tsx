"use client";

import dynamic from 'next/dynamic';
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"

const PdfEditor = dynamic(() => import('@/components/tools/PdfEditor'), {
    ssr: false,
});

export default function EditPdfPage() {
    return (
        <ToolPageLayout
            title="Edit PDF"
            description="Add text, images, shapes and annotations to your PDF document."
        >
            <PdfEditor />
        </ToolPageLayout>
    )
}
