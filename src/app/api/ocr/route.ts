import { NextRequest, NextResponse } from "next/server";
import { getOcrQueue } from "@/lib/queues";
import path from "path";
import fs from "fs/promises";
import os from "os";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        // Save to temp
        const buffer = Buffer.from(await file.arrayBuffer());
        const tempDir = os.tmpdir();
        const uniqueName = `upload-${Date.now()}-${Math.random().toString(36).substring(7)}${path.extname(file.name)}`;
        const filePath = path.join(tempDir, uniqueName);

        await fs.writeFile(filePath, buffer);

        // Add to Queue
        const queue = getOcrQueue();
        const job = await queue.add('process-ocr', {
            filePath,
            originalName: file.name,
            lang: 'eng' // Default
        });

        return NextResponse.json({
            jobId: job.id,
            status: 'queued',
            message: "File uploaded and queued for processing."
        });

    } catch (error) {
        console.error("OCR Dispatch Error:", error);
        return NextResponse.json({ error: "Failed to queue job" }, { status: 500 });
    }
}
