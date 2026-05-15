import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { FmIssueStatus } from "@prisma/client";

export async function GET(req: NextRequest) {

    try {

        const { searchParams } = new URL(req.url);

        const search =
            searchParams.get("search") || "";

        const status =
            searchParams.get("status") || "ALL";

        const siteName =
            searchParams.get("siteName") || "ALL";

        const supervisorId =
            searchParams.get("supervisorId") || "ALL";

        const pending3Days =
            searchParams.get("pending3Days") || "NO";

        const whereClause: any = {

            isDeleted: false,

            ...(search
                ? {
                    OR: [
                        {
                            issueNumber: {
                                contains: search,
                                mode: "insensitive",
                            },
                        },

                        {
                            observedIssue: {
                                contains: search,
                                mode: "insensitive",
                            },
                        },

                        {
                            siteName: {
                                contains: search,
                                mode: "insensitive",
                            },
                        },
                    ],
                }
                : {}),

            ...(status !== "ALL"
                ? {
                    currentStatus:
                        status as FmIssueStatus,
                }
                : {}),

            ...(siteName !== "ALL"
                ? {
                    siteName,
                }
                : {}),

            ...(supervisorId !== "ALL"
                ? {
                    createdById: supervisorId,
                }
                : {}),

            ...(pending3Days === "YES"
                ? {
                    createdAt: {
                        lte: new Date(
                            Date.now() -
                            3 * 24 * 60 * 60 * 1000
                        ),
                    },

                    issueResolved: false,
                }
                : {}),
        };

        const issues =
            await prisma.fmRaisedIssue.findMany({

                where: whereClause,

                include: {

                    createdBy: {
                        select: {
                            id: true,
                            name: true,
                            role: true,
                        },
                    },

                    histories: {
                        orderBy: {
                            createdAt: "desc",
                        },

                        include: {
                            actionBy: {
                                select: {
                                    id: true,
                                    name: true,
                                    role: true,
                                },
                            },
                        },
                    },

                    images: true,
                },

                orderBy: {
                    createdAt: "desc",
                },
            });

        /* ================= METRICS ================= */

        const totalIssues =
            issues.length;

        const pendingIssues =
            issues.filter(
                (x) =>
                    x.currentStatus === "PENDING"
            ).length;

        const supervisorNotified =
            issues.filter(
                (x) =>
                    x.currentStatus ===
                    "SUPERVISOR_NOTIFIED"
            ).length;

        const hoNotified =
            issues.filter(
                (x) =>
                    x.currentStatus ===
                    "HEAD_OFFICE_NOTIFIED"
            ).length;

        const resolvedIssues =
            issues.filter(
                (x) =>
                    x.currentStatus ===
                    "RESOLVED"
            ).length;

        const pending3DaysCount =
            issues.filter((x) => {

                const diff =
                    Math.floor(
                        (Date.now() -
                            new Date(
                                x.createdAt
                            ).getTime()) /
                        (1000 *
                            60 *
                            60 *
                            24)
                    );

                return (
                    diff > 3 &&
                    !x.issueResolved
                );
            }).length;

        return NextResponse.json({
            success: true,

            issues,

            metrics: {
                totalIssues,
                pendingIssues,
                supervisorNotified,
                hoNotified,
                resolvedIssues,
                pending3DaysCount,
            },
        });

    } catch (error) {

        console.error(
            "Admin FM issue fetch error:",
            error
        );

        return NextResponse.json(
            {
                success: false,
                message:
                    "Failed to fetch issues",
            },
            { status: 500 }
        );
    }
}