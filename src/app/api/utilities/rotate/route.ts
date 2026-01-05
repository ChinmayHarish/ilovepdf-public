import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, degrees } from "pdf-lib";
import { writeFile } from "fs/promises";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;
        const rotationStr = formData.get("rotation") as string; // 90, 180, 270 (Clockwise)

        if (!file) {
            return NextResponse.json({ error: "No file received." }, { status: 400 });
        }

        const rotation = parseInt(rotationStr) || 90;

        // Validate rotation
        if (![90, 180, 270].includes(rotation)) {
            return NextResponse.json({ error: "Invalid rotation angle." }, { status: 400 });
        }

        const fileBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(fileBuffer);
        const pages = pdfDoc.getPages();

        for (const page of pages) {
            const currentRotation = page.getRotation().angle;
            page.setRotation(toDegrees((currentRotation + rotation) % 360));
        }

        const pdfBytes = await pdfDoc.save();

        return new NextResponse(Buffer.from(pdfBytes), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="rotated-${file.name}"`,
            },
        });

    } catch (error) {
        console.error("Rotate error:", error);
        return NextResponse.json(
            { error: "Failed to rotate PDF." },
            { status: 500 }
        );
    }
}

// Helper to ensure correct type
function toDegrees(angle: number) {
    return degrees(angle);
}
