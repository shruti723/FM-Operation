"use client";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import FinanceSidebar from "@/components/finance/FinanceSidebar";

import KpiCard from "@/components/finance/KpiCard";
import SalesAnalytics from "@/components/finance/salesAnalytics";

export default function SalesPage() {

    const [sales, setSales] =
        useState<any[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [search, setSearch] =
        useState("");

    const [page, setPage] =
        useState(1);

    const [selectedSale, setSelectedSale] =
        useState<any>(null);

    const [openModal, setOpenModal] =
        useState(false);

    const rowsPerPage = 10;

    /* ================= FETCH ================= */

    useEffect(() => {
        fetchData();
    }, []);

    async function fetchData() {

        try {

            const res = await fetch(
                "/api/finance-dashboard"
            );

            const json =
                await res.json();

            if (json.success) {

                setSales(
                    json.sales || []
                );
            }

        } catch (error) {

            console.error(error);

        } finally {

            setLoading(false);
        }
    }

    /* ================= SEARCH ================= */

    const filtered = useMemo(() => {

        const searchValue =
            search
                .toLowerCase()
                .replace(/\s+/g, "")
                .trim();

        if (!searchValue) {
            return sales;
        }

        return sales.filter(
            (item) => {

                const mainText = [
                    item.date,
                    item.particulars,
                    item.buyer,
                    item.voucherType,
                    item.voucherNo,
                    item.gstin,
                    item.narration,
                    item.amount,
                ]
                    .map((v) =>
                        String(v || "")
                            .toLowerCase()
                            .replace(
                                /\s+/g,
                                ""
                            )
                    )
                    .join("");

                const ledgerText =
                    item.ledgerEntries
                        ?.map(
                            (
                                ledger: any
                            ) => `
                        ${ledger.ledger}
                        ${ledger.amount}
                    `
                        )
                        .join("")
                        .toLowerCase()
                        .replace(
                            /\s+/g,
                            ""
                        ) || "";

                return (
                    mainText.includes(
                        searchValue
                    ) ||
                    ledgerText.includes(
                        searchValue
                    )
                );
            }
        );

    }, [sales, search]);

    /* ================= KPI ================= */

    const stats = useMemo(() => {

        const totalSales =
            filtered.reduce(
                (sum, item) =>
                    sum +
                    Number(
                        item.amount || 0
                    ),
                0
            );

        const highestSale =
            Math.max(
                ...filtered.map((i) =>
                    Number(
                        i.amount || 0
                    )
                ),
                0
            );

        const averageSale =
            filtered.length > 0
                ? totalSales /
                filtered.length
                : 0;

        const uniqueBuyers =
            new Set(
                filtered.map(
                    (i) => i.buyer
                )
            ).size;

        let outputCGST = 0;

        let outputSGST = 0;

        let outputIGST = 0;

        let taxableSales = 0;

        filtered.forEach(
            (sale) => {

                sale.ledgerEntries?.forEach(
                    (ledger: any) => {

                        const name =
                            String(
                                ledger.ledger ||
                                ""
                            );

                        const amount =
                            Number(
                                String(
                                    ledger.amount ||
                                    0
                                ).replace(
                                    /,/g,
                                    ""
                                )
                            ) || 0;

                        if (
                            name.includes(
                                "OUTPUT CGST"
                            )
                        ) {

                            outputCGST +=
                                amount;
                        }

                        if (
                            name.includes(
                                "OUTPUT SGST"
                            )
                        ) {

                            outputSGST +=
                                amount;
                        }

                        if (
                            name.includes(
                                "OUTPUT IGST"
                            )
                        ) {

                            outputIGST +=
                                amount;
                        }

                        if (
                            name.includes(
                                "TAXABLE"
                            )
                        ) {

                            taxableSales +=
                                amount;
                        }
                    }
                );
            }
        );

        return {

            totalSales,

            totalEntries:
                filtered.length,

            highestSale,

            averageSale,

            uniqueBuyers,

            outputCGST,

            outputSGST,

            outputIGST,

            taxableSales,
        };

    }, [filtered]);

    /* ================= PAGINATION ================= */

    const totalPages =
        Math.max(
            1,
            Math.ceil(
                filtered.length /
                rowsPerPage
            )
        );

    const paginated =
        filtered.slice(
            (page - 1) *
            rowsPerPage,
            page * rowsPerPage
        );

    if (loading) {

        return (
            <div className="p-10">
                Loading Sales...
            </div>
        );
    }

    return (

        <div className="flex bg-slate-100 min-h-screen">

            <FinanceSidebar />

            <div className="ml-[260px] flex-1">

                <div className="p-8">

                    <div className="bg-white rounded-3xl border shadow-sm p-8">

                        {/* HEADER */}

                        <div className="flex items-center justify-between mb-8">

                            <div>

                                <h1 className="text-4xl font-bold">
                                    Sales Register
                                </h1>

                                <p className="text-slate-500 mt-2">
                                    Complete sales voucher records
                                </p>
                            </div>


                        </div>

                        {/* KPI */}

                        <div className="grid grid-cols-5 gap-5 mb-8">

                            <KpiCard
                                title="Total Sales"
                                value={`₹${stats.totalSales.toLocaleString(
                                    "en-IN"
                                )}`}
                                color="bg-green-500"
                            />

                            <KpiCard
                                title="Total Entries"
                                value={
                                    stats.totalEntries
                                }
                                color="bg-blue-500"
                            />

                            <KpiCard
                                title="Highest Sale"
                                value={`₹${stats.highestSale.toLocaleString(
                                    "en-IN"
                                )}`}
                                color="bg-purple-500"
                            />

                            <KpiCard
                                title="Average Sale"
                                value={`₹${Math.round(
                                    stats.averageSale
                                ).toLocaleString(
                                    "en-IN"
                                )}`}
                                color="bg-orange-500"
                            />

                            <KpiCard
                                title="Unique Buyers"
                                value={
                                    stats.uniqueBuyers
                                }
                                color="bg-red-500"
                            />
                        </div>

                        <div className="grid grid-cols-4 gap-5 mb-8">

                            <KpiCard
                                title="Output CGST"
                                value={`₹${stats.outputCGST.toLocaleString(
                                    "en-IN"
                                )}`}
                                color="bg-cyan-500"
                            />

                            <KpiCard
                                title="Output SGST"
                                value={`₹${stats.outputSGST.toLocaleString(
                                    "en-IN"
                                )}`}
                                color="bg-pink-500"
                            />

                            <KpiCard
                                title="Output IGST"
                                value={`₹${stats.outputIGST.toLocaleString(
                                    "en-IN"
                                )}`}
                                color="bg-indigo-500"
                            />

                            <KpiCard
                                title="Taxable Sales"
                                value={`₹${stats.taxableSales.toLocaleString(
                                    "en-IN"
                                )}`}
                                color="bg-emerald-500"
                            />
                        </div>
                        {/* SALES ANALYTICS */}

                        <div className="mb-10">

                            <SalesAnalytics
                                sales={sales}
                            />

                        </div>


                        {/* SEARCH */}

                        <div className="mb-8">

                            <input
                                type="text"
                                placeholder="Search Sales..."
                                value={search}
                                onChange={(
                                    e
                                ) => {

                                    setSearch(
                                        e.target
                                            .value
                                    );

                                    setPage(1);
                                }}
                                className="w-[320px] border rounded-2xl px-4 py-3 outline-none"
                            />
                        </div>

                        {/* TABLE */}

                        <div className="rounded-2xl border overflow-hidden">

                            <table className="w-full">

                                <thead className="bg-slate-50">

                                    <tr>

                                        <th className="p-4 text-left">
                                            Date
                                        </th>

                                        <th className="p-4 text-left">
                                            Particulars
                                        </th>

                                        <th className="p-4 text-left">
                                            Buyer
                                        </th>

                                        <th className="p-4 text-left">
                                            Voucher No
                                        </th>

                                        <th className="p-4 text-left">
                                            GSTIN
                                        </th>

                                        <th className="p-4 text-right">
                                            Gross Total
                                        </th>

                                        <th className="p-4 text-center">
                                            Action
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
                                                className="border-t"
                                            >

                                                <td className="p-4">
                                                    {
                                                        item.date
                                                    }
                                                </td>

                                                <td className="p-4">
                                                    {
                                                        item.particulars
                                                    }
                                                </td>

                                                <td className="p-4">
                                                    {
                                                        item.buyer
                                                    }
                                                </td>

                                                <td className="p-4">
                                                    {
                                                        item.voucherNo
                                                    }
                                                </td>

                                                <td className="p-4">
                                                    {
                                                        item.gstin
                                                    }
                                                </td>

                                                <td className="p-4 text-right font-bold text-green-600">
                                                    ₹
                                                    {Number(
                                                        item.amount
                                                    ).toLocaleString(
                                                        "en-IN"
                                                    )}
                                                </td>

                                                <td className="p-4 text-center">

                                                    <button
                                                        onClick={() => {

                                                            setSelectedSale(
                                                                item
                                                            );

                                                            setOpenModal(
                                                                true
                                                            );
                                                        }}
                                                        className="px-4 py-2 rounded-xl bg-blue-50 text-blue-600"
                                                    >
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        )
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* PAGINATION */}

                        <div className="flex justify-between mt-6">

                            <p className="text-slate-500">
                                Showing{" "}
                                {
                                    paginated.length
                                }{" "}
                                of{" "}
                                {
                                    filtered.length
                                }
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
                                    className="px-4 py-2 border rounded-xl"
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
                                    className="px-4 py-2 border rounded-xl"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ================= MODAL ================= */}

            {openModal &&
                selectedSale && (

                    <div className="fixed inset-0 bg-black/40 z-50 overflow-auto p-8">

                        <div className="bg-white rounded-3xl max-w-7xl mx-auto shadow-2xl overflow-hidden">

                            {/* HEADER */}

                            <div className="flex items-center justify-between border-b px-8 py-5">

                                <div>

                                    <h2 className="text-3xl font-bold">
                                        Sales Details
                                    </h2>

                                    <p className="text-slate-500">
                                        Complete sales voucher information
                                    </p>
                                </div>

                                <button
                                    onClick={() =>
                                        setOpenModal(
                                            false
                                        )
                                    }
                                    className="text-3xl"
                                >
                                    ×
                                </button>
                            </div>

                            {/* BODY */}

                            <div className="p-8 max-h-[80vh] overflow-auto">

                                {/* MAIN */}

                                <div className="grid grid-cols-2 md:grid-cols-3 gap-5 mb-8">

                                    {[
                                        {
                                            label:
                                                "Date",
                                            value:
                                                selectedSale.date,
                                        },
                                        {
                                            label:
                                                "Buyer",
                                            value:
                                                selectedSale.buyer,
                                        },
                                        {
                                            label:
                                                "Voucher No",
                                            value:
                                                selectedSale.voucherNo,
                                        },
                                        {
                                            label:
                                                "Voucher Type",
                                            value:
                                                selectedSale.voucherType,
                                        },
                                        {
                                            label:
                                                "GSTIN/UIN",
                                            value:
                                                selectedSale.gstin,
                                        },
                                        {
                                            label:
                                                "Gross Total",
                                            value: `₹${Number(
                                                selectedSale.amount
                                            ).toLocaleString(
                                                "en-IN"
                                            )}`,
                                        },
                                    ].map(
                                        (
                                            field,
                                            index
                                        ) => (

                                            <div
                                                key={
                                                    index
                                                }
                                                className="border rounded-2xl p-5 bg-slate-50"
                                            >

                                                <p className="text-sm text-slate-500 mb-2">
                                                    {
                                                        field.label
                                                    }
                                                </p>

                                                <p className="font-semibold break-words">
                                                    {
                                                        field.value
                                                    }
                                                </p>
                                            </div>
                                        )
                                    )}
                                </div>

                                {/* NARRATION */}

                                <div className="border rounded-2xl p-5 mb-8 bg-slate-50">

                                    <p className="text-sm text-slate-500 mb-2">
                                        Narration
                                    </p>

                                    <p>
                                        {
                                            selectedSale.narration
                                        }
                                    </p>
                                </div>

                                {/* ALL COLUMNS */}

                                <div className="border rounded-2xl overflow-hidden">

                                    <div className="p-5 border-b bg-slate-50">

                                        <h3 className="text-2xl font-bold">
                                            Complete Sales Distribution
                                        </h3>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 p-5">

                                        {
                                            selectedSale.ledgerEntries
                                                ?.filter((entry: any) => {

                                                    const hiddenColumns = [

                                                        "Date",
                                                        "Particulars",
                                                        "Buyer",
                                                        "Voucher Type",
                                                        "Voucher No.",
                                                        "GSTIN/UIN",
                                                        "Narration",
                                                        "Gross Total",

                                                    ];

                                                    return !hiddenColumns.includes(
                                                        entry.ledger
                                                    );
                                                })
                                                .map(
                                                    (
                                                        entry: any,
                                                        index: number
                                                    ) => {

                                                        const amount =
                                                            Number(
                                                                String(
                                                                    entry.amount ||
                                                                    0
                                                                ).replace(
                                                                    /,/g,
                                                                    ""
                                                                )
                                                            ) || 0;

                                                        return (

                                                            <div
                                                                key={
                                                                    index
                                                                }
                                                                className={`border rounded-2xl p-4 min-h-[140px]
                                                        ${amount > 0
                                                                        ? "bg-blue-50 border-blue-200"
                                                                        : "bg-slate-50 border-slate-200"
                                                                    }`}
                                                            >

                                                                <p className="text-sm text-slate-500 leading-6 min-h-[60px]">
                                                                    {
                                                                        entry.ledger
                                                                    }
                                                                </p>

                                                                <div className="mt-5">

                                                                    {String(
                                                                        entry.amount
                                                                    ).trim() !==
                                                                        "" ? (

                                                                        <p className="text-2xl font-bold text-blue-700 break-all">

                                                                            ₹
                                                                            {amount.toLocaleString(
                                                                                "en-IN"
                                                                            )}
                                                                        </p>

                                                                    ) : (

                                                                        <p className="text-lg text-slate-300">
                                                                            No Entry
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    }
                                                )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
        </div>
    );
}