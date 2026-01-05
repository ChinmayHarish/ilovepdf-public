"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

const RedactEditor = dynamic(() => import("@/components/tools/RedactEditor"), {
    ssr: false,
    loading: () => (
        <div className="flex h-[50vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-gray-500" />
        </div>
    ),
});

export default function RedactPdfPage() {
    return <RedactEditor />;
}
