import { Worker, Job } from 'bullmq';
import { getRedis } from '@/lib/redis';
import { JOB_QUEUES } from '@/lib/queues';
import path from 'path';
import { exec } from 'child_process';
import util from 'util';
import fs from 'fs/promises';

const execPromise = util.promisify(exec);

// Initialize Worker
export function startOcrWorker() {
    console.log("Starting OCR Worker...");

    new Worker(JOB_QUEUES.OCR, async (job: Job) => {
        console.log(`Processing Job ${job.id}:`, job.data);
        const { filePath, originalName, lang = 'eng' } = job.data;

        try {
            // Processing logic (Copied/Adapted from Route)
            // We assume filePath is valid and accessible (shared FS or local dev)

            // Output Base
            const outputBase = path.join(path.dirname(filePath), `ocr_result_${job.id}`);

            // Tesseract Command
            // tesseract <input> <output_base> -l <lang> pdf
            const cmd = `tesseract "${filePath}" "${outputBase}" -l ${lang} pdf`;
            console.log("Running:", cmd);

            await execPromise(cmd);

            // Output file is outputBase + ".pdf"
            const outputPdfPath = outputBase + ".pdf";

            // Verify existence
            await fs.access(outputPdfPath);

            // We return the PATH to the result. 
            // The API status poller will read this file and stream it.
            return {
                status: 'completed',
                resultPath: outputPdfPath
            };

        } catch (error) {
            console.error(`Job ${job.id} failed:`, error);
            throw error;
        }
    }, {
        connection: getRedis(),
        concurrency: 2 // Max parallel jobs
    });
}
