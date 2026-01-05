import Link from "next/link"
import Image from "next/image"


export function Logo({ className }: { className?: string }) {
    return (
        <Link href="/" className={`flex items-center gap-2 ${className || ""}`}>
            <div className="relative h-10 w-10 flex-shrink-0">
                <Image
                    src="/images/logo.png"
                    alt="Logo"
                    fill
                    className="object-contain"
                    priority
                />
            </div>
            {/* Removed text as per request */}
        </Link>
    )
}
