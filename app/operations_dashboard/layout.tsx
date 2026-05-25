"use client"

import { ClipboardList, AlertTriangle, ArrowLeft, Wrench, Menu, X } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { usePathname, useRouter } from "next/navigation"

export default function OperationsLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const router = useRouter()
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)

    const NavLinks = ({ onClick }: { onClick?: () => void }) => (
        <nav className="space-y-2">
            <Link href="/operations_dashboard" onClick={onClick}>
                <div className={`flex items-center gap-3 px-4 py-2 rounded-xl cursor-pointer transition ${pathname === "/operations_dashboard" ? "bg-indigo-50 text-indigo-600 font-medium" : "text-slate-600 hover:bg-gray-100"}`}>
                    <ClipboardList size={18} />
                    Dashboard
                </div>
            </Link>

            <Link href="/operations_dashboard/reports" onClick={onClick}>
                <div className={`flex items-center gap-3 px-4 py-2 rounded-xl cursor-pointer transition ${pathname.includes("/reports") ? "bg-indigo-50 text-indigo-600 font-medium" : "text-slate-600 hover:bg-gray-100"}`}>
                    <AlertTriangle size={18} />
                    Reports
                </div>
            </Link>

            <Link href="/operations_dashboard/fm-raised-issues" onClick={onClick}>
                <div className={`flex items-center gap-3 px-4 py-2 rounded-xl cursor-pointer transition ${pathname.includes("/fm-raised-issues") ? "bg-indigo-50 text-indigo-600 font-medium" : "text-slate-600 hover:bg-gray-100"}`}>
                    <Wrench size={18} />
                    Raised Issues
                </div>
            </Link>
        </nav>
    )

    return (
        <div className="min-h-screen bg-gray-100">
            <aside className="w-64 bg-white border-r hidden lg:flex flex-col p-5 space-y-6 fixed left-0 top-0 h-full z-40">
                <h2 className="text-xl font-bold text-indigo-600">FM Operation</h2>

                <button
                    onClick={() => router.push("/supervisor")}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-gray-100"
                >
                    <ArrowLeft size={16} />
                    Back
                </button>

                <NavLinks />
            </aside>

            <div className="lg:hidden flex items-center justify-between p-4 border-b bg-white sticky top-0 z-30">
                <button
                    onClick={() => setIsSidebarOpen(true)}
                    className="flex items-center gap-2 text-sm text-slate-700"
                >
                    <Menu size={20} />
                    Menu
                </button>

                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-sm text-slate-600"
                >
                    <ArrowLeft size={18} />
                    Back
                </button>
            </div>

            {isSidebarOpen && (
                <div className="fixed inset-0 z-[9999] lg:hidden">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setIsSidebarOpen(false)} />

                    <aside className="absolute left-0 top-0 h-full w-72 bg-white border-r p-5 space-y-6 shadow-xl">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-indigo-600">FM Operation</h2>

                            <button
                                onClick={() => setIsSidebarOpen(false)}
                                className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <button
                            onClick={() => {
                                setIsSidebarOpen(false)
                                router.push("/supervisor")
                            }}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-slate-600 hover:bg-gray-100"
                        >
                            <ArrowLeft size={16} />
                            Back
                        </button>

                        <NavLinks onClick={() => setIsSidebarOpen(false)} />
                    </aside>
                </div>
            )}

            <main className="min-h-screen lg:ml-64">
                <div className="p-4 sm:p-6">{children}</div>
            </main>
        </div>
    )
}