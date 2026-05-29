import { NextResponse } from "next/server";

export async function GET() {
    try {
        const scriptUrl = process.env.GOOGLE_CATEGORY3_SCRIPT_URL;
        const secret = process.env.GOOGLE_CATEGORY3_SECRET;

        if (!scriptUrl || !secret) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Google Apps Script URL or secret missing",
                },
                { status: 500 }
            );
        }

        const url = `${scriptUrl}?secret=${encodeURIComponent(secret)}`;

        const response = await fetch(url, {
            cache: "no-store",
        });

        const data = await response.json();

        if (!data.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: data.message || "Failed to fetch Category 3 Collections",
                },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            rows: data.rows || [],
            totalRows: data.totalRows || 0,
            updatedAt: data.updatedAt || null,
        });
    } catch (error) {
        console.error("Category 3 Collections API Error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to load Category 3 Collections",
            },
            { status: 500 }
        );
    }
}