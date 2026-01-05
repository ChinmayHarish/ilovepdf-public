"use client"

import React, { useState, useRef } from "react"
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { QRCodeSVG } from "qrcode.react"
import { Download, Share2, Copy, RefreshCw } from "lucide-react"
import { toast } from "sonner"

export default function QrCodePage() {
    const [text, setText] = useState("https://ilovepdf.com")
    const [fgColor, setFgColor] = useState("#000000")
    const [bgColor, setBgColor] = useState("#ffffff")
    const [size, setSize] = useState(256)
    const qrRef = useRef<SVGSVGElement>(null)

    const handleDownload = (format: 'png' | 'svg') => {
        if (!qrRef.current) return

        if (format === 'svg') {
            const svgData = new XMLSerializer().serializeToString(qrRef.current)
            const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" })
            saveBlob(blob, `qrcode.svg`)
        } else {
            const canvas = document.createElement("canvas")
            const svg = qrRef.current
            const svgData = new XMLSerializer().serializeToString(svg)
            const img = new Image()
            const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" })
            const url = URL.createObjectURL(blob)

            img.onload = () => {
                canvas.width = size
                canvas.height = size
                const ctx = canvas.getContext("2d")
                if (ctx) {
                    ctx.drawImage(img, 0, 0)
                    canvas.toBlob((blob) => {
                        if (blob) saveBlob(blob, `qrcode.png`)
                    })
                }
                URL.revokeObjectURL(url)
            }
            img.src = url
        }
    }

    const saveBlob = (blob: Blob, filename: string) => {
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = filename
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
        toast.success(`Downloaded ${filename}`)
    }

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(text)
            toast.success("Content copied to clipboard")
        } catch (err) {
            toast.error("Failed to copy")
        }
    }

    return (
        <ToolPageLayout
            title="QR Code Generator"
            description="Create custom QR codes for URLs, text, and more."
        >
            <div className="flex flex-col lg:flex-row gap-8 w-full max-w-5xl mx-auto items-start">

                {/* Controls */}
                <div className="w-full lg:w-1/2 p-6 bg-white rounded-xl shadow-sm border border-gray-200 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Content</label>
                        <Input
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Enter URL or text"
                            className="w-full"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Background</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="color"
                                    value={bgColor}
                                    onChange={(e) => setBgColor(e.target.value)}
                                    className="h-10 w-10 p-1 rounded cursor-pointer border border-gray-300"
                                />
                                <span className="text-sm font-mono text-gray-500">{bgColor}</span>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Foreground</label>
                            <div className="flex items-center gap-2">
                                <input
                                    type="color"
                                    value={fgColor}
                                    onChange={(e) => setFgColor(e.target.value)}
                                    className="h-10 w-10 p-1 rounded cursor-pointer border border-gray-300"
                                />
                                <span className="text-sm font-mono text-gray-500">{fgColor}</span>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Size: {size}px</label>
                        <input
                            type="range"
                            min="128"
                            max="1024"
                            step="32"
                            value={size}
                            onChange={(e) => setSize(Number(e.target.value))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                    </div>

                    <div className="pt-4 border-t flex gap-2">
                        <Button variant="outline" onClick={copyToClipboard} className="flex-1">
                            <Copy className="h-4 w-4 mr-2" /> Copy Text
                        </Button>
                        <Button variant="ghost" onClick={() => {
                            setText("https://ilovepdf.com")
                            setFgColor("#000000")
                            setBgColor("#ffffff")
                        }}>
                            <RefreshCw className="h-4 w-4" /> Reset
                        </Button>
                    </div>
                </div>

                {/* Preview */}
                <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 bg-gray-50 rounded-xl border border-gray-200 min-h-[400px]">
                    <div className="bg-white p-4 shadow-lg rounded-lg mb-8">
                        <QRCodeSVG
                            value={text}
                            size={parseInt(size.toString())} // SVG display size (responsive in container actually better, but this works)
                            bgColor={bgColor}
                            fgColor={fgColor}
                            level={"H"}
                            includeMargin={false}
                            ref={qrRef}
                            style={{ width: '100%', maxWidth: '300px', height: 'auto' }}
                        />
                    </div>

                    <div className="flex gap-4 w-full max-w-xs">
                        <Button onClick={() => handleDownload('png')} className="flex-1">
                            <Download className="h-4 w-4 mr-2" /> PNG
                        </Button>
                        <Button variant="outline" onClick={() => handleDownload('svg')} className="flex-1">
                            <Download className="h-4 w-4 mr-2" /> SVG
                        </Button>
                    </div>
                </div>

            </div>
        </ToolPageLayout>
    )
}
