"use client"

import * as React from "react"
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"
import { FileUploadZone } from "@/components/upload/FileUploadZone"
import { useAppStore } from "@/store/useAppStore"
import { Button } from "@/components/ui/Button"
import { toast } from "sonner"
import { ArrowRight, RefreshCw, Download, FileImage, LayoutTemplate, Maximize, Scan } from "lucide-react"

export default function JpgToPdfPage() {
    const { files, isProcessing, setIsProcessing, clearFiles } = useAppStore()
    const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null)
    const [fileName, setFileName] = React.useState<string | null>(null)

    // Options
    const [orientation, setOrientation] = React.useState<"portrait" | "landscape">("portrait")
    const [margin, setMargin] = React.useState<"small" | "big" | "none">("small")

    React.useEffect(() => {
        return () => clearFiles()
    }, [clearFiles])

    const handleConvert = async () => {
        if (files.length === 0) return

        setIsProcessing(true)
        try {
            const formData = new FormData()
            files.forEach(f => formData.append("files", f.file))
            formData.append("orientation", orientation)
            formData.append("margin", margin)

            const res = await fetch("/api/convert/jpg-to-pdf", {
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
            let filename = `images-to-pdf-${Date.now()}.pdf`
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
                title="PDF Ready"
                description="Your images have been converted to PDF."
            >
                <div className="flex flex-col items-center justify-center p-8 bg-white border border-border rounded-xl shadow-sm max-w-sm mx-auto">
                    <div className="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                        <Download className="h-8 w-8" />
                    </div>
                    <Button size="xl" asChild className="mb-4 w-full">
                        <a href={downloadUrl} download={fileName}>Download PDF</a>
                    </Button>
                    <Button variant="ghost" onClick={() => {
                        setDownloadUrl(null)
                        setFileName(null)
                        clearFiles()
                    }}>
                        <RefreshCw className="mr-2 h-4 w-4" /> Convert more
                    </Button>
                </div>
            </ToolPageLayout>
        )
    }

    return (
        <ToolPageLayout
            title="JPG to PDF"
            description="Convert JPG images to PDF in seconds. Easily adjust orientation and margins."
        >
            {files.length === 0 ? (
                <FileUploadZone multiple={true} maxFiles={20} acceptedFormats={[".jpg", ".jpeg", ".png"]} />
            ) : (
                <div className="flex flex-col md:flex-row gap-8 w-full max-w-6xl mx-auto">
                    {/* Left: Files Grid/List placeholder (reuse Sortable maybe? Just simple grid for now) */}
                    <div className="flex-1 bg-white p-6 rounded-xl border border-border">
                        <h2 className="font-bold mb-4 flex items-center gap-2">
                            <FileImage className="h-5 w-5 text-primary" />
                            Selected Images ({files.length})
                        </h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {files.map((file, i) => (
                                <div key={file.id} className="relative aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden border border-border flex items-center justify-center group">
                                    {/* Ideally verify preview generation, for now assume URL exists or fallback */}
                                    {file.preview ? (
                                        <img src={file.preview} alt="preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-xs text-gray-400">{file.file.name}</span>
                                    )}
                                    <div className="absolute inset-x-0 bottom-0 bg-black/50 text-white text-[10px] p-1 truncate text-center">
                                        {i + 1}. {file.file.name}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <Button variant="ghost" className="mt-4 w-full" onClick={() => clearFiles()}>
                            Clear All
                        </Button>
                    </div>

                    {/* Right: Options Panel */}
                    <div className="w-full md:w-80 space-y-6">
                        <div className="bg-white p-6 rounded-xl border border-border">
                            <h3 className="font-bold mb-4">PDF Options</h3>

                            <div className="space-y-6">
                                {/* Orientation */}
                                <div>
                                    <label className="text-sm font-medium mb-2 block">Orientation</label>
                                    <div className="flex p-1 bg-gray-100 rounded-lg">
                                        <button
                                            onClick={() => setOrientation("portrait")}
                                            className={`flex-1 flex flex-col items-center py-2 rounded-md text-sm transition-all ${orientation === "portrait" ? "bg-white shadow-sm text-primary font-medium" : "text-text-secondary hover:bg-gray-200"}`}
                                        >
                                            <div className="h-6 w-4 border-2 border-current rounded-sm mb-1"></div>
                                            Portrait
                                        </button>
                                        <button
                                            onClick={() => setOrientation("landscape")}
                                            className={`flex-1 flex flex-col items-center py-2 rounded-md text-sm transition-all ${orientation === "landscape" ? "bg-white shadow-sm text-primary font-medium" : "text-text-secondary hover:bg-gray-200"}`}
                                        >
                                            <div className="h-4 w-6 border-2 border-current rounded-sm mb-1 mt-1"></div>
                                            Landscape
                                        </button>
                                    </div>
                                </div>

                                {/* Margin */}
                                <div>
                                    <label className="text-sm font-medium mb-2 block">Margin</label>
                                    <div className="flex p-1 bg-gray-100 rounded-lg">
                                        <button
                                            onClick={() => setMargin("none")}
                                            className={`flex-1 py-1.5 rounded-md text-xs transition-all ${margin === "none" ? "bg-white shadow-sm text-primary font-bold" : "text-text-secondary"}`}
                                        >
                                            No Margin
                                        </button>
                                        <button
                                            onClick={() => setMargin("small")}
                                            className={`flex-1 py-1.5 rounded-md text-xs transition-all ${margin === "small" ? "bg-white shadow-sm text-primary font-bold" : "text-text-secondary"}`}
                                        >
                                            Small
                                        </button>
                                        <button
                                            onClick={() => setMargin("big")}
                                            className={`flex-1 py-1.5 rounded-md text-xs transition-all ${margin === "big" ? "bg-white shadow-sm text-primary font-bold" : "text-text-secondary"}`}
                                        >
                                            Big
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <Button
                                className="w-full mt-8"
                                size="xl"
                                onClick={handleConvert}
                                isLoading={isProcessing}
                            >
                                Convert to PDF
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </ToolPageLayout>
    )
}
