"use client"

import React, { useState } from "react"
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"
import { FileUploadZone } from "@/components/upload/FileUploadZone"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

export default function PdfToPdfaPage() {
    const [isProcessing, setIsProcessing] = useState(false)

    const handleFilesSelected = async (files: File[]) => {
        if (files.length === 0) return

        setIsProcessing(true)
        const formData = new FormData()
        formData.append("file", files[0])

        try {
            // Re-using the organize logic or generic convert logic?
            // Since we don't have a specific backend for PDF/A yet, 
            // we will use a placeholder or generic office conversion if getting ghostscript is hard.
            // For now, let's assume we implement it in /api/convert/pdf-to-pdfa
            const response = await fetch("/api/convert/pdf-to-pdfa", {
                method: "POST",
                body: formData,
            })

            if (!response.ok) throw new Error("Conversion failed")

            const blob = await response.blob()
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = url
            a.download = `pdfa-${files[0].name}`
            document.body.appendChild(a)
            a.click()
            window.URL.revokeObjectURL(url)
            a.remove()
            toast.success("PDF converted to PDF/A!")

        } catch (error) {
            console.error(error)
            toast.error("Failed to convert PDF to PDF/A")
        } finally {
            setIsProcessing(false)
        }
    }

    return (
        <ToolPageLayout
            title="PDF to PDF/A"
            description="Convert PDF documents to PDF/A for long-term archiving."
        >
            {isProcessing ? (
                <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                    <p className="text-lg font-medium text-gray-700">Converting to PDF/A...</p>
                </div>
            ) : (
                <FileUploadZone
                    onFilesSelected={handleFilesSelected}
                    accept={{ "application/pdf": [".pdf"] }}
                    maxFiles={1}
                />
            )}
        </ToolPageLayout>
    )
}
