
import { NextRequest, NextResponse } from "next/server";
import { writeFile, readFile, unlink, mkdir } from "fs/promises";
import { join } from "path";
import { exec } from "child_process";
import { promisify } from "util";
import { existsSync } from "fs";
import { PDFDocument, StandardFonts } from "pdf-lib";
import JSZip from "jszip";


const execAsync = promisify(exec);

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        // Setup paths
        const tmpDir = join(process.cwd(), "tmp", `convert-${Date.now()}-${Math.random().toString(36).slice(2)}`);
        if (!existsSync(tmpDir)) {
            await mkdir(tmpDir, { recursive: true });
        }

        // Sanitize filename to avoid shell injection dangers (basic)
        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
        const inputPath = join(tmpDir, safeName);
        const originalExt = safeName.split('.').pop();
        const outputFilename = safeName.replace(`.${originalExt}`, '.pdf');
        const outputPath = join(tmpDir, outputFilename);

        // Write input file
        const buffer = await file.arrayBuffer();
        await writeFile(inputPath, Buffer.from(buffer));

        try {
            // LibreOffice conversion
            // --headless: no UI
            // --convert-to pdf: target format
            // --outdir: where to put output
            const isMac = process.platform === 'darwin';
            const sofficePath = isMac ? '/Applications/LibreOffice.app/Contents/MacOS/soffice' : 'soffice';

            const command = `"${sofficePath}" --headless --convert-to pdf --outdir "${tmpDir}" "${inputPath}"`;
            console.log("Executing:", command);

            const { stdout, stderr } = await execAsync(command);
            console.log("Conversion stdout:", stdout);
            if (stderr) console.error("Conversion stderr:", stderr);

        } catch (execError: any) {
            console.warn("LibreOffice failed, attempting fallback to text extraction:", execError);

            // Fallback: Text Extraction (Simple DOCX support)
            try {
                // Supports docx, xlsx, pptx fallback

                let extractedText = "";

                if (originalExt === "docx") {
                    // 1. Read DOCX as Zip
                    const data = await readFile(inputPath);
                    const zip = await JSZip.loadAsync(data);
                    const docXml = await zip.file("word/document.xml")?.async("string");
                    if (docXml) {
                        extractedText = docXml.replace(/<[^>]+>/g, "\n").replace(/\n+/g, "\n").trim();
                    }
                } else if (originalExt === "xlsx") {
                    // 2. Read Excel
                    const ExcelJS = (await import("exceljs")).default;
                    const workbook = new ExcelJS.Workbook();
                    await workbook.xlsx.readFile(inputPath);

                    workbook.eachSheet((sheet) => {
                        extractedText += `--- Sheet: ${sheet.name} ---\n`;
                        sheet.eachRow((row) => {
                            const rowValues = Array.isArray(row.values) ? row.values.join(", ") : "";
                            extractedText += rowValues + "\n";
                        });
                        extractedText += "\n";
                    });

                } else if (originalExt === "pptx") {
                    // 3. Read PPTX as Zip
                    const data = await readFile(inputPath);
                    const zip = await JSZip.loadAsync(data);

                    // Find all slide files
                    const slideFiles = Object.keys(zip.files).filter(f => f.match(/ppt\/slides\/slide\d+\.xml/));

                    // Sort slides by number
                    slideFiles.sort((a, b) => {
                        const numA = parseInt(a.match(/slide(\d+)/)?.[1] || "0");
                        const numB = parseInt(b.match(/slide(\d+)/)?.[1] || "0");
                        return numA - numB;
                    });

                    for (const slidePath of slideFiles) {
                        const slideXml = await zip.file(slidePath)?.async("string");
                        if (slideXml) {
                            extractedText += `--- Slide ${slidePath.match(/\d+/)?.[0]} ---\n`;
                            // Basic XML strip
                            const text = slideXml.replace(/<[^>]+>/g, "\n").replace(/\n+/g, "\n").trim();
                            extractedText += text + "\n\n";
                        }
                    }
                } else {
                    throw new Error(`Fallback text extraction not supported for .${originalExt}`);
                }

                // 3. Create PDF
                const doc = await PDFDocument.create();
                const page = doc.addPage();
                const { width, height } = page.getSize();
                const font = await doc.embedFont(StandardFonts.Helvetica);

                page.drawText("Converted Content (Text Only Fallback):", {
                    x: 50,
                    y: height - 50,
                    size: 14,
                    font,
                });

                // Simple text wrapping (naive)
                const lines = extractedText.split('\n');
                let y = height - 80;

                for (const line of lines) {
                    if (y < 50) {
                        break;
                    }

                    // Truncate long lines to avoid overflow
                    const safeLine = line.substring(0, 90);
                    if (safeLine.trim().length > 0) {
                        try {
                            page.drawText(safeLine, { x: 50, y, size: 10, font });
                            y -= 15;
                        } catch (e) {
                            // Ignore encoding issues or font issues
                        }
                    }
                }

                const pdfBytes = await doc.save();
                await writeFile(outputPath, pdfBytes);

            } catch (fallbackError) {
                console.error("Fallback conversion failed:", fallbackError);
                await safeCleanup(tmpDir); // Clean up if fallback fails
                return NextResponse.json(
                    { error: "Conversion process and fallback failed." },
                    { status: 500 }
                );
            }
        }

        // Check if output exists
        if (!existsSync(outputPath)) {
            console.error("Output PDF not found at:", outputPath);
            await safeCleanup(tmpDir);
            return NextResponse.json(
                { error: "Conversion failed to generate output file." },
                { status: 500 }
            );
        }

        // Read output
        const pdfBytes = await readFile(outputPath);

        // Cleanup temp
        await safeCleanup(tmpDir);

        return new NextResponse(Buffer.from(pdfBytes), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="${file.name.replace(/\.[^/.]+$/, "")}.pdf"`,
            },
        });

    } catch (error) {
        console.error("Office to PDF error:", error);
        return NextResponse.json(
            { error: "Failed to process conversion." },
            { status: 500 }
        );
    }
}

async function safeCleanup(path: string) {
    try {
        await execAsync(`rm -rf "${path}"`);
    } catch (e) {
        console.error("Cleanup failed:", e);
    }
}
