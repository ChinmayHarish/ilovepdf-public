"use client";

import React, { useState, useEffect, useRef } from "react";
import { FileUploadZone } from "@/components/upload/FileUploadZone";
import { Button } from "@/components/ui/Button";
import * as fabric from "fabric";
import * as pdfjsLib from 'pdfjs-dist';
import { Loader2, Eraser, PenTool, Save } from "lucide-react";
import { toast } from "sonner";
import { ToolPageLayout } from "@/components/tools/ToolPageLayout";

// Ensure worker is available
// Use unpkg/cdnjs for worker to avoid build issues with local worker file in Next.js App Router for now
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export default function RedactEditor() {
    const [file, setFile] = useState<File | null>(null);
    const [canvas, setCanvas] = useState<fabric.Canvas | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [numPages, setNumPages] = useState(0);
    const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Reuse load logic
    useEffect(() => {
        if (!file) return;
        const loadPdf = async () => {
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            setPdfDoc(pdf);
            setNumPages(pdf.numPages);
            setCurrentPage(1);
        };
        loadPdf();
    }, [file]);

    useEffect(() => {
        if (!pdfDoc || !canvasRef.current || !containerRef.current) return;
        const renderPage = async () => {
            if (canvas) canvas.dispose();

            const page = await pdfDoc.getPage(currentPage);
            const containerWidth = containerRef.current!.clientWidth;
            const viewport = page.getViewport({ scale: 1 });
            const scale = (containerWidth - 40) / viewport.width;
            const scaledViewport = page.getViewport({ scale });

            const canvasEl = canvasRef.current!;
            canvasEl.width = scaledViewport.width;
            canvasEl.height = scaledViewport.height;

            const renderContext = document.createElement('canvas');
            renderContext.width = scaledViewport.width;
            renderContext.height = scaledViewport.height;
            const renderCtx = renderContext.getContext('2d');

            if (renderCtx) {
                // @ts-ignore
                await page.render({ canvasContext: renderCtx, viewport: scaledViewport }).promise;
                const imgData = renderContext.toDataURL('image/png');

                const newCanvas = new fabric.Canvas(canvasEl, {
                    width: scaledViewport.width,
                    height: scaledViewport.height,
                    isDrawingMode: false
                });

                const img = await fabric.FabricImage.fromURL(imgData);
                newCanvas.backgroundImage = img;
                newCanvas.renderAll();
                setCanvas(newCanvas);
            }
        };
        renderPage();
    }, [pdfDoc, currentPage]);

    const addRedactionBox = () => {
        if (!canvas) return;
        const rect = new fabric.Rect({
            left: 100,
            top: 100,
            fill: 'black',
            width: 200,
            height: 50,
            opacity: 1 // Solid black
        });
        canvas.add(rect);
        canvas.setActiveObject(rect);
    };

    const handleRedact = async () => {
        if (!canvas || !file) return;
        setIsProcessing(true);

        try {
            const originalBg = canvas.backgroundImage;
            canvas.backgroundImage = undefined;
            // canvas.backgroundColor = null;
            canvas.renderAll();

            const dataUrl = canvas.toDataURL({
                format: 'png',
                quality: 1,
                multiplier: 2,
                enableRetinaScaling: true
            });

            canvas.backgroundImage = originalBg;
            canvas.renderAll();

            const res = await fetch(dataUrl);
            const overlayBlob = await res.blob();

            const formData = new FormData();
            formData.append("file", file);
            formData.append(`overlay_${currentPage - 1}`, overlayBlob, "overlay.png");

            const saveRes = await fetch("/api/utilities/redact", {
                method: "POST",
                body: formData
            });

            if (!saveRes.ok) throw new Error("Redaction failed");

            const pdfBlob = await saveRes.blob();
            const downloadUrl = window.URL.createObjectURL(pdfBlob);

            // Auto download
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `redacted-${file.name}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            toast.success("PDF Redacted & Downloaded!");
        } catch (error) {
            console.error(error);
            toast.error("Failed to redact.");
        } finally {
            setIsProcessing(false);
        }
    };

    if (!file) {
        return (
            <ToolPageLayout
                title="Redact PDF"
                description="Black out sensitive information from your PDF permanently."
            >
                <FileUploadZone
                    onFilesSelected={(f) => setFile(f[0])}
                    accept={{ "application/pdf": [".pdf"] }}
                    maxFiles={1}
                />
            </ToolPageLayout>
        );
    }

    return (
        <ToolPageLayout title="Redact PDF" description="Draw black rectangles over sensitive text.">
            <div className="flex flex-col w-full max-w-6xl mx-auto h-[85vh] bg-gray-100 rounded-xl overflow-hidden border border-gray-300">
                <div className="bg-white border-b border-gray-200 p-2 flex items-center justify-between shadow-sm z-10">
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setFile(null)}>Back</Button>
                        <div className="h-6 w-px bg-gray-300 mx-2" />
                        <Button variant="outline" size="sm" onClick={addRedactionBox} className="gap-2">
                            <Eraser className="h-4 w-4" /> Add Redaction Box
                        </Button>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-medium text-gray-500">Page {currentPage} of {numPages}</span>
                        <div className="flex gap-1">
                            <Button variant="ghost" size="icon" disabled={currentPage <= 1} onClick={() => setCurrentPage(c => c - 1)}>←</Button>
                            <Button variant="ghost" size="icon" disabled={currentPage >= numPages} onClick={() => setCurrentPage(c => c + 1)}>→</Button>
                        </div>
                        <Button variant="primary" size="sm" onClick={handleRedact} disabled={isProcessing} className="bg-black hover:bg-gray-800 text-white">
                            {isProcessing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                            Apply Redaction
                        </Button>
                    </div>
                </div>
                <div className="flex-1 overflow-auto bg-gray-200 p-8 flex justify-center" ref={containerRef}>
                    <div className="bg-white shadow-lg">
                        <canvas ref={canvasRef} />
                    </div>
                </div>
            </div>
        </ToolPageLayout>
    );
}
