"use client"

import * as React from "react"
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"
import { FileUploadZone } from "@/components/upload/FileUploadZone"
import { useAppStore } from "@/store/useAppStore"
import { Button } from "@/components/ui/Button"
import { toast } from "sonner"
import { ArrowRight, RefreshCw, Download, Hash } from "lucide-react"

export default function PageNumbersPdfPage() {
    const { files, isProcessing, setIsProcessing, clearFiles } = useAppStore()
    const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null)
    const [fileName, setFileName] = React.useState<string | null>(null)
    const [position, setPosition] = React.useState("bottom-center")

    React.useEffect(() => {
        return () => clearFiles()
    }, [clearFiles])

    const handleAddNumbers = async () => {
        if (files.length === 0) return

        setIsProcessing(true)
        try {
            const formData = new FormData()
            formData.append("file", files[0].file)
            formData.append("position", position)

            const res = await fetch("/api/utilities/page-numbers", {
                method: "POST",
                body: formData
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({ error: "Failed to add page numbers" }))
                throw new Error(err.error || "Failed to add page numbers")
            }

            const blob = await res.blob()
            const url = window.URL.createObjectURL(blob)
            setDownloadUrl(url)

            const disposition = res.headers.get("Content-Disposition")
            let filename = `numbered-${Date.now()}.pdf`
            if (disposition && disposition.includes("filename=")) {
                const match = disposition.match(/filename="?([^"]+)"?/)
                if (match && match[1]) {
                    filename = match[1]
                }
            }
            setFileName(filename)
            toast.success("Page Numbers Added!")

        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed")
        } finally {
            setIsProcessing(false)
        }
    }

    if (downloadUrl && fileName) {
        return (
            <ToolPageLayout
                title="Page Numbers Added"
                description="Your document now has page numbers."
            >
                <div className="flex flex-col items-center justify-center p-8 bg-white border border-border rounded-xl shadow-sm max-w-sm mx-auto">
                    <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-6">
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
                        <RefreshCw className="mr-2 h-4 w-4" /> Add Page Numbers again
                    </Button>
                </div>
            </ToolPageLayout>
        )
    }

    return (
        <ToolPageLayout
            title="Page Numbers"
            description="Add page numbers to your PDF document. Choose position freely."
        >
            {files.length === 0 ? (
                <FileUploadZone multiple={false} maxFiles={1} acceptedFormats={[".pdf"]} />
            ) : (
                <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto">
                    {/* Visual Selector */}
                    <div className="bg-white p-8 rounded-xl border border-border flex flex-col items-center">
                        <h3 className="font-bold mb-6">Select Position</h3>

                        <div className="aspect-[3/4] w-48 bg-white border-2 border-dashed border-gray-300 relative shadow-sm">
                            {/* Grid of buttons for position */}
                            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 gap-1 p-2">
                                {/* Top Row */}
                                <button className={`hover:bg-red-50 rounded flex items-start justify-start p-1 ${position === 'top-left' ? 'bg-red-100 ring-2 ring-red-500' : ''}`} onClick={() => setPosition('top-left')}><div className={`h-2 w-2 rounded-full ${position === 'top-left' ? 'bg-red-500' : 'bg-gray-200'}`}></div></button>
                                <button className={`hover:bg-red-50 rounded flex items-start justify-center p-1 ${position === 'top-center' ? 'bg-red-100 ring-2 ring-red-500' : ''}`} onClick={() => setPosition('top-center')}><div className={`h-2 w-2 rounded-full ${position === 'top-center' ? 'bg-red-500' : 'bg-gray-200'}`}></div></button>
                                <button className={`hover:bg-red-50 rounded flex items-start justify-end p-1 ${position === 'top-right' ? 'bg-red-100 ring-2 ring-red-500' : ''}`} onClick={() => setPosition('top-right')}><div className={`h-2 w-2 rounded-full ${position === 'top-right' ? 'bg-red-500' : 'bg-gray-200'}`}></div></button>

                                {/* Middle Row (Empty/disabled usually) */}
                                <div></div><div></div><div></div>

                                {/* Bottom Row */}
                                <button className={`hover:bg-red-50 rounded flex items-end justify-start p-1 ${position === 'bottom-left' ? 'bg-red-100 ring-2 ring-red-500' : ''}`} onClick={() => setPosition('bottom-left')}><div className={`h-2 w-2 rounded-full ${position === 'bottom-left' ? 'bg-red-500' : 'bg-gray-200'}`}></div></button>
                                <button className={`hover:bg-red-50 rounded flex items-end justify-center p-1 ${position === 'bottom-center' ? 'bg-red-100 ring-2 ring-red-500' : ''}`} onClick={() => setPosition('bottom-center')}><div className={`h-2 w-2 rounded-full ${position === 'bottom-center' ? 'bg-red-500' : 'bg-gray-200'}`}></div></button>
                                <button className={`hover:bg-red-50 rounded flex items-end justify-end p-1 ${position === 'bottom-right' ? 'bg-red-100 ring-2 ring-red-500' : ''}`} onClick={() => setPosition('bottom-right')}><div className={`h-2 w-2 rounded-full ${position === 'bottom-right' ? 'bg-red-500' : 'bg-gray-200'}`}></div></button>
                            </div>
                            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-xs text-gray-300 font-bold">CONTENT</div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-border shadow-sm">
                        <span className="font-medium text-sm text-gray-600">Position: <span className="text-black font-bold capitalize">{position.replace("-", " ")}</span></span>

                        <div className="flex gap-2">
                            <Button variant="ghost" onClick={() => clearFiles()}>Cancel</Button>
                            <Button size="lg" onClick={handleAddNumbers} isLoading={isProcessing}>
                                Add Page Numbers
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </ToolPageLayout>
    )
}
