"use client";

import React, { useState } from "react";
import { ToolPageLayout } from "@/components/tools/ToolPageLayout";
import { FileUploadZone } from "@/components/upload/FileUploadZone";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { SuccessView } from "@/components/tools/SuccessView";

interface GenericOfficePageProps {
    title: string;
    description: string;
    accept: Record<string, string[]>;
    apiEndpoint: string;
    formats?: string[]; // Allowed formats for validation display
}

export function GenericOfficePage({ title, description, accept, apiEndpoint, formats }: GenericOfficePageProps) {
    const [isProcessing, setIsProcessing] = useState(false);
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
    const [downloadFileName, setDownloadFileName] = useState<string | null>(null);

    const handleFilesSelected = async (files: File[]) => {
        if (files.length === 0) return;

        const file = files[0];
        setIsProcessing(true);
        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch(apiEndpoint, {
                method: "POST",
                body: formData,
            });

            if (!response.ok) throw new Error("Conversion failed");

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            // Extract filename from header
            const contentDisposition = response.headers.get("Content-Disposition");
            let newFileName = `converted-${file.name}`;
            if (contentDisposition) {
                const match = contentDisposition.match(/filename="?([^"]+)"?/);
                if (match && match[1]) {
                    newFileName = match[1];
                }
            } else {
                // Fallback extension logic
                const ext = apiEndpoint.includes("pdf-to") ?
                    (apiEndpoint.includes("word") ? ".docx" :
                        apiEndpoint.includes("excel") ? ".xlsx" : ".pptx")
                    : ".pdf";
                newFileName = `converted-${file.name.replace(/\.[^/.]+$/, "")}${ext}`;
            }

            setDownloadUrl(url);
            setDownloadFileName(newFileName);
            toast.success("File Converted Successfully!");

        } catch (error) {
            console.error(error);
            toast.error("Failed to convert file");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleReset = () => {
        if (downloadUrl) window.URL.revokeObjectURL(downloadUrl);
        setDownloadUrl(null);
        setDownloadFileName(null);
    };

    if (downloadUrl && downloadFileName) {
        return (
            <SuccessView
                title="Conversion Complete!"
                message="Your file has been converted successfully."
                downloadUrl={downloadUrl}
                fileName={downloadFileName}
                onReset={handleReset}
            />
        )
    }

    return (
        <ToolPageLayout title={title} description={description}>
            {isProcessing ? (
                <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                    <p className="text-lg font-medium text-text-primary">Converting your file...</p>
                </div>
            ) : (
                <FileUploadZone
                    onFilesSelected={handleFilesSelected}
                    accept={accept}
                    acceptedFormats={Object.values(accept).flat()}
                    maxFiles={1}
                    title="Select file to convert"
                    description={`or drop ${formats?.join('/') || 'file'} here`}
                />
            )}
        </ToolPageLayout>
    );
}
