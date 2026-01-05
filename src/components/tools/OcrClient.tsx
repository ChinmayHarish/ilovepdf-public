

import React, { useState, useEffect } from "react";
import { FileUploadZone } from "@/components/upload/FileUploadZone";
import { Button } from "@/components/ui/Button";
import { Loader2, Copy, Download, RefreshCw, CheckCircle } from "lucide-react";
import { toast } from "sonner";

export default function OcrClient() {
    const [file, setFile] = useState<File | null>(null);
    const [jobId, setJobId] = useState<string | null>(null);
    const [status, setStatus] = useState<string>("");
    const [progress, setProgress] = useState(0);
    const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const handleFilesSelected = (files: File[]) => {
        if (files.length > 0) {
            setFile(files[0]);
            setJobId(null);
            setStatus("");
            setProgress(0);
            setDownloadUrl(null);
        }
    };

    const startProcessing = async () => {
        if (!file) return;
        setIsProcessing(true);
        setStatus("Uploading...");

        try {
            const formData = new FormData();
            formData.append("file", file);

            // 1. Upload & Queue
            const res = await fetch("/api/ocr", {
                method: "POST",
                body: formData
            });

            if (!res.ok) throw new Error("Failed to upload");

            const data = await res.json();
            setJobId(data.jobId);
            setStatus("Queued");

        } catch (error) {
            console.error(error);
            toast.error("Failed to start processing");
            setIsProcessing(false);
        }
    };

    // Polling Logic
    useEffect(() => {
        if (!jobId) return;

        const poll = async () => {
            try {
                const res = await fetch(`/api/jobs/status?jobId=${jobId}&type=OCR`);
                if (!res.ok) return; // Retry?

                const data = await res.json();

                if (data.state === 'completed') {
                    setStatus("Completed!");
                    setProgress(100);
                    if (data.downloadUrl) {
                        setDownloadUrl(data.downloadUrl);
                        toast.success("OCR Completed!");
                    }
                    setJobId(null); // Stop polling
                    setIsProcessing(false);
                } else if (data.state === 'failed') {
                    setStatus("Failed");
                    toast.error("Job Failed");
                    setJobId(null);
                    setIsProcessing(false);
                } else if (data.state === 'active') {
                    setStatus("Processing...");
                    if (data.progress) setProgress(data.progress);
                } else {
                    setStatus(`Status: ${data.state}`);
                }

            } catch (error) {
                console.error("Polling error", error);
            }
        };

        const interval = setInterval(poll, 2000); // Poll every 2s
        return () => clearInterval(interval);

    }, [jobId]);


    if (downloadUrl) {
        return (
            <div className="w-full max-w-4xl mx-auto p-8 bg-white rounded-xl shadow-lg border border-gray-200 text-center animate-in fade-in zoom-in-95 duration-300">
                <div className="flex justify-center mb-6">
                    <div className="bg-green-100 p-4 rounded-full">
                        <CheckCircle className="h-12 w-12 text-green-600" />
                    </div>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">OCR Processing Complete!</h2>
                <p className="text-gray-500 mb-8">Your text has been successfully extracted from <strong>{file?.name}</strong>.</p>

                <div className="flex justify-center gap-4">
                    <Button variant="outline" onClick={() => { setFile(null); setDownloadUrl(null); }} size="lg">
                        <RefreshCw className="h-5 w-5 mr-2" /> Process Another
                    </Button>
                    <a href={downloadUrl} download>
                        <Button variant="primary" size="lg">
                            <Download className="h-5 w-5 mr-2" /> Download Result PDF
                        </Button>
                    </a>
                </div>
                <p className="mt-6 text-xs text-gray-400">Note: The result is a Searchable PDF.</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center w-full max-w-5xl mb-20">
            {isProcessing ? (
                <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 w-full animate-in fade-in">
                    <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                    <p className="text-lg font-medium text-gray-700">{status}</p>
                    {jobId && <p className="text-xs text-gray-400 mt-2">Job ID: {jobId}</p>}
                    <div className="w-64 h-2 bg-gray-200 rounded-full mt-4 overflow-hidden relative">
                        {/* Indeterminate loader if progress is 0/undefined */}
                        <div
                            className={`h-full bg-primary transition-all duration-300 ${progress === 0 && status === "Processing..." ? 'animate-pulse w-full' : ''}`}
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                    {status === "Queued" && <p className="text-xs text-orange-500 mt-2">Waiting for worker...</p>}
                </div>
            ) : (
                <>
                    {!file ? (
                        <FileUploadZone
                            onFilesSelected={handleFilesSelected}
                            accept={{
                                "application/pdf": [".pdf"],
                                "image/png": [".png"],
                                "image/jpeg": [".jpg", ".jpeg"]
                            }}
                            maxFiles={1}
                            title="Select File for Server-Side OCR"
                            description="Uses Tesseract on the server for better performance."
                        />
                    ) : (
                        <div className="flex flex-col items-center gap-6 p-8 bg-white rounded-xl shadow-sm border border-gray-200">
                            <div className="text-center">
                                <p className="text-lg font-medium text-gray-900">{file.name}</p>
                                <p className="text-sm text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                            <div className="flex gap-4">
                                <Button variant="ghost" onClick={() => setFile(null)}>
                                    Cancel
                                </Button>
                                <Button variant="primary" size="lg" onClick={startProcessing} rightIcon={<RefreshCw className="h-4 w-4" />}>
                                    Start Server OCR
                                </Button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

