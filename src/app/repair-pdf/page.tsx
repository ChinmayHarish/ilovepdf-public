"use client"

import * as React from "react"
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"
import { FileUploadZone } from "@/components/upload/FileUploadZone"
import { useAppStore } from "@/store/useAppStore"
import { Button } from "@/components/ui/Button"
import { toast } from "sonner"
import { ArrowRight, Wrench, RefreshCw, CheckCircle } from "lucide-react"
import { SuccessView } from "@/components/tools/SuccessView"

export default function RepairPdfPage() {
    const { files, isProcessing, setIsProcessing, clearFiles } = useAppStore()
    const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null)
    const [fileName, setFileName] = React.useState<string | null>(null)

    React.useEffect(() => {
        return () => clearFiles()
    }, [clearFiles])

    const handleRepair = async () => {
        if (files.length === 0) return

        setIsProcessing(true)
        try {
            const formData = new FormData()
            formData.append("file", files[0].file)

            const res = await fetch("/api/utilities/repair", {
                method: "POST",
                body: formData
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({ error: "Repair failed" }))
                throw new Error(err.error || "Repair failed")
            }

            const blob = await res.blob()
            const url = window.URL.createObjectURL(blob)
            setDownloadUrl(url)

            const disposition = res.headers.get("Content-Disposition")
            let filename = `repaired-${files[0].file.name}`
            if (disposition && disposition.includes("filename=")) {
                const match = disposition.match(/filename="?([^"]+)"?/)
                if (match && match[1]) {
                    filename = match[1]
                }
            }
            setFileName(filename)
            toast.success("Repaired Successfully!")

        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to repair PDF")
        } finally {
            setIsProcessing(false)
        }
    }

    if (downloadUrl && fileName) {
        return (
            <SuccessView
                title="Repair Complete!"
                message="Your PDF has been repaired and recovered."
                downloadUrl={downloadUrl}
                fileName={fileName}
                onReset={() => {
                    setDownloadUrl(null)
                    setFileName(null)
                    clearFiles()
                }}
            >
                <div className="text-center p-4 bg-green-50 rounded-lg border border-green-100 flex items-center justify-center gap-2 text-green-700">
                    <CheckCircle className="h-5 w-5" />
                    <span>Structure rebuilt successfully</span>
                </div>
            </SuccessView>
        )
    }

    return (
        <ToolPageLayout
            title="Repair PDF file"
            description="Recover data from a corrupted or damaged PDF document."
        >
            {files.length === 0 ? (
                <FileUploadZone multiple={false} maxFiles={1} acceptedFormats={[".pdf"]} />
            ) : (
                <div className="flex flex-col gap-8 w-full max-w-2xl mx-auto">
                    <div className="bg-white p-8 rounded-xl border border-border flex flex-col items-center">
                        <div className="h-20 w-20 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-6">
                            <Wrench className="h-10 w-10" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Ready to Repair?</h3>
                        <p className="text-text-secondary text-center max-w-sm mb-6">
                            We will analyze and try to recover content from <strong>{files[0].file.name}</strong>.
                        </p>

                        <div className="flex gap-4">
                            <Button variant="ghost" onClick={() => clearFiles()}>Cancel</Button>
                            <Button size="xl" onClick={handleRepair} isLoading={isProcessing}>
                                Repair PDF <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </ToolPageLayout>
    )
}
