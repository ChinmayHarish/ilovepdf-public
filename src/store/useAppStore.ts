import { create } from 'zustand'

interface User {
    id: string
    email: string
    name: string
    plan: 'free' | 'premium' | 'business'
}

export interface UploadedFile {
    id: string
    file: File
    preview?: string
    progress: number
    error?: string
}

interface AuthState {
    user: User | null
    isAuthenticated: boolean
    isLoading: boolean
    setUser: (user: User | null) => void
    logout: () => void
}

interface FilesState {
    files: UploadedFile[]
    addFiles: (files: UploadedFile[]) => void
    removeFile: (id: string) => void
    updateFile: (id: string, updates: Partial<UploadedFile>) => void
    reorderFiles: (newOrder: UploadedFile[]) => void
    clearFiles: () => void
    isProcessing: boolean
    setIsProcessing: (isProcessing: boolean) => void
}

interface UIState {
    isMobileMenuOpen: boolean
    toggleMobileMenu: () => void
    closeMobileMenu: () => void
}

interface AppState extends AuthState, UIState, FilesState { }

export const useAppStore = create<AppState>()((set) => ({
    // Auth Slice
    user: null,
    isAuthenticated: false,
    isLoading: false,
    setUser: (user) => set({ user, isAuthenticated: !!user }),
    logout: () => set({ user: null, isAuthenticated: false }),

    // Files Slice
    files: [],
    isProcessing: false,
    addFiles: (newFiles) => set((state) => ({ files: [...state.files, ...newFiles] })),
    removeFile: (id) => set((state) => {
        const fileToRemove = state.files.find(f => f.id === id);
        if (fileToRemove?.preview) {
            URL.revokeObjectURL(fileToRemove.preview);
        }
        return { files: state.files.filter((f) => f.id !== id) }
    }),
    updateFile: (id, updates) => set((state) => ({
        files: state.files.map((f) => (f.id === id ? { ...f, ...updates } : f)),
    })),
    reorderFiles: (newOrder) => set({ files: newOrder }),
    clearFiles: () => set((state) => {
        state.files.forEach(f => {
            if (f.preview) URL.revokeObjectURL(f.preview)
        })
        return { files: [] }
    }),
    setIsProcessing: (isProcessing) => set({ isProcessing }),

    // UI Slice
    isMobileMenuOpen: false,
    toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
    closeMobileMenu: () => set({ isMobileMenuOpen: false }),
}))
