
/**
 * Parses a range string (e.g., "1-3, 5, 8-9") into an array of 0-based page indices.
 * @param rangeString The string to parse.
 * @param maxPages The total number of pages in the document (used for validation).
 * @returns Array of unique, 0-based page indices sorted ascending.
 */
export function parsePageRanges(rangeString: string, maxPages: number): number[] {
    const pages: Set<number> = new Set();
    const parts = rangeString.split(',').map(part => part.trim());

    for (const part of parts) {
        if (part.includes('-')) {
            const [start, end] = part.split('-').map(Number);
            if (!isNaN(start) && !isNaN(end) && start > 0 && end > 0) {
                // Range is inclusive
                const min = Math.min(start, end);
                const max = Math.max(start, end);
                for (let i = min; i <= max; i++) {
                    if (i <= maxPages) pages.add(i - 1);
                }
            }
        } else {
            const page = Number(part);
            if (!isNaN(page) && page > 0 && page <= maxPages) {
                pages.add(page - 1);
            }
        }
    }

    return Array.from(pages).sort((a, b) => a - b);
}
