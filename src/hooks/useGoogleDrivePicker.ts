"use client"

import { useState, useCallback } from "react"
import { toast } from "sonner"

// Types for Google Picker API
declare global {
    interface Window {
        gapi: any
        google: any
    }
}

interface UseGoogleDrivePickerProps {
    onSelect: (files: File[]) => void
    clientId?: string
    apiKey?: string
}

export function useGoogleDrivePicker({ onSelect, clientId, apiKey }: UseGoogleDrivePickerProps) {
    const [isLoading, setIsLoading] = useState(false)

    const loadGoogleScript = useCallback(() => {
        return new Promise<void>((resolve, reject) => {
            if (window.gapi) {
                resolve()
                return
            }
            const script = document.createElement("script")
            script.src = "https://apis.google.com/js/api.js"
            script.onload = () => resolve()
            script.onerror = () => reject(new Error("Failed to load Google API script"))
            document.body.appendChild(script)
        })
    }, [])

    const loadGisScript = useCallback(() => {
        return new Promise<void>((resolve, reject) => {
            if (window.google) {
                resolve()
                return
            }
            const script = document.createElement("script")
            script.src = "https://accounts.google.com/gsi/client"
            script.onload = () => resolve()
            script.onerror = () => reject(new Error("Failed to load Google Identity Services script"))
            document.body.appendChild(script)
        })
    }, [])

    const openPicker = useCallback(async () => {
        // FORCE DEMO MODE for recording
        if (!clientId || !apiKey) {
            // Demo Mode Fallback
            toast.info("Demo Mode: Google Drive keys missing. Simulating file selection.")
            const mockFile = new File(["dummy content"], "google-drive-demo.pdf", { type: "application/pdf" })
            onSelect([mockFile])
            return
        }

        setIsLoading(true)
        try {
            await Promise.all([loadGoogleScript(), loadGisScript()])

            const tokenClient = window.google.accounts.oauth2.initTokenClient({
                client_id: clientId,
                scope: "https://www.googleapis.com/auth/drive.readonly",
                callback: async (tokenResponse: any) => {
                    if (tokenResponse && tokenResponse.access_token) {
                        createPicker(tokenResponse.access_token)
                    } else {
                        setIsLoading(false)
                        toast.error("Failed to get access token")
                    }
                },
            });

            // Trigger oauth flow
            tokenClient.requestAccessToken({ prompt: "" });

        } catch (error) {
            console.error(error)
            toast.error("Failed to initialize Google Drive Picker")
            setIsLoading(false)
        }
    }, [clientId, apiKey, loadGoogleScript, loadGisScript, onSelect])

    const createPicker = useCallback((accessToken: string) => {
        const pickerCallback = async (data: any) => {
            if (data.action === window.google.picker.Action.PICKED) {
                const docs = data.docs;
                const files: File[] = [];

                try {
                    // Fetch file contents
                    for (const doc of docs) {
                        const fileId = doc.id;
                        const fileName = doc.name;
                        const mimeType = doc.mimeType;

                        // Download the file content
                        const response = await fetch(
                            `https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`,
                            {
                                headers: {
                                    Authorization: `Bearer ${accessToken}`,
                                },
                            }
                        );

                        if (!response.ok) throw new Error("Failed to download file from Drive");

                        const blob = await response.blob();
                        const file = new File([blob], fileName, { type: mimeType });
                        files.push(file);
                    }

                    onSelect(files);
                    toast.success(`Selected ${files.length} file(s) from Google Drive`);

                } catch (error) {
                    console.error(error);
                    toast.error("Failed to download files from Google Drive");
                }
            }
            setIsLoading(false);
        };

        window.gapi.load("picker", () => {
            const picker = new window.google.picker.PickerBuilder()
                .addView(window.google.picker.ViewId.DOCS)
                .setOAuthToken(accessToken)
                .setDeveloperKey(apiKey!)
                .setCallback(pickerCallback)
                .build();
            picker.setVisible(true);
        });
    }, [apiKey, onSelect]);

    return { openPicker, isLoading }
}
