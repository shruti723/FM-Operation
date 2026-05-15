"use client";

import {
    useEffect,
    useState,
    useMemo,
} from "react";

import FinanceSidebar from "@/components/finance/FinanceSidebar";
import EmdAnalytics from "@/components/finance/EmdAnalytics";


export default function EmdPage() {

    const [emd, setEmd] = useState<any[]>([]);

    const [search, setSearch] = useState("");

    const [page, setPage] = useState(1);

    const rowsPerPage = 12;

    const emdStats = useMemo(() => {
        const totalOpening = emd.reduce(
            (sum, item) =>
                sum + Number(item.openingBalance || 0),
            0
        );

        const totalDebit = emd.reduce(
            (sum, item) =>
                sum + Number(item.debit || 0),
            0
        );

        const totalCredit = emd.reduce(
            (sum, item) =>
                sum + Number(item.credit || 0),
            0
        );

        const totalClosing = emd.reduce(
            (sum, item) =>
                sum + Number(item.closingBalance || 0),
            0
        );

        return {
            totalRecords: emd.length,
            totalOpening,
            totalDebit,
            totalCredit,
            totalClosing,
        };
    }, [emd]);

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {

        const res = await fetch(
            "/api/finance-dashboard"
        );

        const json = await res.json();

        if (json.success) {
            setEmd(json.emd || []);
        }
    }

    const filtered = emd.filter((item) =>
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

                    {/* HEADER */}

                    <div className="bg-white rounded-3xl border shadow-sm p-8">

                        <div className="flex items-center justify-between mb-6">

                            <div>

                                <h1 className="text-3xl font-bold">
                                    EMD Tracker
                                </h1>

                                <p className="text-slate-500 mt-1">
                                    Earnest Money Deposit Management
                                </p>
                            </div>


                        </div>

                        <div className="grid grid-cols-5 gap-5 mb-8">

                            <KpiCard
                                title="Total Records"
                                value={emdStats.totalRecords}
                                color="blue"
                            />

                            <KpiCard
                                title="Opening Balance"
                                value={`₹${emdStats.totalOpening.toLocaleString("en-IN")}`}
                                color="orange"
                            />

                            <KpiCard
                                title="Total Debit"
                                value={`₹${emdStats.totalDebit.toLocaleString("en-IN")}`}
                                color="red"
                            />

                            <KpiCard
                                title="Total Credit"
                                value={`₹${emdStats.totalCredit.toLocaleString("en-IN")}`}
                                color="green"
                            />

                            <KpiCard
                                title="Closing Balance"
                                value={`₹${emdStats.totalClosing.toLocaleString("en-IN")}`}
                                color="purple"
                            />
                        </div>

                        <div className="mb-10">

                            <EmdAnalytics
                                emd={emd}
                            />

                        </div>

                        {/* SEARCH */}

                        <div className="mb-6">

                            <input
                                type="text"
                                placeholder="Search EMD..."
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                                className="w-full md:w-[350px] border rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* TABLE */}

                        <div className="overflow-auto rounded-2xl border">

                            <table className="w-full">

                                <thead className="bg-slate-50 sticky top-0">
                                    <tr>
                                        <th className="p-4 text-left">Sr</th>
                                        <th className="p-4 text-left">Particulars</th>
                                        <th className="p-4 text-right">Opening Balance</th>
                                        <th className="p-4 text-right">Debit</th>
                                        <th className="p-4 text-right">Credit</th>
                                        <th className="p-4 text-right">Closing Balance</th>

                                    </tr>
                                </thead>

                                <tbody>
                                    {paginated.map((item, index) => (
                                        <tr key={index} className="border-t hover:bg-slate-50">
                                            <td className="p-4">
                                                {(page - 1) * rowsPerPage + index + 1}
                                            </td>

                                            <td className="p-4 font-medium">
                                                {item.particulars}
                                            </td>

                                            <td className="p-4 text-right">
                                                ₹{Number(item.openingBalance || 0).toLocaleString("en-IN")}
                                            </td>

                                            <td className="p-4 text-right">
                                                ₹{Number(item.debit || 0).toLocaleString("en-IN")}
                                            </td>

                                            <td className="p-4 text-right">
                                                ₹{Number(item.credit || 0).toLocaleString("en-IN")}
                                            </td>

                                            <td className="p-4 text-right font-bold text-purple-600">
                                                ₹{Number(item.closingBalance || 0).toLocaleString("en-IN")}
                                            </td>


                                        </tr>
                                    ))}
                                </tbody>


                            </table>
                        </div>

                        {/* PAGINATION */}

                        <div className="flex items-center justify-between mt-6">

                            <p className="text-slate-500">
                                Showing {paginated.length} of{" "}
                                {filtered.length} records
                            </p>

                            <div className="flex gap-3">

                                <button
                                    disabled={page === 1}
                                    onClick={() =>
                                        setPage(page - 1)
                                    }
                                    className="px-4 py-2 border rounded-xl disabled:opacity-50"
                                >
                                    Previous
                                </button>

                                <button
                                    disabled={
                                        page === totalPages
                                    }
                                    onClick={() =>
                                        setPage(page + 1)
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
function KpiCard({
    title,
    value,
    color,
}: {
    title: string;
    value: any;
    color: string;
}) {

    const colors: any = {
        blue: "bg-blue-500",
        green: "bg-green-500",
        red: "bg-red-500",
        orange: "bg-orange-500",
        purple: "bg-purple-500",
    };

    return (
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all">

            <p className="text-sm text-slate-500 font-medium">
                {title}
            </p>

            <h2 className="mt-4 text-3xl font-bold text-slate-900">
                {value}
            </h2>

            <div
                className={`mt-5 h-2 rounded-full ${colors[color]}`}
            />
        </div>
    );
}
function StatusBadge({
    status,
}: {
    status: string;
}) {

    const colors: any = {
        Active:
            "bg-green-100 text-green-700",

        Expired:
            "bg-red-100 text-red-700",

        Pending:
            "bg-orange-100 text-orange-700",

        Refunded:
            "bg-blue-100 text-blue-700",
    };

    return (
        <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${colors[status] || "bg-slate-100 text-slate-700"
                }`}
        >
            {status}
        </span>
    );
}