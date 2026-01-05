import { ReactNode } from "react"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/Button"

interface ToolPageLayoutProps {
    title: string
    description: string
    children: ReactNode
    icon?: ReactNode
}

export function ToolPageLayout({ title, description, children, icon }: ToolPageLayoutProps) {
    return (
        <div className="flex flex-col items-center py-12 px-4 min-h-[80vh]">
            <div className="w-full max-w-5xl">
                <div className="flex items-center mb-8">
                    <Button variant="ghost" asChild className="mr-4">
                        <Link href="/">
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back
                        </Link>
                    </Button>
                </div>

                <div className="text-center mb-10">
                    <h1 className="text-4xl font-bold text-text-primary mb-4">{title}</h1>
                    <p className="text-lg text-text-secondary max-w-2xl mx-auto">
                        {description}
                    </p>
                </div>

                {children}
            </div>
        </div>
    )
}
