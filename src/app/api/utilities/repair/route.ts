
import { NextRequest, NextResponse } from "next/server";
import { writeFile, readFile, mkdir } from "fs/promises";
import { join } from "path";
import { exec } from "child_process";
import { promisify } from "util";
import { existsSync } from "fs";

const execAsync = promisify(exec);

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        // Setup paths
        const tmpDir = join(process.cwd(), "tmp", `repair-${Date.now()}-${Math.random().toString(36).slice(2)}`);
        if (!existsSync(tmpDir)) {
            await mkdir(tmpDir, { recursive: true });
        }

        const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
        const inputPath = join(tmpDir, safeName);
        const outputFilename = `repaired-${safeName}`;
        const outputPath = join(tmpDir, outputFilename);

        // Write input file
        const buffer = await file.arrayBuffer();
        await writeFile(inputPath, Buffer.from(buffer));

        try {
            // Ghostscript Repair Command
            // -o output.pdf -sDEVICE=pdfwrite -dPDFSETTINGS=/prepress -dCorruptedFile=1000000000 -dStopOnError=false input.pdf
            // Note: -dCorruptedFile isn't standard GS, but -dPDFSETTINGS=/prepress is good for quality
            // Standard repair is usually just rewriting it with pdfwrite.

            // Detect Mac path for gs if needed, common locations: /opt/homebrew/bin/gs, /usr/local/bin/gs
            // But usually 'gs' is in path after brew install.
            const gsCommand = `gs -o "${outputPath}" -sDEVICE=pdfwrite -dPDFSETTINGS=/prepress "${inputPath}"`;

            console.log("Executing Repair:", gsCommand);
            const { stdout, stderr } = await execAsync(gsCommand);
            if (stderr) console.error("Ghostscript stderr:", stderr);

        } catch (execError: any) {
            console.error("Ghostscript execution failed:", execError);
            await safeCleanup(tmpDir);
            return NextResponse.json(
                { error: "Repair process failed on server. Is Ghostscript installed?" },
                { status: 500 }
            );
        }

        if (!existsSync(outputPath)) {
            console.error("Output repaired PDF not found");
            await safeCleanup(tmpDir);
            return NextResponse.json(
                { error: "Repair failed to generate output file." },
                { status: 500 }
            );
        }

        const pdfBytes = await readFile(outputPath);
        await safeCleanup(tmpDir);

        return new NextResponse(Buffer.from(pdfBytes), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="${outputFilename}"`,
            },
        });

    } catch (error) {
        console.error("Repair PDF error:", error);
        return NextResponse.json(
            { error: "Failed to process repair." },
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
