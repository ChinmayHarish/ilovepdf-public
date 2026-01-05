import { UploadedFile } from "@/store/useAppStore"
import { formatBytes } from "@/lib/file-utils"
import { Button } from "@/components/ui/Button"
import { X, FileText, Loader2, AlertCircle } from "lucide-react"

interface FileItemProps {
    fileItem: UploadedFile
    onRemove: (id: string) => void
}

export function FileItem({ fileItem, onRemove }: FileItemProps) {
    return (
        <div className="group relative flex items-center gap-4 rounded-lg border border-border bg-white p-3 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex h-12 w-12 flex-none items-center justify-center rounded bg-red-50 text-red-600">
                <FileText className="h-6 w-6" />
            </div>

            <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium text-text-primary" title={fileItem.file.name}>
                    {fileItem.file.name}
                </p>
                <p className="text-xs text-text-secondary">
                    {formatBytes(fileItem.file.size)}
                </p>
                {fileItem.error && (
                    <p className="text-xs text-error flex items-center mt-1">
                        <AlertCircle className="w-3 h-3 mr-1" /> {fileItem.error}
                    </p>
                )}
            </div>

            <div className="flex items-center gap-2">
                {fileItem.progress < 100 && !fileItem.error && (
                    <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        <span className="text-xs text-text-secondary">{fileItem.progress}%</span>
                    </div>
                )}

                <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                        e.stopPropagation()
                        onRemove(fileItem.id)
                    }}
                    onPointerDown={(e) => e.stopPropagation()}
                    className="h-8 w-8 text-text-secondary hover:text-error hover:bg-red-50"
                >
                    <X className="h-4 w-4" />
                    <span className="sr-only">Remove file</span>
                </Button>
            </div>

            {/* Progress bar overlay for uploading state */}
            {fileItem.progress < 100 && !fileItem.error && (
                <div className="absolute bottom-0 left-0 h-1 bg-primary/20 w-full rounded-b-lg overflow-hidden">
                    <div
                        className="h-full bg-primary transition-all duration-300"
                        style={{ width: `${fileItem.progress}%` }}
                    />
                </div>
            )}
        </div>
    )
}
