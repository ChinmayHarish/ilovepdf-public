"use client";

import { GenericOfficePage } from "@/components/tools/GenericOfficePage";

export default function PdfToPowerpointPage() {
    return (
        <GenericOfficePage
            title="PDF to PowerPoint"
            description="Turn your PDF presentations back into editable PPTX slides."
            accept={{ "application/pdf": [".pdf"] }}
            apiEndpoint="/api/convert/pdf-to-office"
            formats={["PDF"]}
        />
    );
}
