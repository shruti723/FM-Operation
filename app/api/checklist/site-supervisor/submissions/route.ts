import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url)

        const siteName = searchParams.get("siteName") || ""
        const fromDate = searchParams.get("fromDate")
        const toDate = searchParams.get("toDate")

        if (!siteName) {
            return NextResponse.json(
                { success: false, message: "Site name is required" },
                { status: 400 }
            )
        }

        const where: any = {
            siteName: {
                equals: siteName,
                mode: "insensitive",
            },
        }

        if (fromDate || toDate) {
            where.createdAt = {}

            if (fromDate) {
                where.createdAt.gte = new Date(fromDate)
            }

            if (toDate) {
                const end = new Date(toDate)
                end.setHours(23, 59, 59, 999)
                where.createdAt.lte = end
            }
        }

        const submissions = await prisma.checklistSubmission.findMany({
            where,
            orderBy: {
                createdAt: "desc",
            },
            include: {
                answers: true,
            },
        })

        const formatted = submissions.map((submission) => {
            const answers: Record<string, string> = {}

            submission.answers.forEach((ans: any) => {
                answers[ans.questionText] = ans.answerValue
            })

            const problems = Object.entries(answers)
                .filter(([question, answer]) => {
                    const val = String(answer || "").toLowerCase()

                    return (
                        val === "no" ||
                        question.toLowerCase().includes("reason") ||
                        question.toLowerCase().includes("shortage") ||
                        question.toLowerCase().includes("complaint") ||
                        question.toLowerCase().includes("unsafe") ||
                        question.toLowerCase().includes("damaged") ||
                        question.toLowerCase().includes("pending")
                    )
                })
                .map(([question, answer]) => ({
                    question,
                    answer,
                }))

            return {
                id: submission.id,
                siteName: submission.siteName,
                supervisorName: submission.supervisorName,
                status: submission.status,
                createdAt: submission.createdAt,
                updatedAt: submission.updatedAt,
                answers,
                problems,
            }
        })

        const summary = {
            total: formatted.length,
            today: formatted.filter((item) => {
                const d = new Date(item.createdAt)
                const now = new Date()

                return d.toDateString() === now.toDateString()
            }).length,
            complaints: formatted.filter((item) =>
                Object.keys(item.answers).some((key) =>
                    key.toLowerCase().includes("complaint")
                )
            ).length,
            materialShortage: formatted.filter((item) =>
                Object.keys(item.answers).some((key) =>
                    key.toLowerCase().includes("material shortage")
                )
            ).length,
            safetyIssues: formatted.filter((item) =>
                Object.keys(item.answers).some((key) =>
                    key.toLowerCase().includes("unsafe")
                )
            ).length,
            problemCount: formatted.reduce(
                (sum, item) => sum + item.problems.length,
                0
            ),
        }

        return NextResponse.json({
            success: true,
            summary,
            submissions: formatted,
        })
    } catch (error) {
        console.error("Site supervisor submissions error:", error)

        return NextResponse.json(
            {
                success: false,
                message: "Failed to load submissions",
            },
            { status: 500 }
        )
    }
}