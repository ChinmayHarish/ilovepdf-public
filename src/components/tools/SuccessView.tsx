"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Download, ArrowLeft, RefreshCw, CheckCircle } from "lucide-react";

interface SuccessViewProps {
    title?: string;
    message?: string;
    downloadUrl: string;
    fileName: string;
    onReset: () => void;
    backLink?: string;
    backLabel?: string;
    children?: React.ReactNode;
}

export function SuccessView({
    title = "Task Completed Successfully!",
    message = "Your file is ready for download.",
    downloadUrl,
    fileName,
    onReset,
    backLink = "/",
    backLabel = "Back to Home",
    children
}: SuccessViewProps) {
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-in fade-in zoom-in duration-300">
            <div className="mb-6 h-20 w-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center shadow-sm">
                <CheckCircle className="h-10 w-10" />
            </div>

            <h2 className="mb-4 text-3xl font-bold text-text-primary">
                {title}
            </h2>

            <p className="mb-8 text-text-secondary max-w-md text-lg">
                {message}
            </p>

            {children && <div className="mb-8">{children}</div>}

            <div className="flex flex-col sm:flex-row gap-4 mb-10 w-full max-w-md justify-center">
                <Button variant="primary" size="xl" asChild className="w-full sm:w-auto shadow-lg hover:shadow-xl hover:scale-105 transition-all">
                    <a href={downloadUrl} download={fileName} className="flex items-center gap-2">
                        <Download className="h-5 w-5" />
                        Download File
                    </a>
                </Button>
            </div>

            <div className="flex gap-4 items-center">
                <Button variant="ghost" onClick={onReset} className="gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Process another file
                </Button>
                <div className="h-4 w-px bg-gray-300" />
                <Button variant="ghost" asChild className="gap-2">
                    <Link href={backLink}>
                        <ArrowLeft className="h-4 w-4" />
                        {backLabel}
                    </Link>
                </Button>
            </div>
        </div>
    );
}
