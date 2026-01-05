"use client";

import { GenericOfficePage } from "@/components/tools/GenericOfficePage";

export default function WordToPdfPage() {
    return (
        <GenericOfficePage
            title="Word to PDF"
            description="Make DOC and DOCX files easy to read by converting them to PDF."
            accept={{
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
                "application/msword": [".doc"]
            }}
            apiEndpoint="/api/convert/office-to-pdf"
            formats={["DOC", "DOCX"]}
        />
    );
}
