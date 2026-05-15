"use client";

import { useEffect, useMemo, useState } from "react";

import FinanceSidebar from "@/components/finance/FinanceSidebar";

import KpiCard from "@/components/finance/KpiCard";
import ReceiptAnalytics from "@/components/finance/ReceiptAnalytics";

export default function ReceiptPage() {

    const [receipts, setReceipts] =
        useState<any[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [search, setSearch] =
        useState("");

    const [page, setPage] =
        useState(1);

    const [selectedReceipt, setSelectedReceipt] =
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

            const json = await res.json();

            if (json.success) {

                setReceipts(
                    json.receipts || []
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
        const searchValue = search
            .toLowerCase()
            .replace(/\s+/g, "")
            .trim();

        if (!searchValue) {
            return receipts;
        }

        return receipts.filter((item) => {
            const mainText = [
                item.date,
                item.party,
                item.voucherType,
                item.voucherNo,
                item.narration,
                item.amount,
            ]
                .map((v) =>
                    String(v || "")
                        .toLowerCase()
                        .replace(/\s+/g, "")
                        .trim()
                )
                .join("");

            const activeLedgerText =
                item.ledgerEntries
                    ?.filter((ledger: any) => {
                        const rawAmount = ledger.amount;

                        return (
                            rawAmount !== "" &&
                            rawAmount !== null &&
                            rawAmount !== undefined &&
                            Number(String(rawAmount).replace(/,/g, "")) > 0
                        );
                    })
                    .map((ledger: any) => {
                        return `
                        ${ledger.ledger || ""}
                        ${ledger.amount || ""}
                    `;
                    })
                    .join(" ")
                    .toLowerCase()
                    .replace(/\s+/g, "") || "";

            return (
                mainText.includes(searchValue) ||
                activeLedgerText.includes(searchValue)
            );
        });
    }, [receipts, search]);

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

    const PARTY_COLUMNS = [
        "SKILLEXPRESS LEARNING SOLUTIONS",
        "Capt. Sunpreet Singh Negi",
        "Smt. Mandeep Negi",
    ];
    /* ================= KPI ================= */

    const stats = useMemo(() => {

        /* ================= BASIC KPI ================= */

        const totalCollection =
            filtered.reduce(
                (sum, item) =>
                    sum +
                    Number(item.amount || 0),
                0
            );

        const highestReceipt =
            Math.max(
                ...filtered.map((i) =>
                    Number(i.amount || 0)
                ),
                0
            );

        const averageReceipt =
            filtered.length > 0
                ? totalCollection /
                filtered.length
                : 0;

        const uniqueParties =
            new Set(
                filtered.map(
                    (i) => i.party
                )
            ).size;

        /* ================= LEDGER TOTALS ================= */

        let bankCollection = 0;

        let emdCollection = 0;

        let sdBgCollection = 0;

        let expenseCollection = 0;

        let vendorPayments = 0;

        let activeLedgerEntries = 0;

        const ledgerTotals: any = {};

        filtered.forEach((receipt) => {

            receipt.ledgerEntries?.forEach(
                (ledger: any) => {

                    const ledgerName =
                        String(
                            ledger.ledger || ""
                        ).trim();

                    const amount =
                        Number(
                            String(
                                ledger.amount || 0
                            ).replace(/,/g, "")
                        ) || 0;

                    /* TRACK ACTIVE ENTRIES */

                    if (amount > 0) {

                        activeLedgerEntries++;

                        /* BANK */

                        if (
                            BANK_COLUMNS.includes(
                                ledgerName
                            )
                        ) {

                            bankCollection += amount;
                        }

                        /* EMD */

                        if (
                            EMD_COLUMNS.includes(
                                ledgerName
                            )
                        ) {

                            emdCollection += amount;
                        }

                        /* SD + BG */

                        if (
                            SD_BG_COLUMNS.includes(
                                ledgerName
                            )
                        ) {

                            sdBgCollection += amount;
                        }

                        /* EXPENSE */

                        if (
                            EXPENSE_COLUMNS.includes(
                                ledgerName
                            )
                        ) {

                            expenseCollection += amount;
                        }

                        /* PARTY / VENDOR */

                        if (
                            PARTY_COLUMNS.includes(
                                ledgerName
                            )
                        ) {

                            vendorPayments += amount;
                        }

                        /* TOP LEDGER */

                        if (
                            !ledgerTotals[
                            ledgerName
                            ]
                        ) {

                            ledgerTotals[
                                ledgerName
                            ] = 0;
                        }

                        ledgerTotals[
                            ledgerName
                        ] += amount;
                    }
                }
            );
        });

        /* ================= TOP LEDGER ================= */

        let topLedger = "";

        let topLedgerAmount = 0;

        Object.entries(
            ledgerTotals
        ).forEach(
            ([ledger, amount]: any) => {

                if (
                    amount >
                    topLedgerAmount
                ) {

                    topLedger =
                        ledger;

                    topLedgerAmount =
                        amount;
                }
            }
        );

        return {

            /* BASIC */

            totalCollection,

            totalEntries:
                filtered.length,

            highestReceipt,

            averageReceipt,

            uniqueParties,

            activeLedgerEntries,

            /* FINANCE */

            bankCollection,

            emdCollection,

            sdBgCollection,

            expenseCollection,

            vendorPayments,

            /* TOP */

            topLedger,

            topLedgerAmount,
        };

    }, [filtered]);

    /* ================= PAGINATION ================= */

    const totalPages = Math.max(
        1,
        Math.ceil(
            filtered.length /
            rowsPerPage
        )
    );

    const paginated = useMemo(() => {

        return filtered.slice(
            (page - 1) * rowsPerPage,
            page * rowsPerPage
        );

    }, [filtered, page]);

    /* ================= LOADING ================= */

    if (loading) {

        return (
            <div className="p-10">
                Loading Receipts...
            </div>
        );
    }

    return (

        <div className="flex bg-slate-100 min-h-screen">

            {/* SIDEBAR */}

            <FinanceSidebar />

            {/* CONTENT */}

            <div className="ml-[260px] flex-1">



                <div className="p-8">

                    <div className="bg-white rounded-3xl border shadow-sm p-8">

                        {/* ================= HEADER ================= */}

                        <div className="flex items-center justify-between mb-8">

                            <div>

                                <h1 className="text-4xl font-bold">
                                    Receipt Register
                                </h1>

                                <p className="text-slate-500 mt-2">
                                    Collection and payment receipts
                                </p>
                            </div>
                        </div>

                        {/* ================= KPI ================= */}

                        {/* ================= KPI ROW 1 ================= */}

                        <div className="grid grid-cols-5 gap-5 mb-5">

                            <KpiCard
                                title="Total Collection"
                                value={`₹${stats.totalCollection.toLocaleString(
                                    "en-IN",
                                    {
                                        maximumFractionDigits: 2,
                                    }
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
                                title="Highest Receipt"
                                value={`₹${stats.highestReceipt.toLocaleString(
                                    "en-IN",
                                    {
                                        maximumFractionDigits: 2,
                                    }
                                )}`}
                                color="bg-purple-500"
                            />

                            <KpiCard
                                title="Average Receipt"
                                value={`₹${Math.round(
                                    stats.averageReceipt
                                ).toLocaleString(
                                    "en-IN"
                                )}`}
                                color="bg-orange-500"
                            />

                            <KpiCard
                                title="Unique Parties"
                                value={
                                    stats.uniqueParties
                                }
                                color="bg-red-500"
                            />
                        </div>

                        {/* ================= KPI ROW 2 ================= */}

                        <div className="grid grid-cols-5 gap-5 mb-5">

                            <KpiCard
                                title="Bank Collection"
                                value={`₹${stats.bankCollection.toLocaleString(
                                    "en-IN",
                                    {
                                        maximumFractionDigits: 2,
                                    }
                                )}`}
                                color="bg-cyan-500"
                            />

                            <KpiCard
                                title="EMD Collection"
                                value={`₹${stats.emdCollection.toLocaleString(
                                    "en-IN",
                                    {
                                        maximumFractionDigits: 2,
                                    }
                                )}`}
                                color="bg-pink-500"
                            />

                            <KpiCard
                                title="SD / BG Exposure"
                                value={`₹${stats.sdBgCollection.toLocaleString(
                                    "en-IN",
                                    {
                                        maximumFractionDigits: 2,
                                    }
                                )}`}
                                color="bg-indigo-500"
                            />

                            <KpiCard
                                title="Expense Allocation"
                                value={`₹${stats.expenseCollection.toLocaleString(
                                    "en-IN",
                                    {
                                        maximumFractionDigits: 2,
                                    }
                                )}`}
                                color="bg-yellow-500"
                            />

                            <KpiCard
                                title="Vendor Payments"
                                value={`₹${stats.vendorPayments.toLocaleString(
                                    "en-IN",
                                    {
                                        maximumFractionDigits: 2,
                                    }
                                )}`}
                                color="bg-emerald-500"
                            />
                        </div>

                        {/* ================= KPI ROW 3 ================= */}

                        <div className="grid grid-cols-3 gap-5 mb-8">

                            <KpiCard
                                title="Active Ledger Entries"
                                value={
                                    stats.activeLedgerEntries
                                }
                                color="bg-slate-500"
                            />

                            <KpiCard
                                title="Top Ledger"
                                value={
                                    stats.topLedger ||
                                    "N/A"
                                }
                                color="bg-violet-500"
                            />

                            <KpiCard
                                title="Top Ledger Amount"
                                value={`₹${stats.topLedgerAmount.toLocaleString(
                                    "en-IN",
                                    {
                                        maximumFractionDigits: 2,
                                    }
                                )}`}
                                color="bg-teal-500"
                            />
                        </div>

                        {/* SALES ANALYTICS */}

                        <div className="mb-10">

                            <ReceiptAnalytics
                                receipts={receipts}
                            />

                        </div>

                        {/* ================= SEARCH ================= */}

                        <div className="flex items-center gap-4 mb-8">

                            <input
                                type="text"
                                placeholder="Search Receipt..."
                                value={search}
                                onChange={(e) => {

                                    const value =
                                        e.target.value;

                                    setSearch(value);

                                    setPage(1);
                                }}
                                className="w-[320px] border rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* ================= TABLE ================= */}

                        <div className="rounded-2xl border overflow-hidden">

                            <table className="w-full table-fixed">

                                <thead className="bg-slate-50">

                                    <tr>

                                        <th className="w-[70px] p-4 text-left">
                                            Sr
                                        </th>

                                        <th className="w-[140px] p-4 text-left">
                                            Date
                                        </th>

                                        <th className="p-4 text-left">
                                            Party
                                        </th>

                                        <th className="w-[140px] p-4 text-left">
                                            Voucher No
                                        </th>

                                        <th className="w-[160px] p-4 text-left">
                                            Voucher Type
                                        </th>

                                        <th className="w-[180px] p-4 text-right">
                                            Gross Total
                                        </th>

                                        <th className="w-[120px] p-4 text-center">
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
                                                key={index}
                                                className="border-t hover:bg-slate-50"
                                            >

                                                <td className="p-4">
                                                    {(page - 1) *
                                                        rowsPerPage +
                                                        index +
                                                        1}
                                                </td>

                                                <td className="p-4 whitespace-nowrap">
                                                    {item.date}
                                                </td>

                                                <td className="p-4 font-medium truncate">
                                                    {item.party}
                                                </td>

                                                <td className="p-4 whitespace-nowrap font-medium">
                                                    {item.voucherNo}
                                                </td>

                                                <td className="p-4 whitespace-nowrap">
                                                    {item.voucherType}
                                                </td>

                                                <td className="p-4 text-right font-bold text-green-600 whitespace-nowrap">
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

                                                            setSelectedReceipt(
                                                                item
                                                            );

                                                            setOpenModal(
                                                                true
                                                            );
                                                        }}
                                                        className="px-4 py-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 font-medium"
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

                        {/* ================= PAGINATION ================= */}

                        <div className="flex items-center justify-between mt-6">

                            <p className="text-slate-500">

                                Showing{" "}
                                {paginated.length} of{" "}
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

            {/* ================= MODAL ================= */}

            {openModal &&
                selectedReceipt && (

                    <div className="fixed inset-0 bg-black/40 z-50 overflow-auto py-10 px-4">

                        <div className="bg-white rounded-3xl w-full max-w-7xl mx-auto shadow-2xl overflow-hidden">

                            {/* HEADER */}

                            <div className="flex items-center justify-between border-b px-8 py-5">

                                <div>

                                    <h2 className="text-3xl font-bold">
                                        Receipt Details
                                    </h2>

                                    <p className="text-slate-500 mt-1">
                                        Complete transaction information
                                    </p>
                                </div>

                                <button
                                    onClick={() =>
                                        setOpenModal(
                                            false
                                        )
                                    }
                                    className="text-3xl text-slate-500 hover:text-black"
                                >
                                    ×
                                </button>
                            </div>

                            {/* BODY */}

                            <div className="p-8 max-h-[80vh] overflow-auto">

                                {/* MAIN TABLE */}

                                <div className="rounded-2xl border overflow-hidden mb-8">

                                    <table className="w-full">

                                        <thead className="bg-slate-50">

                                            <tr>

                                                <th className="p-4 text-left">
                                                    Date
                                                </th>

                                                <th className="p-4 text-left">
                                                    Party
                                                </th>

                                                <th className="p-4 text-left">
                                                    Voucher Type
                                                </th>

                                                <th className="p-4 text-left">
                                                    Voucher No.
                                                </th>

                                                <th className="p-4 text-right">
                                                    Gross Total
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody>

                                            <tr className="border-t">

                                                <td className="p-4">
                                                    {selectedReceipt.date}
                                                </td>

                                                <td className="p-4 font-medium">
                                                    {selectedReceipt.party}
                                                </td>

                                                <td className="p-4">
                                                    {selectedReceipt.voucherType}
                                                </td>

                                                <td className="p-4">
                                                    {selectedReceipt.voucherNo}
                                                </td>

                                                <td className="p-4 text-right font-bold text-green-600">
                                                    ₹
                                                    {Number(
                                                        selectedReceipt.amount
                                                    ).toLocaleString(
                                                        "en-IN"
                                                    )}
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>

                                {/* NARRATION */}

                                <div className="border rounded-2xl p-5 mb-8 bg-slate-50">

                                    <p className="text-sm text-slate-500 mb-2">
                                        Narration
                                    </p>

                                    <p className="leading-7 break-words">
                                        {
                                            selectedReceipt.narration
                                        }
                                    </p>
                                </div>

                                {/* COMPLETE LEDGER DISTRIBUTION */}

                                <div className="border rounded-2xl overflow-hidden">

                                    <div className="px-5 py-4 border-b bg-slate-50">

                                        <h3 className="text-2xl font-bold">
                                            Complete Ledger Distribution
                                        </h3>

                                        <p className="text-slate-500 text-sm mt-1">
                                            Full accounting allocation from Excel register
                                        </p>
                                    </div>

                                    {/* ALL LEDGER CARDS */}

                                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 p-5">

                                        {selectedReceipt.ledgerEntries?.map(
                                            (
                                                entry: any,
                                                index: number
                                            ) => {

                                                const rawAmount =
                                                    entry.amount;

                                                const amount =
                                                    rawAmount === "" ||
                                                        rawAmount === undefined ||
                                                        rawAmount === null
                                                        ? 0
                                                        : Number(
                                                            String(rawAmount)
                                                                .replace(/,/g, "")
                                                        );

                                                return (

                                                    <div
                                                        key={index}
                                                        className={`border rounded-2xl p-4 min-h-[130px] transition
                                                        ${amount > 0
                                                                ? "bg-blue-50 border-blue-200"
                                                                : "bg-slate-50 border-slate-200"
                                                            }`}
                                                    >

                                                        {/* LEDGER NAME */}

                                                        <p className="text-sm text-slate-500 leading-5 min-h-[45px]">

                                                            {entry.ledger}
                                                        </p>

                                                        {/* VALUE */}

                                                        <div className="mt-5">

                                                            {String(rawAmount).trim() !== "" ? (

                                                                <p className="text-2xl font-bold text-blue-700 break-all">

                                                                    ₹
                                                                    {Number(amount).toLocaleString(
                                                                        "en-IN",
                                                                        {
                                                                            minimumFractionDigits: 0,
                                                                            maximumFractionDigits: 2,
                                                                        }
                                                                    )}
                                                                </p>

                                                            ) : (

                                                                <p className="text-lg text-slate-300 font-medium">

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

                            {/* FOOTER */}

                            <div className="border-t px-8 py-5 flex justify-end gap-3">

                                <button className="px-5 py-3 rounded-2xl border">
                                    Print
                                </button>

                                <button
                                    onClick={() =>
                                        setOpenModal(false)
                                    }
                                    className="px-5 py-3 rounded-2xl bg-blue-600 text-white"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
        </div>
    );
}