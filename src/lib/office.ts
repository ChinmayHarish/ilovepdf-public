import { exec } from "child_process";
import fs from "fs/promises";
import path from "path";
import { promisify } from "util";

const execAsync = promisify(exec);

export async function convertOfficeToPdf(inputPath: string, outputDir: string): Promise<string> {
    // Ensure output directory exists
    await fs.mkdir(outputDir, { recursive: true });

    const command = `soffice --headless --convert-to pdf --outdir "${outputDir}" "${inputPath}"`;

    try {
        const { stdout, stderr } = await execAsync(command);
        console.log('LibreOffice Output:', stdout);
        if (stderr) console.error('LibreOffice Error:', stderr);

        // libreoffice output filename is usually input filename with .pdf extension
        const inputFilename = path.basename(inputPath);
        const outputFilename = inputFilename.replace(/\.[^/.]+$/, ".pdf");
        const outputPath = path.join(outputDir, outputFilename);

        return outputPath;
    } catch (error) {
        console.error("Conversion failed:", error);
        throw new Error("Failed to convert document");
    }
}
