"use client"

import * as React from "react"
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from "@dnd-kit/core"
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { UploadedFile, useAppStore } from "@/store/useAppStore"
import { FileItem } from "./FileItem"

interface SortableFileItemProps {
    file: UploadedFile
    onRemove: (id: string) => void
}

function SortableFileItem({ file, onRemove }: SortableFileItemProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: file.id })

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 10 : 1,
        opacity: isDragging ? 0.5 : 1,
    }

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="mb-2">
            <FileItem fileItem={file} onRemove={onRemove} />
        </div>
    )
}

interface SortableFileListProps {
    files: UploadedFile[]
}

export function SortableFileList({ files }: SortableFileListProps) {
    const { reorderFiles, removeFile } = useAppStore()

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    )

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event

        if (over && active.id !== over.id) {
            const oldIndex = files.findIndex((f) => f.id === active.id)
            const newIndex = files.findIndex((f) => f.id === over.id)

            const newOrder = arrayMove(files, oldIndex, newIndex)
            reorderFiles(newOrder)
        }
    }

    if (files.length === 0) return null

    return (
        <div className="w-full max-w-xl mx-auto mt-6">
            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={files.map((f) => f.id)}
                    strategy={verticalListSortingStrategy}
                >
                    {files.map((file) => (
                        <SortableFileItem key={file.id} file={file} onRemove={removeFile} />
                    ))}
                </SortableContext>
            </DndContext>
        </div>
    )
}
