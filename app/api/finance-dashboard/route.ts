import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import path from "path";
import fs from "fs";

export async function GET() {
    try {
        const filePath = path.join(
            process.cwd(),
            "public",
            "excel",
            "DayBook.xlsx"
        );

        const file = fs.readFileSync(filePath);

        const workbook = XLSX.read(file, {
            type: "buffer",
        });

        /* ================= SALES REGISTER ================= */

        const salesSheet =
            workbook.Sheets["Sales Register"];

        const salesRaw: any[] =
            XLSX.utils.sheet_to_json(
                salesSheet,
                {
                    range: 6,
                    defval: "",
                }
            );

        const salesFixedColumns = [
            "Date",
            "Particulars",
            "Buyer",
            "Voucher Type",
            "Voucher No.",
            "GSTIN/UIN",
            "Narration",
            "Gross Total",
        ];

        const sales = salesRaw
            .filter(
                (row: any) =>
                    row["Voucher No."] !==
                    undefined
            )
            .map((row: any) => {

                /* ALL DYNAMIC TAX / SALES HEADS */

                const ledgerEntries =
                    Object.keys(row).map(
                        (key) => ({
                            ledger: key,
                            amount: row[key],
                        })
                    );

                return {

                    /* MAIN FIELDS */

                    date:
                        excelDateToJSDate(
                            row["Date"]
                        ),

                    particulars:
                        row["Particulars"] ||
                        "",

                    buyer:
                        row["Buyer"] || "",

                    voucherType:
                        row["Voucher Type"] ||
                        "",

                    voucherNo:
                        row["Voucher No."] ||
                        "",

                    gstin:
                        row["GSTIN/UIN"] ||
                        "",

                    narration:
                        row["Narration"] ||
                        "",

                    amount:
                        parseFloat(
                            String(
                                row["Gross Total"] ||
                                0
                            )
                                .replace(/,/g, "")
                                .trim()
                        ) || 0,

                    /* COMPLETE RAW ROW */

                    rawData: row,

                    /* COMPLETE COLUMN DATA */

                    ledgerEntries,
                };
            });


        /* ================= RECEIPT ================= */

        const receiptSheet =
            workbook.Sheets["Receipt Register"];

        const receiptRaw: any[] =
            XLSX.utils.sheet_to_json(receiptSheet, {
                range: 6,
                defval: "",
            });

        /* ================= DATE FORMAT ================= */

        function excelDateToJSDate(serial: any) {

            if (!serial) return "";

            /* already formatted */

            if (typeof serial === "string") {
                return serial;
            }

            const utc_days =
                Math.floor(serial - 25569);

            const utc_value =
                utc_days * 86400;

            const date_info =
                new Date(utc_value * 1000);

            return date_info.toLocaleDateString(
                "en-GB",
                {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                }
            );
        }

        /* ================= FIXED MAIN COLUMNS ================= */

        const fixedColumns = [

            "Date",
            "Party",
            "Voucher Type",
            "Voucher No.",
            "Narration",
            "Gross Total",
        ];

        /* ================= ALL EXCEL LEDGER COLUMNS ================= */

        const allLedgerColumns = [

            "ICICI Drop Line [004105019017]",
            "KMBL CC [9211818091]",
            "MPIDC RO INDORE HK EMD",
            "Commissioner Nagar Nigam Jaipur Heritage Sd",
            "Trashonomy Delhi MRF EMD",
            "SALARY PAYBLE",
            "OFFICE EXP",
            "Vijayawada Geostat EMD",
            "SKILLEXPRESS LEARNING SOLUTIONS",
            "SWACCHA ANDHRA CORPORATION SBM BG",
            "Waste Management Kota EMD",
            "ICICI BANK PUNE (004105022313)",
            "Capt. Sunpreet Singh Negi",
            "Smt. Mandeep Negi",
            "Lucknow Municipal Corporation EMD",
            "Mathura Vrindavan Emd",
            "Commissioner, Municipal Corporation Udaipur EMD",
        ];

        /* ================= RECEIPT DATA ================= */

        const receipts = receiptRaw
            .filter(
                (row: any) =>
                    row["Voucher No."] !== undefined
            )
            .map((row: any) => {

                /* ================= KEEP ALL LEDGER HEADS ================= */

                const ledgerEntries =
                    allLedgerColumns.map(
                        (ledger) => ({

                            ledger,

                            amount:
                                row[ledger] !== undefined
                                    ? row[ledger]
                                    : "",
                        })
                    );

                return {

                    /* ================= MAIN FIELDS ================= */

                    date:
                        excelDateToJSDate(
                            row["Date"]
                        ),

                    party:
                        row["Party"] || "",

                    voucherType:
                        row["Voucher Type"] || "",

                    voucherNo:
                        row["Voucher No."] || "",

                    narration:
                        row["Narration"] || "",

                    amount:
                        parseFloat(
                            String(
                                row["Gross Total"] || 0
                            )
                                .replace(/,/g, "")
                                .trim()
                        ) || 0,

                    /* ================= FULL EXCEL ROW ================= */

                    rawData: row,

                    /* ================= LEDGER DISTRIBUTION ================= */

                    ledgerEntries,
                };
            });
        /* ================= SD ================= */

        const sdSheet = workbook.Sheets["SD"];

        /*
        MANUAL RANGE PARSE
        Because merged headers break sheet_to_json
        */

        const sdData: any[] = [];

        for (let i = 13; i <= 200; i++) {

            const particulars =
                sdSheet[`A${i}`]?.v || "";

            const openingBalance =
                sdSheet[`B${i}`]?.v || 0;

            const debit =
                sdSheet[`C${i}`]?.v || 0;

            const credit =
                sdSheet[`D${i}`]?.v || 0;

            const closingBalance =
                sdSheet[`E${i}`]?.v || 0;

            if (
                particulars &&
                String(particulars).trim() !== ""
            ) {
                sdData.push({
                    particulars: String(particulars),

                    openingBalance:
                        Number(openingBalance) || 0,

                    debit:
                        Number(debit) || 0,

                    credit:
                        Number(credit) || 0,

                    closingBalance:
                        Number(closingBalance) || 0,

                    status:
                        Number(closingBalance) > 0
                            ? "Active"
                            : "Closed",
                });
            }
        }

        const sd = sdData;

        /* ================= EMD ================= */

        const emdSheet = workbook.Sheets["emd"];

        /*
        A = Particulars
        B = Opening Balance
        C = Debit
        D = Credit
        E = Closing Balance
        */

        const emdRaw: any[] = XLSX.utils.sheet_to_json(emdSheet, {
            range: 12,
            header: ["A", "B", "C", "D", "E"],
        });

        const parseAmount = (value: any) => {
            return (
                parseFloat(
                    String(value || 0)
                        .replace(/,/g, "")
                        .trim()
                ) || 0
            );
        };

        const emd = emdRaw
            .filter((row: any) => row.A)
            .map((row: any) => ({
                particulars: row.A || "",

                openingBalance: parseAmount(row.B),

                debit: parseAmount(row.C),

                credit: parseAmount(row.D),

                closingBalance: parseAmount(row.E),

                status:
                    parseAmount(row.E) > 0
                        ? "Active"
                        : "Closed",
            }));

        /* ================= SUMMARY ================= */

        const totalSales = sales.reduce(
            (sum, item) => sum + item.amount,
            0
        );

        const totalReceipt = receipts.reduce(
            (sum, item) => sum + item.amount,
            0
        );

        const outstanding =
            totalSales - totalReceipt;

        return NextResponse.json({
            success: true,

            sales,
            receipts,
            sd,
            emd,

            summary: {
                totalSales,
                totalReceipt,
                outstanding,
                sdCount: sd.length,
                emdCount: emd.length,
            },
        });
    } catch (error) {
        console.error("Finance Dashboard Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to read excel",
            },
            { status: 500 }
        );
    }
}