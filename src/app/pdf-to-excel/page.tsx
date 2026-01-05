"use client";

import { GenericOfficePage } from "@/components/tools/GenericOfficePage";

export default function PdfToExcelPage() {
    return (
        <GenericOfficePage
            title="PDF to Excel"
            description="Convert PDF data to EXCEL spreadsheets instantly."
            accept={{ "application/pdf": [".pdf"] }}
            apiEndpoint="/api/convert/pdf-to-office"
            formats={["PDF"]}
        />
    );
}
