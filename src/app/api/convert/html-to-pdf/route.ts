import { NextRequest, NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import { join } from "path";
import { existsSync, mkdirSync } from "fs";
import puppeteer from "puppeteer";

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const url = formData.get("url") as string;

        // Add logic for orientation, margins, format later if needed
        const format = (formData.get("format") as any) || "A4"; // A4, Letter

        if (!url) {
            return NextResponse.json({ error: "No URL provided." }, { status: 400 });
        }

        // Basic URL validation
        let targetUrl = url;
        if (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://")) {
            targetUrl = "https://" + targetUrl;
        }

        // Launch Puppeteer
        // Note: Puppeteer downloads Chromium locally. 
        // In production environments (Docker), you need args '--no-sandbox'.
        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });

        const page = await browser.newPage();

        // Navigate with a timeout
        // Navigate with a timeout
        try {
            await page.goto(targetUrl, { waitUntil: 'networkidle0', timeout: 60000 }); // Increased timeout
        } catch (e) {
            console.warn("Page loading timed out or incomplete, trying to print anyway.");
        }

        // Generate PDF
        const pdfBuffer = await page.pdf({
            format: format,
            printBackground: true, // Print background graphics/colors
            margin: {
                top: '20px',
                bottom: '20px',
                left: '20px',
                right: '20px'
            }
        });

        await browser.close();

        const downloadsDir = join(process.cwd(), "public", "downloads");
        if (!existsSync(downloadsDir)) {
            mkdirSync(downloadsDir, { recursive: true });
        }

        const fileName = `html-to-pdf-${Date.now()}.pdf`;
        const filePath = join(downloadsDir, fileName);

        // Ensure Uint8Array
        const buffer = new Uint8Array(pdfBuffer);

        await writeFile(filePath, buffer);

        return NextResponse.json({
            success: true,
            downloadUrl: `/downloads/${fileName}`,
            fileName: fileName
        });

    } catch (error) {
        console.error("HTML to PDF error:", error);
        return NextResponse.json(
            { error: "Failed to convert HTML to PDF. Ensure standard URL." },
            { status: 500 }
        );
    }
}
