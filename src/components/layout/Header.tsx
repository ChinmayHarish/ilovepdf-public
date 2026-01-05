"use client"

/**
 * @file Header.tsx
 * @description The main navigation header component for the application.
 * Handles responsive navigation, branding, tool shortcuts, and user authentication status.
 * Use strict z-indexing to ensure menus appear above other content.
 */

import * as React from "react"
import Link from "next/link"
import { Menu, X, ChevronDown, User, FileText, Image, FileSpreadsheet, Presentation, Code, FileCode, Merge, Split, Minimize2, RotateCw, Wrench } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Logo } from "@/components/ui/Logo"
import { useSession, signOut } from "next-auth/react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu"
import { useTranslation } from "@/lib/i18n"

/**
 * Header Component
 * 
 * @returns {JSX.Element} The responsive header with navigation and auth controls.
 */
export function Header() {
    // Session hook to access logged-in user data
    const { data: session } = useSession()

    // State for toggling the mobile navigation menu
    const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false)

    // Translation hook
    const { t } = useTranslation()

    return (
        <>
            <header className="sticky top-0 z-[100] w-full border-b border-border bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
                <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center gap-6">
                        <Logo />
                        <nav className="hidden md:flex items-center gap-6">
                            <Link href="/merge-pdf" className="text-sm font-medium text-gray-900 hover:text-primary transition-colors">
                                {t('nav_merge')}
                            </Link>
                            <Link href="/split-pdf" className="text-sm font-medium text-gray-900 hover:text-primary transition-colors">
                                {t('nav_split')}
                            </Link>
                            <Link href="/compress-pdf" className="text-sm font-medium text-gray-900 hover:text-primary transition-colors">
                                {t('nav_compress')}
                            </Link>
                            <Link href="/pricing" className="text-sm font-medium text-gray-900 hover:text-primary transition-colors">
                                {t('nav_pricing')}
                            </Link>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 px-2 text-sm font-medium gap-1 text-gray-900 hover:text-primary">
                                        {t('nav_convert')} <ChevronDown className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start" className="w-[480px] p-4 bg-white border border-border shadow-xl z-[110]">
                                    <div className="grid grid-cols-2 gap-8">
                                        <div className="space-y-4">
                                            <DropdownMenuLabel className="px-2 text-xs font-bold uppercase text-gray-500">{t('tools_convert_to')}</DropdownMenuLabel>
                                            <div className="grid gap-1">
                                                <DropdownMenuItem asChild>
                                                    <Link href="/jpg-to-pdf" className="flex items-center gap-3 p-2 cursor-pointer hover:bg-gray-50 rounded-md">
                                                        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-red-50">
                                                            <Image className="h-4 w-4 text-primary" />
                                                        </div>
                                                        <div className="flex flex-col gap-0.5">
                                                            <span className="font-medium text-gray-900">JPG to PDF</span>
                                                            <span className="text-xs text-gray-500">Fast and easy conversion</span>
                                                        </div>
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem asChild>
                                                    <Link href="/word-to-pdf" className="flex items-center gap-3 p-2 cursor-pointer hover:bg-gray-50 rounded-md">
                                                        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-50">
                                                            <FileText className="h-4 w-4 text-blue-600" />
                                                        </div>
                                                        <div className="flex flex-col gap-0.5">
                                                            <span className="font-medium text-gray-900">Word to PDF</span>
                                                            <span className="text-xs text-gray-500">DOCX to PDF</span>
                                                        </div>
                                                    </Link>
                                                </DropdownMenuItem>
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <DropdownMenuLabel className="px-2 text-xs font-bold uppercase text-gray-500">{t('tools_convert_from')}</DropdownMenuLabel>
                                            <div className="grid gap-1">
                                                <DropdownMenuItem asChild>
                                                    <Link href="/pdf-to-jpg" className="flex items-center gap-3 p-2 cursor-pointer hover:bg-gray-50 rounded-md">
                                                        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-red-50">
                                                            <Image className="h-4 w-4 text-primary" />
                                                        </div>
                                                        <div className="flex flex-col gap-0.5">
                                                            <span className="font-medium text-gray-900">PDF to JPG</span>
                                                            <span className="text-xs text-gray-500">Extract images</span>
                                                        </div>
                                                    </Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem asChild>
                                                    <Link href="/pdf-to-word" className="flex items-center gap-3 p-2 cursor-pointer hover:bg-gray-50 rounded-md">
                                                        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-50">
                                                            <FileText className="h-4 w-4 text-blue-600" />
                                                        </div>
                                                        <div className="flex flex-col gap-0.5">
                                                            <span className="font-medium text-gray-900">PDF to Word</span>
                                                            <span className="text-xs text-gray-500">Edit in Word</span>
                                                        </div>
                                                    </Link>
                                                </DropdownMenuItem>
                                            </div>
                                        </div>
                                    </div>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </nav>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2">
                            {session ? (
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="gap-2 font-normal px-2 sm:px-4 text-gray-900">
                                            <div className="bg-primary/10 p-1 rounded-full">
                                                <User className="h-4 w-4 text-primary" />
                                            </div>
                                            <span className="hidden sm:inline font-medium">{session.user?.name || "User"}</span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="bg-white border border-border shadow-xl z-[110]">
                                        <DropdownMenuLabel className="text-gray-500">My Account</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem asChild>
                                            <Link href="/profile" className="cursor-pointer">Profile</Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem className="text-red-500 cursor-pointer font-medium" onClick={() => signOut()}>
                                            Logout
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            ) : (
                                <>
                                    <Button variant="ghost" size="sm" asChild className="px-3 text-gray-700 hover:text-black">
                                        <Link href="/login">Login</Link>
                                    </Button>
                                    <Button variant="primary" size="sm" asChild className="hidden xs:flex px-4 shadow-sm">
                                        <Link href="/register">Sign up</Link>
                                    </Button>
                                </>
                            )}
                        </div>

                        <Button
                            variant="ghost"
                            size="icon"
                            className="md:hidden text-gray-900 ml-1"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            aria-label="Toggle menu"
                        >
                            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </Button>
                    </div>
                </div>
            </header>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 top-16 z-[90] bg-white md:hidden overflow-y-auto pt-4 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-200">
                    <div className="container mx-auto flex flex-col space-y-2 p-6">
                        <Link
                            href="/merge-pdf"
                            className="flex items-center justify-between text-lg font-bold text-gray-900 p-4 hover:bg-gray-50 rounded-xl transition-all border border-transparent hover:border-gray-100"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            <span>Merge PDF</span>
                            <Merge className="h-5 w-5 text-primary" />
                        </Link>
                        <Link
                            href="/split-pdf"
                            className="flex items-center justify-between text-lg font-bold text-gray-900 p-4 hover:bg-gray-50 rounded-xl transition-all border border-transparent hover:border-gray-100"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            <span>Split PDF</span>
                            <Split className="h-5 w-5 text-primary" />
                        </Link>
                        <Link
                            href="/compress-pdf"
                            className="flex items-center justify-between text-lg font-bold text-gray-900 p-4 hover:bg-gray-50 rounded-xl transition-all border border-transparent hover:border-gray-100"
                            onClick={() => setIsMobileMenuOpen(false)}
                        >
                            <span>Compress PDF</span>
                            <Minimize2 className="h-5 w-5 text-primary" />
                        </Link>

                        <div className="my-4 pt-4 px-4 text-xs font-black text-gray-400 uppercase tracking-widest border-t border-gray-100">
                            Quick Tools
                        </div>
                        <Link href="/pdf-to-word" className="flex items-center gap-3 text-base font-semibold text-gray-700 p-3 hover:bg-gray-50 rounded-lg" onClick={() => setIsMobileMenuOpen(false)}>
                            <FileText className="h-5 w-5 text-blue-500" />
                            PDF to Word
                        </Link>
                        <Link href="/jpg-to-pdf" className="flex items-center gap-3 text-base font-semibold text-gray-700 p-3 hover:bg-gray-50 rounded-lg" onClick={() => setIsMobileMenuOpen(false)}>
                            <Image className="h-5 w-5 text-red-500" />
                            JPG to PDF
                        </Link>
                        <Link href="/rotate-pdf" className="flex items-center gap-3 text-base font-semibold text-gray-700 p-3 hover:bg-gray-50 rounded-lg" onClick={() => setIsMobileMenuOpen(false)}>
                            <RotateCw className="h-5 w-5 text-primary" />
                            Rotate PDF
                        </Link>

                        <div className="my-4 pt-4 px-4 text-xs font-black text-gray-400 uppercase tracking-widest border-t border-gray-100">
                            Account
                        </div>
                        {session ? (
                            <div className="bg-gray-50 rounded-2xl p-2">
                                <Link href="/profile" className="block text-base font-bold text-gray-900 p-4 hover:bg-white rounded-xl shadow-sm transition-all" onClick={() => setIsMobileMenuOpen(false)}>
                                    Profile ({session.user?.name})
                                </Link>
                                <button className="block w-full text-left text-base font-bold text-red-500 p-4 hover:bg-white rounded-xl transition-all" onClick={() => { signOut(); setIsMobileMenuOpen(false); }}>
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4 mt-2 px-2 pb-12">
                                <Link href="/login" className="flex items-center justify-center h-12 text-base font-bold text-gray-900 border border-border rounded-xl active:bg-gray-50" onClick={() => setIsMobileMenuOpen(false)}>
                                    Login
                                </Link>
                                <Link href="/register" className="flex items-center justify-center h-12 text-base font-bold text-white bg-primary rounded-xl active:opacity-90 shadow-lg shadow-primary/20" onClick={() => setIsMobileMenuOpen(false)}>
                                    Sign up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    )
}
