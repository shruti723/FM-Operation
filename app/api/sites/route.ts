import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
    try {
        const sites = await prisma.fmSite.findMany({
            orderBy: {
                siteName: "asc",
            },
            select: {
                id: true,
                siteName: true,
            },
        });

        return NextResponse.json({
            success: true,
            sites,
        });
    } catch (error) {
        console.error(error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch sites",
            },
            { status: 500 }
        );
    }
}