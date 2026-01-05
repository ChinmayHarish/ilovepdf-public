"use client"

import * as React from "react"
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"
import { useAppStore } from "@/store/useAppStore"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { toast } from "sonner"
import { ArrowRight, RefreshCw, Download, Globe } from "lucide-react"

export default function HtmlToPdfPage() {
    const { isProcessing, setIsProcessing } = useAppStore()
    const [url, setUrl] = React.useState("")
    const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null)

    const handleConvert = async () => {
        if (!url) return

        setIsProcessing(true)
        try {
            const formData = new FormData()
            formData.append("url", url)

            const res = await fetch("/api/convert/html-to-pdf", {
                method: "POST",
                body: formData
            })

            if (!res.ok) {
                const err = await res.json()
                throw new Error(err.error || "Conversion failed")
            }

            const data = await res.json()
            setDownloadUrl(data.downloadUrl)
            toast.success("Converted Successfully!")

        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed")
        } finally {
            setIsProcessing(false)
        }
    }

    if (downloadUrl) {
        return (
            <ToolPageLayout
                title="Website Converted"
                description="Your webpage has been captured as a PDF."
            >
                <div className="flex flex-col items-center justify-center p-8 bg-white border border-border rounded-xl shadow-sm max-w-sm mx-auto">
                    <div className="h-16 w-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-6">
                        <Download className="h-8 w-8" />
                    </div>
                    <Button size="xl" asChild className="mb-4 w-full">
                        <a href={downloadUrl} download>Download PDF</a>
                    </Button>
                    <Button variant="ghost" onClick={() => {
                        setDownloadUrl(null)
                        setUrl("")
                    }}>
                        <RefreshCw className="mr-2 h-4 w-4" /> Convert another URL
                    </Button>
                </div>
            </ToolPageLayout>
        )
    }

    return (
        <ToolPageLayout
            title="HTML to PDF"
            description="Convert any webpage to PDF by simply entering its URL."
        >
            <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto">
                <div className="bg-white p-8 rounded-xl border border-border shadow-sm">
                    <div className="flex items-center gap-4 mb-6">
                        <Globe className="h-6 w-6 text-gray-400" />
                        <div className="flex-1">
                            <label className="text-sm font-bold text-text-primary mb-1 block">Webpage URL</label>
                            <Input
                                placeholder="www.google.com"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                className="text-lg py-6"
                            />
                        </div>
                    </div>

                    <Button
                        className="w-full"
                        size="xl"
                        onClick={handleConvert}
                        isLoading={isProcessing}
                        disabled={!url.trim() || isProcessing}
                    >
                        Convert to PDF <ArrowRight className="ml-2 h-5 w-5" />
                    </Button>
                </div>

                <p className="text-center text-sm text-text-secondary">
                    Note: Conversion may take a few seconds depending on the website size.
                </p>
            </div>
        </ToolPageLayout>
    )
}
