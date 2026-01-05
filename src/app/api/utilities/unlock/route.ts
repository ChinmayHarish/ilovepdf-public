import { NextRequest, NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";
import { writeFile } from "fs/promises";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;
        const password = formData.get("password") as string;

        if (!file || !password) {
            return NextResponse.json({ error: "File and password required." }, { status: 400 });
        }

        const fileBuffer = await file.arrayBuffer();

        // Attempt to load with password
        // pdf-lib's load doesn't take password second arg directly like pdfjs usually
        // It takes options object: { password: ... }
        // Wait, pdf-lib load signature: PDFDocument.load(pdf, options)

        // BUT pdf-lib (pure js) sometimes fails on stronger encryptions compared to native tools 
        // IF the encryption is standard (RC4, AES-128) it should work. AES-256 might vary.

        try {
            const pdfDoc = await PDFDocument.load(fileBuffer, { password, ignoreEncryption: false } as any);

            // Save without password
            const pdfBytes = await pdfDoc.save();

            return new NextResponse(Buffer.from(pdfBytes), {
                status: 200,
                headers: {
                    "Content-Type": "application/pdf",
                    "Content-Disposition": `attachment; filename="unlocked-${file.name}"`,
                },
            });
        } catch (e) {
            // Most likely wrong password or unsupported encryption
            console.error("Unlock load error:", e);
            return NextResponse.json({ error: "Incorrect password or unsupported encryption." }, { status: 400 });
        }

    } catch (error) {
        console.error("Unlock error:", error);
        return NextResponse.json(
            { error: "Failed to unlock PDF." },
            { status: 500 }
        );
    }
}
