import Link from "next/link"
import { Logo } from "@/components/ui/Logo"

export function Footer() {
    return (
        <footer className="bg-[#161616] text-white py-16">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
                    <div className="lg:col-span-1">
                        <Logo className="text-white mb-4 block" />
                        <p className="text-gray-400 text-sm mb-6">
                            Online PDF tools for PDF lovers.
                        </p>
                        <div className="flex space-x-4">
                            {/* Social icons would go here */}
                        </div>
                    </div>

                    <div>
                        <h4 className="font-bold text-lg mb-4">Product</h4>
                        <ul className="space-y-2">
                            <li><Link href="/pricing" className="text-gray-400 hover:text-white">Pricing</Link></li>

                        </ul>
                    </div>



                    <div>
                        <h4 className="font-bold text-lg mb-4">Legal</h4>
                        <ul className="space-y-2">
                            <li><Link href="/privacy" className="text-gray-400 hover:text-white">Privacy Policy</Link></li>
                            <li><Link href="/terms" className="text-gray-400 hover:text-white">Terms of Service</Link></li>
                        </ul>
                    </div>
                </div>

                <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col sm:flex-row justify-between items-center bg-[#161616]">
                    <p className="text-gray-400 text-sm">© 2024 PDF Tools. All rights reserved.</p>
                </div>
            </div>
        </footer>
    )
}
