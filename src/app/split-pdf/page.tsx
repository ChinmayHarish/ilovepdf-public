"use client"

import * as React from "react"
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"
import { FileUploadZone } from "@/components/upload/FileUploadZone"
import { useAppStore } from "@/store/useAppStore"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
// Wait, I don't have a Label component yet. I'll use standard label or create one. 
// I'll create a simple Label in-line or use a div.
// Don't have RadioGroup either. I'll stick to standard HTML inputs for speed or create them.
// I'll use standard inputs for now to avoid dependency hell.
import { toast } from "sonner"
import { ArrowRight, Scissors, RefreshCw, Download } from "lucide-react"
import { SuccessView } from "@/components/tools/SuccessView"

export default function SplitPdfPage() {
    const { files, isProcessing, setIsProcessing, clearFiles } = useAppStore()
    const [mode, setMode] = React.useState<"ranges" | "all">("ranges")
    const [ranges, setRanges] = React.useState("")
    const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null)
    const [fileName, setFileName] = React.useState<string | null>(null)

    // Cleanup
    React.useEffect(() => {
        return () => clearFiles()
    }, [clearFiles])

    // Split Logic
    const handleSplit = async () => {
        if (files.length === 0) return

        setIsProcessing(true)
        try {
            const formData = new FormData()
            formData.append("file", files[0].file)
            formData.append("extractAll", (mode === "all").toString())
            formData.append("ranges", ranges)

            const res = await fetch("/api/split", {
                method: "POST",
                body: formData
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({ error: "Split failed" }))
                throw new Error(err.error || "Split failed")
            }

            const blob = await res.blob()
            const url = window.URL.createObjectURL(blob)
            setDownloadUrl(url)

            const disposition = res.headers.get("Content-Disposition")
            let filename = `split-${Date.now()}.zip` // Usually zip for split? API logic: if 1 file, PDF, else Zip.
            // But we can trust header.
            if (disposition && disposition.includes("filename=")) {
                const match = disposition.match(/filename="?([^"]+)"?/)
                if (match && match[1]) {
                    filename = match[1]
                }
            }
            setFileName(filename)
            toast.success("Split Successfully!")

        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed")
        } finally {
            setIsProcessing(false)
        }
    }

    // Success View
    if (downloadUrl && fileName) {
        return (
            <SuccessView
                title="Split PDF Successful"
                message="Your PDF has been split."
                downloadUrl={downloadUrl}
                fileName={fileName}
                onReset={() => {
                    setDownloadUrl(null)
                    setFileName(null)
                    clearFiles()
                    setRanges("")
                }}
            />
        )
    }

    return (
        <ToolPageLayout
            title="Split PDF file"
            description="Select pages or ranges to extract into a new PDF document."
        >
            {files.length === 0 ? (
                <FileUploadZone multiple={false} maxFiles={1} acceptedFormats={[".pdf"]} />
            ) : (
                <div className="flex flex-col gap-8 w-full max-w-2xl mx-auto">
                    <div className="bg-white p-6 rounded-xl border border-border shadow-sm">
                        <div className="flex items-center gap-4 mb-6 pb-4 border-b border-border">
                            <div className="h-12 w-12 bg-red-50 text-red-600 rounded flex items-center justify-center font-bold text-xl">
                                PDF
                            </div>
                            <div className="flex-1">
                                <p className="font-medium text-lg">{files[0].file.name}</p>
                                <p className="text-sm text-text-secondary">{(files[0].file.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => clearFiles()}>
                                <RefreshCw className="h-4 w-4" />
                            </Button>
                        </div>

                        <div className="space-y-6">
                            <div className="flex flex-col gap-3">
                                <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                                    <input
                                        type="radio"
                                        name="mode"
                                        value="ranges"
                                        checked={mode === "ranges"}
                                        onChange={() => setMode("ranges")}
                                        className="h-4 w-4 text-primary border-gray-300 focus:ring-primary"
                                    />
                                    <div className="flex-1">
                                        <span className="font-medium block">Custom Ranges</span>
                                        <span className="text-sm text-text-secondary">Extract specific pages (e.g., 1-5, 8, 11-13)</span>
                                    </div>
                                </label>

                                {mode === "ranges" && (
                                    <div className="ml-7">
                                        <input
                                            type="text"
                                            placeholder="Example: 1-5, 8, 11-13"
                                            className="w-full p-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
                                            value={ranges}
                                            onChange={(e) => setRanges(e.target.value)}
                                        />
                                    </div>
                                )}

                                <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors opacity-50">
                                    <input
                                        type="radio"
                                        name="mode"
                                        value="all"
                                        checked={mode === "all"}
                                        onChange={() => setMode("all")}
                                        disabled
                                        className="h-4 w-4 text-primary border-gray-300 focus:ring-primary"
                                    />
                                    <div className="flex-1">
                                        <span className="font-medium block">Extract all pages (Coming Soon)</span>
                                        <span className="text-sm text-text-secondary">Save every page as a separate PDF file.</span>
                                    </div>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end">
                        <Button
                            size="xl"
                            onClick={handleSplit}
                            isLoading={isProcessing}
                            disabled={isProcessing || (mode === "ranges" && !ranges.trim())}
                        >
                            Split PDF <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                    </div>
                </div>
            )}
        </ToolPageLayout>
    )
}
