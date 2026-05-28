import { prisma } from "@/lib/db"
import bcrypt from "bcryptjs"
import { UserRole } from "@prisma/client"

export async function GET() {
    console.log("DATABASE_URL:", process.env.DATABASE_URL)
    try {
        const usersToCreate = [
            {
                name: "Nitesh",
                email: "nitesh@fm.com",
                password: "1234",
                role: UserRole.supervisor,
                portal: "fm",
            },
            {
                name: "MPIDC Gwalior",
                email: "mpidcgwalior@fm.com",
                password: "1234",
                role: UserRole.site_supervisor,
                portal: "fm",
            },
            {
                name: "Naveen",
                email: "naveen@fm.com",
                password: "1234",
                role: UserRole.supervisor,
                portal: "fm",
            },

            {
                name: "Aditi Agarwal",
                email: "admin@wm.com",
                password: "1234",
                role: UserRole.admin,
                portal: "wm",
            },
            {
                name: "Business Development",
                email: "hr1@wm.com",
                password: "1234",
                role: UserRole.level1,
                portal: "wm",
            },
            {
                name: "Operations Team",
                email: "hr2@wm.com",
                password: "1234",
                role: UserRole.level2,
                portal: "wm",
            },
            {
                name: "Recruitment Team",
                email: "hr3@wm.com",
                password: "1234",
                role: UserRole.level3,
                portal: "wm",
            },
            {
                name: "Pavanjeet Saluja",
                email: "admin@fm.com",
                password: "1234",
                role: UserRole.admin,
                portal: "fm",
            },
            {
                name: "Business Development",
                email: "hr1@fm.com",
                password: "1234",
                role: UserRole.level1,
                portal: "fm",
            },
            {
                name: "Operations Team",
                email: "hr2@fm.com",
                password: "1234",
                role: UserRole.level2,
                portal: "fm",
            },
            {
                name: "Recruitment Team",
                email: "hr3@fm.com",
                password: "1234",
                role: UserRole.level3,
                portal: "fm",
            },


        ]

        const createdUsers = []

        for (const u of usersToCreate) {
            const existing = await prisma.user.findUnique({
                where: { email: u.email },
            })

            if (!existing) {
                const hashedPassword = await bcrypt.hash(u.password, 10)

                const user = await prisma.user.create({
                    data: {
                        name: u.name,
                        email: u.email,
                        passwordHash: hashedPassword,
                        role: u.role,
                        portal: u.portal,
                    },
                })
                createdUsers.push(user)
            }
        }

        return Response.json({
            success: true,
            message: "Users created (if not existing)",
            createdUsers,
        })
    } catch (err: any) {
        console.error(err)
        return Response.json({ success: false, message: err.message })
    }
}