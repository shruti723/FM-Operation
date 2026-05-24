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
                portal: "FM",
            },
            {
                name: "Supervisor",
                email: "supervisor@fm.com",
                password: "1234",
                role: UserRole.supervisor,
                portal: "FM",
            },
            {
                name: "Naveen",
                email: "naveen@fm.com",
                password: "1234",
                role: UserRole.supervisor,
                portal: "FM",
            },
            {
                name: "Account 1",
                email: "a1@fm.com",
                password: "1234",
                role: UserRole.account1,
                portal: "FM",
            },
            {
                name: "Account 2",
                email: "a2@fm.com",
                password: "1234",
                role: UserRole.account2,
                portal: "FM",
            },
            {
                name: "Aditi Agarwal",
                email: "admin@wm.com",
                password: "1234",
                role: UserRole.admin,
                portal: "WM",
            },
            {
                name: "Business Development",
                email: "hr1@wm.com",
                password: "1234",
                role: UserRole.level1,
                portal: "WM",
            },
            {
                name: "Operations Team",
                email: "hr2@wm.com",
                password: "1234",
                role: UserRole.level2,
                portal: "WM",
            },
            {
                name: "Recruitment Team",
                email: "hr3@wm.com",
                password: "1234",
                role: UserRole.level3,
                portal: "WM",
            },
            {
                name: "Pavanjeet Saluja",
                email: "admin@fm.com",
                password: "1234",
                role: UserRole.admin,
                portal: "FM",
            },
            {
                name: "Business Development",
                email: "hr1@fm.com",
                password: "1234",
                role: UserRole.level1,
                portal: "FM",
            },
            {
                name: "Operations Team",
                email: "hr2@fm.com",
                password: "1234",
                role: UserRole.level2,
                portal: "FM",
            },
            {
                name: "Recruitment Team",
                email: "hr3@fm.com",
                password: "1234",
                role: UserRole.level3,
                portal: "FM",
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