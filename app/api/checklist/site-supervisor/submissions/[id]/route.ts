import { NextResponse } from "next/server"
import { prisma } from "@/lib/db"

export async function PATCH(
    req: Request,
    { params }: { params: { id: string } }
) {
    try {
        const body = await req.json()
        const answers = body.answers || {}

        if (!params.id) {
            return NextResponse.json(
                { success: false, message: "Submission id is required" },
                { status: 400 }
            )
        }

        const submission = await prisma.checklistSubmission.findUnique({
            where: { id: params.id },
            include: { answers: true },
        })

        if (!submission) {
            return NextResponse.json(
                { success: false, message: "Submission not found" },
                { status: 404 }
            )
        }

        for (const [questionText, answerValue] of Object.entries(answers)) {
            const existing = submission.answers.find(
                (ans) => ans.questionText === questionText
            )

            if (existing) {
                await prisma.checklistAnswer.update({
                    where: { id: existing.id },
                    data: {
                        answerValue: String(answerValue || ""),
                    },
                })
            } else {
                await prisma.checklistAnswer.create({
                    data: {
                        submissionId: params.id,
                        sectionName: "Site Supervisor Update",
                        questionText,
                        answerValue: String(answerValue || ""),
                    },
                })
            }
        }

        await prisma.checklistSubmission.update({
            where: { id: params.id },
            data: {
                updatedAt: new Date(),
            },
        })

        return NextResponse.json({
            success: true,
            message: "Submission updated successfully",
        })
    } catch (error) {
        console.error("Update site supervisor submission error:", error)

        return NextResponse.json(
            {
                success: false,
                message: "Failed to update submission",
            },
            { status: 500 }
        )
    }
}