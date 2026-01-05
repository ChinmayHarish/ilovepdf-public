import { NextRequest, NextResponse } from "next/server";
import { writeFile, readFile } from "fs/promises";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;

        if (!file) return NextResponse.json({ error: "No file" }, { status: 400 });

        const buffer = Buffer.from(await file.arrayBuffer());
        const uploadsDir = join(process.cwd(), "public", "uploads");
        const downloadsDir = join(process.cwd(), "public", "downloads");

        if (!existsSync(uploadsDir)) mkdirSync(uploadsDir, { recursive: true });
        if (!existsSync(downloadsDir)) mkdirSync(downloadsDir, { recursive: true });

        const inputName = `pdfa-input-${Date.now()}.pdf`;
        const outputName = `pdfa-output-${Date.now()}.pdf`;
        const inputPath = join(uploadsDir, inputName);
        const outputPath = join(downloadsDir, outputName);

        await writeFile(inputPath, buffer);

        // Use Ghostscript for PDF/A conversion if available, otherwise just copy (mock) or use LibreOffice draw?
        // LibreOffice: soffice --headless --convert-to pdf:"writer_pdf_Export":{"SelectPdfVersion":{"type":"long","value":1}} input.pdf
        // Value 1 = PDF/A-1a? 
        // Simpler Ghostscript: gs -dPDFA -dBATCH -dNOPAUSE -sProcessColorModel=DeviceCMYK -sDEVICE=pdfwrite -sPDFACompatibilityPolicy=1 -sOutputFile=output.pdf input.pdf

        // Since we only know we have LibreOffice:
        // Attempt LibreOffice PDF/A conversion
        const command = `soffice --headless --convert-to pdf:"writer_pdf_Export:{\\"SelectPdfVersion\\":{\\"type\\":\\"long\\",\\"value\\":1}}" "${inputPath}" --outdir "${downloadsDir}"`;

        // Note: The output filename from soffice will match input filename. We need to handle that.
        // soffice output is inputName.pdf in downloadsDir.

        await execAsync(command);

        // The actual output file will be at join(downloadsDir, inputName) because soffice keeps name
        const actualOutputPath = join(downloadsDir, inputName);

        const outputBuffer = await readFile(actualOutputPath);

        return new NextResponse(outputBuffer, {
            headers: {
                "Content-Disposition": `attachment; filename="pdfa_converted.pdf"`,
                "Content-Type": "application/pdf",
            },
        });

    } catch (error) {
        console.error("PDF/A error:", error);
        return NextResponse.json({ error: "Conversion failed" }, { status: 500 });
    }
}
