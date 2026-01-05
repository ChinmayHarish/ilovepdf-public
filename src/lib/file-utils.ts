
export function formatBytes(bytes: number, decimals = 2) {
    if (!+bytes) return '0 Bytes'

    const k = 1024
    const dm = decimals < 0 ? 0 : decimals
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']

    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

export type FileValidationOptions = {
    maxSize?: number // in bytes
    acceptedTypes?: string[] // e.g., ['.pdf', 'image/jpeg']
    maxFiles?: number
}

export type FileValidationError = {
    code: 'file-too-large' | 'file-invalid-type' | 'too-many-files' | 'duplicate-file'
    message: string
}

export function validateFile(file: File, options?: FileValidationOptions): FileValidationError | null {
    if (options?.maxSize && file.size > options.maxSize) {
        return {
            code: 'file-too-large',
            message: `File is larger than ${formatBytes(options.maxSize)}`
        }
    }

    if (options?.acceptedTypes?.length) {
        // Check extension
        const extension = '.' + file.name.split('.').pop()?.toLowerCase()
        // Check mime type (simple check)
        const mimeMatch = options.acceptedTypes.some(type => {
            if (type.startsWith('.')) return type.toLowerCase() === extension
            return file.type.match(new RegExp(type.replace('*', '.*')))
        })

        if (!mimeMatch) {
            return {
                code: 'file-invalid-type',
                message: `File type ${file.type || extension} is not accepted`
            }
        }
    }

    return null
}
