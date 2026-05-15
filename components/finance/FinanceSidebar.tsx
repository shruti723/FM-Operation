"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
    LayoutDashboard,
    Receipt,
    Wallet,
    ShieldCheck,
    Landmark,
    ArrowLeft,
} from "lucide-react";

const menu = [
    {
        title: "Dashboard",
        icon: LayoutDashboard,
        path: "/finance-dashboard",
    },
    {
        title: "Sales Register",
        icon: Receipt,
        path: "/finance-dashboard/sales",
    },
    {
        title: "Receipts",
        icon: Wallet,
        path: "/finance-dashboard/receipts",
    },
    {
        title: "Security Deposit",
        icon: ShieldCheck,
        path: "/finance-dashboard/security-deposit",
    },
    {
        title: "EMD Tracker",
        icon: Landmark,
        path: "/finance-dashboard/emd",
    },
];

export default function FinanceSidebar() {
    const pathname = usePathname();
    const router = useRouter();

    return (
        <aside className="w-[280px] fixed left-0 top-0 h-screen z-50 bg-white/90 backdrop-blur-xl border-r border-slate-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">

            {/* Header */}
            <div className="px-7 py-8 border-b border-slate-100">



                <button
                    onClick={() => router.push("/supervisor")}
                    className="
        mb-6
        flex items-center gap-2
        px-4 py-2.5
        rounded-2xl
        bg-slate-100
        hover:bg-slate-200
        text-slate-700
        hover:text-slate-900
        transition-all duration-300
        shadow-sm
    "
                >
                    <ArrowLeft size={18} />

                    <span className="text-sm font-semibold">
                        Back
                    </span>
                </button>

                {/* Logo Section */}
                <div className="flex items-center gap-3">

                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg">

                        <span className="text-white font-bold text-lg">
                            FM
                        </span>
                    </div>

                    <div>
                        <h1 className="text-[28px] font-bold tracking-tight text-slate-900">
                            FM Finance
                        </h1>

                        <p className="text-sm text-slate-500 mt-0.5">
                            Operations Dashboard
                        </p>
                    </div>
                </div>
            </div>

            {/* Menu */}
            <div className="px-4 py-6 space-y-3">

                {menu.map((item, index) => {
                    const Icon = item.icon;

                    const active = pathname === item.path;

                    return (
                        <Link
                            href={item.path}
                            key={index}
                            className={`
                                group relative flex items-center gap-4
                                px-5 py-4 rounded-2xl
                                transition-all duration-300
                                overflow-hidden
                                
                                ${active
                                    ? `
                                            bg-gradient-to-r
                                            from-blue-600
                                            to-indigo-600
                                            text-white
                                            shadow-lg shadow-blue-200
                                            scale-[1.02]
                                          `
                                    : `
                                            text-slate-600
                                            hover:bg-slate-50
                                            hover:text-slate-900
                                          `
                                }
                            `}
                        >

                            {/* Active Glow */}
                            {active && (
                                <div className="absolute inset-0 bg-white/10 rounded-2xl" />
                            )}

                            {/* Icon */}
                            <div
                                className={`
                                    relative flex items-center justify-center
                                    w-10 h-10 rounded-xl
                                    transition-all duration-300
                                    
                                    ${active
                                        ? "bg-white/20 text-white"
                                        : "bg-slate-100 text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-600"
                                    }
                                `}
                            >
                                <Icon size={18} />
                            </div>

                            {/* Text */}
                            <span className="relative font-semibold text-[15px] tracking-[0.2px]">
                                {item.title}
                            </span>

                            {/* Active Dot */}
                            {active && (
                                <div className="ml-auto w-2 h-2 rounded-full bg-white shadow-md" />
                            )}
                        </Link>
                    );
                })}
            </div>

        </aside>
    );
}