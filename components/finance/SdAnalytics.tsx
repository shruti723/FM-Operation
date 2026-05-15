"use client";
import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
} from "recharts";
import {
    ShieldCheck,
    AlertTriangle,
    Landmark,
    TrendingUp,
} from "lucide-react";

export default function SdAnalytics({
    sd,
}: {
    sd: any[];
}) {

    const totalBalance = sd.reduce(
        (sum, item) =>
            sum +
            Number(item.closingBalance || 0),
        0
    );

    const totalDebit = sd.reduce(
        (sum, item) =>
            sum + Number(item.debit || 0),
        0
    );

    const totalCredit = sd.reduce(
        (sum, item) =>
            sum + Number(item.credit || 0),
        0
    );

    const activeDeposits = sd.filter(
        (item) =>
            Number(item.closingBalance || 0) > 0
    ).length;

    const zeroBalance = sd.filter(
        (item) =>
            Number(item.closingBalance || 0) === 0
    ).length;

    const highExposure = sd
        .sort(
            (a, b) =>
                Number(b.closingBalance || 0) -
                Number(a.closingBalance || 0)
        )
        .slice(0, 5);

    return (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">

            {/* LEFT */}
            <div className="xl:col-span-1">

                <div className="bg-white rounded-3xl border shadow-sm p-6 h-full">

                    <div className="flex items-center gap-3 mb-6">

                        <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center">
                            <Landmark
                                className="text-orange-600"
                                size={24}
                            />
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold">
                                Highest SD Exposure
                            </h2>

                            <p className="text-slate-500">
                                Top security deposits
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4">

                        {highExposure.map(
                            (item, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between p-4 rounded-2xl border bg-slate-50"
                                >
                                    <div>

                                        <p className="font-semibold">
                                            {item.particulars}
                                        </p>

                                        <p className="text-sm text-slate-500">
                                            Security Deposit
                                        </p>
                                    </div>

                                    <div className="text-right">

                                        <p className="text-lg font-bold text-purple-600">
                                            ₹
                                            {Number(
                                                item.closingBalance || 0
                                            ).toLocaleString(
                                                "en-IN"
                                            )}
                                        </p>
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                </div>
            </div>

            {/* CENTER */}
            <div className="xl:col-span-1">

                <div className="bg-white rounded-3xl border shadow-sm p-6 h-full">

                    <div className="flex items-center gap-3 mb-6">

                        <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center">
                            <ShieldCheck
                                className="text-purple-600"
                                size={24}
                            />
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold">
                                SD Concentration
                            </h2>

                            <p className="text-slate-500">
                                Exposure distribution
                            </p>
                        </div>
                    </div>

                    <div className="h-[340px]">

                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >

                            <PieChart>

                                <Pie
                                    data={highExposure}
                                    dataKey="closingBalance"
                                    nameKey="particulars"
                                    outerRadius={110}
                                    innerRadius={65}
                                    paddingAngle={3}
                                    label={({ percent }) =>
                                        `${(
                                            (percent || 0) * 100
                                        ).toFixed(0)}%`
                                    }
                                >

                                    {highExposure.map(
                                        (_, index) => (
                                            <Cell
                                                key={index}
                                                fill={
                                                    [
                                                        "#2563eb",
                                                        "#9333ea",
                                                        "#16a34a",
                                                        "#f97316",
                                                        "#ef4444",
                                                    ][index % 5]
                                                }
                                            />
                                        )
                                    )}
                                </Pie>

                                <Tooltip
                                    formatter={(value: any) =>
                                        `₹${Number(
                                            value
                                        ).toLocaleString(
                                            "en-IN"
                                        )}`
                                    }
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* RIGHT */}
            <div className="xl:col-span-1">

                <div className="bg-white rounded-3xl border shadow-sm p-6 h-full">

                    <div className="flex items-center gap-3 mb-6">

                        <div className="w-12 h-12 rounded-2xl bg-green-100 flex items-center justify-center">
                            <TrendingUp
                                className="text-green-600"
                                size={24}
                            />
                        </div>

                        <div>
                            <h2 className="text-2xl font-bold">
                                Debit vs Credit
                            </h2>

                            <p className="text-slate-500">
                                SD movement analysis
                            </p>
                        </div>
                    </div>

                    <div className="h-[340px]">

                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >

                            <BarChart
                                data={[
                                    {
                                        name: "Debit",
                                        amount: totalDebit,
                                    },
                                    {
                                        name: "Credit",
                                        amount: totalCredit,
                                    },
                                ]}
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: 10,
                                    bottom: 10,
                                }}
                            >

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                    stroke="#e2e8f0"
                                />

                                <XAxis
                                    dataKey="name"
                                    tick={{
                                        fontSize: 13,
                                        fill: "#475569",
                                        fontWeight: 600,
                                    }}
                                />

                                <YAxis
                                    tickFormatter={(v) =>
                                        `₹${Math.round(
                                            v / 100000
                                        )}L`
                                    }
                                    tick={{
                                        fontSize: 12,
                                        fill: "#64748b",
                                    }}
                                />

                                <Tooltip
                                    formatter={(value: any) =>
                                        `₹${Number(
                                            value
                                        ).toLocaleString(
                                            "en-IN"
                                        )}`
                                    }
                                />

                                <Bar
                                    dataKey="amount"
                                    radius={[12, 12, 0, 0]}
                                >
                                    <Cell fill="#ef4444" />
                                    <Cell fill="#16a34a" />
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

function MiniCard({
    title,
    value,
    color,
}: {
    title: string;
    value: string;
    color: string;
}) {

    const colors: any = {
        purple:
            "bg-purple-100 text-purple-600",

        red:
            "bg-red-100 text-red-600",

        green:
            "bg-green-100 text-green-600",
    };

    return (
        <div className="rounded-2xl border p-5">

            <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${colors[color]}`}
            >
                <div className="w-5 h-5 rounded-full bg-current" />
            </div>

            <p className="text-slate-500 text-sm">
                {title}
            </p>

            <h2 className="text-2xl font-bold mt-2 break-words">
                {value}
            </h2>
        </div>
    );
}