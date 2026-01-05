"use client"

import * as React from "react"
import { ToolPageLayout } from "@/components/tools/ToolPageLayout"
import { FileUploadZone } from "@/components/upload/FileUploadZone"
import { useAppStore } from "@/store/useAppStore"
import { Button } from "@/components/ui/Button"
import { toast } from "sonner"
import { ArrowRight, RefreshCw, Download, FileText, Trash2 } from "lucide-react"
import { DndContext, closestCenter, DragOverlay } from "@dnd-kit/core"
import { SortableContext, rectSortingStrategy, useSortable, arrayMove } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

// Move imports inside effect or dynamic to avoid SSR issues
// import { GlobalWorkerOptions, getDocument } from "pdfjs-dist" <- Removed


interface PageThumbnail {
    id: string; // unique id for dnd
    fileIndex: number;
    pageIndex: number;
    image: string; // base64 url
}

// Draggable Item Component
function SortablePageItem({ item, onDelete }: { item: PageThumbnail, onDelete: (id: string) => void }) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: item.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="relative group bg-white rounded-lg shadow-sm border border-border overflow-hidden cursor-move touch-none" // touch-none vital for dnd
            {...attributes}
            {...listeners}
        >
            <div className="aspect-[3/4] w-full relative">
                <img src={item.image} alt={`Page ${item.pageIndex + 1}`} className="w-full h-full object-contain bg-gray-100" />

                {/* Overlay actions */}
                <div className="absolute top-1 right-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        className="bg-red-500 text-white p-1 rounded-md shadow-sm hover:bg-red-600"
                        onClick={(e) => {
                            e.stopPropagation() // Prevent drag start
                            onDelete(item.id)
                        }}
                        // We must prevent dnd listeners from grabbing this click
                        onPointerDown={(e) => e.stopPropagation()}
                    >
                        <Trash2 className="h-3 w-3" />
                    </button>
                </div>

                <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[10px] p-1 text-center truncate">
                    Page {item.pageIndex + 1}
                </div>
            </div>
        </div>
    )
}

export default function OrganizePdfPage() {
    const { files, isProcessing, setIsProcessing, clearFiles } = useAppStore()
    const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null)
    const [fileName, setFileName] = React.useState<string | null>(null)
    const [pageThumbnails, setPageThumbnails] = React.useState<PageThumbnail[]>([])
    const [loadingThumbnails, setLoadingThumbnails] = React.useState(false)

    // thumbnail generation effect
    React.useEffect(() => {
        if (files.length === 0) {
            setPageThumbnails([])
            return
        }

        let isCancelled = false
        setLoadingThumbnails(true)
        const newThumbnails: PageThumbnail[] = []

        const generate = async () => {
            try {
                // Dynamic import for Client-Side Only
                // @ts-ignore
                const pdfjsLib = await import("pdfjs-dist/webpack.mjs"); // Use webpack build which bundles worker or handles it better in Next
                // OR use standard import and set worker
                // const pdfjsLib = await import("pdfjs-dist");
                // pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

                for (let fIdx = 0; fIdx < files.length; fIdx++) {
                    const fileObj = files[fIdx];
                    const arrayBuffer = await fileObj.file.arrayBuffer();
                    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

                    // Limit page count for performance? Let's try 50 max for now to prevent crashing
                    const maxPages = Math.min(pdf.numPages, 50);

                    for (let pIdx = 1; pIdx <= maxPages; pIdx++) {
                        if (isCancelled) return;

                        const page = await pdf.getPage(pIdx);
                        const viewport = page.getViewport({ scale: 0.5 }); // Thumbnail scale

                        const canvas = document.createElement("canvas");
                        canvas.width = viewport.width;
                        canvas.height = viewport.height;
                        const context = canvas.getContext("2d");

                        if (context) {
                            await page.render({ canvasContext: context, viewport } as any).promise;
                            newThumbnails.push({
                                id: `${fileObj.id}-p${pIdx}`,
                                fileIndex: fIdx,
                                pageIndex: pIdx - 1, // 0-based for backend
                                image: canvas.toDataURL()
                            });
                            // Update state progressively or all at once? All at once for implementation simplicity
                        }
                    }
                }
                if (!isCancelled) {
                    setPageThumbnails(newThumbnails)
                }
            } catch (e) {
                console.error(e)
                toast.error("Error generating previews. Some files might be corrupted.")
            } finally {
                if (!isCancelled) setLoadingThumbnails(false)
            }
        }

        generate()

        return () => { isCancelled = true }
    }, [files])


    // DnD Handlers
    const handleDragEnd = (event: any) => {
        const { active, over } = event;
        if (active.id !== over.id) {
            setPageThumbnails((items) => {
                const oldIndex = items.findIndex(i => i.id === active.id)
                const newIndex = items.findIndex(i => i.id === over.id)
                return arrayMove(items, oldIndex, newIndex)
            })
        }
    }

    const handleDeletePage = (id: string) => {
        setPageThumbnails(items => items.filter(i => i.id !== id))
    }

    const handleOrganize = async () => {
        if (pageThumbnails.length === 0) return

        setIsProcessing(true)
        try {
            const formData = new FormData()
            // We need to send ALL original files because pageThumbnails reference fileIndex
            // Ideally we only send files that are used, but logic is simpler if we send strict file index match
            files.forEach(f => formData.append("files", f.file))

            const pageOrder = pageThumbnails.map(p => ({
                fileIndex: p.fileIndex,
                pageIndex: p.pageIndex
            }))

            formData.append("pageOrder", JSON.stringify(pageOrder))

            const res = await fetch("/api/utilities/organize", {
                method: "POST",
                body: formData
            })

            if (!res.ok) {
                const err = await res.json().catch(() => ({ error: "Organization failed" }))
                throw new Error(err.error || "Organization failed")
            }

            const blob = await res.blob()
            const url = window.URL.createObjectURL(blob)
            setDownloadUrl(url)

            // Try to get filename from header or fallback
            const disposition = res.headers.get("Content-Disposition")
            let filename = `organized-${Date.now()}.pdf`
            if (disposition && disposition.includes("filename=")) {
                const match = disposition.match(/filename="?([^"]+)"?/)
                if (match && match[1]) {
                    filename = match[1]
                }
            }
            setFileName(filename)
            toast.success("Organized Successfully!")
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed")
        } finally {
            setIsProcessing(false)
        }
    }

    if (downloadUrl && fileName) {
        return (
            <ToolPageLayout
                title="PDF Organized"
                description="Your document pages have been reordered."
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
                        clearFiles()
                    }}>
                        <RefreshCw className="mr-2 h-4 w-4" /> Organize another PDF
                    </Button>
                </div>
            </ToolPageLayout>
        )
    }

    return (
        <ToolPageLayout
            title="Organize PDF"
            description="Sort, add and delete PDF pages. Drag and drop pages to reorder them."
        >
            {files.length === 0 ? (
                <FileUploadZone multiple={true} maxFiles={5} acceptedFormats={[".pdf"]} />
            ) : (
                <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto">
                    <div className="bg-white p-6 rounded-xl border border-border min-h-[400px]">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="font-bold flex items-center gap-2">
                                <FileText className="h-5 w-5 text-primary" />
                                Pages ({pageThumbnails.length})
                            </h2>
                            {loadingThumbnails && <span className="text-sm text-primary animate-pulse">Generating previews...</span>}
                        </div>

                        {/* Grid */}
                        <DndContext
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={pageThumbnails.map(p => p.id)}
                                strategy={rectSortingStrategy}
                            >
                                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                    {pageThumbnails.map((item) => (
                                        <SortablePageItem key={item.id} item={item} onDelete={handleDeletePage} />
                                    ))}
                                </div>
                            </SortableContext>
                        </DndContext>

                        {pageThumbnails.length === 0 && !loadingThumbnails && (
                            <div className="text-center py-20 text-gray-400">
                                No pages selected.
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-4 p-4 sticky bottom-4 bg-white/90 backdrop-blur-md border border-border rounded-xl shadow-lg z-10">
                        <Button variant="ghost" onClick={() => clearFiles()}>Cancel</Button>
                        <Button
                            size="xl"
                            onClick={handleOrganize}
                            isLoading={isProcessing}
                            disabled={loadingThumbnails || pageThumbnails.length === 0}
                        >
                            Organize PDF <ArrowRight className="ml-2 h-5 w-5" />
                        </Button>
                    </div>
                </div>
            )}
        </ToolPageLayout>
    )
}
