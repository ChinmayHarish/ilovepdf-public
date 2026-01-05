"use client"

import * as React from "react"
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"
import { FileUploadZone } from "@/components/upload/FileUploadZone"
import { useAppStore } from "@/store/useAppStore"
import { Button } from "@/components/ui/Button"
import { toast } from "sonner"
import { ArrowRight, RefreshCw, Download, FileArchive } from "lucide-react"

export default function PdfToJpgPage() {
    const { files, isProcessing, setIsProcessing, clearFiles } = useAppStore()
    const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null)
    const [fileName, setFileName] = React.useState<string | null>(null)

    React.useEffect(() => {
        return () => clearFiles()
    }, [clearFiles])

    const handleConvert = async () => {
        if (files.length === 0) return

        setIsProcessing(true)
        try {
            const formData = new FormData()
            formData.append("file", files[0].file)

            const res = await fetch("/api/convert/pdf-to-jpg", {
                method: "POST",
                body: formData
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({ error: "Conversion failed" }))
                throw new Error(err.error || "Conversion failed")
            }

            const blob = await res.blob()
            const url = window.URL.createObjectURL(blob)
            setDownloadUrl(url)

            const disposition = res.headers.get("Content-Disposition")
            let filename = `pdf-to-images-${Date.now()}.zip` // This tool returns ZIP
            if (disposition && disposition.includes("filename=")) {
                const match = disposition.match(/filename="?([^"]+)"?/)
                if (match && match[1]) {
                    filename = match[1]
                }
            }
            setFileName(filename)
            toast.success("Converted Successfully!")

        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed")
        } finally {
            setIsProcessing(false)
        }
    }

    if (downloadUrl && fileName) {
        return (
            <ToolPageLayout
                title="PDF Converted"
                description="Your images are ready to download."
            >
                <div className="flex flex-col items-center justify-center p-8 bg-white border border-border rounded-xl shadow-sm max-w-sm mx-auto">
                    <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-6">
                        <FileArchive className="h-8 w-8" />
                    </div>
                    <div className="text-center mb-6">
                        <h3 className="font-bold text-lg mb-1">Images Ready</h3>
                        <p className="text-sm text-text-secondary">Download zip file containing all pages as images.</p>
                    </div>
                    <Button size="xl" asChild className="mb-4 w-full">
                        <a href={downloadUrl} download={fileName}>Download ZIP</a>
                    </Button>
                    <Button variant="ghost" onClick={() => {
                        setDownloadUrl(null)
                        setFileName(null)
                        clearFiles()
                    }}>
                        <RefreshCw className="mr-2 h-4 w-4" /> Convert another PDF
                    </Button>
                </div>
            </ToolPageLayout>
        )
    }

    return (
        <ToolPageLayout
            title="PDF to JPG"
            description="Convert each page of your PDF into high-quality JPG images."
        >
            {files.length === 0 ? (
                <FileUploadZone multiple={false} maxFiles={1} acceptedFormats={[".pdf"]} />
            ) : (
                <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto">
                    <div className="bg-white p-6 rounded-xl border border-border shadow-sm flex items-center gap-4">
                        <div className="h-12 w-12 bg-red-100 text-red-600 rounded flex items-center justify-center font-bold text-lg">
                            PDF
                        </div>
                        <div className="flex-1">
                            <p className="font-medium">{files[0].file.name}</p>
                            <p className="text-xs text-text-secondary">{(files[0].file.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => clearFiles()}>
                            <RefreshCw className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className="flex justify-end">
                        <Button
                            size="xl"
                            onClick={handleConvert}
                            isLoading={isProcessing}
                        >
                            Convert to JPG <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                    </div>
                </div>
            )}
        </ToolPageLayout>
    )
}
