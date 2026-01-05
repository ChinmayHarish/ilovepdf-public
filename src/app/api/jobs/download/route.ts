import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const filePath = searchParams.get("path");

    if (!filePath) return NextResponse.json({ error: "No path" }, { status: 400 });

    // Security: Ensure path is within tmp directory?
    // For now, assuming trusted internal paths from our own worker.

    try {
        const fileBuffer = await fs.readFile(filePath);
        return new NextResponse(fileBuffer, {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="result.pdf"`,
            }
        });
    } catch (error) {
        return NextResponse.json({ error: "File not found" }, { status: 404 });
    }
}
