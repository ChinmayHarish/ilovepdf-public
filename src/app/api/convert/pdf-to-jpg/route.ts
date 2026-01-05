import { NextRequest, NextResponse } from "next/server";
import { join } from "path";
import { pathToFileURL } from "url";
import JSZip from "jszip";
import { createCanvas, Image } from "canvas";

// 1. Polyfill Global Objects for PDF.js (Legacy Node Support)
// This MUST happen before pdfjs-dist is imported.
// @ts-ignore
if (!global.Canvas) {
    // @ts-ignore
    global.Canvas = createCanvas(1, 1).constructor;
}
if (!global.Image) {
    // @ts-ignore
    global.Image = Image;
}
if (!global.HTMLCanvasElement) {
    // @ts-ignore
    global.HTMLCanvasElement = global.Canvas;
}

export async function POST(request: NextRequest) {
    try {
        const formData = await request.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file received." }, { status: 400 });
        }

        // 2. Dynamically import pdfjs-dist to ensure polyfills are active
        // @ts-ignore
        const pdfjsModule = await import("pdfjs-dist/legacy/build/pdf.mjs");
        const pdfjsLib = (pdfjsModule as any).default || pdfjsModule;

        // 3. Configure Worker (Absolute Path)
        // @ts-ignore
        if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
            const workerPath = join(process.cwd(), "node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs");
            pdfjsLib.GlobalWorkerOptions.workerSrc = pathToFileURL(workerPath).toString();
        }

        const arrayBuffer = await file.arrayBuffer();

        // 4. Load Document
        const loadingTask = pdfjsLib.getDocument({
            data: new Uint8Array(arrayBuffer),
            disableFontFace: false,
            cMapUrl: join(process.cwd(), "node_modules/pdfjs-dist/cmaps/"),
            cMapPacked: true,
            standardFontDataUrl: join(process.cwd(), "node_modules/pdfjs-dist/standard_fonts/"),
        });

        const pdfDocument = await loadingTask.promise;
        const totalPages = pdfDocument.numPages;

        const zip = new JSZip();
        const imgFolder = zip.folder("images");

        // 5. NodeCanvasFactory (Required for Node.js rendering)
        class NodeCanvasFactory {
            create(width: number, height: number, overflow: any) {
                const canvas = createCanvas(width, height);
                const context = canvas.getContext("2d");
                return {
                    canvas,
                    context,
                };
            }

            reset(canvasAndContext: any, width: number, height: number) {
                canvasAndContext.canvas.width = width;
                canvasAndContext.canvas.height = height;
            }

            destroy(canvasAndContext: any) {
                canvasAndContext.canvas.width = 0;
                canvasAndContext.canvas.height = 0;
                canvasAndContext.canvas = null;
                canvasAndContext.context = null;
            }
        }

        for (let i = 1; i <= totalPages; i++) {
            const page = await pdfDocument.getPage(i);
            const scale = 2.0;
            const viewport = page.getViewport({ scale });

            const canvasFactory = new NodeCanvasFactory();
            const canvasAndContext = canvasFactory.create(viewport.width, viewport.height, null);

            const renderContext = {
                canvasContext: canvasAndContext.context,
                viewport: viewport,
                canvasFactory: canvasFactory,
            };

            await page.render(renderContext as any).promise;

            const buffer = canvasAndContext.canvas.toBuffer("image/jpeg", { quality: 0.9 });
            imgFolder?.file(`page-${i}.jpg`, buffer);

            page.cleanup();
        }

        const zipContent = await zip.generateAsync({ type: "nodebuffer" });

        return new NextResponse(zipContent as any, {
            status: 200,
            headers: {
                "Content-Type": "application/zip",
                "Content-Disposition": `attachment; filename="pdf-to-images-${Date.now()}.zip"`,
            },
        });

    } catch (error) {
        console.error("PDF to JPG error:", error);
        return NextResponse.json(
            { error: "Failed to convert PDF to JPG. Ensure dependencies are installed." },
            { status: 500 }
        );
    }
}
