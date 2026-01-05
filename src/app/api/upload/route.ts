import { NextRequest, NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const files = formData.getAll("files") as File[];

        if (!files || files.length === 0) {
            return NextResponse.json(
                { error: "No files received." },
                { status: 400 }
            );
        }

        // Ensure uploads directory exists
        const uploadDir = join(process.cwd(), "uploads");
        if (!existsSync(uploadDir)) {
            mkdirSync(uploadDir);
        }

        const processedFiles = [];

        for (const file of files) {
            const buffer = Buffer.from(await file.arrayBuffer());
            const uniqueName = `${crypto.randomUUID()}-${file.name}`;
            const filePath = join(uploadDir, uniqueName);

            await writeFile(filePath, buffer);

            processedFiles.push({
                id: uniqueName,
                originalName: file.name,
                size: file.size,
                path: filePath
            });
        }

        return NextResponse.json({
            message: "Upload successful",
            files: processedFiles
        });
    } catch (error) {
        console.error("Upload error:", error);
        return NextResponse.json(
            { error: "Failed to process upload." },
            { status: 500 }
        );
    }
}
