import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ToolCardProps {
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    href: string;
    color?: string; // e.g. "text-red-500"
}

export function ToolCard({ title, description, icon: Icon, href, color = "text-primary" }: ToolCardProps) {
    return (
        <Link
            href={href}
            className="group relative flex flex-col bg-white p-6 rounded-xl border border-border shadow-sm hover:shadow-md transition-all hover:border-primary/50"
        >
            <div className={`mb-4 p-3 rounded-lg bg-gray-50 w-fit group-hover:scale-110 transition-transform duration-300 ${color}`}>
                <Icon className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-bold mb-2 group-hover:text-primary transition-colors">
                {title}
            </h3>
            <p className="text-gray-500 text-sm mb-4 flex-grow">
                {description}
            </p>
            <div className="flex items-center text-primary font-medium text-sm opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0 duration-300">
                Use Tool <ArrowRight className="ml-1 h-4 w-4" />
            </div>
        </Link>
    );
}
