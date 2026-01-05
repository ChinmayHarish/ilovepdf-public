"use client";

import React, { useState, useRef, useEffect } from "react";
import { ToolPageLayout } from "@/components/tools/ToolPageLayout";
import { FileUploadZone } from "@/components/upload/FileUploadZone";
import { Button } from "@/components/ui/Button";
import { Crop, Move } from "lucide-react";
import { toast } from "sonner";
import { Rnd } from "react-rnd";
import * as pdfjsLib from "pdfjs-dist";

export default function CropPdfClient() {
    const [file, setFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [pdfPageImage, setPdfPageImage] = useState<string | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Layout state
    const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
    const [cropBox, setCropBox] = useState({ x: 0, y: 0, width: 200, height: 200 });

    // Initialize PDF worker
    useEffect(() => {
        if (typeof window !== "undefined") {
            pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
        }
    }, []);

    const handleFilesSelected = async (files: File[]) => {
        if (files.length > 0) {
            const selectedFile = files[0];
            setFile(selectedFile);
            await loadFirstPage(selectedFile);
        }
    };

    const loadFirstPage = async (file: File) => {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
            const pdf = await loadingTask.promise;
            const page = await pdf.getPage(1);

            const scale = 1.5; // Render at reasonable quality
            const viewport = page.getViewport({ scale });

            const canvas = document.createElement("canvas");
            const context = canvas.getContext("2d");
            canvas.height = viewport.height;
            canvas.width = viewport.width;

            if (context) {
                // Cast to any to bypass type issues with pdfjs-dist and canvas render context
                await page.render({ canvasContext: context, viewport } as any).promise;
                setPdfPageImage(canvas.toDataURL());
            }
        } catch (error) {
            console.error(error);
            toast.error("Could not load PDF page preview");
        }
    };

    // Center crop box when image loads
    const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
        const { width, height } = e.currentTarget;
        setContainerSize({ width, height });
        setCropBox({
            x: width * 0.1,
            y: height * 0.1,
            width: width * 0.8,
            height: height * 0.8
        });
    };

    const handleCrop = async () => {
        if (!file) return;

        setIsProcessing(true);
        const formData = new FormData();
        formData.append("file", file);
        formData.append("viewWidth", containerSize.width.toString());
        formData.append("viewHeight", containerSize.height.toString());
        formData.append("selX", cropBox.x.toString());
        formData.append("selY", cropBox.y.toString());
        formData.append("selW", cropBox.width.toString());
        formData.append("selH", cropBox.height.toString());

        try {
            const response = await fetch("/api/utilities/crop", {
                method: "POST",
                body: formData,
            });

            if (!response.ok) throw new Error("Crop failed");

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `cropped-${file.name}`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
            toast.success("PDF Cropped Successfully!");
        } catch (error) {
            toast.error("Failed to crop PDF");
            console.error(error);
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <ToolPageLayout
            title="Crop PDF"
            description="Trim PDF margins, change page size, or cut out specific areas."
            icon={<Crop className="h-10 w-10 text-orange-500" />}
        >
            {!file ? (
                <FileUploadZone
                    onFilesSelected={handleFilesSelected}
                    accept={{ "application/pdf": [".pdf"] }}
                    maxFiles={1}
                    title="Select PDF file"
                    description="or drop PDF here"
                />
            ) : (
                <div className="flex flex-col items-center gap-8 w-full max-w-4xl mx-auto">
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-border w-full">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h3 className="font-semibold text-lg">Adjust Crop Area</h3>
                                <p className="text-sm text-gray-500">Drag and resize the box to select area</p>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" onClick={() => setFile(null)}>Change File</Button>
                                <Button onClick={handleCrop} isLoading={isProcessing}>
                                    <Crop className="w-4 h-4 mr-2" /> Crop PDF
                                </Button>
                            </div>
                        </div>

                        <div
                            ref={containerRef}
                            className="relative mx-auto bg-gray-100 overflow-hidden border border-gray-300 rounded-lg shadow-inner"
                            style={{
                                width: containerSize.width ? containerSize.width : 'auto',
                                height: containerSize.height ? containerSize.height : 'auto',
                                maxWidth: '100%'
                            }}
                        >
                            {pdfPageImage && (
                                <img
                                    src={pdfPageImage}
                                    alt="PDF Page"
                                    onLoad={handleImageLoad}
                                    className="max-w-full h-auto pointer-events-none select-none"
                                />
                            )}

                            {pdfPageImage && (
                                <Rnd
                                    size={{ width: cropBox.width, height: cropBox.height }}
                                    position={{ x: cropBox.x, y: cropBox.y }}
                                    onDragStop={(e, d) => setCropBox(prev => ({ ...prev, x: d.x, y: d.y }))}
                                    onResizeStop={(e, direction, ref, delta, position) => {
                                        setCropBox({
                                            width: parseFloat(ref.style.width),
                                            height: parseFloat(ref.style.height),
                                            ...position,
                                        });
                                    }}
                                    className="border-2 border-primary bg-primary/20"
                                    bounds="parent"
                                >
                                    <div className="w-full h-full relative group">
                                        <div className="absolute top-0 left-0 w-2 h-2 bg-primary cursor-nw-resize" />
                                        <div className="absolute top-0 right-0 w-2 h-2 bg-primary cursor-ne-resize" />
                                        <div className="absolute bottom-0 left-0 w-2 h-2 bg-primary cursor-sw-resize" />
                                        <div className="absolute bottom-0 right-0 w-2 h-2 bg-primary cursor-se-resize" />
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                            <Move className="w-6 h-6 text-white drop-shadow-md" />
                                        </div>
                                    </div>
                                </Rnd>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </ToolPageLayout>
    );
}
