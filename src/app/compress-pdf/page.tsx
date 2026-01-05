"use client"

import * as React from "react"
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"
import { FileUploadZone } from "@/components/upload/FileUploadZone"
import { useAppStore } from "@/store/useAppStore"
import { Button } from "@/components/ui/Button"
import { toast } from "sonner"
import { ArrowRight, RefreshCw, Download, Settings2, Zap, Gauge } from "lucide-react"
import { SuccessView } from "@/components/tools/SuccessView"

export default function CompressPdfPage() {
    const { files, isProcessing, setIsProcessing, clearFiles } = useAppStore()
    const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null)
    const [fileName, setFileName] = React.useState<string | null>(null)
    const [level, setLevel] = React.useState<"extreme" | "recommended" | "less">("recommended")
    const [stats, setStats] = React.useState<{ original: number; compressed: number } | null>(null)

    React.useEffect(() => {
        return () => clearFiles()
    }, [clearFiles])

    const handleCompress = async () => {
        if (files.length === 0) return

        setIsProcessing(true)
        try {
            const formData = new FormData()
            formData.append("file", files[0].file)
            formData.append("level", level)

            const res = await fetch("/api/compress", {
                method: "POST",
                body: formData
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({ error: "Compression failed" }))
                throw new Error(err.error || "Compression failed")
            }

            const blob = await res.blob()

            // Calc size reduction
            const originalSize = files.reduce((acc, f) => acc + f.file.size, 0)
            const newSize = blob.size
            setStats({ original: originalSize, compressed: newSize }) // Simple single file logic
            // Ideally if multiple files, API returns zip or we process individually?
            // Compress API handles multiple files by returning ZIP or single PDF?
            // Since we use blob here, we assume single blob response (zip or pdf).

            const url = window.URL.createObjectURL(blob)
            setDownloadUrl(url)

            const disposition = res.headers.get("Content-Disposition")
            let filename = `compressed-${Date.now()}.pdf`
            if (disposition && disposition.includes("filename=")) {
                const match = disposition.match(/filename="?([^"]+)"?/)
                if (match && match[1]) {
                    filename = match[1]
                }
            }
            setFileName(filename)
            toast.success("Compressed Successfully!")

        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed")
        } finally {
            setIsProcessing(false)
        }
    }

    const formatSize = (bytes: number) => (bytes / 1024 / 1024).toFixed(2) + " MB"

    if (downloadUrl && fileName) {
        return (
            <SuccessView
                title="PDF Compressed"
                message="Your PDF is now smaller."
                downloadUrl={downloadUrl}
                fileName={fileName}
                onReset={() => {
                    setDownloadUrl(null)
                    setFileName(null)
                    setStats(null)
                    clearFiles()
                }}
            >
                <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">
                        {stats?.original && stats?.compressed ? Math.round((1 - stats.compressed / stats.original) * 100) : 0}% Smaller
                    </p>
                    <p className="text-xs text-text-secondary mt-2">
                        {(stats?.compressed ? stats.compressed / 1024 : 0).toFixed(2)} KB
                    </p>
                </div>
            </SuccessView>
        )
    }

    return (
        <ToolPageLayout
            title="Compress PDF file"
            description="Reduce file size while optimizing for maximal PDF quality."
        >
            {files.length === 0 ? (
                <FileUploadZone multiple={false} maxFiles={1} acceptedFormats={[".pdf"]} />
            ) : (
                <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Compression Options */}
                        <button
                            onClick={() => setLevel("extreme")}
                            className={`p-6 border rounded-xl text-left transition-all hover:shadow-md ${level === "extreme" ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border bg-white"}`}
                        >
                            <div className="h-10 w-10 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center mb-4">
                                <Zap className="h-5 w-5" />
                            </div>
                            <h3 className="font-bold mb-1">Extreme Compression</h3>
                            <p className="text-sm text-text-secondary">Less quality, high compression. Good for text.</p>
                        </button>

                        <button
                            onClick={() => setLevel("recommended")}
                            className={`p-6 border rounded-xl text-left transition-all hover:shadow-md ${level === "recommended" ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border bg-white"}`}
                        >
                            <div className="h-10 w-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center mb-4">
                                <Settings2 className="h-5 w-5" />
                            </div>
                            <h3 className="font-bold mb-1">Recommended</h3>
                            <p className="text-sm text-text-secondary">Good quality, good compression. Default choice.</p>
                        </button>

                        <button
                            onClick={() => setLevel("less")}
                            className={`p-6 border rounded-xl text-left transition-all hover:shadow-md ${level === "less" ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border bg-white"}`}
                        >
                            <div className="h-10 w-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mb-4">
                                <Gauge className="h-5 w-5" />
                            </div>
                            <h3 className="font-bold mb-1">Less Compression</h3>
                            <p className="text-sm text-text-secondary">High quality, less compression. Large images.</p>
                        </button>
                    </div>

                    <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-border">
                        <div className="flex items-center gap-3">
                            <div className="font-medium">{files[0].file.name}</div>
                            <span className="text-sm text-text-secondary">({formatSize(files[0].file.size)})</span>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="ghost" onClick={() => clearFiles()}>Cancel</Button>
                            <Button size="lg" onClick={handleCompress} isLoading={isProcessing}>
                                Compress PDF <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </ToolPageLayout>
    )
}
