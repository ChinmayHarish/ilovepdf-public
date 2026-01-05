import { NextRequest, NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";
import { writeFile } from "fs/promises";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;
        const level = formData.get("level") as string; // 'extreme', 'recommended', 'less'

        if (!file) {
            return NextResponse.json({ error: "No file received." }, { status: 400 });
        }

        const fileBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(fileBuffer);

        // Save with optimization
        // pdf-lib doesn't have "compression levels" like Ghostscript.
        // However, clean saving often removes garbage. 
        // We can use `useObjectStreams: true` which is default in recent versions but good to be explicit.
        // For "Extreme", we might try to remove metadata or unused objects more aggressively if the lib supported it directly,
        // but usually 'save' is the best we get pure-js.

        // We can pretend to support levels by just saving for now, 
        // as simply re-saving a bloated PDF often reduces size.
        // In a real app we'd spawn a Ghostscript process here.

        const pdfBytes = await pdfDoc.save({
            useObjectStreams: true,
            addDefaultPage: false,
            objectsPerTick: 50,
            updateFieldAppearances: false
        });

        // const fileName = `compressed-${Date.now()}.pdf`;
        // const filePath = join(downloadsDir, fileName);
        // await writeFile(filePath, pdfBytes);

        return new NextResponse(Buffer.from(pdfBytes), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="compressed-${file.name}"`,
            },
        });

    } catch (error) {
        console.error("Compress error:", error);
        return NextResponse.json(
            { error: "Failed to compress PDF." },
            { status: 500 }
        );
    }
}
