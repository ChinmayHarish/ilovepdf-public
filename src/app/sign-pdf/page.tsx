"use client";

import dynamic from 'next/dynamic';
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"

// Re-use PdfEditor but with "signMode" prop or specialized config if needed.
// For now, let's reuse PdfEditor as it likely includes drawing/image insertion which is signing.
const PdfEditor = dynamic(() => import('@/components/tools/PdfEditor'), {
    ssr: false,
});

export default function SignPdfPage() {
    return (
        <ToolPageLayout
            title="Sign PDF"
            description="Create your signature and sign PDF documents."
        >
            <PdfEditor mode="sign" />
        </ToolPageLayout>
    )
}
