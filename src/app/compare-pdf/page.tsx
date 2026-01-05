"use client";

import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { ToolPageLayout } from "@/components/tools/ToolPageLayout";
import { FileUploadZone } from "@/components/upload/FileUploadZone";
import { ArrowLeftRight, ScrollText, RefreshCw } from "lucide-react";


export default function ComparePdfPage() {
    const [file1, setFile1] = useState<File | null>(null);
    const [file2, setFile2] = useState<File | null>(null);
    const [scale, setScale] = useState(1.0);
    const [currentPage, setCurrentPage] = useState(1);
    const [numPages, setNumPages] = useState(1);

    // Refs for synced scrolling? For now, we'll just page flip together.
    const canvas1Ref = useRef<HTMLCanvasElement>(null);
    const canvas2Ref = useRef<HTMLCanvasElement>(null);

    const loadPage = async (file: File, canvasRef: React.RefObject<HTMLCanvasElement | null>, pageNum: number) => {
        if (!canvasRef.current) return;

        // Dynamic import to avoid SSR crash (DOMMatrix undefined)
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        // Update max pages based on both files (take max?)
        if (pdf.numPages > numPages) setNumPages(pdf.numPages);

        if (pageNum > pdf.numPages) {
            // Clear canvas if page doesn't exist in this doc
            const ctx = canvasRef.current.getContext('2d');
            ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
            return;
        }

        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        if (!context) return;

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
            canvasContext: context,
            viewport: viewport,
        };
        await page.render(renderContext as any).promise;
    };

    useEffect(() => {
        if (file1 && file2) {
            loadPage(file1, canvas1Ref, currentPage);
            loadPage(file2, canvas2Ref, currentPage);
        }
    }, [file1, file2, currentPage, scale]);

    const handleClear = () => {
        setFile1(null);
        setFile2(null);
        setCurrentPage(1);
        setNumPages(1);
    };

    if (!file1 || !file2) {
        return (
            <ToolPageLayout title="Compare PDF" description="Upload two PDF files to compare them side-by-side.">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    <div className="flex flex-col gap-4">
                        <h3 className="font-bold text-center">Document A (Original)</h3>
                        {file1 ? (
                            <div className="p-4 border rounded bg-green-50 text-center">
                                <p className="font-medium">{file1.name}</p>
                                <Button variant="ghost" size="sm" onClick={() => setFile1(null)}>Change</Button>
                            </div>
                        ) : (
                            <FileUploadZone onFilesSelected={(f) => setFile1(f[0])} maxFiles={1} accept={{ "application/pdf": [".pdf"] }} description="Drop Original PDF" />
                        )}
                    </div>

                    <div className="flex flex-col gap-4">
                        <h3 className="font-bold text-center">Document B (Modified)</h3>
                        {file2 ? (
                            <div className="p-4 border rounded bg-blue-50 text-center">
                                <p className="font-medium">{file2.name}</p>
                                <Button variant="ghost" size="sm" onClick={() => setFile2(null)}>Change</Button>
                            </div>
                        ) : (
                            <FileUploadZone onFilesSelected={(f) => setFile2(f[0])} maxFiles={1} accept={{ "application/pdf": [".pdf"] }} description="Drop Modified PDF" />
                        )}
                    </div>
                </div>
            </ToolPageLayout>
        );
    }

    return (
        <div className="min-h-screen flex flex-col pt-20 pb-10 px-4">
            <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
                <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                    <h1 className="text-xl font-bold flex items-center gap-2">
                        <ArrowLeftRight className="h-6 w-6" /> Compare Mode
                    </h1>

                    <div className="flex items-center gap-4">
                        <span className="text-sm font-medium">Page {currentPage} of {numPages}</span>
                        <div className="flex gap-1">
                            <Button size="icon" variant="ghost" disabled={currentPage <= 1} onClick={() => setCurrentPage(c => c - 1)}>←</Button>
                            <Button size="icon" variant="ghost" onClick={() => setCurrentPage(c => c + 1)}>→</Button>
                        </div>
                    </div>

                    <Button variant="outline" onClick={handleClear} className="gap-2">
                        <RefreshCw className="h-4 w-4" /> Reset
                    </Button>
                </div>

                <div className="grid grid-cols-2 gap-4 flex-1 h-full min-h-[600px]">
                    <div className="border border-gray-300 rounded-xl bg-gray-100 overflow-auto flex justify-center p-4 relative">
                        <span className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 text-xs rounded">Doc A ({file1.name})</span>
                        <canvas ref={canvas1Ref} className="shadow-lg bg-white" />
                    </div>
                    <div className="border border-gray-300 rounded-xl bg-gray-100 overflow-auto flex justify-center p-4 relative">
                        <span className="absolute top-2 left-2 bg-black/50 text-white px-2 py-1 text-xs rounded">Doc B ({file2.name})</span>
                        <canvas ref={canvas2Ref} className="shadow-lg bg-white" />
                    </div>
                </div>
            </div>
        </div>
    );
}
