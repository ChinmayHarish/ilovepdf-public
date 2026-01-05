"use client"

import * as React from "react"
import { FileUploadZone } from "@/components/upload/FileUploadZone"
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"
import { useAppStore } from "@/store/useAppStore"
import { Button } from "@/components/ui/Button"
import { ArrowRight, Loader2, FileInput } from "lucide-react"
import { toast } from "sonner"
import { MergeSuccess } from "@/components/tools/MergeSuccess"

export default function MergePdfPage() {
    const { files, isProcessing, setIsProcessing, clearFiles } = useAppStore()
    const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null)
    const [fileName, setFileName] = React.useState<string | null>(null)

    // Cleanup on unmount
    React.useEffect(() => {
        return () => {
            clearFiles()
        }
    }, [clearFiles])

    const handleMerge = async () => {
        if (files.length < 2) {
            toast.error("Please upload at least 2 PDF files to merge.")
            return
        }

        setIsProcessing(true)

        try {
            const formData = new FormData()
            files.forEach((f) => {
                formData.append("files", f.file)
            })

            const response = await fetch("/api/merge", {
                method: "POST",
                body: formData,
            })

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: "Merge failed" }))
                throw new Error(errorData.error || "Failed to merge PDFs")
            }

            const blob = await response.blob()
            const url = window.URL.createObjectURL(blob)

            // Extract filename from header
            const contentDisposition = response.headers.get("Content-Disposition")
            let newFileName = `merged-${Date.now()}.pdf`
            if (contentDisposition) {
                const match = contentDisposition.match(/filename="?([^"]+)"?/)
                if (match && match[1]) {
                    newFileName = match[1]
                }
            }

            setDownloadUrl(url)
            setFileName(newFileName)
            toast.success("PDFs merged successfully!")

        } catch (error) {
            console.error(error)
            toast.error(error instanceof Error ? error.message : "Something went wrong")
        } finally {
            setIsProcessing(false)
        }
    }

    const handleReset = () => {
        setDownloadUrl(null)
        setFileName(null)
        clearFiles()
    }

    if (downloadUrl && fileName) {
        return <MergeSuccess downloadUrl={downloadUrl} fileName={fileName} onReset={handleReset} />
    }

    return (
        <ToolPageLayout
            title="Merge PDF files"
            description="Combine PDFs in the order you want with the easiest PDF merger available."
        >
            <div className="w-full max-w-5xl mb-20">
                <FileUploadZone
                    multiple={true}
                    maxFiles={20}
                    acceptedFormats={[".pdf"]}
                />
            </div>

            {files.length > 0 && (
                <div className="fixed bottom-0 left-0 w-full bg-white border-t border-border p-4 shadow-lg z-40 animate-in slide-in-from-bottom-5">
                    <div className="container mx-auto flex items-center justify-between">
                        <p className="text-sm font-medium text-text-secondary">
                            {files.length} PDF files selected
                        </p>
                        <div className="flex gap-4">
                            <Button
                                variant="ghost"
                                onClick={() => clearFiles()}
                                disabled={isProcessing}
                            >
                                Clear All
                            </Button>
                            <Button
                                variant="primary"
                                size="lg"
                                onClick={handleMerge}
                                isLoading={isProcessing}
                                disabled={files.length < 2 || isProcessing}
                                rightIcon={!isProcessing && <ArrowRight className="h-4 w-4" />}
                            >
                                {isProcessing ? "Merging PDFs..." : "Merge PDF"}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </ToolPageLayout>
    )
}
