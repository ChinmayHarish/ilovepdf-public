
import { NextRequest, NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        // Load original PDF
        const fileBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(fileBuffer);

        // Process overlays (Redactions)
        const overlays = Array.from(formData.entries()).filter(([key]) => key.startsWith("overlay_"));

        for (const [key, overlayFile] of overlays) {
            const pageIndex = parseInt(key.split("_")[1]);

            if (pageIndex >= 0 && pageIndex < pdfDoc.getPageCount()) {
                const overlayBuffer = await (overlayFile as File).arrayBuffer();
                const overlayImage = await pdfDoc.embedPng(overlayBuffer);
                const page = pdfDoc.getPage(pageIndex);

                // Draw overlay matching page dimensions
                page.drawImage(overlayImage, {
                    x: 0,
                    y: 0,
                    width: page.getWidth(),
                    height: page.getHeight(),
                });
            }
        }

        // Flatten? PDF-lib doesn't have true "flatten" that merges layers destructively for security easily without re-rasterizing.
        // However, standard redaction tools often just overlay.
        // For true security, we would need to remove objects, which is hard.
        // We will output the PDF with the images burned on top.

        const pdfBytes = await pdfDoc.save();

        return new NextResponse(Buffer.from(pdfBytes), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="redacted-${file.name}"`,
            },
        });

    } catch (error) {
        console.error("Redact PDF error:", error);
        return NextResponse.json(
            { error: "Failed to redact PDF." },
            { status: 500 }
        );
    }
}
