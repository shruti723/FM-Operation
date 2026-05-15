"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import KpiCard from "@/components/finance/KpiCard";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line,
    AreaChart,
    Area,
    Legend,
} from "recharts";

import FinanceSidebar from "@/components/finance/FinanceSidebar";

export default function FinanceDashboard() {

    const [loading, setLoading] =
        useState(true);

    const [sales, setSales] =
        useState<any[]>([]);

    const [receipts, setReceipts] =
        useState<any[]>([]);

    const [sd, setSd] =
        useState<any[]>([]);

    const [emd, setEmd] =
        useState<any[]>([]);

    /* ================= FETCH ================= */

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {

        try {

            const res =
                await fetch(
                    "/api/finance-dashboard"
                );

            const json =
                await res.json();

            if (json.success) {

                setSales(
                    json.sales || []
                );

                setReceipts(
                    json.receipts || []
                );

                setSd(
                    json.sd || []
                );

                setEmd(
                    json.emd || []
                );
            }

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);
        }
    }

    /* ================= STATS ================= */

    const stats = useMemo(() => {

        const totalSales =
            sales.reduce(
                (sum, item) =>
                    sum +
                    Number(
                        item.amount || 0
                    ),
                0
            );

        const totalReceipt =
            receipts.reduce(
                (sum, item) =>
                    sum +
                    Number(
                        item.amount || 0
                    ),
                0
            );

        const sdClosing =
            sd.reduce(
                (sum, item) =>
                    sum +
                    Number(
                        item.closingBalance || 0
                    ),
                0
            );

        const emdClosing =
            emd.reduce(
                (sum, item) =>
                    sum +
                    Number(
                        item.closingBalance || 0
                    ),
                0
            );

        const collectionRate =
            totalSales > 0
                ? (
                    totalReceipt /
                    totalSales
                ) * 100
                : 0;

        return {

            totalSales,

            totalReceipt,

            outstanding:
                totalSales -
                totalReceipt,

            totalSD:
                sd.length,

            totalEMD:
                emd.length,

            sdClosing,

            emdClosing,

            collectionRate,
        };

    }, [
        sales,
        receipts,
        sd,
        emd,
    ]);

    /* ================= MONTHLY DATA ================= */

    const monthlyData = useMemo(() => {

        const map: any = {};

        sales.forEach((item) => {

            const month =
                item.date
                    ? String(item.date)
                        .split(" ")
                        .slice(1)
                        .join(" ")
                    : "Unknown";

            if (!map[month]) {

                map[month] = {
                    month,
                    sales: 0,
                    receipts: 0,
                };
            }

            map[month].sales +=
                Number(
                    item.amount || 0
                );
        });

        receipts.forEach((item) => {

            const month =
                item.date
                    ? String(item.date)
                        .split(" ")
                        .slice(1)
                        .join(" ")
                    : "Unknown";

            if (!map[month]) {

                map[month] = {
                    month,
                    sales: 0,
                    receipts: 0,
                };
            }

            map[month].receipts +=
                Number(
                    item.amount || 0
                );
        });

        return Object.values(map);

    }, [
        sales,
        receipts,
    ]);

    /* ================= PIE ================= */

    const depositData = [

        {
            name: "SD",
            value: stats.sdClosing,
        },

        {
            name: "EMD",
            value: stats.emdClosing,
        },
    ];

    /* ================= MODULES ================= */

    const moduleData = [

        {
            title: "Sales Register",
            value: `₹${stats.totalSales.toLocaleString("en-IN")}`,
            href: "/finance-dashboard/sales",
            color: "text-blue-600",
            bg: "bg-blue-100",
            icon: "📈",
        },

        {
            title: "Receipt Register",
            value: `₹${stats.totalReceipt.toLocaleString("en-IN")}`,
            href: "/finance-dashboard/receipts",
            color: "text-green-600",
            bg: "bg-green-100",
            icon: "💰",
        },

        {
            title: "Security Deposit",
            value: stats.totalSD,
            href: "/finance-dashboard/security-deposit",
            color: "text-orange-600",
            bg: "bg-orange-100",
            icon: "🛡️",
        },

        {
            title: "EMD Tracker",
            value: stats.totalEMD,
            href: "/finance-dashboard/emd",
            color: "text-purple-600",
            bg: "bg-purple-100",
            icon: "🏦",
        },
    ];

    if (loading) {

        return (
            <div className="p-10 text-lg font-semibold">
                Loading Dashboard...
            </div>
        );
    }

    return (

        <div className="flex min-h-screen bg-slate-100">

            <FinanceSidebar />

            <div className="ml-[260px] flex-1 overflow-x-hidden">

                <main className="p-8 space-y-8">

                    {/* ================= HEADER ================= */}

                    <div className="flex items-center justify-between">

                        <div>

                            <h1 className="text-4xl font-bold text-slate-900">
                                Finance Dashboard
                            </h1>

                            <p className="text-slate-500 mt-2">
                                Complete operational finance intelligence
                            </p>
                        </div>


                    </div>



                    {/* ================= MODULES ================= */}

                    {/* <section className="grid grid-cols-1 xl:grid-cols-4 gap-6"> */}

                    <div className="xl:col-span-3">



                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                            {moduleData.map((item, index) => (

                                <Link
                                    key={index}
                                    href={item.href}
                                    className="bg-white rounded-3xl border p-6 shadow-sm hover:shadow-xl transition-all duration-300"
                                >

                                    <div className="flex items-center justify-between">

                                        <div>

                                            <p className="text-slate-500 text-sm">
                                                {item.title}
                                            </p>

                                            <h3 className="text-3xl font-bold mt-3">
                                                {item.value}
                                            </h3>
                                        </div>

                                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl ${item.bg}`}>
                                            {item.icon}
                                        </div>
                                    </div>

                                    <div className={`mt-6 font-semibold ${item.color}`}>
                                        Open Analytics →
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>


                    {/* </section> */}

                    {/* ================= REVENUE + CASHFLOW ================= */}

                    {/* <section className="grid grid-cols-1 xl:grid-cols-3 gap-6"> */}

                    {/* REVENUE */}

                    <div className="xl:col-span-2 bg-white rounded-3xl border p-6 shadow-sm">

                        <div className="flex items-center justify-between mb-6">

                            <div>

                                <h2 className="text-2xl font-bold">
                                    Revenue Intelligence
                                </h2>

                                <p className="text-slate-500 mt-1">
                                    Sales vs receipts monthly movement
                                </p>
                            </div>

                            <Link
                                href="/finance-dashboard/sales"
                                className="text-blue-600 font-semibold"
                            >
                                Open Sales →
                            </Link>
                        </div>

                        {/* AREA CHART */}

                        <div className="h-[320px]">

                            <ResponsiveContainer width="100%" height="100%">

                                <AreaChart data={monthlyData}>

                                    <defs>

                                        <linearGradient id="sales" x1="0" y1="0" x2="0" y2="1">

                                            <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />

                                            <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />

                                        </linearGradient>

                                        <linearGradient id="receipts" x1="0" y1="0" x2="0" y2="1">

                                            <stop offset="5%" stopColor="#16a34a" stopOpacity={0.4} />

                                            <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />

                                        </linearGradient>
                                    </defs>

                                    <CartesianGrid strokeDasharray="3 3" />

                                    <XAxis dataKey="month" />

                                    <YAxis
                                        width={80}
                                        tickFormatter={(value) =>
                                            `₹${(value / 1000).toFixed(0)}k`
                                        }
                                    />

                                    <Tooltip />

                                    <Legend />

                                    <Area
                                        type="monotone"
                                        dataKey="sales"
                                        stroke="#2563eb"
                                        fillOpacity={1}
                                        fill="url(#sales)"
                                    />

                                    <Area
                                        type="monotone"
                                        dataKey="receipts"
                                        stroke="#16a34a"
                                        fillOpacity={1}
                                        fill="url(#receipts)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>

                        {/* BAR */}

                        <div className="h-[250px] mt-8">

                            <ResponsiveContainer width="100%" height="100%">

                                <BarChart data={monthlyData}>

                                    <CartesianGrid strokeDasharray="3 3" />

                                    <XAxis dataKey="month" />

                                    <YAxis
                                        width={80}
                                        tickFormatter={(value) =>
                                            `₹${(value / 1000).toFixed(0)}k`
                                        }
                                    />

                                    <Tooltip />

                                    <Bar
                                        dataKey="sales"
                                        fill="#2563eb"
                                        radius={[8, 8, 0, 0]}
                                    />

                                    <Bar
                                        dataKey="receipts"
                                        fill="#16a34a"
                                        radius={[8, 8, 0, 0]}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* CASHFLOW */}

                    {/* <div className="bg-white rounded-3xl border p-6 shadow-sm flex flex-col justify-between">

                            {/* <div>

                                <h2 className="text-2xl font-bold">
                                    Cashflow Health
                                </h2>

                                <p className="text-slate-500 mt-1">
                                    Financial recovery status
                                </p>
                            </div> */}

                    {/* <div className="space-y-6 mt-8">

                                <StatRow
                                    label="Total Sales"
                                    value={`₹${stats.totalSales.toLocaleString("en-IN")}`}
                                    color="text-blue-600"
                                />

                                <StatRow
                                    label="Total Collection"
                                    value={`₹${stats.totalReceipt.toLocaleString("en-IN")}`}
                                    color="text-green-600"
                                />

                                <StatRow
                                    label="Outstanding"
                                    value={`₹${Math.abs(stats.outstanding).toLocaleString("en-IN")}`}
                                    color={
                                        stats.outstanding >= 0
                                            ? "text-red-600"
                                            : "text-green-600"
                                    }
                                />

                                <div>

                                    <div className="flex justify-between mb-2">

                                        <span className="text-slate-500">
                                            Recovery Efficiency
                                        </span>

                                        <span className="font-bold text-green-600">
                                            {stats.collectionRate.toFixed(1)}%
                                        </span>
                                    </div>

                                    <div className="h-3 rounded-full bg-slate-100 overflow-hidden">

                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-green-500"
                                            style={{
                                                width: `${Math.min(
                                                    stats.collectionRate,
                                                    100
                                                )}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <Link
                                href="/finance-dashboard/receipts"
                                className="mt-10 text-red-600 font-semibold"
                            >
                                Open Receipts →
                            </Link>
                        </div> */}
                    {/* </section> */}

                    {/* ================= COLLECTION + PIE ================= */}

                    <section className="grid grid-cols-1 xl:grid-cols-3 gap-6">

                        {/* COLLECTION */}

                        <div className="xl:col-span-2 bg-white rounded-3xl border p-6 shadow-sm">

                            <h2 className="text-2xl font-bold">
                                Collection Performance
                            </h2>

                            <p className="text-slate-500 mt-1">
                                Recovery and receivable monitoring
                            </p>

                            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">

                                <InfoCard
                                    title="Sales Revenue"
                                    value={`₹${stats.totalSales.toLocaleString("en-IN")}`}
                                    color="text-blue-600"
                                />

                                <InfoCard
                                    title="Collected Revenue"
                                    value={`₹${stats.totalReceipt.toLocaleString("en-IN")}`}
                                    color="text-green-600"
                                />

                                <InfoCard
                                    title="Security Deposits"
                                    value={`₹${stats.sdClosing.toLocaleString("en-IN")}`}
                                    color="text-orange-600"
                                />

                                <InfoCard
                                    title="EMD Exposure"
                                    value={`₹${stats.emdClosing.toLocaleString("en-IN")}`}
                                    color="text-purple-600"
                                />
                            </div>
                        </div>

                        {/* PIE */}

                        <div className="bg-white rounded-3xl border p-6 shadow-sm">

                            <h2 className="text-2xl font-bold">
                                Deposit Exposure
                            </h2>

                            <p className="text-slate-500 mt-1">
                                SD vs EMD blocked capital
                            </p>

                            <div className="h-[320px] mt-5">

                                <ResponsiveContainer width="100%" height="100%">

                                    <PieChart>

                                        <Pie
                                            data={depositData}
                                            dataKey="value"
                                            nameKey="name"
                                            outerRadius={100}
                                            label={false}
                                        >

                                            <Cell fill="#f97316" />

                                            <Cell fill="#9333ea" />
                                        </Pie>

                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="flex items-center justify-center gap-8 mt-4">

                                <div className="flex items-center gap-2">

                                    <div className="w-4 h-4 rounded-full bg-orange-500" />

                                    <span className="text-sm">
                                        Security Deposit
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">

                                    <div className="w-4 h-4 rounded-full bg-purple-500" />

                                    <span className="text-sm">
                                        EMD
                                    </span>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* ================= TOP BUYERS ================= */}

                    <section className="bg-white rounded-3xl border p-6 shadow-sm">

                        <div className="flex items-center justify-between mb-6">

                            <div>

                                <h2 className="text-2xl font-bold">
                                    Top Buyers
                                </h2>

                                <p className="text-slate-500 mt-1">
                                    Highest revenue contributors
                                </p>
                            </div>

                            <Link
                                href="/finance-dashboard/sales"
                                className="text-blue-600 font-semibold"
                            >
                                View All →
                            </Link>
                        </div>

                        <div className="overflow-x-auto">

                            <table className="w-full">

                                <thead>

                                    <tr className="bg-slate-50 border-b">

                                        <th className="text-left p-4">
                                            Buyer
                                        </th>

                                        <th className="text-left p-4">
                                            Voucher
                                        </th>

                                        <th className="text-right p-4">
                                            Amount
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {sales.slice(0, 6).map((item, index) => (

                                        <tr
                                            key={index}
                                            className="border-b hover:bg-slate-50"
                                        >

                                            <td className="p-4 font-medium">
                                                {item.party ||
                                                    item.buyer ||
                                                    "Unknown"}
                                            </td>

                                            <td className="p-4 text-slate-500">
                                                {item.voucherNo ||
                                                    item.voucher ||
                                                    "-"}
                                            </td>

                                            <td className="p-4 text-right font-bold text-blue-600">
                                                ₹{Number(
                                                    item.amount || 0
                                                ).toLocaleString("en-IN")}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </main>
            </div>
        </div >
    );
}

/* ================= SMALL COMPONENTS ================= */

function StatRow({
    label,
    value,
    color,
}: {
    label: string;
    value: string;
    color: string;
}) {

    return (

        <div className="flex items-center justify-between">

            <span className="text-slate-500">
                {label}
            </span>

            <span className={`font-bold ${color}`}>
                {value}
            </span>
        </div>
    );
}

function AlertCard({
    title,
    text,
    color,
}: {
    title: string;
    text: string;
    color: "red" | "orange" | "blue";
}) {

    const classes: any = {

        red:
            "bg-red-50 border-red-200 text-red-700",

        orange:
            "bg-orange-50 border-orange-200 text-orange-700",

        blue:
            "bg-blue-50 border-blue-200 text-blue-700",
    };

    return (

        <div className={`rounded-2xl border p-4 ${classes[color]}`}>

            <p className="font-bold">
                {title}
            </p>

            <p className="text-sm mt-1">
                {text}
            </p>
        </div>
    );
}

function InfoCard({
    title,
    value,
    color,
}: {
    title: string;
    value: string;
    color: string;
}) {

    return (

        <div className="rounded-2xl border bg-slate-50 p-6">

            <p className="text-slate-500 text-sm">
                {title}
            </p>

            <h3 className={`text-3xl font-bold mt-3 ${color}`}>
                {value}
            </h3>
        </div>
    );
}