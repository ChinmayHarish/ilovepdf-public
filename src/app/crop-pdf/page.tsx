"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

const CropPdfClient = dynamic(() => import("@/components/tools/CropPdfClient"), {
    ssr: false,
    loading: () => (
        <div className="flex items-center justify-center min-h-[60vh]">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    ),
});

export default function CropPdfPage() {
    return <CropPdfClient />;
}
