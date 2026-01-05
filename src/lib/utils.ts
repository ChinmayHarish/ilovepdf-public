import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * @file utils.ts
 * @description General utility functions for the application.
 */

/**
 * Merges Tailwind CSS classes with proper precedence.
 * Combines `clsx` for conditional logic and `tailwind-merge` for handling conflicts.
 * 
 * @param inputs - Class names, arrays, or conditional objects.
 * @returns {string} The merged class string.
 */
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}

export function absoluteUrl(path: string) {
    return `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3001"}${path}`
}
