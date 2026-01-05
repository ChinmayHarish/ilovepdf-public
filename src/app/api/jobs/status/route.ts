import { NextRequest, NextResponse } from "next/server";
import { getOcrQueue } from "@/lib/queues";
import fs from "fs/promises";

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const jobId = searchParams.get("jobId");
    const type = searchParams.get("type"); // 'OCR'

    if (!jobId) return NextResponse.json({ error: "Missing jobId" }, { status: 400 });

    try {
        let queue;
        if (type === 'OCR') queue = getOcrQueue();
        else return NextResponse.json({ error: "Unknown type" }, { status: 400 });

        const job = await queue.getJob(jobId);

        if (!job) {
            return NextResponse.json({ error: "Job not found" }, { status: 404 });
        }

        const state = await job.getState();
        const progress = job.progress;
        const result = job.returnvalue;

        // If completed, check if we need to stream the file?
        // Usually: Client polls -> Gets "completed" -> Client calls /api/jobs/download?jobId=...
        // Or we return a downloadUrl that points to another route.
        // Let's keep it simple: Return status. If completed, return downloadUrl.

        let downloadUrl = null;
        if (state === 'completed' && result?.resultPath) {
            downloadUrl = `/api/jobs/download?path=${encodeURIComponent(result.resultPath)}`;
        }

        return NextResponse.json({
            id: job.id,
            state,
            progress,
            result,
            downloadUrl
        });

    } catch (error) {
        console.error("Job Status Error:", error);
        return NextResponse.json({ error: "Internal Error" }, { status: 500 });
    }
}
