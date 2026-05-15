import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/db"
import { FmIssueStatus } from "@prisma/client"

function getStatus(data: any): FmIssueStatus {

    const resolved =
        data.issueResolved === true ||
        data.issueResolved === "YES"

    const ho =
        data.conveyedToHeadOffice === true ||
        data.conveyedToHeadOffice === "YES"

    const supervisor =
        data.conveyedToSupervisor === true ||
        data.conveyedToSupervisor === "YES"

    if (resolved) {
        return "RESOLVED"
    }

    if (ho) {
        return "HEAD_OFFICE_NOTIFIED"
    }

    if (supervisor) {
        return "SUPERVISOR_NOTIFIED"
    }

    return "PENDING"
}

/* ========================= GET SINGLE ISSUE ========================= */

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {

    try {

        const issue =
            await prisma.fmRaisedIssue.findUnique({

                where: {
                    id: params.id,
                },

                include: {



                    createdBy: {
                        select: {
                            id: true,
                            name: true,
                            role: true,
                        },
                    },

                    images: true,

                    histories: {
                        orderBy: {
                            createdAt: "desc",
                        },

                        include: {
                            actionBy: {
                                select: {
                                    id: true,
                                    name: true,
                                },
                            },
                        },
                    },
                },
            })

        return NextResponse.json({
            success: true,
            issue,
        })

    } catch (error) {

        console.error(
            "Issue fetch error:",
            error
        )

        return NextResponse.json(
            {
                success: false,
                message: "Failed to fetch issue",
            },
            { status: 500 }
        )
    }
}

/* ========================= UPDATE ISSUE ========================= */

export async function PUT(
    req: NextRequest,
    { params }: { params: { id: string } }
) {

    try {

        const body = await req.json()

        const currentStatus = getStatus(body)
        const updateData: any = {

            conveyedToSupervisor:
                body.conveyedToSupervisor === "YES" ||
                body.conveyedToSupervisor === true,

            supervisorAction:
                body.supervisorAction || null,

            supervisorCutoffDate:
                body.supervisorCutoffDate
                    ? new Date(body.supervisorCutoffDate)
                    : null,

            conveyedToHeadOffice:
                body.conveyedToHeadOffice === "YES" ||
                body.conveyedToHeadOffice === true,

            headOfficeAction:
                body.headOfficeAction || null,

            headOfficeCutoffDate:
                body.headOfficeCutoffDate
                    ? new Date(body.headOfficeCutoffDate)
                    : null,

            issueResolved:
                body.issueResolved === "YES" ||
                body.issueResolved === true,

            resolutionRemark:
                body.resolutionRemark || null,

            observedIssue:
                body.observedIssue || null,

            resolutionDate:
                body.issueResolved === "YES" ||
                    body.issueResolved === true
                    ? new Date()
                    : null,

            currentStatus,
        }

        const changes: string[] = []

        if (body.conveyedToSupervisor !== undefined) {

            changes.push(
                `Conveyed To Supervisor: ${body.conveyedToSupervisor === true ||
                    body.conveyedToSupervisor === "YES"
                    ? "YES"
                    : "NO"
                }`
            )
        }

        if (body.supervisorAction) {

            changes.push(
                `Supervisor Action: ${body.supervisorAction}`
            )
        }

        if (body.supervisorCutoffDate) {

            changes.push(
                `Supervisor Cutoff Date: ${body.supervisorCutoffDate}`
            )
        }

        if (body.conveyedToHeadOffice !== undefined) {

            changes.push(
                `Conveyed To HO Manager: ${body.conveyedToHeadOffice === true ||
                    body.conveyedToHeadOffice === "YES"
                    ? "YES"
                    : "NO"
                }`
            )
        }

        if (body.headOfficeAction) {

            changes.push(
                `HO Action: ${body.headOfficeAction}`
            )
        }

        if (body.headOfficeCutoffDate) {

            changes.push(
                `HO Cutoff Date: ${body.headOfficeCutoffDate}`
            )
        }

        if (body.issueResolved !== undefined) {

            changes.push(
                `Issue Resolved: ${body.issueResolved === true ||
                    body.issueResolved === "YES"
                    ? "YES"
                    : "NO"
                }`
            )
        }

        if (body.resolutionRemark) {

            changes.push(
                `Resolution Remark: ${body.resolutionRemark}`
            )
        }

        if (body.observedIssue) {

            changes.push(
                `Observed Issue Updated`
            )
        }

        if (body.updatedById) {

            updateData.histories = {

                create: {

                    actionType: "ISSUE_UPDATED",

                    actionRemark:
                        changes.join(" | "),

                    actionById:
                        body.updatedById,
                },
            }
        }

        const issue =
            await prisma.fmRaisedIssue.update({

                where: {
                    id: params.id,
                },

                data: updateData,

                include: {

                    createdBy: {
                        select: {
                            id: true,
                            name: true,
                            role: true,
                        },
                    },

                    images: true,

                    histories: {
                        orderBy: {
                            createdAt: "desc",
                        },

                        include: {
                            actionBy: {
                                select: {
                                    id: true,
                                    name: true,
                                },
                            },
                        },
                    },
                },
            })

        return NextResponse.json({
            success: true,
            issue,
        })

    } catch (error) {

        console.error(
            "Issue update error:",
            error
        )

        return NextResponse.json(
            {
                success: false,
                message: "Failed to update issue",
            },
            { status: 500 }
        )
    }
}