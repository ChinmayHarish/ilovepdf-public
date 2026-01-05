
import { NextRequest, NextResponse } from "next/server";
import { writeFile, readFile, mkdir } from "fs/promises";
import { join } from "path";
import { exec } from "child_process";
import { promisify } from "util";
import { existsSync } from "fs";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { Document, Packer, Paragraph, TextRun } from "docx";

const execAsync = promisify(exec);

// Fix PDF.js worker for Node environment
pdfjsLib.GlobalWorkerOptions.workerSrc = join(process.cwd(), "node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs");

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        // Determine target format based on referer or explicit field
        const referer = request.headers.get("referer") || "";
        let targetExt = "docx"; // default
        let mimeType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

        if (referer.includes("excel")) {
            targetExt = "xlsx";
            mimeType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        } else if (referer.includes("powerpoint")) {
            targetExt = "pptx";
            mimeType = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
        }

        // Setup paths
        const tmpDir = join(process.cwd(), "tmp", `convert-${Date.now()}-${Math.random().toString(36).slice(2)}`);
        if (!existsSync(tmpDir)) {
            await mkdir(tmpDir, { recursive: true });
        }

        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
        const inputPath = join(tmpDir, safeName);
        const outputFilename = safeName.replace(/\.[^/.]+$/, `.${targetExt}`);
        const outputPath = join(tmpDir, outputFilename);

        // Write input file
        const buffer = await file.arrayBuffer();
        await writeFile(inputPath, Buffer.from(buffer));

        try {
            // LibreOffice conversion
            const isMac = process.platform === 'darwin';
            const sofficePath = isMac ? '/Applications/LibreOffice.app/Contents/MacOS/soffice' : 'soffice';

            const command = `"${sofficePath}" --headless --infilter="writer_pdf_import" --convert-to ${targetExt} --outdir "${tmpDir}" "${inputPath}"`;
            console.log("Executing:", command);

            const { stdout, stderr } = await execAsync(command);
            if (stderr) console.error("Conversion stderr:", stderr);

            // Check if LibreOffice actually produced the file
            if (!existsSync(outputPath)) {
                throw new Error("LibreOffice did not produce an output file.");
            }

        } catch (execError: any) {
            console.warn("LibreOffice failed, attempting fallback to text extraction:", execError);

            // Fallback: Text Extraction
            try {
                // 1. Read PDF
                const data = new Uint8Array(await readFile(inputPath));
                const pdf = await pdfjsLib.getDocument({ data, disableFontFace: true }).promise;

                let extractedText = "";
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    const pageText = textContent.items.map((item: any) => item.str).join(" ");
                    extractedText += pageText + "\n\n";
                }

                // 2. Create DOCX
                if (targetExt === "docx") {
                    const doc = new Document({
                        sections: [{
                            properties: {},
                            children: [
                                new Paragraph({
                                    children: [
                                        new TextRun({
                                            text: "Converted Content (Text Only Fallback):",
                                            bold: true,
                                            break: 1
                                        }),
                                        new TextRun({
                                            text: extractedText,
                                            break: 2
                                        }),
                                    ],
                                }),
                            ],
                        }],
                    });

                    // 3. Write to Buffer
                    const buffer = await Packer.toBuffer(doc);
                    await writeFile(outputPath, buffer);

                } else if (targetExt === "xlsx") {
                    const ExcelJS = (await import("exceljs")).default;
                    const workbook = new ExcelJS.Workbook();
                    const sheet = workbook.addWorksheet("Converted Data");

                    sheet.addRow(["Converted Content (Text Only Fallback)"]);

                    const lines = extractedText.split('\n');
                    for (const line of lines) {
                        if (line.trim()) {
                            sheet.addRow([line.trim()]);
                        }
                    }

                    const buffer = await workbook.xlsx.writeBuffer();
                    await writeFile(outputPath, Buffer.from(buffer));

                } else if (targetExt === "pptx") {
                    const PptxGen = (await import("pptxgenjs")).default;
                    const pptx = new PptxGen();

                    const slide = pptx.addSlide();
                    slide.addText("Converted Content (Text Only Fallback)", { x: 0.5, y: 0.5, fontSize: 18, bold: true });
                    slide.addText(extractedText.substring(0, 2000), { x: 0.5, y: 1.0, w: '90%', h: '80%', fontSize: 11, color: "363636" });

                    // Write file
                    const buffer = await pptx.write({ outputType: "nodebuffer" }) as Buffer;
                    await writeFile(outputPath, buffer);

                } else {
                    throw new Error(`Fallback not implemented for ${targetExt}`);
                }

            } catch (fallbackError) {
                console.error("Fallback conversion failed:", fallbackError);
                await safeCleanup(tmpDir); // Clean up if fallback fails
                return NextResponse.json(
                    { error: "Conversion process and fallback failed." },
                    { status: 500 }
                );
            }
        }

        // Check output
        if (!existsSync(outputPath)) {
            console.error("Output file not found at:", outputPath);
            await safeCleanup(tmpDir);
            return NextResponse.json(
                { error: "Conversion failed to generate output file." },
                { status: 500 }
            );
        }

        // Read output
        const fileBytes = await readFile(outputPath);

        // Cleanup
        await safeCleanup(tmpDir);

        return new NextResponse(fileBytes, {
            status: 200,
            headers: {
                "Content-Type": mimeType,
                "Content-Disposition": `attachment; filename="${file.name.replace(/\.[^/.]+$/, "")}.${targetExt}"`,
            },
        });

    } catch (error) {
        console.error("PDF to Office error:", error);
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
