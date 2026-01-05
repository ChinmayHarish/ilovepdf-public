import { Queue } from 'bullmq';
import { getRedis } from './redis';

export const JOB_QUEUES = {
    OCR: 'ocr-processing-queue',
    COMPRESS: 'compress-processing-queue',
} as const;

// Queue Singletons
let ocrQueue: Queue;

export function getOcrQueue() {
    if (!ocrQueue) {
        ocrQueue = new Queue(JOB_QUEUES.OCR, { connection: getRedis() });
    }
    return ocrQueue;
}
