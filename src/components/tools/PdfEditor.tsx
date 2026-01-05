"use client";

import React, { useState, useEffect, useRef } from "react";
import { FileUploadZone } from "@/components/upload/FileUploadZone";
import { Button } from "@/components/ui/Button";
import * as fabric from "fabric";
import * as pdfjsLib from 'pdfjs-dist';
import { Loader2, Type, Image as ImageIcon, PenTool, Save, Download } from "lucide-react";
import { toast } from "sonner";
import { saveAs } from "file-saver";

// Ensure worker is available
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

interface PdfEditorProps {
    mode?: "edit" | "sign";
}

export default function PdfEditor({ mode = "edit" }: PdfEditorProps) {
    const [file, setFile] = useState<File | null>(null);
    const [canvas, setCanvas] = useState<fabric.Canvas | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [numPages, setNumPages] = useState(0);
    const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleFilesSelected = (files: File[]) => {
        if (files.length > 0) setFile(files[0]);
    };

    // Load PDF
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

    // Render Page on Canvas
    useEffect(() => {
        if (!pdfDoc || !canvasRef.current || !containerRef.current) return;

        const renderPage = async () => {
            // Dispose old canvas if exists
            if (canvas) {
                canvas.dispose();
            }

            const page = await pdfDoc.getPage(currentPage);

            // Calculate scale to fit container width
            const containerWidth = containerRef.current!.clientWidth;
            const viewport = page.getViewport({ scale: 1 });
            const scale = (containerWidth - 40) / viewport.width; // leave some padding
            const scaledViewport = page.getViewport({ scale });

            // Set canvas dimensions
            const canvasEl = canvasRef.current!;
            canvasEl.width = scaledViewport.width;
            canvasEl.height = scaledViewport.height;

            // Render PDF to background image context
            // We need a separate canvas for PDF background? 
            // Better: fabric.Image.fromURL using dataUrl of rendered PDF page.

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
                    isDrawingMode: false // Start in select mode
                });

                // Fabric 6: fromURL returns a promise with the image
                const img = await fabric.FabricImage.fromURL(imgData);

                // Fabric 6: setBackgroundImage is removed, assign property directly
                newCanvas.backgroundImage = img;
                newCanvas.renderAll();

                setCanvas(newCanvas);
            }
        };

        renderPage();

        return () => {
            // Cleanup
        }
    }, [pdfDoc, currentPage]);

    const addText = () => {
        if (!canvas) return;
        const text = new fabric.IText('Enter Text', {
            left: 100,
            top: 100,
            fontFamily: 'Arial',
            fill: '#000000',
            fontSize: 20
        });
        canvas.add(text);
        canvas.setActiveObject(text);
    };

    const toggleDraw = () => {
        if (!canvas) return;
        canvas.isDrawingMode = !canvas.isDrawingMode;
        if (canvas.isDrawingMode) {
            canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
            canvas.freeDrawingBrush.width = 3;
            canvas.freeDrawingBrush.color = "black";
        }
    };

    const addImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0] || !canvas) return;
        const reader = new FileReader();
        reader.onload = async (f) => {
            const data = f.target?.result as string;
            const img = await fabric.FabricImage.fromURL(data);
            img.scaleToWidth(200);
            canvas.add(img);
            canvas.centerObject(img);
            canvas.setActiveObject(img);
        };
        reader.readAsDataURL(e.target.files[0]);
    };

    const [isProcessing, setIsProcessing] = useState(false);

    const handleSave = async () => {
        if (!canvas || !file) return;
        setIsProcessing(true);

        try {
            // 1. Isolate the edits (remove background PDF page)
            const originalBg = canvas.backgroundImage;
            canvas.backgroundImage = undefined;
            // canvas.backgroundColor = null; // transparent
            // Force render to clear background
            canvas.renderAll();

            // 2. Export canvas as HIGH RES PNG
            // Use a multiplier for better quality (e.g., 2 or 3)
            const dataUrl = canvas.toDataURL({
                format: 'png',
                quality: 1,
                multiplier: 2,
                enableRetinaScaling: true
            });

            // 3. Restore background (so user doesn't see it flicker/disappear forever)
            canvas.backgroundImage = originalBg;
            canvas.renderAll();

            // 4. Convert DataURL to Blob
            const res = await fetch(dataUrl);
            const overlayBlob = await res.blob();

            // 5. Send to Backend
            const formData = new FormData();
            formData.append("file", file);
            // Page index is 0-based for API, internal state is 1-based
            formData.append(`overlay_${currentPage - 1}`, overlayBlob, "overlay.png");

            const saveRes = await fetch("/api/edit/save", {
                method: "POST",
                body: formData
            });

            if (!saveRes.ok) throw new Error("Failed to save PDF");

            const pdfBlob = await saveRes.blob();

            // 6. Download the Result
            const downloadUrl = window.URL.createObjectURL(pdfBlob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `edited-${file.name}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            toast.success("PDF Saved Successfully!");

        } catch (error) {
            console.error(error);
            toast.error("Failed to save changes.");
        } finally {
            setIsProcessing(false);
        }
    };

    if (!file) {
        return (
            <div className="w-full max-w-5xl mb-20">
                <FileUploadZone
                    onFilesSelected={handleFilesSelected}
                    accept={{ "application/pdf": [".pdf"] }}
                    maxFiles={1}
                    title={mode === "sign" ? "Select PDF to Sign" : "Select PDF to Edit"}
                    description="Upload your document to open the editor"
                />
            </div>
        );
    }

    return (
        <div className="flex flex-col w-full max-w-6xl mx-auto h-[85vh] bg-gray-100 rounded-xl overflow-hidden border border-gray-300">
            {/* Toolbar */}
            <div className="bg-white border-b border-gray-200 p-2 flex items-center justify-between shadow-sm z-10">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setFile(null)}>Back</Button>
                    <div className="h-6 w-px bg-gray-300 mx-2" />

                    <Button variant="outline" size="sm" onClick={addText} title="Add Text">
                        <Type className="h-4 w-4 mr-2" /> Text
                    </Button>

                    <div className="relative">
                        <input
                            type="file"
                            accept="image/*"
                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                            onChange={addImage}
                        />
                        <Button variant="outline" size="sm" title="Add Image">
                            <ImageIcon className="h-4 w-4 mr-2" /> Image
                        </Button>
                    </div>

                    <Button
                        variant={canvas?.isDrawingMode ? "primary" : "outline"}
                        size="sm"
                        onClick={toggleDraw}
                        title="Draw / Sign"
                    >
                        <PenTool className="h-4 w-4 mr-2" /> Draw
                    </Button>
                </div>

                <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-gray-500">
                        Page {currentPage} of {numPages}
                    </span>
                    <div className="flex gap-1">
                        <Button
                            variant="ghost" size="icon"
                            disabled={currentPage <= 1}
                            onClick={() => setCurrentPage(c => c - 1)}
                        >
                            ←
                        </Button>
                        <Button
                            variant="ghost" size="icon"
                            disabled={currentPage >= numPages}
                            onClick={() => setCurrentPage(c => c + 1)}
                        >
                            →
                        </Button>
                    </div>
                    <Button variant="primary" size="sm" onClick={handleSave} disabled={isProcessing}>
                        {isProcessing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                        Save & Download
                    </Button>
                </div>
            </div>

            {/* Canvas Area */}
            <div className="flex-1 overflow-auto bg-gray-200 p-8 flex justify-center" ref={containerRef}>
                <div className="bg-white shadow-lg">
                    <canvas ref={canvasRef} />
                </div>
            </div>
        </div>
    );
}
