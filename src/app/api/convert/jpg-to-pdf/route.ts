import { NextRequest, NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";
import { writeFile } from "fs/promises";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const files = formData.getAll("files") as File[];
        const margin = (formData.get("margin") as string) || "small";
        const orientation = (formData.get("orientation") as string) || "portrait";

        if (!files || files.length === 0) {
            return NextResponse.json({ error: "No files received." }, { status: 400 });
        }

        const doc = await PDFDocument.create();

        for (const file of files) {
            const buffer = await file.arrayBuffer();
            let image;

            // Very basic mime check or try/catch fallback
            if (file.type === "image/png" || file.name.toLowerCase().endsWith(".png")) {
                image = await doc.embedPng(buffer);
            } else {
                // Assume JPG for everything else for now (pdf-lib supports these two mainly)
                // Real code should strict check mime types.
                image = await doc.embedJpg(buffer);
            }

            const imgDims = image.scale(1);

            // Basic page layout logic
            // For simplicity: Create page matching image size OR standard A4?
            // Let's do Standard A4 and fit image.

            // A4 in points at 72 dpi: 595.28 x 841.89
            const A4_WIDTH = 595.28;
            const A4_HEIGHT = 841.89;

            const pageWidth = orientation === "landscape" ? A4_HEIGHT : A4_WIDTH;
            const pageHeight = orientation === "landscape" ? A4_WIDTH : A4_HEIGHT;

            const page = doc.addPage([pageWidth, pageHeight]);

            // Margins
            const marginSizes: Record<string, number> = {
                none: 0,
                small: 20,
                big: 50
            };
            const m = marginSizes[margin] ?? 20;

            const availWidth = pageWidth - (m * 2);
            const availHeight = pageHeight - (m * 2);

            // Scale image to fit
            const scaleW = availWidth / imgDims.width;
            const scaleH = availHeight / imgDims.height;
            const scale = Math.min(scaleW, scaleH, 1); // Don't upscale if smaller? Maybe yes for PDF. Let's strictly fit.

            const finalWidth = imgDims.width * scale;
            const finalHeight = imgDims.height * scale;

            const x = (pageWidth - finalWidth) / 2;
            const y = (pageHeight - finalHeight) / 2; // Center vertically ? Or top? usually center.

            page.drawImage(image, {
                x,
                y,
                width: finalWidth,
                height: finalHeight
            });
        }

        const pdfBytes = await doc.save();

        return new NextResponse(Buffer.from(pdfBytes), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="images-to-pdf-${Date.now()}.pdf"`,
            },
        });

    } catch (error) {
        console.error("JPG to PDF error:", error);
        return NextResponse.json(
            { error: "Failed to convert images to PDF." },
            { status: 500 }
        );
    }
}
