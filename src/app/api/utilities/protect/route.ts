import { NextRequest, NextResponse } from "next/server";
// Use UMD build from dist to maximize chance of having all features bundled (encrypt)
// @ts-ignore
const { PDFDocument } = require("pdf-lib/dist/pdf-lib.js");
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
        const pdfDoc = await PDFDocument.load(fileBuffer);

        console.log("PDFDoc keys:", Object.keys(pdfDoc));
        console.log("PDFDoc prototype keys:", Object.keys(Object.getPrototypeOf(pdfDoc)));
        console.log("Is encrypt present?", (pdfDoc as any).encrypt ? "YES" : "NO");

        // Apply encryption explicitly
        await (pdfDoc as any).encrypt({
            userPassword: password,
            ownerPassword: password,
            permissions: {
                printing: "highResolution",
                modifying: false,
                copying: false,
                annotating: false,
                fillingForms: false,
                contentAccessibility: false,
                documentAssembly: false,
            }
        });

        const pdfBytes = await pdfDoc.save();

        return new NextResponse(Buffer.from(pdfBytes), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="protected-${file.name}"`,
            },
        });

    } catch (error) {
        console.error("Protect error:", error);
        return NextResponse.json(
            { error: "Failed to protect PDF." },
            { status: 500 }
        );
    }
}
