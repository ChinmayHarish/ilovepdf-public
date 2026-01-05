"use client"

import * as React from "react"
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"
import { FileUploadZone } from "@/components/upload/FileUploadZone"
import { useAppStore } from "@/store/useAppStore"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { toast } from "sonner"
import { ArrowRight, RefreshCw, Download, Lock } from "lucide-react"

export default function ProtectPdfPage() {
    const { files, isProcessing, setIsProcessing, clearFiles } = useAppStore()
    const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null)
    const [fileName, setFileName] = React.useState<string | null>(null)

    const [password, setPassword] = React.useState("")
    const [confirmPassword, setConfirmPassword] = React.useState("")

    React.useEffect(() => {
        return () => clearFiles()
    }, [clearFiles])

    const handleProtect = async () => {
        if (files.length === 0) return
        if (password !== confirmPassword) {
            toast.error("Passwords do not match")
            return
        }
        if (password.length < 3) {
            toast.error("Password must be at least 3 characters")
            return
        }

        setIsProcessing(true)
        try {
            const formData = new FormData()
            formData.append("file", files[0].file)
            formData.append("password", password)

            const res = await fetch("/api/utilities/protect", {
                method: "POST",
                body: formData
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({ error: "Protection failed" }))
                throw new Error(err.error || "Protection failed")
            }

            const blob = await res.blob()
            const url = window.URL.createObjectURL(blob)
            setDownloadUrl(url)

            const disposition = res.headers.get("Content-Disposition")
            let filename = `protected-${Date.now()}.pdf`
            if (disposition && disposition.includes("filename=")) {
                const match = disposition.match(/filename="?([^"]+)"?/)
                if (match && match[1]) {
                    filename = match[1]
                }
            }
            setFileName(filename)
            toast.success("Protected Successfully!")

        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed")
        } finally {
            setIsProcessing(false)
        }
    }

    if (downloadUrl && fileName) {
        return (
            <ToolPageLayout
                title="PDF Protected"
                description="Your document is now encrypted."
            >
                <div className="flex flex-col items-center justify-center p-8 bg-white border border-border rounded-xl shadow-sm max-w-sm mx-auto">
                    <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-6">
                        <Download className="h-8 w-8" />
                    </div>
                    <Button size="xl" asChild className="mb-4 w-full">
                        <a href={downloadUrl} download={fileName}>Download Protected PDF</a>
                    </Button>
                    <Button variant="ghost" onClick={() => {
                        setDownloadUrl(null)
                        setFileName(null)
                        clearFiles()
                        setPassword("")
                        setConfirmPassword("")
                    }}>
                        <RefreshCw className="mr-2 h-4 w-4" /> Protect another PDF
                    </Button>
                </div>
            </ToolPageLayout>
        )
    }

    return (
        <ToolPageLayout
            title="Protect PDF"
            description="Encrypt your PDF with a password. Ensure unauthorized users cannot open it."
        >
            {files.length === 0 ? (
                <FileUploadZone multiple={false} maxFiles={1} acceptedFormats={[".pdf"]} />
            ) : (
                <div className="flex flex-col gap-8 w-full max-w-md mx-auto">
                    <div className="bg-white p-8 rounded-xl border border-border shadow-sm">
                        <div className="flex items-center gap-3 mb-6 p-3 bg-gray-50 rounded-lg">
                            <Lock className="h-5 w-5 text-gray-400" />
                            <span className="font-medium truncate flex-1">{files[0].file.name}</span>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => clearFiles()}>
                                <RefreshCw className="h-3 w-3" />
                            </Button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium mb-1 block">Set Password</label>
                                <Input
                                    type="password"
                                    placeholder="Enter password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium mb-1 block">Repeat Password</label>
                                <Input
                                    type="password"
                                    placeholder="Repeat password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        <Button
                            size="xl"
                            className="w-full mt-8"
                            onClick={handleProtect}
                            isLoading={isProcessing}
                            disabled={!password || !confirmPassword}
                        >
                            Protect PDF
                        </Button>
                    </div>
                </div>
            )}
        </ToolPageLayout>
    )
}
