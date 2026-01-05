import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument } from 'pdf-lib';

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get('file') as File;
        const cropX = parseFloat(formData.get('x') as string);
        const cropY = parseFloat(formData.get('y') as string);
        const cropWidth = parseFloat(formData.get('width') as string);
        const cropHeight = parseFloat(formData.get('height') as string);
        // These are percentages or relative values. 
        // We expect the frontend to pass values normalized to the PDF page size 
        // OR pass the view dimensions so we can calculate.
        // Let's assume frontend passes exact PDF point coordinates or we calculate here.

        // Better strategy: Frontend sends:
        // viewportWidth, viewportHeight (size of the image shown to user)
        // selectionX, selectionY, selectionWidth, selectionHeight (in pixels of that image)

        const viewWidth = parseFloat(formData.get('viewWidth') as string);
        const viewHeight = parseFloat(formData.get('viewHeight') as string);
        const selX = parseFloat(formData.get('selX') as string);
        const selY = parseFloat(formData.get('selY') as string);
        const selW = parseFloat(formData.get('selW') as string);
        const selH = parseFloat(formData.get('selH') as string);

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
        }

        const arrayBuffer = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(arrayBuffer);
        const pages = pdfDoc.getPages();

        pages.forEach((page) => {
            const { width, height } = page.getSize();

            // Calculate scale factor between viewing area and actual PDF size
            // We assume the frontend fitted the page into viewWidth/viewHeight preserving aspect ratio
            // But strictly speaking, we need to know how it was fitted.
            // Easiest is if frontend calculated the ratios.

            // Let's rely on ratio:
            const scaleX = width / viewWidth;
            const scaleY = height / viewHeight;

            // PDF Coordinates: (0,0) is Bottom-Left. Web: (0,0) is Top-Left.
            // cropX (pdf) = selX * scaleX
            // cropWidth (pdf) = selW * scaleX
            // cropHeight (pdf) = selH * scaleY
            // cropY (pdf) = (viewHeight - (selY + selH)) * scaleY  <-- Flip Y axis

            const pdfCropX = selX * scaleX;
            const pdfCropWidth = selW * scaleX;
            const pdfCropHeight = selH * scaleY;

            // Calculate Y from bottom
            // The selection top-left is at selY. 
            // The selection bottom-left is at selY + selH.
            // Distance from top of viewer to bottom of selection is (selY + selH).
            // Distance from bottom of viewer to bottom of selection is (viewHeight - (selY + selH)).
            const pdfCropY = (viewHeight - (selY + selH)) * scaleY;

            page.setCropBox(pdfCropX, pdfCropY, pdfCropWidth, pdfCropHeight);
            page.setMediaBox(pdfCropX, pdfCropY, pdfCropWidth, pdfCropHeight);
        });

        const pdfBytes = await pdfDoc.save();

        return new NextResponse(Buffer.from(pdfBytes), {
            status: 200,
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="cropped-${file.name}"`,
            },
        });
    } catch (error) {
        console.error('Error cropping PDF:', error);
        return NextResponse.json({ error: 'Failed to crop PDF' }, { status: 500 });
    }
}
