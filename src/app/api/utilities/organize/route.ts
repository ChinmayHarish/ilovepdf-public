import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, degrees } from "pdf-lib";
import { writeFile } from "fs/promises";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";

// Type for the page order instruction
interface PageOrderItem {
    fileIndex: number;
    pageIndex: number; // 0-based index in the source file
    rotation?: number; // Optional rotation adjustment
}

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const files = formData.getAll("files") as File[];
        const pageOrderJson = formData.get("pageOrder") as string;

        if (!files || files.length === 0 || !pageOrderJson) {
            return NextResponse.json({ error: "Files and page order are required." }, { status: 400 });
        }

        const pageOrder = JSON.parse(pageOrderJson) as PageOrderItem[];

        // Load all source documents
        const sourceDocs: PDFDocument[] = [];
        for (const file of files) {
            const buffer = await file.arrayBuffer();
            // Use ignoreEncryption to try loading even if passwordless (some 'protected' pdfs open if no password set? No, this handles normal files)
            // If file needs password, this will fail. We assume user unlocked it first or provided files are open.
            const doc = await PDFDocument.load(buffer);
            sourceDocs.push(doc);
        }

        // Create new document
        const newDoc = await PDFDocument.create();

        for (const item of pageOrder) {
            if (item.fileIndex < 0 || item.fileIndex >= sourceDocs.length) continue;

            const srcDoc = sourceDocs[item.fileIndex];
            // Copy the specific page
            const [copiedPage] = await newDoc.copyPages(srcDoc, [item.pageIndex]);

            // Apply rotation if requested (on top of existing rotation)
            if (item.rotation) {
                const currentRotation = copiedPage.getRotation().angle;
                copiedPage.setRotation(degrees((currentRotation + item.rotation) % 360));
            }

            newDoc.addPage(copiedPage);
        }

        const pdfBytes = await newDoc.save();

        return new NextResponse(Buffer.from(pdfBytes), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="organized-${Date.now()}.pdf"`,
            },
        });

    } catch (error) {
        console.error("Organize error:", error);
        return NextResponse.json(
            { error: "Failed to organize PDF." },
            { status: 500 }
        );
    }
}
