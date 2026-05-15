"use client";

import { useMemo } from "react";
import {
    AlertTriangle,
    BadgeIndianRupee,
    Banknote,
    Building2,
    FileText,
    TrendingUp,
} from "lucide-react";

import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

type Props = {
    receipts: any[];
};

const BANK_COLUMNS = [
    "ICICI Drop Line [004105019017]",
    "KMBL CC [9211818091]",
    "ICICI BANK PUNE (004105022313)",
];

const EMD_COLUMNS = [
    "MPIDC RO INDORE HK EMD",
    "Trashonomy Delhi MRF EMD",
    "Vijayawada Geostat EMD",
    "Waste Management Kota EMD",
    "Lucknow Municipal Corporation EMD",
    "Mathura Vrindavan Emd",
    "Commissioner, Municipal Corporation Udaipur EMD",
];

const SD_BG_COLUMNS = [
    "Commissioner Nagar Nigam Jaipur Heritage Sd",
    "SWACCHA ANDHRA CORPORATION SBM BG",
];

const EXPENSE_COLUMNS = [
    "OFFICE EXP",
    "SALARY PAYBLE",
];

const VENDOR_COLUMNS = [
    "SKILLEXPRESS LEARNING SOLUTIONS",
    "Capt. Sunpreet Singh Negi",
    "Smt. Mandeep Negi",
];

function formatCurrency(value: number) {
    return `₹${Number(value || 0).toLocaleString("en-IN", {
        maximumFractionDigits: 0,
    })}`;
}

function getAmount(value: any) {
    return (
        Number(
            String(value || 0).replace(/,/g, "")
        ) || 0
    );
}

export default function ReceiptAnalytics({ receipts }: Props) {
    const analytics = useMemo(() => {
        let totalCollection = 0;
        let bankCollection = 0;
        let emdCollection = 0;
        let sdBgCollection = 0;
        let expenseCollection = 0;
        let vendorCollection = 0;
        let activeLedgerEntries = 0;

        const ledgerTotals: Record<string, number> = {};
        const partyTotals: Record<string, number> = {};
        const dateTotals: Record<string, number> = {};

        receipts.forEach((receipt) => {
            const grossTotal = getAmount(receipt.amount);
            totalCollection += grossTotal;

            const party = receipt.party || "Unknown";
            partyTotals[party] = (partyTotals[party] || 0) + grossTotal;

            const date = receipt.date || "Unknown";
            dateTotals[date] = (dateTotals[date] || 0) + grossTotal;

            receipt.ledgerEntries?.forEach((ledger: any) => {
                const ledgerName = String(ledger.ledger || "").trim();
                const amount = getAmount(ledger.amount);

                ledgerTotals[ledgerName] =
                    (ledgerTotals[ledgerName] || 0) + amount;

                if (amount > 0) {
                    activeLedgerEntries++;

                    if (BANK_COLUMNS.includes(ledgerName)) {
                        bankCollection += amount;
                    }

                    if (EMD_COLUMNS.includes(ledgerName)) {
                        emdCollection += amount;
                    }

                    if (SD_BG_COLUMNS.includes(ledgerName)) {
                        sdBgCollection += amount;
                    }

                    if (EXPENSE_COLUMNS.includes(ledgerName)) {
                        expenseCollection += amount;
                    }

                    if (VENDOR_COLUMNS.includes(ledgerName)) {
                        vendorCollection += amount;
                    }
                }
            });
        });

        const topLedgers = Object.entries(ledgerTotals)
            .filter(([, amount]) => amount > 0)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([name, amount]) => ({
                name,
                amount,
            }));

        const topParties = Object.entries(partyTotals)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([name, amount]) => ({
                name,
                amount,
            }));

        const dailyCollection = Object.entries(dateTotals)
            .map(([date, amount]) => ({
                date,
                amount,
            }))
            .slice(0, 12);

        const categoryData = [
            {
                name: "Bank",
                value: bankCollection,
            },
            {
                name: "EMD",
                value: emdCollection,
            },
            {
                name: "SD/BG",
                value: sdBgCollection,
            },
            {
                name: "Expense",
                value: expenseCollection,
            },
            {
                name: "Vendor",
                value: vendorCollection,
            },
        ].filter((item) => item.value > 0);

        const highestReceipt =
            Math.max(
                ...receipts.map((r) =>
                    getAmount(r.amount)
                ),
                0
            );

        const averageReceipt =
            receipts.length > 0
                ? totalCollection / receipts.length
                : 0;

        const collectionGap =
            Math.abs(totalCollection - bankCollection);

        return {
            totalCollection,
            bankCollection,
            emdCollection,
            sdBgCollection,
            expenseCollection,
            vendorCollection,
            activeLedgerEntries,
            topLedgers,
            topParties,
            dailyCollection,
            categoryData,
            highestReceipt,
            averageReceipt,
            collectionGap,
        };
    }, [receipts]);
    const PIE_COLORS = [
        "#2563eb",
        "#16a34a",
        "#f97316",
        "#9333ea",
        "#ef4444",
    ];

    return (
        <div className="space-y-8 mt-8">


            {/* CHARTS */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <SectionCard
                    title="Ledger Category Distribution"
                    subtitle="Bank, EMD, SD/BG, Expense and Vendor split"
                >
                    <div className="h-[320px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={analytics.categoryData}
                                    dataKey="value"
                                    nameKey="name"
                                    outerRadius={110}
                                    innerRadius={60}
                                    paddingAngle={4}
                                    label={(entry) => entry.name}
                                >
                                    {analytics.categoryData.map((_, index) => (
                                        <Cell
                                            key={index}
                                            fill={
                                                PIE_COLORS[
                                                index % PIE_COLORS.length
                                                ]
                                            }
                                        />
                                    ))}
                                </Pie>

                                <Tooltip
                                    contentStyle={{
                                        borderRadius: "16px",
                                        border: "1px solid #e2e8f0",
                                        backgroundColor: "#ffffff",
                                        boxShadow:
                                            "0 10px 30px rgba(0,0,0,0.08)",
                                    }}
                                    formatter={(value: any) =>
                                        formatCurrency(Number(value))
                                    }
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </SectionCard>

                <SectionCard
                    title="Top Ledger Utilization"
                    subtitle="Highest amount allocation by ledger"
                >
                    <div className="h-[320px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.topLedgers}>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="#e2e8f0"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="name"
                                    tick={false}
                                />
                                <YAxis
                                    width={90}
                                    tick={{
                                        fontSize: 12,
                                        fill: "#64748b",
                                    }}
                                    tickFormatter={(v) =>
                                        `₹${Math.round(v / 100000)}L`
                                    }
                                />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: "16px",
                                        border: "1px solid #e2e8f0",
                                        backgroundColor: "#ffffff",
                                        boxShadow:
                                            "0 10px 30px rgba(0,0,0,0.08)",
                                    }}
                                    formatter={(value: any) =>
                                        formatCurrency(Number(value))
                                    }
                                    labelFormatter={(label) =>
                                        String(label)
                                    }
                                />
                                <Bar
                                    dataKey="amount"
                                    radius={[8, 8, 0, 0]}
                                >
                                    {analytics.topLedgers.map((_, index) => (
                                        <Cell
                                            key={index}
                                            fill={
                                                [
                                                    "#2563eb",
                                                    "#16a34a",
                                                    "#9333ea",
                                                    "#f97316",
                                                    "#ec4899",
                                                    "#06b6d4",
                                                    "#ef4444",
                                                    "#84cc16",
                                                ][index % 8]
                                            }
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </SectionCard>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <SectionCard
                    title="Top Paying Parties"
                    subtitle="Highest receipt contributors"
                >
                    <div className="space-y-4">
                        {analytics.topParties.map((party, index) => (
                            <RankRow
                                key={party.name}
                                index={index + 1}
                                name={party.name}
                                value={formatCurrency(party.amount)}
                            />
                        ))}
                    </div>
                </SectionCard>

                <SectionCard
                    title="Collection Source Analysis"
                    subtitle="Receipt distribution across operational categories"
                >
                    <div className="space-y-6 mt-4">

                        {[
                            {
                                label: "Bank",
                                value: analytics.bankCollection,
                                color: "bg-blue-500",
                            },
                            {
                                label: "EMD",
                                value: analytics.emdCollection,
                                color: "bg-green-500",
                            },
                            {
                                label: "SD/BG",
                                value: analytics.sdBgCollection,
                                color: "bg-purple-500",
                            },
                            {
                                label: "Expense",
                                value: analytics.expenseCollection,
                                color: "bg-orange-500",
                            },
                            {
                                label: "Vendor",
                                value: analytics.vendorCollection,
                                color: "bg-red-500",
                            },
                        ].map((item, index) => {

                            const maxValue = analytics.bankCollection;

                            const width =
                                (item.value / maxValue) * 100;

                            return (

                                <div key={index}>

                                    <div className="flex items-center justify-between mb-2">

                                        <div className="flex items-center gap-3">

                                            <div
                                                className={`w-3 h-3 rounded-full ${item.color}`}
                                            />

                                            <p className="font-semibold text-slate-700">
                                                {item.label}
                                            </p>
                                        </div>

                                        <p className="font-bold text-slate-900">
                                            {formatCurrency(item.value)}
                                        </p>
                                    </div>

                                    <div className="h-4 bg-slate-100 rounded-full overflow-hidden">

                                        <div
                                            className={`h-full rounded-full ${item.color} transition-all duration-700`}
                                            style={{
                                                width: `${Math.max(width, 4)}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </SectionCard>
            </div>


        </div>
    );
}

function SectionCard({
    title,
    subtitle,
    children,
}: {
    title: string;
    subtitle: string;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-white rounded-3xl border shadow-sm p-6">
            <div className="mb-6">
                <h2 className="text-2xl font-bold">
                    {title}
                </h2>

                <p className="text-slate-500 mt-1">
                    {subtitle}
                </p>
            </div>

            {children}
        </div>
    );
}

function AlertCard({
    icon,
    title,
    value,
    description,
    tone,
}: {
    icon: React.ReactNode;
    title: string;
    value: any;
    description: string;
    tone: "blue" | "orange" | "green" | "purple";
}) {
    const toneClass: Record<string, string> = {
        blue: "bg-blue-50 text-blue-700 border-blue-200",
        orange: "bg-orange-50 text-orange-700 border-orange-200",
        green: "bg-green-50 text-green-700 border-green-200",
        purple: "bg-purple-50 text-purple-700 border-purple-200",
    };

    return (
        <div className={`rounded-3xl border p-6 ${toneClass[tone]}`}>
            <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-2xl bg-white/70 flex items-center justify-center">
                    {icon}
                </div>

                <div>
                    <p className="text-sm font-medium opacity-80">
                        {title}
                    </p>

                    <h3 className="text-3xl font-bold mt-1">
                        {value}
                    </h3>
                </div>
            </div>

            <p className="text-sm opacity-80">
                {description}
            </p>
        </div>
    );
}

function InsightCard({
    icon,
    title,
    value,
    description,
}: {
    icon: React.ReactNode;
    title: string;
    value: any;
    description: string;
}) {
    return (
        <div className="bg-white rounded-3xl border shadow-sm p-6">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mb-5">
                {icon}
            </div>

            <p className="text-sm text-slate-500">
                {title}
            </p>

            <h3 className="text-2xl font-bold mt-2 break-words">
                {value}
            </h3>

            <p className="text-sm text-slate-500 mt-3">
                {description}
            </p>
        </div>
    );
}

function RankRow({
    index,
    name,
    value,
}: {
    index: number;
    name: string;
    value: string;
}) {
    return (
        <div className="flex items-center justify-between border rounded-2xl p-4 hover:bg-slate-50">
            <div className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                    {index}
                </div>

                <div>
                    <p className="font-semibold">
                        {name}
                    </p>

                    <p className="text-sm text-slate-500">
                        Receipt contributor
                    </p>
                </div>
            </div>

            <p className="font-bold text-green-600">
                {value}
            </p>
        </div>
    );
}