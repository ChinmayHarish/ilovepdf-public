"use client";

import { GenericOfficePage } from "@/components/tools/GenericOfficePage";

export default function PowerpointToPdfPage() {
    return (
        <GenericOfficePage
            title="PowerPoint to PDF"
            description="Make PPT and PPTX presentations easy to read by converting them to PDF."
            accept={{
                "application/vnd.openxmlformats-officedocument.presentationml.presentation": [".pptx"],
                "application/vnd.ms-powerpoint": [".ppt"]
            }}
            apiEndpoint="/api/convert/office-to-pdf"
            formats={["PPT", "PPTX"]}
        />
    );
}
