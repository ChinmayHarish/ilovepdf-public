import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, rgb, degrees, StandardFonts } from "pdf-lib";
import { writeFile } from "fs/promises";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;
        const text = (formData.get("text") as string) || "Watermark";
        // const position = formData.get("position") // Implement later if needed. Default center.

        if (!file) {
            return NextResponse.json({ error: "No file received." }, { status: 400 });
        }

        const fileBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(fileBuffer);
        const pages = pdfDoc.getPages();

        const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

        for (const page of pages) {
            const { width, height } = page.getSize();

            // Calculate center
            const fontSize = 50;
            const textWidth = font.widthOfTextAtSize(text, fontSize);
            const textHeight = font.heightAtSize(fontSize);

            page.drawText(text, {
                x: (width / 2) - (textWidth / 2),
                y: (height / 2) - (textHeight / 2),
                size: fontSize,
                font: font,
                color: rgb(0.75, 0.75, 0.75), // Light gray
                rotate: degrees(45), // 45 degree angle common for watermarks
                opacity: 0.5,
            });
        }

        const pdfBytes = await pdfDoc.save();

        return new NextResponse(Buffer.from(pdfBytes), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="watermarked-${file.name}"`,
            },
        });

    } catch (error) {
        console.error("Watermark error:", error);
        return NextResponse.json(
            { error: "Failed to watermark PDF." },
            { status: 500 }
        );
    }
}
