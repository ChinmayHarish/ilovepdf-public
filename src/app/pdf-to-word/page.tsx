"use client";

import { GenericOfficePage } from "@/components/tools/GenericOfficePage";

export default function PdfToWordPage() {
    return (
        <GenericOfficePage
            title="PDF to Word"
            description="Convert your PDF to WORD documents with incredible accuracy."
            accept={{ "application/pdf": [".pdf"] }}
            apiEndpoint="/api/convert/pdf-to-office"
            formats={["PDF"]}
        />
    );
}
