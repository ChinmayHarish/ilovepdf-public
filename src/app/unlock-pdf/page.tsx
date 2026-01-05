"use client"

import * as React from "react"
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"
import { FileUploadZone } from "@/components/upload/FileUploadZone"
import { useAppStore } from "@/store/useAppStore"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { toast } from "sonner"
import { ArrowRight, RefreshCw, Download, Unlock } from "lucide-react"

export default function UnlockPdfPage() {
    const { files, isProcessing, setIsProcessing, clearFiles } = useAppStore()
    const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null)
    const [fileName, setFileName] = React.useState<string | null>(null)
    const [password, setPassword] = React.useState("")

    React.useEffect(() => {
        return () => clearFiles()
    }, [clearFiles])

    const handleUnlock = async () => {
        if (files.length === 0) return

        setIsProcessing(true)
        try {
            const formData = new FormData()
            formData.append("file", files[0].file)
            formData.append("password", password)

            const res = await fetch("/api/utilities/unlock", {
                method: "POST",
                body: formData
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({ error: "Unlock failed" }))
                throw new Error(err.error || "Unlock failed")
            }

            const blob = await res.blob()
            const url = window.URL.createObjectURL(blob)
            setDownloadUrl(url)

            const disposition = res.headers.get("Content-Disposition")
            let filename = `unlocked-${Date.now()}.pdf`
            if (disposition && disposition.includes("filename=")) {
                const match = disposition.match(/filename="?([^"]+)"?/)
                if (match && match[1]) {
                    filename = match[1]
                }
            }
            setFileName(filename)
            toast.success("Unlocked Successfully!")

        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed")
        } finally {
            setIsProcessing(false)
        }
    }

    if (downloadUrl && fileName) {
        return (
            <ToolPageLayout
                title="PDF Unlocked"
                description="Security has been removed from your document."
            >
                <div className="flex flex-col items-center justify-center p-8 bg-white border border-border rounded-xl shadow-sm max-w-sm mx-auto">
                    <div className="h-16 w-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                        <Download className="h-8 w-8" />
                    </div>
                    <Button size="xl" asChild className="mb-4 w-full">
                        <a href={downloadUrl} download={fileName}>Download Unlocked PDF</a>
                    </Button>
                    <Button variant="ghost" onClick={() => {
                        setDownloadUrl(null)
                        setFileName(null)
                        clearFiles()
                        setPassword("")
                    }}>
                        <RefreshCw className="mr-2 h-4 w-4" /> Unlock another PDF
                    </Button>
                </div>
            </ToolPageLayout>
        )
    }

    return (
        <ToolPageLayout
            title="Unlock PDF"
            description="Remove password security from your PDF."
        >
            {files.length === 0 ? (
                <FileUploadZone multiple={false} maxFiles={1} acceptedFormats={[".pdf"]} />
            ) : (
                <div className="flex flex-col gap-8 w-full max-w-md mx-auto">
                    <div className="bg-white p-8 rounded-xl border border-border shadow-sm">
                        <div className="flex items-center gap-3 mb-6 p-3 bg-gray-50 rounded-lg">
                            <Unlock className="h-5 w-5 text-gray-400" />
                            <span className="font-medium truncate flex-1">{files[0].file.name}</span>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => clearFiles()}>
                                <RefreshCw className="h-3 w-3" />
                            </Button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium mb-1 block">Enter Password</label>
                                <Input
                                    type="password"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <Button
                            size="xl"
                            className="w-full mt-8"
                            onClick={handleUnlock}
                            isLoading={isProcessing}
                            disabled={!password}
                        >
                            Unlock PDF
                        </Button>
                    </div>
                </div>
            )}
        </ToolPageLayout>
    )
}
