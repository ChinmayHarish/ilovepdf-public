"use client";

import { GenericOfficePage } from "@/components/tools/GenericOfficePage";

export default function ExcelToPdfPage() {
    return (
        <GenericOfficePage
            title="Excel to PDF"
            description="Make EXCEL spreadsheets easy to read by converting them to PDF."
            accept={{
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
                "application/vnd.ms-excel": [".xls"]
            }}
            apiEndpoint="/api/convert/office-to-pdf"
            formats={["XLS", "XLSX"]}
        />
    );
}
