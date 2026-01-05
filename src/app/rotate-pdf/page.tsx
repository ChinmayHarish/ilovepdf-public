"use client"

import * as React from "react"
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"
import { FileUploadZone } from "@/components/upload/FileUploadZone"
import { useAppStore } from "@/store/useAppStore"
import { Button } from "@/components/ui/Button"
import { toast } from "sonner"
import { ArrowRight, RefreshCw, Download, RotateCw } from "lucide-react"
import { SuccessView } from "@/components/tools/SuccessView"

export default function RotatePdfPage() {
    const { files, isProcessing, setIsProcessing, clearFiles } = useAppStore()
    const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null)
    const [fileName, setFileName] = React.useState<string | null>(null)

    // Just "Right" (90) for now as MVP. 
    // Full UI would include "Left", "180", or per-page rotation.
    const [rotation, setRotation] = React.useState<90 | 180 | 270>(90);

    React.useEffect(() => {
        return () => clearFiles()
    }, [clearFiles])

    const handleRotate = async () => {
        if (files.length === 0) return

        setIsProcessing(true)
        try {
            const formData = new FormData()
            formData.append("file", files[0].file)
            formData.append("rotation", rotation.toString())

            const res = await fetch("/api/utilities/rotate", {
                method: "POST",
                body: formData
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({ error: "Rotation failed" }))
                throw new Error(err.error || "Rotation failed")
            }

            const blob = await res.blob()
            const url = window.URL.createObjectURL(blob)
            setDownloadUrl(url)

            const disposition = res.headers.get("Content-Disposition")
            let filename = `rotated-${Date.now()}.pdf`
            if (disposition && disposition.includes("filename=")) {
                const match = disposition.match(/filename="?([^"]+)"?/)
                if (match && match[1]) {
                    filename = match[1]
                }
            }
            setFileName(filename)
            toast.success("Rotated Successfully!")

        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed")
        } finally {
            setIsProcessing(false)
        }
    }

    if (downloadUrl && fileName) {
        return (
            <SuccessView
                title="PDF Rotated"
                message="Your PDF has been rotated successfully."
                downloadUrl={downloadUrl}
                fileName={fileName}
                onReset={() => {
                    setDownloadUrl(null)
                    setFileName(null)
                    clearFiles()
                }}
            />
        )
    }

    return (
        <ToolPageLayout
            title="Rotate PDF"
            description="Rotate your PDF pages. Simply select your file and choose the rotation angle."
        >
            {files.length === 0 ? (
                <FileUploadZone multiple={false} maxFiles={1} acceptedFormats={[".pdf"]} />
            ) : (
                <div className="flex flex-col gap-8 w-full max-w-2xl mx-auto">
                    <div className="bg-white p-8 rounded-xl border border-border flex flex-col items-center">
                        <div className="h-24 w-20 border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 mb-6 relative transition-transform duration-500"
                            style={{ transform: `rotate(${rotation}deg)` }}
                        >
                            <span className="font-bold text-gray-400 text-xs tracking-wider">PDF</span>
                        </div>

                        <div className="flex gap-4">
                            <Button
                                variant={rotation === 90 ? "primary" : "outline"}
                                onClick={() => setRotation(90)}
                            >
                                90° Right
                            </Button>
                            <Button
                                variant={rotation === 180 ? "primary" : "outline"}
                                onClick={() => setRotation(180)}
                            >
                                180°
                            </Button>
                            <Button
                                variant={rotation === 270 ? "primary" : "outline"}
                                onClick={() => setRotation(270)}
                            >
                                90° Left
                            </Button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-border">
                        <div className="flex items-center gap-3">
                            <div className="font-medium">{files[0].file.name}</div>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="ghost" onClick={() => clearFiles()}>Cancel</Button>
                            <Button size="lg" onClick={handleRotate} isLoading={isProcessing}>
                                Rotate PDF <ArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </ToolPageLayout>
    )
}
