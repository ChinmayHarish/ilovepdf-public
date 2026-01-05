import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { writeFile } from "fs/promises";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;
        // position: 'bottom-center', 'bottom-right', 'bottom-left', 'top-...'
        const position = (formData.get("position") as string) || "bottom-center";

        if (!file) {
            return NextResponse.json({ error: "No file received." }, { status: 400 });
        }

        const fileBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(fileBuffer);
        const pages = pdfDoc.getPages();
        const totalPages = pages.length;

        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const fontSize = 12;

        for (let i = 0; i < totalPages; i++) {
            const page = pages[i];
            const { width, height } = page.getSize();

            const pageNum = i + 1;
            const text = `Page ${pageNum}`; // Could support custom format later
            const textWidth = font.widthOfTextAtSize(text, fontSize);
            const textHeight = font.heightAtSize(fontSize);

            let x = 0;
            let y = 30; // 30 units from bottom default

            // Basic margin
            const margin = 20;

            if (position.includes("center")) {
                x = (width / 2) - (textWidth / 2);
            } else if (position.includes("right")) {
                x = width - textWidth - margin;
            } else if (position.includes("left")) {
                x = margin;
            }

            if (position.includes("top")) {
                y = height - textHeight - margin;
            } else {
                // bottom
                y = margin;
            }

            page.drawText(text, {
                x,
                y,
                size: fontSize,
                font: font,
                color: rgb(0, 0, 0),
            });
        }

        const pdfBytes = await pdfDoc.save();

        return new NextResponse(Buffer.from(pdfBytes), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="numbered-${file.name}"`,
            },
        });

    } catch (error) {
        console.error("Page Numbers error:", error);
        return NextResponse.json(
            { error: "Failed to add page numbers." },
            { status: 500 }
        );
    }
}
