"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supervisorSiteQuestions } from "@/lib/supervisorSiteQuestions"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Loader2 } from "lucide-react"

export default function SupervisorSiteChecklistPage() {
    const router = useRouter()

    const [form, setForm] = useState<any>({})
    const [loading, setLoading] = useState(false)
    const [submitted, setSubmitted] = useState(false)

    useEffect(() => {
        const user = JSON.parse(sessionStorage.getItem("user") || "null")

        if (!user) {
            router.push("/login")
            return
        }

        if (user.email !== "supervisor@fm.com") {
            router.push("/checklist")
            return
        }

        const now = new Date()

        setForm((prev: any) => ({
            ...prev,
            "Date of Assessment": now.toISOString().split("T")[0],
            "Name of Site Supervisor": user.name || "Supervisor",
        }))
    }, [router])

    function update(question: string, value: string) {
        setForm((prev: any) => ({
            ...prev,
            [question]: value,
        }))
    }

    function validate() {
        for (const section of supervisorSiteQuestions) {
            for (const q of section.questions) {
                if (q.required && !form[q.question]) {
                    alert(`${q.question} is required`)
                    return false
                }
            }
        }

        return true
    }

    async function submit() {
        if (!validate()) return
        if (loading) return

        setLoading(true)

        try {
            const payload: any = {
                type: "site_supervisor",
                supervisorName: form["Name of Site Supervisor"] || "Supervisor",
                date: form["Date of Assessment"],
                time: new Date().toLocaleTimeString(),
                siteVisit: "Yes",
                siteName: form["Site Name"] || null,
            }

            Object.entries(form).forEach(([key, value]) => {
                if (
                    key === "Date of Assessment" ||
                    key === "Name of Site Supervisor" ||
                    key === "Site Name"
                ) {
                    return
                }

                payload[`site_${key}`] = value
            })

            const res = await fetch("/api/checklist", {
                method: "POST",
                cache: "no-store",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            })

            const result = await res.json()

            if (!res.ok || !result.success) {
                alert(result.error || "Submission failed")
                return
            }

            setSubmitted(true)
        } catch (error) {
            console.error(error)
            alert("Something went wrong")
        } finally {
            setLoading(false)
        }
    }

    function renderInput(q: any) {
        const value = form[q.question] || ""

        if (q.type === "date") {
            return (
                <Input
                    type="date"
                    value={value}
                    onChange={(e) => update(q.question, e.target.value)}
                />
            )
        }

        if (q.type === "number") {
            return (
                <Input
                    type="number"
                    min={0}
                    value={value}
                    onChange={(e) => update(q.question, e.target.value)}
                />
            )
        }

        if (q.type === "textarea") {
            return (
                <textarea
                    className="w-full min-h-[90px] rounded-md border px-3 py-2 text-sm"
                    value={value}
                    onChange={(e) => update(q.question, e.target.value)}
                    placeholder="Enter details"
                />
            )
        }

        if (q.type === "yesno") {
            return (
                <Select value={value} onValueChange={(v) => update(q.question, v)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select option" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Yes">Yes</SelectItem>
                        <SelectItem value="No">No</SelectItem>
                    </SelectContent>
                </Select>
            )
        }

        if (q.type === "select") {
            return (
                <Select value={value} onValueChange={(v) => update(q.question, v)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select option" />
                    </SelectTrigger>
                    <SelectContent>
                        {q.options.map((opt: string) => (
                            <SelectItem key={opt} value={opt}>
                                {opt}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )
        }

        return (
            <Input
                value={value}
                onChange={(e) => update(q.question, e.target.value)}
                placeholder="Enter answer"
            />
        )
    }

    if (submitted) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <Card className="max-w-md w-full">
                    <CardHeader>
                        <CardTitle>Submitted Successfully</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-slate-600">
                            Supervisor site assessment has been submitted.
                        </p>
                        <Button onClick={() => router.push("/checklist/supervisor-site-chcecklist")}>
                            Back to Dashboard
                        </Button>
                    </CardContent>
                </Card>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-slate-50 p-6">
            <div className="max-w-5xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Site Supervisor Assessment
                    </h1>
                    <p className="text-slate-500">
                        Only site assessment questions are available for this login.
                    </p>
                </div>

                {supervisorSiteQuestions.map((section) => (
                    <Card key={section.section}>
                        <CardHeader>
                            <CardTitle>{section.section}</CardTitle>
                        </CardHeader>

                        <CardContent className="space-y-5">
                            {section.questions.map((q) => (
                                <div key={q.question} className="space-y-2">
                                    <label className="text-sm font-medium text-slate-700">
                                        {q.question}
                                        {q.required && <span className="text-red-500"> *</span>}
                                    </label>

                                    {renderInput(q)}
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                ))}

                <div className="flex justify-end">
                    <Button onClick={submit} disabled={loading}>
                        {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Submit Assessment
                    </Button>
                </div>
            </div>
        </div>
    )
}