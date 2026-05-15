"use client";

import { useMemo } from "react";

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
    Legend,
} from "recharts";

type Props = {
    sales: any[];
};

export default function SalesAnalytics({
    sales,
}: Props) {

    /* ================= TOTALS ================= */

    const stats = useMemo(() => {

        let totalSales = 0;

        let taxableSales = 0;

        let exemptedSales = 0;

        let totalGST = 0;

        let highestSale = 0;

        const buyerTotals: any = {};

        const monthlyTotals: any = {};

        sales.forEach((item) => {

            const amount =
                Number(
                    item.amount || 0
                );

            totalSales += amount;

            if (
                amount > highestSale
            ) {

                highestSale =
                    amount;
            }

            /* ================= BUYER ================= */

            const buyer =
                item.buyer ||
                "Unknown";

            if (
                !buyerTotals[buyer]
            ) {

                buyerTotals[
                    buyer
                ] = 0;
            }

            buyerTotals[
                buyer
            ] += amount;

            /* ================= MONTH ================= */

            const month =
                item.date
                    ? item.date
                        .split(" ")
                        .slice(1)
                        .join(" ")
                    : "Unknown";

            if (
                !monthlyTotals[
                month
                ]
            ) {

                monthlyTotals[
                    month
                ] = 0;
            }

            monthlyTotals[
                month
            ] += amount;

            /* ================= SALES TYPE ================= */

            const voucherType =
                String(
                    item.voucherType || ""
                ).toLowerCase();

            if (
                voucherType.includes(
                    "exempt"
                )
            ) {

                exemptedSales +=
                    amount;

            } else {

                taxableSales +=
                    amount;
            }

            /* ================= GST ================= */

            const cgst =
                Number(
                    item.rawData?.[
                    "OUTPUT CGST"
                    ] || 0
                );

            const sgst =
                Number(
                    item.rawData?.[
                    "OUTPUT SGST"
                    ] || 0
                );

            const igst =
                Number(
                    item.rawData?.[
                    "OUTPUT IGST"
                    ] || 0
                );

            totalGST +=
                cgst +
                sgst +
                igst;
        });

        /* ================= TOP BUYERS ================= */

        const topBuyers =
            Object.entries(
                buyerTotals
            )
                .map(
                    ([buyer, amount]) => ({
                        buyer,
                        amount,
                    })
                )
                .sort(
                    (
                        a: any,
                        b: any
                    ) =>
                        b.amount -
                        a.amount
                )
                .slice(0, 5);

        /* ================= MONTHLY TREND ================= */

        const monthlyTrend =
            Object.entries(
                monthlyTotals
            ).map(
                ([month, amount]) => ({
                    month,
                    amount,
                })
            );

        return {

            totalSales,

            taxableSales,

            exemptedSales,

            totalGST,

            highestSale,

            totalEntries:
                sales.length,

            averageSale:
                sales.length > 0
                    ? totalSales /
                    sales.length
                    : 0,

            topBuyers,

            monthlyTrend,
        };

    }, [sales]);

    /* ================= PIE DATA ================= */

    const pieData = [

        {
            name: "Taxable",
            value:
                stats.taxableSales,
        },

        {
            name: "Exempted",
            value:
                stats.exemptedSales,
        },
    ];

    const COLORS = [
        "#2563eb",
        "#9333ea",
    ];

    return (

        <div className="space-y-6">

            {/* ================= CHART ROW ================= */}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                {/* ================= TOP BUYERS ================= */}

                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">

                    <div className="mb-6">

                        <h2 className="text-2xl font-bold text-slate-900">
                            Top Buyers
                        </h2>

                        <p className="text-slate-500 mt-1">
                            Highest billing customers
                        </p>
                    </div>

                    <div className="h-[360px]">

                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >

                            <BarChart
                                data={
                                    stats.topBuyers
                                }
                                margin={{
                                    top: 10,
                                    right: 20,
                                    left: 25,
                                    bottom: 40,
                                }}
                            >

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                />

                                <XAxis
                                    dataKey="buyer"
                                    angle={-8}
                                    textAnchor="end"
                                    interval={0}
                                    tick={{
                                        fontSize: 11,
                                    }}
                                />

                                <YAxis
                                    width={90}
                                    tickFormatter={(
                                        value
                                    ) =>
                                        `₹${(
                                            value / 100000
                                        ).toFixed(1)}L`
                                    }
                                />

                                <Tooltip
                                    formatter={(
                                        value: any
                                    ) =>
                                        `₹${Number(
                                            value
                                        ).toLocaleString(
                                            "en-IN"
                                        )}`
                                    }
                                />

                                <Bar
                                    dataKey="amount"
                                    fill="#2563eb"
                                    radius={[
                                        10,
                                        10,
                                        0,
                                        0,
                                    ]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* ================= SALES SPLIT ================= */}

                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">

                    <div className="mb-6">

                        <h2 className="text-2xl font-bold text-slate-900">
                            Taxable vs Exempted
                        </h2>

                        <p className="text-slate-500 mt-1">
                            Sales distribution
                        </p>
                    </div>

                    <div className="h-[360px]">

                        <ResponsiveContainer
                            width="100%"
                            height="100%"
                        >

                            <PieChart>

                                <Pie
                                    data={
                                        pieData
                                    }
                                    dataKey="value"
                                    nameKey="name"
                                    outerRadius={
                                        120
                                    }
                                    innerRadius={
                                        70
                                    }
                                    paddingAngle={
                                        5
                                    }
                                    label={({ name, percent }) =>
                                        `${name} ${((percent || 0) * 100).toFixed(0)}%`
                                    }
                                >

                                    {pieData.map(
                                        (
                                            entry,
                                            index
                                        ) => (

                                            <Cell
                                                key={index}
                                                fill={
                                                    COLORS[
                                                    index
                                                    ]
                                                }
                                            />
                                        )
                                    )}
                                </Pie>

                                <Tooltip
                                    formatter={(
                                        value: any
                                    ) =>
                                        `₹${Number(
                                            value
                                        ).toLocaleString(
                                            "en-IN"
                                        )}`
                                    }
                                />

                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* ================= MONTHLY TREND ================= */}

            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">

                <div className="mb-6">

                    <h2 className="text-2xl font-bold text-slate-900">
                        Monthly Sales Trend
                    </h2>

                    <p className="text-slate-500 mt-1">
                        Revenue movement over months
                    </p>
                </div>

                <div className="h-[420px]">

                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                    >

                        <LineChart
                            data={
                                stats.monthlyTrend
                            }
                            margin={{
                                top: 10,
                                right: 30,
                                left: 25,
                                bottom: 10,
                            }}
                        >

                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="month"
                            />

                            <YAxis
                                width={90}
                                tickFormatter={(
                                    value
                                ) =>
                                    `₹${(
                                        value / 100000
                                    ).toFixed(1)}L`
                                }
                            />

                            <Tooltip
                                formatter={(
                                    value: any
                                ) =>
                                    `₹${Number(
                                        value
                                    ).toLocaleString(
                                        "en-IN"
                                    )}`
                                }
                            />

                            <Line
                                type="monotone"
                                dataKey="amount"
                                stroke="#16a34a"
                                strokeWidth={4}
                                dot={{
                                    r: 5,
                                }}
                                activeDot={{
                                    r: 8,
                                }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}