"use client";

import {
    AlertTriangle,
    ShieldCheck,
    TrendingUp,
    Wallet,
} from "lucide-react";

type Props = {
    emd: any[];
};

export default function EmdAnalytics({
    emd,
}: Props) {

    /* =========================
       CALCULATIONS
    ========================== */

    const totalClosing = emd.reduce(
        (sum, item) =>
            sum +
            Number(item.closingBalance || 0),
        0
    );

    const totalOpening = emd.reduce(
        (sum, item) =>
            sum +
            Number(item.openingBalance || 0),
        0
    );

    const activeCount = emd.filter(
        (item) =>
            Number(item.closingBalance || 0) > 0
    ).length;

    const refundPending = emd.filter(
        (item) =>
            Number(item.credit || 0) > 0
    ).length;

    /* =========================
       TOP EMD
    ========================== */

    const topEmd = [...emd]
        .sort(
            (a, b) =>
                Number(b.closingBalance || 0) -
                Number(a.closingBalance || 0)
        )
        .slice(0, 5);

    return (
        <div className="mt-8">



            {/* CHART + ALERT */}

            <div className="grid grid-cols-3 gap-6 mt-6">

                {/* TOP EMD */}

                <div className="col-span-2 bg-white rounded-3xl border shadow-sm p-6">

                    <div className="flex items-center justify-between mb-6">

                        <div>

                            <h3 className="text-xl font-semibold">
                                Top EMD Exposure
                            </h3>

                            <p className="text-slate-500 text-sm mt-1">
                                Highest blocked EMD balances
                            </p>
                        </div>
                    </div>

                    <div className="space-y-5">

                        {topEmd.map(
                            (item, index) => {

                                const amount =
                                    Number(
                                        item.closingBalance || 0
                                    );

                                const percentage =
                                    totalClosing > 0
                                        ? (
                                            (amount /
                                                totalClosing) *
                                            100
                                        ).toFixed(1)
                                        : 0;

                                return (
                                    <div
                                        key={index}
                                    >

                                        <div className="flex items-center justify-between mb-2">

                                            <div>

                                                <p className="font-semibold text-slate-800">
                                                    {
                                                        item.particulars
                                                    }
                                                </p>

                                                <p className="text-xs text-slate-500">
                                                    Exposure Contribution
                                                </p>
                                            </div>

                                            <div className="text-right">

                                                <p className="font-bold text-purple-600">
                                                    ₹
                                                    {amount.toLocaleString(
                                                        "en-IN"
                                                    )}
                                                </p>

                                                <p className="text-xs text-slate-500">
                                                    {
                                                        percentage
                                                    }
                                                    %
                                                </p>
                                            </div>
                                        </div>

                                        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">

                                            <div
                                                className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full"
                                                style={{
                                                    width: `${percentage}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                );
                            }
                        )}
                    </div>
                </div>

                {/* ALERTS */}

                <div className="bg-white rounded-3xl border shadow-sm p-6">

                    <h3 className="text-xl font-semibold mb-6">
                        EMD Alerts
                    </h3>

                    <div className="space-y-4">

                        {topEmd
                            .slice(0, 3)
                            .map((item, index) => (
                                <div
                                    key={index}
                                    className="rounded-2xl border border-orange-200 bg-orange-50 p-4"
                                >

                                    <div className="flex items-start gap-3">

                                        <div className="mt-1 text-orange-600">
                                            <AlertTriangle
                                                size={
                                                    18
                                                }
                                            />
                                        </div>

                                        <div>

                                            <p className="font-semibold text-orange-800">
                                                High EMD Blocked
                                            </p>

                                            <p className="text-sm text-orange-700 mt-1">
                                                {
                                                    item.particulars
                                                }
                                            </p>

                                            <p className="text-sm font-bold mt-2 text-orange-900">
                                                ₹
                                                {Number(
                                                    item.closingBalance || 0
                                                ).toLocaleString(
                                                    "en-IN"
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

/* =========================
   STAT CARD
========================= */

function StatCard({
    title,
    value,
    icon,
    color,
}: {
    title: string;
    value: any;
    icon: any;
    color: string;
}) {

    const colors: any = {
        purple:
            "from-purple-500 to-indigo-500",

        blue:
            "from-blue-500 to-cyan-500",

        green:
            "from-green-500 to-emerald-500",

        orange:
            "from-orange-500 to-amber-500",
    };

    return (
        <div className="bg-white rounded-3xl border shadow-sm p-6">

            <div className="flex items-center justify-between">

                <div>

                    <p className="text-sm text-slate-500 font-medium">
                        {title}
                    </p>

                    <h2 className="mt-4 text-3xl font-bold text-slate-900">
                        {value}
                    </h2>
                </div>

                <div
                    className={`h-14 w-14 rounded-2xl bg-gradient-to-r ${colors[color]} text-white flex items-center justify-center shadow-lg`}
                >
                    {icon}
                </div>
            </div>
        </div>
    );
}