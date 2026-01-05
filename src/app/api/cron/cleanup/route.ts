import { NextResponse } from "next/server";
import { readdir, stat, unlink } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

export async function GET(request: Request) {
    // Optional: Add authentication check here
    // const authHeader = request.headers.get('authorization');
    // if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    //     return new Response('Unauthorized', { status: 401 });
    // }

    try {
        const uploadDir = join(process.cwd(), "uploads");

        if (!existsSync(uploadDir)) {
            return NextResponse.json({ message: "Upload directory does not exist, nothing to clean." });
        }

        const files = await readdir(uploadDir);
        const now = Date.now();
        const ONE_HOUR = 60 * 60 * 1000;
        let deletedCount = 0;

        for (const file of files) {
            // Skip .gitkeep or similar strictly system files if any, though likely not needed for uploads dir
            if (file === '.gitkeep') continue;

            const filePath = join(uploadDir, file);
            try {
                const stats = await stat(filePath);
                if (now - stats.mtimeMs > ONE_HOUR) {
                    await unlink(filePath);
                    deletedCount++;
                }
            } catch (err) {
                console.error(`Failed to process file ${file}:`, err);
            }
        }

        return NextResponse.json({
            message: "Cleanup completed",
            deleted: deletedCount,
            totalScanned: files.length
        });
    } catch (error) {
        console.error("Cleanup error:", error);
        return NextResponse.json(
            { error: "Failed to run cleanup task" },
            { status: 500 }
        );
    }
}
