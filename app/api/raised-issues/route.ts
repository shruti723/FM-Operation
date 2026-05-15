import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { FmIssueStatus } from "@prisma/client";

function generateIssueNumber() {
    return `FM-ISS-${Date.now()}`;
}

function getStatus(data: any): FmIssueStatus {
    if (data.issueResolved === true) return "RESOLVED";
    if (data.conveyedToHeadOffice === true) return "HEAD_OFFICE_NOTIFIED";
    if (data.conveyedToSupervisor === true) return "SUPERVISOR_NOTIFIED";
    return "PENDING";
}

/* ========================= GET ========================= */

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);

        const search = searchParams.get("search") || "";
        const status = searchParams.get("status") || "ALL";
        const siteName = searchParams.get("siteName") || "ALL";
        const createdById =
            searchParams.get("createdById") || "";
        const presentState = searchParams.get("presentState") || "ALL";
        const pending3Days =
            searchParams.get("pending3Days") || "NO";
        const issues = await prisma.fmRaisedIssue.findMany({
            where: {
                ...(createdById
                    ? {
                        createdById,
                    }
                    : {}),
                ...(search
                    ? {
                        OR: [
                            {
                                observedIssue: {
                                    contains: search,
                                    mode: "insensitive",
                                },
                            },

                            {
                                issueNumber: {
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
                        currentStatus: status as FmIssueStatus,
                    }
                    : {}),

                ...(siteName !== "ALL"
                    ? {
                        siteName,
                    }
                    : {}),

                ...(presentState !== "ALL"
                    ? {
                        presentState,
                    }
                    : {}),

                ...(pending3Days === "YES"
                    ? {
                        createdAt: {
                            lte: new Date(
                                Date.now() - 3 * 24 * 60 * 60 * 1000
                            ),
                        },

                        issueResolved: false,
                    }
                    : {}),
            },

            include: {

                createdBy: {
                    select: {
                        id: true,
                        name: true,
                        role: true,
                    },
                },
            },

            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json({
            success: true,
            issues,
        });
    } catch (error) {
        console.error("FM raised issues GET error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch raised issues",
            },
            { status: 500 }
        );
    }
}

/* ========================= POST ========================= */

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        const {
            siteName,
            observedIssue,
            presentState,
            conveyedToSupervisor,
            supervisorAction,
            supervisorCutoffDate,
            conveyedToHeadOffice,
            headOfficeAction,
            headOfficeCutoffDate,
            issueResolved,
            resolutionRemark,
            createdById,
        } = body;

        if (!siteName || !observedIssue || !createdById) {
            return NextResponse.json(
                {
                    success: false,
                    message:
                        "Site, issue observation and user are required",
                },
                { status: 400 }
            );
        }

        const currentStatus = getStatus({
            conveyedToSupervisor,
            conveyedToHeadOffice,
            issueResolved,
        });


        // ✅ create issue
        const issue = await prisma.fmRaisedIssue.create({
            data: {
                issueNumber: generateIssueNumber(),

                siteName,

                observedIssue,

                presentState,

                conveyedToSupervisor:
                    conveyedToSupervisor === true,

                supervisorAction:
                    supervisorAction || null,

                supervisorCutoffDate:
                    supervisorCutoffDate
                        ? new Date(supervisorCutoffDate)
                        : null,

                conveyedToHeadOffice:
                    conveyedToHeadOffice === true,

                headOfficeAction:
                    headOfficeAction || null,

                headOfficeCutoffDate:
                    headOfficeCutoffDate
                        ? new Date(headOfficeCutoffDate)
                        : null,

                issueResolved:
                    issueResolved === true,

                resolutionRemark:
                    resolutionRemark || null,

                resolutionDate:
                    issueResolved ? new Date() : null,

                currentStatus,

                createdById,

                histories: {
                    create: {

                        actionType: "ISSUE_CREATED",

                        actionRemark: `
Site: ${siteName}
Issue: ${observedIssue}
Conveyed To Supervisor: ${conveyedToSupervisor ? "YES" : "NO"
                            }
Conveyed To HO Manager: ${conveyedToHeadOffice ? "YES" : "NO"
                            }
Issue Resolved: ${issueResolved ? "YES" : "NO"
                            }
        `.trim(),

                        actionById: createdById,
                    },
                },
            },

            include: {
                createdBy: true,
                histories: true,
            },
        });

        return NextResponse.json({
            success: true,
            issue,
        });
    } catch (error) {
        console.error("FM raised issues POST error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Failed to create issue",
            },
            { status: 500 }
        );
    }
}