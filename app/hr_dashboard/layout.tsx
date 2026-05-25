"use client"

import { useRouter, usePathname } from "next/navigation"
import { LayoutDashboard, Table, Users, ArrowLeft, Menu, X } from "lucide-react"
import { useState } from "react"

export default function HRLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const pathname = usePathname()
    const [sidebarOpen, setSidebarOpen] = useState(false)

    const menu = [
        { name: "Dashboard", icon: LayoutDashboard, path: "/hr_dashboard" },
        { name: "Site Details", icon: Table, path: "/hr_dashboard/site-details" },
        { name: "Manpower", icon: Users, path: "/hr_dashboard/manpower-details" },
    ]

    const SidebarContent = ({ close }: { close?: () => void }) => (
        <>
            <h2 className="font-bold text-lg mb-6">FM Operation</h2>

            <button
                onClick={() => {
                    close?.()
                    router.push("/supervisor")
                }}
                className="flex items-center gap-2 w-full p-3 mb-4 rounded-lg text-sm text-gray-600 hover:bg-gray-100"
            >
                <ArrowLeft size={16} />
                Back
            </button>

            <div className="space-y-2">
                {menu.map((item) => {
                    const active =
                        item.path === "/hr_dashboard"
                            ? pathname === item.path
                            : pathname === item.path || pathname.startsWith(item.path + "/")

                    const Icon = item.icon

                    return (
                        <button
                            key={item.path}
                            onClick={() => {
                                close?.()
                                router.push(item.path)
                            }}
                            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition
                                ${active
                                    ? "bg-blue-100 text-blue-600 font-medium"
                                    : "text-gray-700 hover:bg-gray-100"
                                }`}
                        >
                            <Icon size={18} />
                            <span>{item.name}</span>
                        </button>
                    )
                })}
            </div>
        </>
    )

    return (
        <div className="min-h-screen bg-gray-50">

            <div className="hidden lg:flex fixed top-0 left-0 h-screen w-64 bg-white border-r p-4 flex-col">
                <SidebarContent />
            </div>

            <div className="lg:hidden sticky top-0 z-40 bg-white border-b p-4 flex items-center justify-between">
                <button
                    onClick={() => setSidebarOpen(true)}
                    className="flex items-center gap-2 text-sm text-gray-700"
                >
                    <Menu size={20} />
                    Menu
                </button>

                <button
                    onClick={() => router.push("/supervisor")}
                    className="flex items-center gap-2 text-sm text-gray-600"
                >
                    <ArrowLeft size={18} />
                    Back
                </button>
            </div>

            {sidebarOpen && (
                <div className="fixed inset-0 z-[9999] lg:hidden">
                    <div
                        className="absolute inset-0 bg-black/40"
                        onClick={() => setSidebarOpen(false)}
                    />

                    <div className="absolute left-0 top-0 h-full w-72 bg-white border-r p-4 shadow-xl">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-bold text-lg">FM Operation</h2>

                            <button
                                onClick={() => setSidebarOpen(false)}
                                className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <SidebarContent close={() => setSidebarOpen(false)} />
                    </div>
                </div>
            )}

            <main className="lg:ml-64 min-h-screen p-4 sm:p-6">
                {children}
            </main>
        </div>
    )
}