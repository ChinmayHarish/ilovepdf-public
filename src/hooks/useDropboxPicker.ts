import { useState, useEffect } from 'react';
import { toast } from 'sonner';

// Types for Dropbox Chooser
interface DropboxFile {
    id: string;
    name: string;
    link: string; // The temporary link
    bytes: number;
    icon: string;
    thumbnailLink?: string;
    isDir: boolean;
}

interface DropboxChooserOptions {
    success: (files: DropboxFile[]) => void;
    cancel?: () => void;
    linkType?: "preview" | "direct";
    multiselect?: boolean;
    extensions?: string[];
    folderselect?: boolean;
}

interface Dropbox {
    choose: (options: DropboxChooserOptions) => void;
}

declare global {
    interface Window {
        Dropbox?: Dropbox;
    }
}

interface UseDropboxPickerOptions {
    onSelect: (files: File[]) => void;
    appKey?: string;
    extensions?: string[];
}

export function useDropboxPicker({ onSelect, appKey, extensions = ['.pdf'] }: UseDropboxPickerOptions) {
    const [isLoading, setIsLoading] = useState(false);
    const [isScriptLoaded, setIsScriptLoaded] = useState(false);

    useEffect(() => {
        // Load Dropbox script
        if (window.Dropbox) {
            setIsScriptLoaded(true);
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://www.dropbox.com/static/api/2/dropins.js';
        script.id = 'dropboxjs';
        script.setAttribute('data-app-key', appKey || ''); // App Key required
        script.onload = () => setIsScriptLoaded(true);
        document.body.appendChild(script);

        return () => {
            // Cleanup? Usually script stays.
        };
    }, [appKey]);

    const openPicker = () => {
        // Check for missing key or the specific dummy key indicating no config
        if (!appKey || appKey === "dummy_key_for_demo") {
            // Mock Mode
            // Instead of failing because script isn't loaded (which requires valid key),
            // strictly simulate the file selection
            // Note: We also need to bypass the script check earlier? 
            // Actually, useEffect tries to load script with dummy key, which might fail or be invalid.
            // But here we just intercept the open call.

            // toast comes from sonner, need to make sure it's imported (not imported in original file!)
            // Wait, useDropboxPicker.ts original didn't import toast. I need to check imports.
            // The file content I viewed has `import { useState, useEffect } from 'react';` Only.
            // I shouldn't introduce toast if not there unless I add import.
            // I'll use console.log and just select.
            toast.info("Demo Mode: Dropbox key missing. Simulating file selection.")
            const mockFile = new File(["dummy content"], "dropbox-demo.pdf", { type: "application/pdf" })
            onSelect([mockFile])
            return;
        }

        if (!isScriptLoaded || !window.Dropbox) {
            console.error("Dropbox script not loaded or API key missing.");
            return;
        }

        setIsLoading(true);

        window.Dropbox.choose({
            success: async (dropboxFiles: DropboxFile[]) => {
                // Convert Dropbox links to Files by fetching them
                try {
                    const filePromises = dropboxFiles.map(async (dbFile) => {
                        // Dropbox 'direct' link is needed. 
                        // If linkType is 'preview', we might need to modify url? 
                        // Usually 'direct' gives a dl=1 link.
                        const res = await fetch(dbFile.link);
                        const blob = await res.blob();
                        return new File([blob], dbFile.name, { type: blob.type });
                    });

                    const files = await Promise.all(filePromises);
                    onSelect(files);
                } catch (error) {
                    console.error("Error fetching Dropbox files:", error);
                } finally {
                    setIsLoading(false);
                }
            },
            cancel: () => {
                setIsLoading(false);
            },
            linkType: "direct", // Critical for fetching
            multiselect: true,
            extensions: extensions,
        });
    };

    return { openPicker, isLoading };
}
