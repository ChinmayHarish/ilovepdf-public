import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Download, ArrowLeft, RefreshCw } from "lucide-react";

interface MergeSuccessProps {
    downloadUrl: string;
    fileName: string;
    onReset: () => void;
}

export function MergeSuccess({ downloadUrl, fileName, onReset }: MergeSuccessProps) {
    return (
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <div className="mb-6 h-20 w-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                <Download className="h-10 w-10" />
            </div>

            <h2 className="mb-4 text-3xl font-bold text-text-primary">
                PDFs have been merged!
            </h2>

            <p className="mb-8 text-text-secondary max-w-md">
                Your merged PDF document is ready. You can download it now or continue working with other tools.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-10 w-full max-w-md justify-center">
                <Button variant="primary" size="xl" asChild className="w-full sm:w-auto">
                    <a href={downloadUrl} download={fileName}>
                        <Download className="mr-2 h-5 w-5" />
                        Download Merged PDF
                    </a>
                </Button>
            </div>

            <div className="flex gap-4">
                <Button variant="ghost" onClick={onReset}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Merge more PDFs
                </Button>
                <Button variant="ghost" asChild>
                    <Link href="/">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Home
                    </Link>
                </Button>
            </div>
        </div>
    );
}
