"use client"

import * as React from "react"
import { useDropzone, FileRejection, DropEvent } from "react-dropzone"
import { useAppStore } from "@/store/useAppStore"
import { validateFile, FileValidationOptions, formatBytes } from "@/lib/file-utils"
import { Button } from "@/components/ui/Button"
import { SortableFileList } from "./SortableFileList"
import { UploadCloud, FilePlus, AlertTriangle } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { useGoogleDrivePicker } from "@/hooks/useGoogleDrivePicker"
import { useDropboxPicker } from "@/hooks/useDropboxPicker"

interface FileUploadZoneProps {
    acceptedFormats?: string[]
    accept?: Record<string, string[]> // Valid react-dropzone accept object
    maxFiles?: number
    maxFileSize?: number // bytes
    multiple?: boolean
    onFilesSelected?: (files: File[]) => void // Direct callback
    title?: string
    description?: string
}

export function FileUploadZone({
    acceptedFormats = [".pdf"],
    accept,
    maxFiles = 25,
    maxFileSize = 100 * 1024 * 1024, // 100MB
    multiple = true,
    onFilesSelected,
    title,
    description,
}: FileUploadZoneProps) {
    const { files, addFiles } = useAppStore()

    const onDrop = React.useCallback(
        (acceptedFiles: File[], fileRejections: FileRejection[]) => {
            // Handle rejections
            fileRejections.forEach((rejection) => {
                rejection.errors.forEach((error) => {
                    let message = error.message
                    if (error.code === 'file-too-large' || error.message.includes("larger than")) {
                        message = `File is too large. Max size is ${formatBytes(maxFileSize)}.`
                    } else if (error.code === 'file-invalid-type') {
                        message = "File type not supported. Please upload a valid PDF."
                    } else if (error.code === 'too-many-files') {
                        message = `Too many files. Maximum allowed is ${maxFiles}.`
                    }
                    console.log("[FileUploadZone] Rejection", error.code, error.message);
                    toast.error(`${rejection.file.name}: ${message}`)
                })
            })

            // Validation logic
            const validFiles = acceptedFiles.filter((file) => {
                const validationError = validateFile(file, {
                    maxSize: maxFileSize,
                    acceptedTypes: acceptedFormats
                })

                if (validationError) {
                    toast.error(`${file.name}: ${validationError.message}`)
                    return false
                }
                return true
            })

            if (validFiles.length > 0) {
                if (onFilesSelected) {
                    onFilesSelected(validFiles);
                    return;
                }

                if (!multiple && (files.length > 0 || validFiles.length > 1)) {
                    toast.error("Only one file allowed")
                    return
                }
                if (multiple && files.length + validFiles.length > maxFiles) {
                    toast.error(`Maximum ${maxFiles} files allowed`)
                    return
                }

                const newFiles = validFiles.map((file) => ({
                    id: crypto.randomUUID(),
                    file,
                    preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
                    progress: 0, // Initial progress
                }))

                addFiles(newFiles)

                // Simulating upload progress for demo purposes in Phase 2
                // In Phase 3, this will be handled by real API calls
                newFiles.forEach((f) => {
                    let progress = 0
                    const interval = setInterval(() => {
                        progress += Math.random() * 20
                        if (progress > 100) {
                            progress = 100
                            clearInterval(interval)
                        }
                        useAppStore.getState().updateFile(f.id, { progress })
                    }, 200)
                })
            }
        },
        [files.length, maxFiles, maxFileSize, multiple, acceptedFormats, addFiles, onFilesSelected]
    )

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: accept || acceptedFormats.reduce((acc, curr) => ({ ...acc, [curr]: [] }), {}),
        maxSize: maxFileSize,
        maxFiles: multiple ? maxFiles : 1,
        multiple,
    })

    const { openPicker: openGoogleDrive, isLoading: isGoogleLoading } = useGoogleDrivePicker({
        onSelect: (googleFiles) => {
            // Reuse existing drop handler logic effectively by manually calling onDrop logic or reusing addFiles
            // Since onDrop is complex (`validateFile` etc.), let's reuse validation logic or call addFiles directly if trusted?
            // Google Drive files are usually valid, but let's run through validation just in case.
            // We can simulate a drop event or better yet, extract validation logic.
            // For now, let's just use the validation logic we have in onDrop but extracted?
            // Actually, simplest is to just call `onDrop(googleFiles, [])` but onDrop depends on DropEvent being implicitly handled or arguments match.
            // `onDrop` here matches `(acceptedFiles, rejections)`.
            // We can just call `onDrop(googleFiles, [])`! 
            onDrop(googleFiles, [])
        },
        clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
        apiKey: process.env.NEXT_PUBLIC_GOOGLE_API_KEY
    })

    const { openPicker: openDropbox, isLoading: isDropboxLoading } = useDropboxPicker({
        onSelect: (dbFiles) => onDrop(dbFiles, []),
        appKey: process.env.NEXT_PUBLIC_DROPBOX_APP_KEY || "dummy_key_for_demo"
    })

    // Determine state
    const hasFiles = files.length > 0
    const isCompact = hasFiles

    return (
        <div className="w-full flex flex-col items-center">
            {/* ... root props ... */}
            <div
                {...getRootProps()}
                className={cn(
                    "relative flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all duration-200",
                    isDragActive
                        ? "border-primary bg-primary/5 scale-[1.01]"
                        : "border-border bg-background-light hover:border-primary/50 hover:bg-white",
                    isCompact ? "py-8 min-h-[160px]" : "py-16 min-h-[300px]",
                    "max-w-4xl"
                )}
            >
                <input {...getInputProps()} />

                <div className="flex flex-col items-center justify-center text-center">
                    {/* ... icon and text ... */}
                    <div className={cn(
                        "flex items-center justify-center rounded-full bg-red-100 text-primary mb-4",
                        isCompact ? "h-12 w-12" : "h-20 w-20"
                    )}>
                        {isDragActive ? <UploadCloud className={isCompact ? "h-6 w-6" : "h-10 w-10"} /> : <FilePlus className={isCompact ? "h-6 w-6" : "h-10 w-10"} />}
                    </div>

                    <h3 className={cn("font-semibold text-text-primary", isCompact ? "text-lg" : "text-2xl mb-2")}>
                        {isDragActive ? "Drop files here" : (title || "Select PDF files")}
                    </h3>

                    <p className={cn("text-text-secondary max-w-sm", isCompact ? "text-sm mb-4" : "text-base mb-6")}>
                        {description || "Drag and drop files here or click to select files from your computer"}
                    </p>

                    <Button variant="primary" size={isCompact ? "default" : "xl"} className="pointer-events-none mb-4">
                        {isCompact ? "Add more files" : "Select PDF files"}
                    </Button>

                    {!isCompact && (
                        <div className="flex gap-4 mb-4 z-10">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={isGoogleLoading}
                                className="gap-2 pointer-events-auto hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    openGoogleDrive();
                                }}
                            >
                                <img src="https://upload.wikimedia.org/wikipedia/commons/1/12/Google_Drive_icon_%282020%29.svg" alt="Drive" className="w-4 h-4" />
                                {isGoogleLoading ? "Loading..." : "Google Drive"}
                            </Button>

                            <Button
                                variant="outline"
                                size="sm"
                                disabled={isDropboxLoading}
                                className="gap-2 pointer-events-auto hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    openDropbox();
                                }}
                            >
                                <img src="https://upload.wikimedia.org/wikipedia/commons/7/78/Dropbox_Icon.svg" alt="Dropbox" className="w-4 h-4" />
                                {isDropboxLoading ? "Loading..." : "Dropbox"}
                            </Button>
                        </div>
                    )}

                    {!isCompact && (
                        <p className="mt-4 text-xs text-text-secondary">
                            Max file size: {Math.floor(maxFileSize / (1024 * 1024))}MB • Max files: {maxFiles}
                        </p>
                    )}
                </div>
            </div>

            {hasFiles && <SortableFileList files={files} />}
        </div>
    )
}
