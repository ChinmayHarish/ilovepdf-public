import { NextRequest, NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";
import { writeFile, readFile } from "fs/promises";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";
import { auth } from "@/auth";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const files = formData.getAll("files") as File[];

        if (!files || files.length < 2) {
            return NextResponse.json(
                { error: "At least 2 PDF files are required to merge." },
                { status: 400 }
            );
        }

        const session = await auth();
        const userId = session?.user?.id;

        if (userId) {
            const { checkLimit, incrementUsage } = await import("@/lib/limits");

            // Check Daily Limit
            const dailyCheck = await checkLimit(userId, "DAILY_LIMIT", 1);
            if (!dailyCheck.allowed) return NextResponse.json({ error: dailyCheck.error }, { status: 403 });

            // Check File Count
            const countCheck = await checkLimit(userId, "FILE_COUNT", files.length);
            if (!countCheck.allowed) return NextResponse.json({ error: countCheck.error }, { status: 403 });

            // Check File Size
            for (const file of files) {
                const sizeCheck = await checkLimit(userId, "FILE_SIZE", file.size);
                if (!sizeCheck.allowed) return NextResponse.json({ error: sizeCheck.error }, { status: 403 });
            }
        }

        // Create a new PDF document
        const mergedPdf = await PDFDocument.create();

        for (const file of files) {
            const fileBuffer = await file.arrayBuffer();
            // Load the source PDF
            const pdf = await PDFDocument.load(fileBuffer);
            // Copy all pages
            const pageIndices = pdf.getPageIndices();
            console.log(`Merging ${file.name}: ${pageIndices.length} pages`);
            const copiedPages = await mergedPdf.copyPages(pdf, pageIndices);
            // Add pages to the merged PDF
            copiedPages.forEach((page) => mergedPdf.addPage(page));
        }

        // Save the merged PDF
        const pdfBytes = await mergedPdf.save();

        if (userId) {
            const { incrementUsage } = await import("@/lib/limits");
            await incrementUsage(userId);
        }

        return new NextResponse(Buffer.from(pdfBytes), {
            status: 200,
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="merged-${Date.now()}.pdf"`,
            },
        });

    } catch (error) {
        console.error("Merge error:", error);
        return NextResponse.json(
            { error: "Failed to merge PDFs." },
            { status: 500 }
        );
    }
}
