"use client";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import FinanceSidebar from "@/components/finance/FinanceSidebar";

import KpiCard from "@/components/finance/KpiCard";
import SdAnalytics from "@/components/finance/SdAnalytics";

export default function SecurityDepositPage() {

    const [sd, setSd] = useState<any[]>([]);

    const [search, setSearch] =
        useState("");

    const [page, setPage] = useState(1);

    const rowsPerPage = 12;

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {

        const res = await fetch(
            "/api/finance-dashboard"
        );

        const json = await res.json();

        if (json.success) {
            setSd(json.sd || []);
        }
    }

    /* ================= KPI ================= */

    const stats = useMemo(() => {

        const totalOpening = sd.reduce(
            (sum, item) =>
                sum +
                Number(
                    item.openingBalance || 0
                ),
            0
        );

        const totalDebit = sd.reduce(
            (sum, item) =>
                sum + Number(item.debit || 0),
            0
        );

        const totalCredit = sd.reduce(
            (sum, item) =>
                sum +
                Number(item.credit || 0),
            0
        );

        const totalClosing = sd.reduce(
            (sum, item) =>
                sum +
                Number(
                    item.closingBalance || 0
                ),
            0
        );

        const highestSD = Math.max(
            ...sd.map((item) =>
                Number(
                    item.closingBalance || 0
                )
            ),
            0
        );

        return {
            totalRecords: sd.length,
            totalOpening,
            totalDebit,
            totalCredit,
            totalClosing,
            highestSD,
        };
    }, [sd]);

    /* ================= FILTER ================= */

    const filtered = sd.filter((item) =>
        JSON.stringify(item)
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const totalPages = Math.ceil(
        filtered.length / rowsPerPage
    );

    const paginated = filtered.slice(
        (page - 1) * rowsPerPage,
        page * rowsPerPage
    );

    return (
        <div className="flex bg-slate-100 min-h-screen">

            <FinanceSidebar />

            <div className="ml-[260px] flex-1">



                <div className="p-8">

                    <div className="bg-white rounded-3xl border shadow-sm p-8">

                        {/* HEADER */}

                        <div className="flex items-center justify-between mb-6">

                            <div>

                                <h1 className="text-3xl font-bold">
                                    Security Deposit Tracker
                                </h1>

                                <p className="text-slate-500 mt-1">
                                    Monitor SD balances &
                                    exposure
                                </p>
                            </div>

                        </div>

                        {/* KPI */}

                        <div className="grid grid-cols-5 gap-5 mb-8">

                            <KpiCard
                                title="Total Records"
                                value={
                                    stats.totalRecords
                                }
                                color="bg-blue-500"
                            />

                            <KpiCard
                                title="Total SD Balance"
                                value={`₹${stats.totalClosing.toLocaleString(
                                    "en-IN"
                                )}`}
                                color="bg-purple-500"
                            />

                            <KpiCard
                                title="Total Debit"
                                value={`₹${stats.totalDebit.toLocaleString(
                                    "en-IN"
                                )}`}
                                color="bg-red-500"
                            />

                            <KpiCard
                                title="Total Credit"
                                value={`₹${stats.totalCredit.toLocaleString(
                                    "en-IN"
                                )}`}
                                color="bg-green-500"
                            />

                            <KpiCard
                                title="Highest SD"
                                value={`₹${stats.highestSD.toLocaleString(
                                    "en-IN"
                                )}`}
                                color="bg-orange-500"
                            />
                        </div>

                        <div className="mb-10">

                            <SdAnalytics
                                sd={sd}
                            />

                        </div>

                        {/* SEARCH */}

                        <div className="mb-6">

                            <input
                                type="text"
                                placeholder="Search Security Deposit..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(
                                        e.target.value
                                    )
                                }
                                className="w-full md:w-[350px] border rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* TABLE */}

                        <div className="overflow-auto rounded-2xl border">

                            <table className="w-full">

                                <thead className="bg-slate-50">

                                    <tr>

                                        <th className="p-4 text-left">
                                            Sr
                                        </th>

                                        <th className="p-4 text-left">
                                            Particulars
                                        </th>

                                        <th className="p-4 text-right">
                                            Opening
                                        </th>

                                        <th className="p-4 text-right">
                                            Debit
                                        </th>

                                        <th className="p-4 text-right">
                                            Credit
                                        </th>

                                        <th className="p-4 text-right">
                                            Closing
                                        </th>


                                    </tr>
                                </thead>

                                <tbody>

                                    {paginated.map(
                                        (
                                            item,
                                            index
                                        ) => (
                                            <tr
                                                key={
                                                    index
                                                }
                                                className="border-t hover:bg-slate-50"
                                            >

                                                <td className="p-4">
                                                    {(page -
                                                        1) *
                                                        rowsPerPage +
                                                        index +
                                                        1}
                                                </td>

                                                <td className="p-4 font-medium">
                                                    {
                                                        item.particulars
                                                    }
                                                </td>

                                                <td className="p-4 text-right">
                                                    ₹
                                                    {Number(
                                                        item.openingBalance || 0
                                                    ).toLocaleString(
                                                        "en-IN"
                                                    )}
                                                </td>

                                                <td className="p-4 text-right">
                                                    ₹
                                                    {Number(
                                                        item.debit || 0
                                                    ).toLocaleString(
                                                        "en-IN"
                                                    )}
                                                </td>

                                                <td className="p-4 text-right">
                                                    ₹
                                                    {Number(
                                                        item.credit || 0
                                                    ).toLocaleString(
                                                        "en-IN"
                                                    )}
                                                </td>

                                                <td className="p-4 text-right font-bold text-purple-600">
                                                    ₹
                                                    {Number(
                                                        item.closingBalance || 0
                                                    ).toLocaleString(
                                                        "en-IN"
                                                    )}
                                                </td>


                                            </tr>
                                        )
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* PAGINATION */}

                        <div className="flex items-center justify-between mt-6">

                            <p className="text-slate-500">
                                Showing{" "}
                                {
                                    paginated.length
                                }{" "}
                                of{" "}
                                {filtered.length}{" "}
                                records
                            </p>

                            <div className="flex gap-3">

                                <button
                                    disabled={
                                        page === 1
                                    }
                                    onClick={() =>
                                        setPage(
                                            page - 1
                                        )
                                    }
                                    className="px-4 py-2 border rounded-xl disabled:opacity-50"
                                >
                                    Previous
                                </button>

                                <button
                                    disabled={
                                        page ===
                                        totalPages
                                    }
                                    onClick={() =>
                                        setPage(
                                            page + 1
                                        )
                                    }
                                    className="px-4 py-2 border rounded-xl disabled:opacity-50"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}